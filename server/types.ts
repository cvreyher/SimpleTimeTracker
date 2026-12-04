// Shared between the server and the React app, so keep runtime imports out of here.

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
