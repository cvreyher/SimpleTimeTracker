// Writes LICENSES.txt with the license of every third-party component the
// installed app contains: frontend npm packages, server npm packages, Rust
// crates, the Bun runtime inside the sidecar, and the fonts.
//
// Run after `pnpm build` and `pnpm build:sidecar`; those record which
// packages were actually bundled.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cache = join(root, "node_modules", ".cache", "licenses");
const LICENSE_FILE = /^(licen[cs]e|copying|notice|ofl)([-._].*)?(\.(txt|md|markdown))?$/i;

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

function licenseTexts(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => LICENSE_FILE.test(f))
    .sort()
    .map((f) => readFileSync(join(dir, f), "utf8").trim());
}

/** The package root for a file somewhere inside node_modules. */
function packageDir(file) {
  file = file.replaceAll("\\", "/");
  const i = file.lastIndexOf("/node_modules/");
  if (i < 0) return null;
  const rest = file.slice(i + "/node_modules/".length).split("/");
  const name = rest[0].startsWith("@") ? `${rest[0]}/${rest[1]}` : rest[0];
  return join(file.slice(0, i), "node_modules", name);
}

function npmPackages(files) {
  const dirs = new Set(files.map(packageDir).filter(Boolean));
  return [...dirs].map((dir) => {
    const pkg = readJson(join(dir, "package.json"));
    const license = typeof pkg.license === "string" ? pkg.license : (pkg.license?.type ?? "UNKNOWN");
    return {
      name: pkg.name,
      version: pkg.version,
      license,
      url: typeof pkg.repository === "string" ? pkg.repository : (pkg.repository?.url ?? pkg.homepage ?? ""),
      texts: licenseTexts(dir),
    };
  });
}

function requireCache(file, command) {
  if (!existsSync(file)) {
    console.error(`Missing ${relative(root, file)}. Run \`${command}\` first.`);
    process.exit(1);
  }
  return readJson(file);
}

// Frontend: every node_modules file Vite put in the bundle.
const frontendFiles = requireCache(join(cache, "frontend.json"), "pnpm build");

// Server: every input file Bun compiled into the sidecar.
const serverMeta = requireCache(join(cache, "server-meta.json"), "pnpm build:sidecar");
const serverFiles = Object.keys(serverMeta.inputs).map((f) => join(root, f));

// CSS @imports (fonts, tw-animate-css) are inlined by Tailwind and never show
// up as modules, so resolve them from the stylesheet.
const css = readFileSync(join(root, "src", "index.css"), "utf8");
const cssFiles = [...css.matchAll(/@import\s+"([^"./][^"]*)"/g)]
  .map(([, spec]) => {
    const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
    return join(root, "node_modules", name, "package.json");
  })
  .filter((f) => existsSync(f) && !f.replaceAll("\\", "/").includes("/node_modules/tailwindcss/"));

const npm = new Map();
for (const p of [...npmPackages(frontendFiles), ...npmPackages(serverFiles), ...npmPackages(cssFiles)]) {
  npm.set(`${p.name}@${p.version}`, p);
}

// Rust: crates linked into the app (normal dependencies only, no build tools).
const meta = JSON.parse(
  execFileSync("cargo", ["metadata", "--format-version", "1", "--locked"], {
    cwd: join(root, "src-tauri"),
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  }),
);
const byId = new Map(meta.packages.map((p) => [p.id, p]));
const nodes = new Map(meta.resolve.nodes.map((n) => [n.id, n]));
const linked = new Set();
const queue = [meta.resolve.root];
while (queue.length) {
  const id = queue.pop();
  if (linked.has(id)) continue;
  linked.add(id);
  for (const dep of nodes.get(id)?.deps ?? []) {
    if (dep.dep_kinds.some((k) => k.kind === null)) queue.push(dep.pkg);
  }
}
linked.delete(meta.resolve.root);
const crates = [...linked].map((id) => {
  const p = byId.get(id);
  return {
    name: p.name,
    version: p.version,
    license: p.license ?? (p.license_file ? "see license file" : "UNKNOWN"),
    url: p.repository ?? "",
    texts: licenseTexts(dirname(p.manifest_path)),
  };
});

// Components without a package.json license field.
const bunVersion = readJson(join(root, "node_modules", "bun", "package.json")).version;
const extras = [
  {
    name: "Bun runtime (inside the timetracker-server sidecar)",
    version: bunVersion,
    license: "MIT; statically links JavaScriptCore/WebKit (LGPL-2) and other libraries",
    url: "https://github.com/oven-sh/bun",
    texts: [readFileSync(join(root, "scripts", "licenses", "bun.txt"), "utf8").trim()],
  },
  {
    name: "Satoshi (font)",
    version: "Variable",
    license: "ITF Free Font License (FFL) 2.0, Indian Type Foundry, fontshare.com",
    url: "https://www.fontshare.com/fonts/satoshi",
    texts: [readFileSync(join(root, "scripts", "licenses", "satoshi-ffl.txt"), "utf8").trim()],
  },
];

// Notra UI components are copied into src/components by the shadcn CLI, so
// they appear in no package list.
const notra = readFileSync(join(root, "scripts", "licenses", "notra-ui.txt"), "utf8").trim();

// Packages without a license file get the standard text of every license in
// their SPDX expression (stored in scripts/licenses/spdx/).
const spdxDir = join(root, "scripts", "licenses", "spdx");
for (const p of [...npm.values(), ...crates]) {
  if (p.texts.length) continue;
  const ids = [...new Set(p.license.split(/\s+OR\s+|\s+AND\s+|\s+WITH\s+|[/()]/).map((s) => s.trim()).filter(Boolean))];
  p.texts = ids
    .map((id) => join(spdxDir, `${id}.txt`))
    .filter((f) => existsSync(f))
    .map((f) => readFileSync(f, "utf8").trim());
}

// Identical license texts are printed once and referenced by number.
const textIndex = new Map();
function ref(texts) {
  return texts.map((t) => {
    if (!textIndex.has(t)) textIndex.set(t, textIndex.size + 1);
    return textIndex.get(t);
  });
}

const sortByName = (a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version);
const sections = [
  ["JavaScript packages (app window and local server)", [...npm.values()].sort(sortByName)],
  ["Rust crates (desktop shell)", crates.sort(sortByName)],
  ["Runtime and fonts", extras],
];

const line = "=".repeat(78);
let out = `Simple Time Tracker - Third-party licenses
${line}

Simple Time Tracker contains the third-party software listed below. Each
component is used under the license named next to it. The full license texts
follow at the end of this file; [n] points to the matching text.

This file is generated by scripts/generate-licenses.mjs.
`;

for (const [title, list] of sections) {
  out += `\n\n${title} (${list.length})\n${"-".repeat(78)}\n`;
  for (const p of list) {
    const refs = ref(p.texts);
    out += `\n${p.name} ${p.version}\n  License: ${p.license}${p.url ? `\n  Source:  ${p.url}` : ""}\n  Text:    ${refs.length ? refs.map((n) => `[${n}]`).join(" ") : "no license file shipped; see the license named above"}\n`;
  }
}

out += `\n\nNotra UI components\n${"-".repeat(78)}\n\n${notra}\n`;

out += `\n\n${line}\nLicense texts\n${line}\n`;
for (const [text, n] of textIndex) {
  out += `\n[${n}]\n${"-".repeat(78)}\n${text}\n`;
}

const target = join(root, "LICENSES.txt");
writeFileSync(target, out);
// Also ship it with the frontend, so the app can show it. dist/ gets a copy
// because this runs after `vite build`.
copyFileSync(target, join(root, "public", "LICENSES.txt"));
if (existsSync(join(root, "dist"))) copyFileSync(target, join(root, "dist", "LICENSES.txt"));

const unknown = [...npm.values(), ...crates].filter((p) => !p.texts.length);
console.log(
  `LICENSES.txt: ${npm.size} npm packages, ${crates.length} crates, ${textIndex.size} license texts.`,
);
if (unknown.length) {
  console.log(`No license file found for: ${unknown.map((p) => `${p.name}@${p.version}`).join(", ")}`);
}
