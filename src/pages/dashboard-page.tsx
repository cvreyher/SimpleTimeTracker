import { PlusSignIcon, StopIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMemo } from "react";
import { Link } from "react-router";

import { Alert, AlertDescription, AlertTitle } from "@/components/alert/components/alert";
import { Button } from "@/components/button/components/button";
import { InstrumentGrid } from "@/components/card/components/instrument-grid";
import { InstrumentEmpty, InstrumentModule } from "@/components/card/components/instrument-module";
import { EChart, useChartColors } from "@/components/charts/echart";
import { donutOption } from "@/components/charts/options";
import { ActivityPanel } from "@/components/tracker/activity-panel";
import { ProjectDialog } from "@/components/tracker/project-dialog";
import { ProjectTable } from "@/components/tracker/project-table";
import { Heading, Text } from "@/components/typography/components/typography";
import { useTrackerContext } from "@/hooks/tracker-context";
import { useMinute, useNow } from "@/hooks/use-tracker";
import { addDays, entryMs, overlapMs, startOfDay, startOfWeek, streak } from "@/lib/analytics";
import { formatClock, formatDuration, PROJECT_COLORS } from "@/lib/format";

const longDate = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" });

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });
const dayFormat = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" });

function relDay(t: number, now: number) {
  const day = startOfDay(t);
  if (day === startOfDay(now)) return timeFormat.format(t);
  if (day === addDays(startOfDay(now), -1)) return "Yesterday";
  return dayFormat.format(t);
}

function greeting(hour: number) {
  if (hour < 5) return "Working late";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardPage() {
  const t = useTrackerContext();
  const now = useNow(t.running !== null);
  const minute = useMinute(t.running !== null);
  const colors = useChartColors();
  const runningProject = t.running ? t.projects.find((p) => p.id === t.running!.projectId) : undefined;
  const nextColor = PROJECT_COLORS[t.projects.length % PROJECT_COLORS.length];
  const from = addDays(startOfDay(minute), -13);

  const week = useMemo(() => {
    const start = startOfWeek(minute);
    const share = t.projects
      .map((p) => ({
        name: p.name,
        color: p.color,
        value: overlapMs(
          t.entries.filter((e) => e.projectId === p.id),
          start,
          minute + 1,
          minute,
        ),
      }))
      .filter((i) => i.value > 0)
      .sort((a, b) => b.value - a.value);
    return {
      share,
      totalMs: share.reduce((a, i) => a + i.value, 0),
      todayMs: overlapMs(t.entries, startOfDay(minute), minute + 1, minute),
      streak: streak(t.entries, minute),
    };
  }, [t.entries, t.projects, minute]);

  const recent = useMemo(() => [...t.entries].sort((a, b) => b.startAt - a.startAt).slice(0, 6), [t.entries]);

  const newProject = (label: string, size: "sm" | "xs" = "sm") => (
    <ProjectDialog
      initialColor={nextColor}
      onSubmit={t.createProject}
      submitLabel="Create"
      title="New project"
      trigger={
        <Button size={size} variant="outline">
          <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
          {label}
        </Button>
      }
    />
  );

  return (
    <div className="grid gap-6">
      <header className="flex items-end justify-between gap-4">
        <div className="grid gap-1">
          <Text size="sm" tone="muted">
            {longDate.format(now)}
          </Text>
          <Heading render={<h1 />} size="title">
            {greeting(new Date(now).getHours())}
          </Heading>
        </div>
        {t.projects.length > 0 && newProject("New project")}
      </header>

      {t.projects.length === 0 ? (
        <Alert action={newProject("Create project", "xs")} variant="info">
          <AlertTitle>Welcome to Simple Time Tracker</AlertTitle>
          <AlertDescription>Create your first project, then press start to track time.</AlertDescription>
        </Alert>
      ) : runningProject && t.running ? (
        <Alert
          action={
            <Button onClick={() => void t.stop()} size="xs" variant="outline">
              <HugeiconsIcon icon={StopIcon} strokeWidth={2} />
              Stop
            </Button>
          }
          variant="success"
        >
          <AlertTitle>
            <Link className="underline-offset-4 hover:underline" to={`/projects/${runningProject.id}`}>
              {runningProject.name}
            </Link>{" "}
            is running
          </AlertTitle>
          <AlertDescription className="font-mono tabular-nums">{formatClock(now - t.running.startAt)}</AlertDescription>
        </Alert>
      ) : week.todayMs === 0 ? (
        <Alert variant="default">
          <AlertTitle>Nothing tracked yet today</AlertTitle>
          <AlertDescription>
            {week.streak > 0
              ? `Start a project to keep your ${week.streak}-day streak going.`
              : "Pick a project below to get going."}
          </AlertDescription>
        </Alert>
      ) : null}

      {t.projects.length > 0 && (
        <>
          <ActivityPanel days={14} entries={t.entries} from={from} now={minute} projects={t.projects} rangeLabel="Last 14 days" />

          <ProjectTable
            now={now}
            onDelete={(p) => {
              if (confirm(`Delete "${p.name}" and all its time entries?`)) void t.deleteProject(p);
            }}
            onEdit={(p, name, color) => t.updateProject(p.id, name, color)}
            onStart={(p) => void t.start(p)}
            onStop={() => void t.stop()}
            projects={t.projects}
            running={t.running}
            stats={t.stats}
          />

          <InstrumentGrid className="md:grid-cols-2">
            <InstrumentModule
              eyebrow="This week"
              hint="Share of this week's time per project."
              readout={formatDuration(week.totalMs)}
              variant="table"
            >
              {week.share.length ? (
                <div className="grid grid-cols-[8rem_1fr] items-center gap-4">
                  <EChart className="h-32" option={donutOption(colors, week.share)} />
                  <ul className="divide-y text-sm">
                    {week.share.map((i) => (
                      <li className="flex items-center gap-2 py-2 first:pt-0 last:pb-0" key={i.name}>
                        <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: i.color }} />
                        <span className="min-w-0 flex-1 truncate font-medium">{i.name}</span>
                        <span className="text-muted-foreground tabular-nums">{formatDuration(i.value)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <InstrumentEmpty className="min-h-32" message="No time this week" />
              )}
            </InstrumentModule>

            <InstrumentModule
              action={
                <Button render={<Link to="/history" />} size="xs" variant="ghost-muted">
                  View all
                </Button>
              }
              eyebrow="Recent sessions"
              variant="table"
            >
              {recent.length ? (
                <ul className="divide-y text-sm">
                  {recent.map((e) => {
                    const p = t.projects.find((x) => x.id === e.projectId);
                    return (
                      <li className="flex items-center gap-2 py-2 first:pt-0 last:pb-0" key={e.id}>
                        <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: p?.color }} />
                        <span className="min-w-0 flex-1 truncate font-medium">{p?.name ?? "Deleted project"}</span>
                        <span className="text-muted-foreground tabular-nums">{relDay(e.startAt, minute)}</span>
                        <span className="w-14 text-right tabular-nums">{formatDuration(entryMs(e, now))}</span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <InstrumentEmpty className="min-h-32" message="No sessions yet" />
              )}
            </InstrumentModule>
          </InstrumentGrid>
        </>
      )}
    </div>
  );
}
