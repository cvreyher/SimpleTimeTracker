import type { Entry, Project } from "./db";

export type ProjectStats = {
  projectId: number;
  totalMs: number;
  todayMs: number;
  weekMs: number;
  sessions: number;
  avgSessionMs: number;
  daysWorked: number;
  lastWorkedAt: number | null;
  /** Milliseconds per day for the last 14 days, oldest first. */
  daily: { date: string; ms: number }[];
};

const DAY = 86_400_000;

function startOfDay(t: number) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function startOfWeek(t: number) {
  const d = new Date(startOfDay(t));
  const weekday = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - weekday);
  return d.getTime();
}

function dateKey(t: number) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function overlap(a0: number, a1: number, b0: number, b1: number) {
  return Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
}

/** Splits an entry into per-day chunks so sessions over midnight count on both days. */
function perDay(start: number, end: number, add: (day: number, ms: number) => void) {
  for (let day = startOfDay(start); day < end; day += DAY) {
    const ms = overlap(start, end, day, day + DAY);
    if (ms > 0) add(day, ms);
  }
}

export function computeStats(projects: Project[], entries: Entry[], now = Date.now()) {
  const today = startOfDay(now);
  const week = startOfWeek(now);
  const firstChartDay = today - 13 * DAY;

  return projects.map<ProjectStats>((p) => {
    const own = entries.filter((e) => e.projectId === p.id);
    const days = new Set<number>();
    const dailyMap = new Map<number, number>();
    let totalMs = 0;
    let todayMs = 0;
    let weekMs = 0;
    let lastWorkedAt: number | null = null;

    for (const e of own) {
      const end = e.endAt ?? now;
      const ms = Math.max(0, end - e.startAt);
      totalMs += ms;
      todayMs += overlap(e.startAt, end, today, now + 1);
      weekMs += overlap(e.startAt, end, week, now + 1);
      lastWorkedAt = Math.max(lastWorkedAt ?? 0, end);
      perDay(e.startAt, end, (day, chunk) => {
        days.add(day);
        if (day >= firstChartDay) dailyMap.set(day, (dailyMap.get(day) ?? 0) + chunk);
      });
    }

    const daily = Array.from({ length: 14 }, (_, i) => {
      const day = firstChartDay + i * DAY;
      return { date: dateKey(day), ms: dailyMap.get(day) ?? 0 };
    });

    return {
      projectId: p.id,
      totalMs,
      todayMs,
      weekMs,
      sessions: own.length,
      avgSessionMs: own.length ? Math.round(totalMs / own.length) : 0,
      daysWorked: days.size,
      lastWorkedAt,
      daily,
    };
  });
}
