import type { Entry, Project } from "../../server/db";
import type { ProjectStats } from "../../server/stats";

export type { Entry, Project, ProjectStats };

const DEV_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:47821";

let baseUrlPromise: Promise<string> | undefined;

function baseUrl() {
  baseUrlPromise ??= (async () => {
    if ("__TAURI_INTERNALS__" in window) {
      const { invoke } = await import("@tauri-apps/api/core");
      return invoke<string>("api_url");
    }
    return DEV_URL;
  })();
  return baseUrlPromise;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${await baseUrl()}/api${path}`, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? `Request failed (${res.status})`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

/** The sidecar takes a moment to boot, so retry until it answers. */
export async function waitForServer(tries = 50) {
  for (let i = 0; i < tries; i++) {
    try {
      return await request<{ ok: boolean; dataDir: string }>("GET", "/health");
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  throw new Error("Backend is not reachable");
}

type ProjectInput = { name: string; color: string };

export const api = {
  projects: () => request<Project[]>("GET", "/projects"),
  createProject: (body: ProjectInput) => request<Project>("POST", "/projects", body),
  updateProject: (id: number, body: ProjectInput) => request<Project>("PUT", `/projects/${id}`, body),
  deleteProject: (id: number) => request<void>("DELETE", `/projects/${id}`),

  timer: () => request<{ running: Entry | null }>("GET", "/timer"),
  start: (projectId: number) => request<{ running: Entry }>("POST", "/timer/start", { projectId }),
  stop: () => request<{ stopped: Entry | null }>("POST", "/timer/stop"),

  entries: (projectId?: number) =>
    request<Entry[]>("GET", projectId === undefined ? "/entries" : `/entries?projectId=${projectId}`),
  deleteEntry: (id: number) => request<void>("DELETE", `/entries/${id}`),

  stats: () => request<ProjectStats[]>("GET", "/stats"),
};
