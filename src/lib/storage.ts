export type StorageInfo = { current: string; default: string; isDefault: boolean };

export const isTauri = () => "__TAURI_INTERNALS__" in window;

async function invoke<T>(cmd: string, args?: Record<string, unknown>) {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd, args);
}

export const storage = {
  info: () => invoke<StorageInfo>("storage_info"),
  hasData: (path: string) => invoke<boolean>("folder_has_data", { path }),
  /** Restarts the app. `path: null` goes back to the default folder. */
  setDir: (path: string | null, copy: boolean) => invoke<void>("set_data_dir", { path, copy }),
  async pickFolder(defaultPath?: string) {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const picked = await open({ directory: true, multiple: false, defaultPath, title: "Choose a data folder" });
    return typeof picked === "string" ? picked : null;
  },
};
