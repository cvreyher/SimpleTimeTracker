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

// The bun package's postinstall puts the native binary here on every OS
// (node_modules/.bin only has shell/cmd shims on Windows).
const bun = join(root, "node_modules", "bun", "bin", "bun.exe");
// The metafile tells scripts/generate-licenses.mjs which packages are compiled in.
const metafile = join(root, "node_modules", ".cache", "licenses", "server-meta.json");
mkdirSync(dirname(metafile), { recursive: true });
execFileSync(
  bun,
  [
    "build",
    join(root, "server", "index.ts"),
    "--compile",
    "--minify",
    `--target=${bunTarget}`,
    `--metafile=${metafile}`,
    "--outfile",
    outFile,
  ],
  { stdio: "inherit" },
);
console.log(`Sidecar built: ${outFile}`);
