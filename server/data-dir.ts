import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const APP_IDENTIFIER = "com.simpletimetracker.app";

/**
 * Same folder Tauri's `app_data_dir()` resolves to:
 * - macOS:   ~/Library/Application Support/<identifier>
 * - Linux:   $XDG_DATA_HOME/<identifier> (default ~/.local/share/<identifier>)
 * - Windows: %APPDATA%\<identifier>
 */
export function defaultDataDir(): string {
  const home = homedir();
  switch (process.platform) {
    case "darwin":
      return join(home, "Library", "Application Support", APP_IDENTIFIER);
    case "win32":
      return join(process.env.APPDATA ?? join(home, "AppData", "Roaming"), APP_IDENTIFIER);
    default:
      return join(process.env.XDG_DATA_HOME ?? join(home, ".local", "share"), APP_IDENTIFIER);
  }
}

export function ensureDataDir(dir: string): string {
  mkdirSync(dir, { recursive: true });
  return dir;
}
