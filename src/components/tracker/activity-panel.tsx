import { useMemo, useState } from "react";

import { ActivityCalendar } from "@/components/charts/activity-calendar";
import { EChart, useChartColors } from "@/components/charts/echart";
import { areaOption, stackedOption } from "@/components/charts/options";
import {
  MetricPanel,
  MetricPanelChart,
  MetricPanelChartAction,
  MetricPanelChartHeader,
  MetricPanelChartTitle,
  MetricPanelContent,
  MetricPanelDelta,
  MetricPanelItem,
  MetricPanelToggle,
  MetricPanelToggleGroup,
  MetricPanelValue,
} from "@/components/metric-panel/components/metric-panel";
import { TrendBadge, trend } from "@/components/status-badge/components/trend-badge";
import {
  bucketRows,
  clip,
  dailyByProject,
  dayRange,
  monthBuckets,
  sessionsByProject,
  sumRows,
} from "@/lib/analytics";
import type { Entry, Project } from "@/lib/api";
import { formatDuration } from "@/lib/format";

type MetricKey = "time" | "sessions" | "avg" | "days";

const shortDate = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" });
const monthName = new Intl.DateTimeFormat(undefined, { month: "short" });

type ActivityPanelProps = {
  entries: Entry[];
  projects: Project[];
  /** First day of the window (start of day) and its length in days; the window ends at `now`. */
  from: number;
  days: number;
  now: number;
  /** Compare against the same-length window before `from`. */
  compare?: boolean;
  /** What the window is called in the chart header, e.g. "Last 14 days". */
  rangeLabel: string;
  /** One project: draw a line in its color instead of stacked bars. */
  single?: Project;
};

function summarize(entries: Entry[], from: number, to: number, now: number) {
  const inside = clip(entries, from, to, now);
  const timeMs = inside.reduce((a, e) => a + (e.endAt! - e.startAt), 0);
  const sessions = entries.filter((e) => e.startAt >= from && e.startAt < to).length;
  return { timeMs, sessions, avgMs: sessions ? timeMs / sessions : 0 };
}

export function ActivityPanel({
  entries,
  projects,
  from,
  days,
  now,
  compare = true,
  rangeLabel,
  single,
}: ActivityPanelProps) {
  const [metric, setMetric] = useState<MetricKey>("time");
  const colors = useChartColors();

  const data = useMemo(() => {
    const dayList = dayRange(from, days);
    const to = now + 1;
    let time = dailyByProject(entries, dayList, now);
    let sessions = sessionsByProject(entries, dayList);
    const dailyTotal = sumRows(time, dayList.length);
    const activeDays = dailyTotal.filter((v) => v > 0).length;

    let labels = dayList.map((d) => shortDate.format(d));
    let size = dayList.length;
    // Long ranges read better per month than per day.
    if (days > 62) {
      const m = monthBuckets(dayList);
      size = m.keys.length;
      time = bucketRows(time, m.index, size);
      sessions = bucketRows(sessions, m.index, size);
      labels = m.keys.map((k) => {
        const d = new Date(m.firstDay(k));
        return `${monthName.format(d)} '${String(d.getFullYear()).slice(2)}`;
      });
    }
    const totals = sumRows(time, size);
    const counts = sumRows(sessions, size);
    const avg = totals.map((ms, i) => (counts[i] ? ms / counts[i] : 0));
    const activeRows = new Map<number, number[]>();
    if (days > 62) {
      const m = monthBuckets(dayList);
      const perBucket = new Array<number>(size).fill(0);
      dailyTotal.forEach((v, i) => v > 0 && (perBucket[m.index[i]] += 1));
      activeRows.set(-1, perBucket);
    } else {
      activeRows.set(-1, dailyTotal.map((v) => (v > 0 ? 1 : 0)));
    }

    const cur = summarize(entries, from, to, now);
    const span = to - from;
    const prev = compare ? summarize(entries, from - span, from, now) : null;
    const prevActive = compare
      ? sumRows(dailyByProject(entries, dayRange(from - span, days), now), days).filter((v) => v > 0).length
      : 0;

    return { labels, time, sessions, avg, activeRows, cur, prev, activeDays, prevActive };
  }, [entries, from, days, now, compare]);

  const metrics: { key: MetricKey; label: string; value: string; delta: ReturnType<typeof trend> }[] = [
    {
      key: "time",
      label: "Time tracked",
      value: formatDuration(data.cur.timeMs),
      delta: data.prev && trend(data.cur.timeMs, data.prev.timeMs),
    },
    {
      key: "sessions",
      label: "Sessions",
      value: String(data.cur.sessions),
      delta: data.prev && trend(data.cur.sessions, data.prev.sessions),
    },
    {
      key: "avg",
      label: "Avg session",
      value: formatDuration(data.cur.avgMs),
      delta: data.prev && trend(data.cur.avgMs, data.prev.avgMs),
    },
    {
      key: "days",
      label: "Active days",
      value: `${data.activeDays} / ${days}`,
      delta: data.prev && trend(data.activeDays, data.prevActive),
    },
  ];
  const current = metrics.find((m) => m.key === metric)!;
  const accent = single?.color ?? colors.text;
  const neutral: Project = { id: -1, name: current.label, color: single?.color ?? colors.muted } as Project;

  const option = (() => {
    if (metric === "avg") return areaOption(colors, data.labels, data.avg, accent, "Avg session");
    if (metric === "days") return stackedOption(colors, data.labels, [neutral], data.activeRows, "count");
    const rows = metric === "time" ? data.time : data.sessions;
    const unit = metric === "time" ? "time" : "count";
    if (single) return stackedOption(colors, data.labels, [single], rows, unit);
    return stackedOption(colors, data.labels, projects, rows, unit);
  })();

  const legend = !single && (metric === "time" || metric === "sessions")
    ? projects.filter((p) => (metric === "time" ? data.time : data.sessions).get(p.id)?.some((v) => v > 0))
    : [];

  return (
    <MetricPanel>
      <MetricPanelToggleGroup aria-label="Metric shown in the chart" onValueChange={setMetric} value={metric}>
        {metrics.map((m) => (
          <MetricPanelItem key={m.key}>
            <MetricPanelToggle value={m.key}>{m.label}</MetricPanelToggle>
            <MetricPanelContent>
              <MetricPanelValue>{m.value}</MetricPanelValue>
              {m.delta && (
                <MetricPanelDelta>
                  <TrendBadge tone={m.delta.tone}>{m.delta.label}</TrendBadge>
                </MetricPanelDelta>
              )}
            </MetricPanelContent>
          </MetricPanelItem>
        ))}
      </MetricPanelToggleGroup>
      <MetricPanelChart aria-label={current.label}>
        <MetricPanelChartHeader>
          <MetricPanelChartTitle>
            {current.label} <span className="font-normal text-muted-foreground">· {rangeLabel}</span>
          </MetricPanelChartTitle>
          {legend.length > 0 && (
            <MetricPanelChartAction className="hidden flex-wrap justify-end gap-x-3 gap-y-1 text-xs text-muted-foreground sm:flex">
              {legend.map((p) => (
                <span className="flex items-center gap-1.5" key={p.id}>
                  <span className="size-2 rounded-full" style={{ backgroundColor: p.color }} />
                  {p.name}
                </span>
              ))}
            </MetricPanelChartAction>
          )}
        </MetricPanelChartHeader>
        {metric === "days" ? (
          <ActivityCalendar color={single?.color ?? "#22c55e"} entries={entries} from={from} now={now} to={now} />
        ) : (
          <EChart className="h-52 @md/metric-panel:h-64" option={option} />
        )}
      </MetricPanelChart>
    </MetricPanel>
  );
}
