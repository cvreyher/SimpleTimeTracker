import { Hono } from "hono";
import { cors } from "hono/cors";

import type { Repo } from "./db";
import { computeStats } from "./stats";

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function parseProjectBody(body: unknown) {
  const { name, color } = (body ?? {}) as { name?: unknown; color?: unknown };
  if (typeof name !== "string" || !name.trim()) return { error: "name is required" } as const;
  if (typeof color !== "string" || !HEX_COLOR.test(color))
    return { error: "color must be a hex color like #22c55e" } as const;
  return { name: name.trim(), color } as const;
}

export function createApp(repo: Repo, dataDir: string) {
  const app = new Hono()
    .basePath("/api")
    .use(cors())
    .get("/health", (c) => c.json({ ok: true, dataDir }))

    .get("/projects", (c) => c.json(repo.listProjects()))
    .post("/projects", async (c) => {
      const parsed = parseProjectBody(await c.req.json().catch(() => null));
      if ("error" in parsed) return c.json({ error: parsed.error }, 400);
      return c.json(repo.createProject(parsed.name, parsed.color), 201);
    })
    .put("/projects/:id", async (c) => {
      const parsed = parseProjectBody(await c.req.json().catch(() => null));
      if ("error" in parsed) return c.json({ error: parsed.error }, 400);
      const project = repo.updateProject(Number(c.req.param("id")), parsed.name, parsed.color);
      return project ? c.json(project) : c.json({ error: "not found" }, 404);
    })
    .delete("/projects/:id", (c) =>
      repo.deleteProject(Number(c.req.param("id")))
        ? c.body(null, 204)
        : c.json({ error: "not found" }, 404),
    )

    .get("/timer", (c) => c.json({ running: repo.runningEntry() ?? null }))
    .post("/timer/start", async (c) => {
      const { projectId } = (await c.req.json().catch(() => ({}))) as { projectId?: number };
      if (typeof projectId !== "number" || !repo.getProject(projectId))
        return c.json({ error: "unknown project" }, 400);
      return c.json({ running: repo.start(projectId) });
    })
    .post("/timer/stop", (c) => c.json({ stopped: repo.stop() ?? null }))

    .get("/entries", (c) => {
      const projectId = c.req.query("projectId");
      return c.json(repo.listEntries(projectId ? Number(projectId) : undefined));
    })
    .delete("/entries/:id", (c) =>
      repo.deleteEntry(Number(c.req.param("id")))
        ? c.body(null, 204)
        : c.json({ error: "not found" }, 404),
    )

    .get("/stats", (c) => c.json(computeStats(repo.listProjects(), repo.listEntries())));

  return app;
}

export type AppType = ReturnType<typeof createApp>;
