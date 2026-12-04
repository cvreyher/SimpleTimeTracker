import {
  MetricPanel,
  MetricPanelChart,
  MetricPanelChartHeader,
  MetricPanelChartTitle,
  MetricPanelContent,
  MetricPanelGrid,
  MetricPanelItem,
  MetricPanelLabel,
  MetricPanelValue,
} from "@/components/metric-panel/components/metric-panel";
import type { Project, ProjectStats } from "@/lib/api";
import { formatDuration, formatRelative } from "@/lib/format";

type ProjectCardProps = {
  project: Project;
  stats: ProjectStats | undefined;
  isRunning: boolean;
};

export function ProjectCard({ project, stats, isRunning }: ProjectCardProps) {
  const max = Math.max(1, ...(stats?.daily.map((d) => d.ms) ?? [0]));

  return (
    <MetricPanel>
      <div className="flex items-center gap-2.5 px-4 pt-3.5 pb-3">
        <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
        <h2 className="truncate font-semibold tracking-tight">{project.name}</h2>
        {isRunning && (
          <span className="text-xs font-medium" style={{ color: project.color }}>
            ● running
          </span>
        )}
      </div>

      <MetricPanelGrid columns={4} variant="tiles">
        <MetricPanelItem>
          <MetricPanelLabel>Today</MetricPanelLabel>
          <MetricPanelContent>
            <MetricPanelValue>{formatDuration(stats?.todayMs ?? 0)}</MetricPanelValue>
          </MetricPanelContent>
        </MetricPanelItem>
        <MetricPanelItem>
          <MetricPanelLabel>This week</MetricPanelLabel>
          <MetricPanelContent>
            <MetricPanelValue>{formatDuration(stats?.weekMs ?? 0)}</MetricPanelValue>
          </MetricPanelContent>
        </MetricPanelItem>
        <MetricPanelItem>
          <MetricPanelLabel>Total</MetricPanelLabel>
          <MetricPanelContent>
            <MetricPanelValue>{formatDuration(stats?.totalMs ?? 0)}</MetricPanelValue>
          </MetricPanelContent>
        </MetricPanelItem>
        <MetricPanelItem>
          <MetricPanelLabel>Sessions</MetricPanelLabel>
          <MetricPanelContent>
            <MetricPanelValue>{stats?.sessions ?? 0}</MetricPanelValue>
            <span className="text-xs text-muted-foreground">
              ⌀ {formatDuration(stats?.avgSessionMs ?? 0)}
            </span>
          </MetricPanelContent>
        </MetricPanelItem>
      </MetricPanelGrid>

      <MetricPanelChart>
        <MetricPanelChartHeader>
          <MetricPanelChartTitle>Last 14 days</MetricPanelChartTitle>
          <span className="text-xs text-muted-foreground">
            {stats?.daysWorked ?? 0} days worked · last {formatRelative(stats?.lastWorkedAt ?? null)}
          </span>
        </MetricPanelChartHeader>
        <div className="flex h-20 items-end gap-1">
          {(stats?.daily ?? []).map((d) => (
            <div
              className="flex-1 rounded-sm bg-muted"
              key={d.date}
              style={{
                height: `${Math.max(4, (d.ms / max) * 100)}%`,
                backgroundColor: d.ms ? project.color : undefined,
              }}
              title={`${d.date}: ${formatDuration(d.ms)}`}
            />
          ))}
        </div>
      </MetricPanelChart>
    </MetricPanel>
  );
}
