use std::net::TcpListener;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

use tauri::{Manager, RunEvent};
use tauri_plugin_shell::{ShellExt, process::CommandChild};

struct Backend {
  url: String,
  child: Mutex<Option<CommandChild>>,
  data_dir: PathBuf,
  default_dir: PathBuf,
}

const DB_FILES: [&str; 3] = ["timetracker.sqlite", "timetracker.sqlite-wal", "timetracker.sqlite-shm"];

/// The chosen data folder lives in `<app config dir>/config.json`, so it is known before the backend starts.
fn config_path(app: &tauri::AppHandle) -> tauri::Result<PathBuf> {
  Ok(app.path().app_config_dir()?.join("config.json"))
}

fn configured_dir(app: &tauri::AppHandle) -> Option<PathBuf> {
  let text = std::fs::read_to_string(config_path(app).ok()?).ok()?;
  let json: serde_json::Value = serde_json::from_str(&text).ok()?;
  json.get("dataDir")?.as_str().map(PathBuf::from)
}

fn has_db(dir: &Path) -> bool {
  dir.join(DB_FILES[0]).is_file()
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct StorageInfo {
  current: String,
  default: String,
  is_default: bool,
}

#[tauri::command]
fn storage_info(backend: tauri::State<'_, Backend>) -> StorageInfo {
  StorageInfo {
    current: backend.data_dir.to_string_lossy().into(),
    default: backend.default_dir.to_string_lossy().into(),
    is_default: backend.data_dir == backend.default_dir,
  }
}

/// Whether a folder already holds a time tracker database.
#[tauri::command]
fn folder_has_data(path: String) -> bool {
  has_db(Path::new(&path))
}

/// Switches the data folder and restarts the app. With `copy`, the current database is
/// copied over first; the old files stay where they were as a backup.
#[tauri::command]
fn set_data_dir(
  app: tauri::AppHandle,
  backend: tauri::State<'_, Backend>,
  path: Option<String>,
  copy: bool,
) -> Result<(), String> {
  let target = path.map(PathBuf::from).unwrap_or_else(|| backend.default_dir.clone());
  if target == backend.data_dir {
    return Ok(());
  }
  std::fs::create_dir_all(&target).map_err(|e| format!("Could not create the folder: {e}"))?;
  if copy && has_db(&target) {
    return Err("That folder already contains time tracker data.".into());
  }

  // Stop the backend first so the database files are no longer written to.
  if let Some(child) = backend.child.lock().unwrap().take() {
    let _ = child.kill();
  }
  if copy {
    for name in DB_FILES {
      let from = backend.data_dir.join(name);
      if from.is_file() {
        std::fs::copy(&from, target.join(name)).map_err(|e| format!("Could not copy {name}: {e}"))?;
      }
    }
  }

  let config = config_path(&app).map_err(|e| e.to_string())?;
  if let Some(dir) = config.parent() {
    std::fs::create_dir_all(dir).map_err(|e| e.to_string())?;
  }
  let value = if target == backend.default_dir {
    serde_json::json!({})
  } else {
    serde_json::json!({ "dataDir": target.to_string_lossy() })
  };
  std::fs::write(&config, value.to_string()).map_err(|e| e.to_string())?;

  app.restart();
}

#[tauri::command]
fn api_url(backend: tauri::State<'_, Backend>) -> String {
  backend.url.clone()
}

// Called before an update is installed so the installer can replace the sidecar binary.
#[tauri::command]
fn stop_backend(backend: tauri::State<'_, Backend>) {
  if let Some(child) = backend.child.lock().unwrap().take() {
    let _ = child.kill();
  }
}

fn free_port() -> u16 {
  TcpListener::bind("127.0.0.1:0")
    .and_then(|l| l.local_addr())
    .map(|a| a.port())
    .unwrap_or(47821)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  let app = tauri::Builder::default()
    .plugin(tauri_plugin_shell::init())
    .plugin(tauri_plugin_process::init())
    .plugin(tauri_plugin_dialog::init())
    .setup(|app| {
      #[cfg(desktop)]
      app.handle().plugin(tauri_plugin_updater::Builder::new().build())?;

      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }

      // macOS: ~/Library/Application Support/<identifier>
      // Linux: ~/.local/share/<identifier>
      // Windows: %APPDATA%\<identifier>
      let default_dir = app.path().app_data_dir()?;
      let data_dir = configured_dir(app.handle()).unwrap_or_else(|| default_dir.clone());
      std::fs::create_dir_all(&data_dir)?;

      let port = free_port();
      let (mut rx, child) = app
        .shell()
        .sidecar("timetracker-server")?
        .args([
          "--data-dir",
          &data_dir.to_string_lossy(),
          "--port",
          &port.to_string(),
        ])
        .spawn()?;

      tauri::async_runtime::spawn(async move {
        use tauri_plugin_shell::process::CommandEvent;
        while let Some(event) = rx.recv().await {
          match event {
            CommandEvent::Stdout(line) => log::info!("[server] {}", String::from_utf8_lossy(&line).trim_end()),
            CommandEvent::Stderr(line) => log::warn!("[server] {}", String::from_utf8_lossy(&line).trim_end()),
            CommandEvent::Terminated(status) => log::warn!("[server] exited: {:?}", status),
            _ => {}
          }
        }
      });

      app.manage(Backend {
        url: format!("http://127.0.0.1:{port}"),
        child: Mutex::new(Some(child)),
        data_dir,
        default_dir,
      });
      Ok(())
    })
    .invoke_handler(tauri::generate_handler![api_url, stop_backend, storage_info, folder_has_data, set_data_dir])
    .build(tauri::generate_context!())
    .expect("error while building tauri application");

  app.run(|handle, event| {
    if let RunEvent::Exit = event {
      if let Some(child) = handle.state::<Backend>().child.lock().unwrap().take() {
        let _ = child.kill();
      }
    }
  });
}
