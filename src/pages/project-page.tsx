import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMemo } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";

import { Alert, AlertDescription, AlertTitle } from "@/components/alert/components/alert";
import { Button } from "@/components/button/components/button";
import { InstrumentGrid } from "@/components/card/components/instrument-grid";
import { InstrumentModule } from "@/components/card/components/instrument-module";
import { EChart, useChartColors } from "@/components/charts/echart";
import { ActivityCalendar } from "@/components/charts/activity-calendar";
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
import { EntryList } from "@/components/tracker/entry-list";
import { ProjectHero } from "@/components/tracker/project-hero";
import { ProjectMenu } from "@/components/tracker/project-menu";
import { useTrackerContext } from "@/hooks/tracker-context";
import { useMinute, useNow } from "@/hooks/use-tracker";
import { addDays, byHour, byWeekday, entryMs, startOfDay, streak } from "@/lib/analytics";
import { formatDuration } from "@/lib/format";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0"));
const fullDate = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });

export function ProjectPage() {
  const { id } = useParams();
  const t = useTrackerContext();
  const navigate = useNavigate();
  const now = useNow(t.running !== null);
  const minute = useMinute(t.running !== null);
  const colors = useChartColors();
  const project = t.projects.find((p) => p.id === Number(id));
  const stats = t.stats.find((s) => s.projectId === project?.id);

  const own = useMemo(() => t.entries.filter((e) => e.projectId === project?.id), [t.entries, project?.id]);

  const data = useMemo(() => {
    const hours = byHour(own, minute);
    const weekdays = byWeekday(own, minute);
    const peakHour = hours.indexOf(Math.max(...hours));
    const peakDay = weekdays.indexOf(Math.max(...weekdays));
    return {
      hours,
      weekdays,
      peakHour,
      peakDay,
      streak: streak(own, minute),
      longest: own.reduce((a, e) => Math.max(a, entryMs(e, minute)), 0),
      first: own.reduce((a, e) => Math.min(a, e.startAt), Infinity),
    };
  }, [own, minute]);

  if (!project) return <Navigate replace to="/" />;

  const isRunning = t.running?.projectId === project.id;

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between gap-2">
        <Button render={<Link to="/" />} size="sm" variant="ghost-muted">
          <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
          Dashboard
        </Button>
        <ProjectMenu
          onDelete={() => {
            if (!confirm(`Delete "${project.name}" and all its time entries?`)) return;
            void t.deleteProject(project).then(() => navigate("/"));
          }}
          onEdit={(name, color) => t.updateProject(project.id, name, color)}
          project={project}
        />
      </div>

      <MetricPanel>
        <div className="pt-0.5">
          <ProjectHero
            onStart={() => void t.start(project)}
            onStop={() => void t.stop()}
            project={project}
            runningMs={isRunning && t.running ? now - t.running.startAt : null}
            stats={stats}
          />
        </div>
        <MetricPanelGrid columns={4}>
          <MetricPanelItem>
            <MetricPanelLabel>Total</MetricPanelLabel>
            <MetricPanelContent>
              <MetricPanelValue>{formatDuration(stats?.totalMs ?? 0)}</MetricPanelValue>
            </MetricPanelContent>
          </MetricPanelItem>
          <MetricPanelItem>
            <MetricPanelLabel>Streak</MetricPanelLabel>
            <MetricPanelContent>
              <MetricPanelValue>
                {data.streak} {data.streak === 1 ? "day" : "days"}
              </MetricPanelValue>
            </MetricPanelContent>
          </MetricPanelItem>
          <MetricPanelItem>
            <MetricPanelLabel>Longest session</MetricPanelLabel>
            <MetricPanelContent>
              <MetricPanelValue>{formatDuration(data.longest)}</MetricPanelValue>
            </MetricPanelContent>
          </MetricPanelItem>
          <MetricPanelItem>
            <MetricPanelLabel>Tracking since</MetricPanelLabel>
            <MetricPanelContent>
              <MetricPanelValue muted={!Number.isFinite(data.first)}>
                {Number.isFinite(data.first) ? fullDate.format(data.first) : "—"}
              </MetricPanelValue>
            </MetricPanelContent>
          </MetricPanelItem>
        </MetricPanelGrid>
      </MetricPanel>

      {own.length === 0 ? (
        <Alert variant="info">
          <AlertTitle>No sessions yet</AlertTitle>
          <AlertDescription>Press start above and the charts fill in as you work.</AlertDescription>
        </Alert>
      ) : (
        <>
          <ActivityPanel
            days={30}
            entries={own}
            from={addDays(startOfDay(minute), -29)}
            now={minute}
            projects={t.projects}
            rangeLabel="Last 30 days"
            single={project}
          />

          <InstrumentModule eyebrow="Activity" readout="Past 12 months" variant="table">
            <ActivityCalendar
              color={project.color}
              entries={own}
              from={addDays(startOfDay(minute), -364)}
              maxCell={16}
              now={minute}
              to={minute}
            />
          </InstrumentModule>

          <InstrumentGrid className="md:grid-cols-2">
            <InstrumentModule eyebrow="Time of day" readout={`Peak ${HOURS[data.peakHour]}:00`} variant="table">
              <EChart className="h-44" option={barsOption(colors, HOURS, data.hours, project.color, project.name)} />
            </InstrumentModule>
            <InstrumentModule eyebrow="Weekdays" readout={`Most on ${WEEKDAYS[data.peakDay]}`} variant="table">
              <EChart className="h-44" option={barsOption(colors, WEEKDAYS, data.weekdays, project.color, project.name)} />
            </InstrumentModule>
          </InstrumentGrid>

          <EntryList entries={own} hideProject onDelete={t.deleteEntry} projects={t.projects} />
        </>
      )}
    </div>
  );
}
