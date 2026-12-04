import { createApp } from "./app";
import { defaultDataDir, ensureDataDir } from "./data-dir";
import { createRepo, openDb } from "./db";

function arg(name: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const dataDir = ensureDataDir(arg("data-dir") ?? process.env.TIMETRACKER_DATA_DIR ?? defaultDataDir());
const port = Number(arg("port") ?? process.env.TIMETRACKER_PORT ?? 47821);

const db = openDb(dataDir);
const app = createApp(createRepo(db), dataDir);

const server = Bun.serve({ port, hostname: "127.0.0.1", fetch: app.fetch });
console.log(`[timetracker] listening on http://127.0.0.1:${server.port} – data in ${dataDir}`);

function shutdown() {
  server.stop();
  db.close();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
