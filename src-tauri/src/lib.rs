use std::net::TcpListener;
use std::sync::Mutex;

use tauri::{Manager, RunEvent};
use tauri_plugin_shell::{ShellExt, process::CommandChild};

struct Backend {
  url: String,
  child: Mutex<Option<CommandChild>>,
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
      let data_dir = app.path().app_data_dir()?;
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
      });
      Ok(())
    })
    .invoke_handler(tauri::generate_handler![api_url, stop_backend])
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
