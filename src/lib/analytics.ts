import type { Entry } from "@/lib/api";

export const HOUR = 3_600_000;

export function startOfDay(t: number) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Calendar arithmetic, so days stay aligned across daylight saving changes. */
export function addDays(t: number, n: number) {
  const d = new Date(t);
  d.setDate(d.getDate() + n);
  return d.getTime();
}

export function startOfWeek(t: number) {
  const day = startOfDay(t);
  const weekday = (new Date(day).getDay() + 6) % 7; // Monday = 0
  return addDays(day, -weekday);
}

export function dayKey(t: number) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function entryEnd(e: Entry, now: number) {
  return e.endAt ?? now;
}

export function entryMs(e: Entry, now: number) {
  return Math.max(0, entryEnd(e, now) - e.startAt);
}

/** Calls `add` once per calendar day the span touches, so sessions over midnight count on both days. */
function eachDayChunk(start: number, end: number, add: (day: number, ms: number) => void) {
  for (let day = startOfDay(start); day < end; day = addDays(day, 1)) {
    const ms = Math.min(end, addDays(day, 1)) - Math.max(start, day);
    if (ms > 0) add(day, ms);
  }
}

/** Start of each day from `from`, `count` days long. */
export function dayRange(from: number, count: number) {
  return Array.from({ length: count }, (_, i) => addDays(startOfDay(from), i));
}

/** Milliseconds tracked between `from` and `to`. */
export function overlapMs(entries: Entry[], from: number, to: number, now: number) {
  let ms = 0;
  for (const e of entries) {
    ms += Math.max(0, Math.min(entryEnd(e, now), to) - Math.max(e.startAt, from));
  }
  return ms;
}

/** Per project, milliseconds for each day in `days`. */
export function dailyByProject(entries: Entry[], days: number[], now: number) {
  const out = new Map<number, number[]>();
  if (days.length === 0) return out;
  const index = new Map(days.map((d, i) => [d, i]));
  const first = days[0];
  const last = addDays(days[days.length - 1], 1);

  for (const e of entries) {
    const end = entryEnd(e, now);
    if (end <= first || e.startAt >= last) continue;
    eachDayChunk(Math.max(e.startAt, first), Math.min(end, last), (day, ms) => {
      const i = index.get(day);
      if (i === undefined) return;
      let row = out.get(e.projectId);
      if (!row) {
        row = new Array<number>(days.length).fill(0);
        out.set(e.projectId, row);
      }
      row[i] += ms;
    });
  }
  return out;
}

/** Milliseconds per day, summed over all projects. */
export function dailyTotals(entries: Entry[], days: number[], now: number) {
  const totals = new Array<number>(days.length).fill(0);
  for (const row of dailyByProject(entries, days, now).values()) {
    row.forEach((ms, i) => (totals[i] += ms));
  }
  return totals;
}

/** Milliseconds per hour of the day (0–23). */
export function byHour(entries: Entry[], now: number) {
  const out = new Array<number>(24).fill(0);
  for (const e of entries) {
    const end = entryEnd(e, now);
    let t = e.startAt;
    while (t < end) {
      const next = new Date(t);
      next.setMinutes(60, 0, 0);
      const stop = Math.min(end, next.getTime());
      out[new Date(t).getHours()] += stop - t;
      t = stop;
    }
  }
  return out;
}

/** Milliseconds per weekday, Monday first. */
export function byWeekday(entries: Entry[], now: number) {
  const out = new Array<number>(7).fill(0);
  for (const e of entries) {
    eachDayChunk(e.startAt, entryEnd(e, now), (day, ms) => {
      out[(new Date(day).getDay() + 6) % 7] += ms;
    });
  }
  return out;
}

/** Days in a row with tracked time, ending today (or yesterday if today is still empty). */
export function streak(entries: Entry[], now: number) {
  const days = new Set<number>();
  for (const e of entries) eachDayChunk(e.startAt, entryEnd(e, now), (day) => days.add(day));
  let day = startOfDay(now);
  if (!days.has(day)) day = addDays(day, -1);
  let count = 0;
  while (days.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

/** Entries cut to the window [from, to), so per-hour or per-weekday sums stay inside it. */
export function clip(entries: Entry[], from: number, to: number, now: number): Entry[] {
  const out: Entry[] = [];
  for (const e of entries) {
    const start = Math.max(e.startAt, from);
    const end = Math.min(entryEnd(e, now), to);
    if (end > start) out.push({ ...e, startAt: start, endAt: end });
  }
  return out;
}

/** Number of sessions per day in `days`, by the day each session started. */
export function sessionsByProject(entries: Entry[], days: number[]) {
  const out = new Map<number, number[]>();
  const index = new Map(days.map((d, i) => [d, i]));
  for (const e of entries) {
    const i = index.get(startOfDay(e.startAt));
    if (i === undefined) continue;
    let row = out.get(e.projectId);
    if (!row) {
      row = new Array<number>(days.length).fill(0);
      out.set(e.projectId, row);
    }
    row[i] += 1;
  }
  return out;
}

/** Maps each day to a calendar month bucket. */
export function monthBuckets(days: number[]) {
  const keys: number[] = [];
  const index = days.map((d) => {
    const date = new Date(d);
    const key = date.getFullYear() * 12 + date.getMonth();
    if (keys[keys.length - 1] !== key) keys.push(key);
    return keys.length - 1;
  });
  return { keys, index, firstDay: (k: number) => new Date(Math.floor(k / 12), k % 12, 1).getTime() };
}

/** Sums per-day rows into the given buckets. */
export function bucketRows(rows: Map<number, number[]>, index: number[], size: number) {
  return new Map(
    [...rows].map(([id, row]) => {
      const out = new Array<number>(size).fill(0);
      row.forEach((v, i) => (out[index[i]] += v));
      return [id, out] as const;
    }),
  );
}

/** Element-wise sum of all rows. */
export function sumRows(rows: Map<number, number[]>, size: number) {
  const out = new Array<number>(size).fill(0);
  for (const row of rows.values()) row.forEach((v, i) => (out[i] += v));
  return out;
}

/** Groups entries by the day they started on, newest first. */
export function groupByDay(entries: Entry[]) {
  const groups = new Map<number, Entry[]>();
  for (const e of [...entries].sort((a, b) => b.startAt - a.startAt)) {
    const day = startOfDay(e.startAt);
    const list = groups.get(day);
    if (list) list.push(e);
    else groups.set(day, [e]);
  }
  return [...groups];
}
