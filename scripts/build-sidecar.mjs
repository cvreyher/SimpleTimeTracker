// Compiles the Hono server into a standalone binary that Tauri ships as a sidecar.
// Tauri expects the file name to end with the Rust target triple.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const triple =
  process.env.TAURI_ENV_TARGET_TRIPLE ||
  process.argv[2] ||
  execFileSync("rustc", ["--print", "host-tuple"], { encoding: "utf8" }).trim();

const bunTargets = {
  "aarch64-apple-darwin": "bun-darwin-arm64",
  "x86_64-apple-darwin": "bun-darwin-x64",
  "x86_64-unknown-linux-gnu": "bun-linux-x64",
  "aarch64-unknown-linux-gnu": "bun-linux-arm64",
  "x86_64-pc-windows-msvc": "bun-windows-x64",
};

const bunTarget = bunTargets[triple];
if (!bunTarget) {
  console.error(`Unsupported target triple: ${triple}`);
  process.exit(1);
}

const ext = triple.includes("windows") ? ".exe" : "";
const outDir = join(root, "src-tauri", "binaries");
const outFile = join(outDir, `timetracker-server-${triple}${ext}`);
mkdirSync(outDir, { recursive: true });

const bun = join(root, "node_modules", ".bin", process.platform === "win32" ? "bun.exe" : "bun");
execFileSync(
  bun,
  ["build", join(root, "server", "index.ts"), "--compile", "--minify", `--target=${bunTarget}`, "--outfile", outFile],
  { stdio: "inherit" },
);
console.log(`Sidecar built: ${outFile}`);
