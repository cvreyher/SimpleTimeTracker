import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { api, type Entry, type Project, type ProjectStats, waitForServer } from "@/lib/api";

export function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

/** Like useNow, but only changes once a minute, so charts don't redraw every second. */
export function useMinute(active: boolean) {
  const now = useNow(active);
  return Math.floor(now / 60_000) * 60_000;
}

export function useTracker() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dataDir, setDataDir] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [running, setRunning] = useState<Entry | null>(null);
  const [stats, setStats] = useState<ProjectStats[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);

  const refresh = useCallback(async () => {
    const [p, t, s, e] = await Promise.all([api.projects(), api.timer(), api.stats(), api.entries()]);
    setProjects(p);
    setRunning(t.running);
    setStats(s);
    setEntries(e);
  }, []);

  useEffect(() => {
    waitForServer()
      .then(async (health) => {
        setDataDir(health.dataDir);
        await refresh();
        setReady(true);
      })
      .catch((e: Error) => setError(e.message));
  }, [refresh]);

  // Keep the stats fresh while a timer runs.
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => void api.stats().then(setStats), 30_000);
    return () => clearInterval(id);
  }, [running]);

  const run = useCallback(
    async (action: () => Promise<unknown>, success?: string) => {
      try {
        await action();
        await refresh();
        if (success) toast.success(success);
      } catch (e) {
        toast.error((e as Error).message);
      }
    },
    [refresh],
  );

  return {
    ready,
    error,
    dataDir,
    projects,
    running,
    stats,
    entries,
    start: (p: Project) => run(() => api.start(p.id)),
    stop: () => run(() => api.stop(), "Timer stopped"),
    createProject: (name: string, color: string) =>
      run(() => api.createProject({ name, color }), `Project "${name}" created`),
    updateProject: (id: number, name: string, color: string) =>
      run(() => api.updateProject(id, { name, color }), "Project saved"),
    deleteProject: (p: Project) => run(() => api.deleteProject(p.id), `Project "${p.name}" deleted`),
    deleteEntry: (id: number) => run(() => api.deleteEntry(id), "Entry deleted"),
  };
}
