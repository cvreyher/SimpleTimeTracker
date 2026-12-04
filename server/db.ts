import { Database } from "bun:sqlite";
import { join } from "node:path";

export type Project = {
  id: number;
  name: string;
  color: string;
  createdAt: number;
};

export type Entry = {
  id: number;
  projectId: number;
  startAt: number;
  endAt: number | null;
};

export function openDb(dataDir: string) {
  const db = new Database(join(dataDir, "timetracker.sqlite"), { create: true, strict: true });
  db.run("PRAGMA journal_mode = WAL");
  db.run("PRAGMA foreign_keys = ON");
  db.run(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      start_at INTEGER NOT NULL,
      end_at INTEGER
    )
  `);
  db.run("CREATE INDEX IF NOT EXISTS entries_project ON entries(project_id)");
  return db;
}

export type DB = ReturnType<typeof openDb>;

const projectCols = "id, name, color, created_at AS createdAt";
const entryCols = "id, project_id AS projectId, start_at AS startAt, end_at AS endAt";

export function createRepo(db: DB) {
  return {
    listProjects: () =>
      db.query<Project, []>(`SELECT ${projectCols} FROM projects ORDER BY created_at`).all(),

    getProject: (id: number) =>
      db.query<Project, [number]>(`SELECT ${projectCols} FROM projects WHERE id = ?`).get(id),

    createProject: (name: string, color: string) =>
      db
        .query<Project, [string, string, number]>(
          `INSERT INTO projects (name, color, created_at) VALUES (?, ?, ?) RETURNING ${projectCols}`,
        )
        .get(name, color, Date.now())!,

    updateProject: (id: number, name: string, color: string) =>
      db
        .query<Project, [string, string, number]>(
          `UPDATE projects SET name = ?, color = ? WHERE id = ? RETURNING ${projectCols}`,
        )
        .get(name, color, id),

    deleteProject: (id: number) => db.query("DELETE FROM projects WHERE id = ?").run(id).changes > 0,

    runningEntry: () =>
      db.query<Entry, []>(`SELECT ${entryCols} FROM entries WHERE end_at IS NULL LIMIT 1`).get(),

    listEntries: (projectId?: number) =>
      projectId === undefined
        ? db.query<Entry, []>(`SELECT ${entryCols} FROM entries ORDER BY start_at DESC`).all()
        : db
            .query<Entry, [number]>(
              `SELECT ${entryCols} FROM entries WHERE project_id = ? ORDER BY start_at DESC`,
            )
            .all(projectId),

    deleteEntry: (id: number) => db.query("DELETE FROM entries WHERE id = ?").run(id).changes > 0,

    /** Stops whatever is running and starts the given project. */
    start: db.transaction((projectId: number) => {
      const now = Date.now();
      db.query("UPDATE entries SET end_at = ? WHERE end_at IS NULL").run(now);
      return db
        .query<Entry, [number, number]>(
          `INSERT INTO entries (project_id, start_at) VALUES (?, ?) RETURNING ${entryCols}`,
        )
        .get(projectId, now)!;
    }),

    stop: () =>
      db
        .query<Entry, [number]>(
          `UPDATE entries SET end_at = ? WHERE end_at IS NULL RETURNING ${entryCols}`,
        )
        .get(Date.now()),
  };
}

export type Repo = ReturnType<typeof createRepo>;
