import { useMemo } from "react";
import { Link } from "react-router";

import { Alert, AlertDescription, AlertTitle } from "@/components/alert/components/alert";
import { InstrumentGrid } from "@/components/card/components/instrument-grid";
import { InstrumentModule } from "@/components/card/components/instrument-module";
import { ActivityCalendar } from "@/components/charts/activity-calendar";
import { EChart, useChartColors } from "@/components/charts/echart";
import { barsOption } from "@/components/charts/options";
import {
  MetricPanel,
  MetricPanelContent,
  MetricPanelGrid,
  MetricPanelItem,
  MetricPanelLabel,
  MetricPanelValue,
} from "@/components/metric-panel/components/metric-panel";
import { ActivityPanel } from "@/components/tracker/activity-panel";
import { useTrackerContext } from "@/hooks/tracker-context";
import { useMinute, useNow } from "@/hooks/use-tracker";
import { addDays, byHour, byWeekday, startOfDay } from "@/lib/analytics";
import { formatDuration } from "@/lib/format";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0"));

export function StatsPage() {
  const t = useTrackerContext();
  const now = useNow(t.running !== null);
  const minute = useMinute(t.running !== null);
  const colors = useChartColors();
  const entries = t.entries;

  const totals = useMemo(() => {
    const sum = (key: "todayMs" | "weekMs" | "totalMs" | "sessions") => t.stats.reduce((a, s) => a + s[key], 0);
    const sessions = sum("sessions");
    return {
      today: sum("todayMs"),
      week: sum("weekMs"),
      total: sum("totalMs"),
      sessions,
      avg: sessions ? sum("totalMs") / sessions : 0,
    };
  }, [t.stats]);

  const patterns = useMemo(() => {
    const hours = byHour(entries, minute);
    const weekdays = byWeekday(entries, minute);
    return {
      hours,
      weekdays,
      peakHour: hours.indexOf(Math.max(...hours)),
      peakDay: weekdays.indexOf(Math.max(...weekdays)),
    };
  }, [entries, minute]);

  if (t.projects.length === 0) {
    return (
      <Alert variant="info">
        <AlertTitle>No projects yet</AlertTitle>
        <AlertDescription>Create a project on the dashboard and its statistics show up here.</AlertDescription>
      </Alert>
    );
  }


  return (
    <div className="grid gap-6">
      <MetricPanel>
        <MetricPanelGrid
          className="grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] @xs/metric-panel:grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] @3xl/metric-panel:grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))]"
          variant="tiles"
        >
          {t.projects.map((p) => {
            const s = t.stats.find((x) => x.projectId === p.id);
            const isRunning = t.running?.projectId === p.id;
            return (
              <MetricPanelItem
                className="p-3 hover:border-table-card-border hover:bg-table-card hover:text-foreground hover:shadow-table-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                key={p.id}
                render={<Link to={`/projects/${p.id}`} />}
              >
                <MetricPanelLabel className="flex max-w-full min-w-0 items-center gap-2">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{
                      backgroundColor: p.color,
                      boxShadow: isRunning ? `0 0 0 3px color-mix(in oklab, ${p.color}, transparent 70%)` : undefined,
                    }}
                  />
                  <span className="truncate">{p.name}</span>
                </MetricPanelLabel>
                <MetricPanelContent>
                  <MetricPanelValue className="text-xl">{formatDuration(s?.totalMs ?? 0)}</MetricPanelValue>
                </MetricPanelContent>
              </MetricPanelItem>
            );
          })}
        </MetricPanelGrid>
      </MetricPanel>

      <MetricPanel>
          <MetricPanelGrid columns={4}>
            <MetricPanelItem>
              <MetricPanelLabel>Today</MetricPanelLabel>
              <MetricPanelContent>
                <MetricPanelValue>{formatDuration(totals.today)}</MetricPanelValue>
              </MetricPanelContent>
            </MetricPanelItem>
            <MetricPanelItem>
              <MetricPanelLabel>This week</MetricPanelLabel>
              <MetricPanelContent>
                <MetricPanelValue>{formatDuration(totals.week)}</MetricPanelValue>
              </MetricPanelContent>
            </MetricPanelItem>
            <MetricPanelItem>
              <MetricPanelLabel>All time</MetricPanelLabel>
              <MetricPanelContent>
                <MetricPanelValue>{formatDuration(totals.total)}</MetricPanelValue>
              </MetricPanelContent>
            </MetricPanelItem>
            <MetricPanelItem>
              <MetricPanelLabel>Sessions</MetricPanelLabel>
              <MetricPanelContent>
                <MetricPanelValue>{totals.sessions}</MetricPanelValue>
                <span className="text-xs text-muted-foreground">⌀ {formatDuration(totals.avg)}</span>
              </MetricPanelContent>
            </MetricPanelItem>
          </MetricPanelGrid>
      </MetricPanel>

      {entries.length === 0 ? (
        <Alert>
          <AlertTitle>No sessions yet</AlertTitle>
          <AlertDescription>Start a project and the charts fill in as you work.</AlertDescription>
        </Alert>
      ) : (
        <>
          <ActivityPanel
            days={30}
            entries={entries}
            from={addDays(startOfDay(minute), -29)}
            now={minute}
            projects={t.projects}
            rangeLabel="Last 30 days"
          />

          <InstrumentModule eyebrow="Activity" readout="Past 12 months" variant="table">
            <ActivityCalendar
              color="#22c55e"
              entries={entries}
              from={addDays(startOfDay(minute), -364)}
              maxCell={16}
              now={now}
              to={minute}
            />
          </InstrumentModule>

          <InstrumentGrid className="md:grid-cols-2">
            <InstrumentModule eyebrow="Time of day" readout={`Peak ${HOURS[patterns.peakHour]}:00`} variant="table">
              <EChart className="h-44" option={barsOption(colors, HOURS, patterns.hours, colors.text, "Time")} />
            </InstrumentModule>
            <InstrumentModule eyebrow="Weekdays" readout={`Most on ${WEEKDAYS[patterns.peakDay]}`} variant="table">
              <EChart className="h-44" option={barsOption(colors, WEEKDAYS, patterns.weekdays, colors.text, "Time")} />
            </InstrumentModule>
          </InstrumentGrid>
        </>
      )}
    </div>
  );
}
