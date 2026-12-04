# Simple Time Tracker

A small desktop app for tracking time per project: one click to start, one to stop, plus statistics per project. Built with Tauri, React and a local Hono server. All data stays on your computer.

## Download

Get the installer for your system from the [latest release](https://github.com/cvreyher/SimpleTimeTracker/releases/latest):

| System | File |
| --- | --- |
| macOS (Apple Silicon) | `Simple.Time.Tracker_<version>_aarch64.dmg` |
| macOS (Intel) | `Simple.Time.Tracker_<version>_x64.dmg` |
| Windows | `Simple.Time.Tracker_<version>_x64-setup.exe` |
| Linux | `.AppImage`, `.deb` or `.rpm` |

The app checks for a new version on every start and updates itself.

The builds are not code-signed yet:

- **macOS:** if macOS reports the app as damaged, run `xattr -cr "/Applications/Simple Time Tracker.app"` once.
- **Windows:** in the SmartScreen warning, choose "More info" → "Run anyway".

## Where the data lives

| System | Folder |
| --- | --- |
| macOS | `~/Library/Application Support/com.simpletimetracker.app` |
| Windows | `%APPDATA%\com.simpletimetracker.app` |
| Linux | `~/.local/share/com.simpletimetracker.app` |

## Development

Needs Node, pnpm and Rust.

```sh
pnpm install
pnpm tauri:dev      # desktop app
pnpm dev:web        # browser only: local server + Vite
```

## Releasing

1. Bump `version` in `src-tauri/tauri.conf.json` (and `package.json`).
2. Push to the `prod` branch.

GitHub Actions builds macOS, Windows and Linux and publishes release `v<version>` with the signed update manifest `latest.json`. Installed apps pick it up on their next start.

## License

MIT, see [LICENSE](LICENSE). Third-party licenses are listed in [LICENSES.txt](LICENSES.txt).
