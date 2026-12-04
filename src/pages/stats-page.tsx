import {
  MetricPanel,
  MetricPanelContent,
  MetricPanelGrid,
  MetricPanelItem,
  MetricPanelLabel,
  MetricPanelValue,
} from "@/components/metric-panel/components/metric-panel";
import { ProjectCard } from "@/components/tracker/project-card";
import { useTrackerContext } from "@/hooks/tracker-context";
import { useNow } from "@/hooks/use-tracker";
import { formatDuration } from "@/lib/format";

export function StatsPage() {
  const { projects, stats, running, start, stop } = useTrackerContext();
  const now = useNow(running !== null);
  const sum = (key: "todayMs" | "weekMs" | "totalMs") => stats.reduce((a, s) => a + s[key], 0);
  const sessions = stats.reduce((a, s) => a + s.sessions, 0);

  return (
    <div className="grid gap-6">
      <MetricPanel>
        <MetricPanelGrid columns={4}>
          <MetricPanelItem>
            <MetricPanelLabel>Today</MetricPanelLabel>
            <MetricPanelContent>
              <MetricPanelValue>{formatDuration(sum("todayMs"))}</MetricPanelValue>
            </MetricPanelContent>
          </MetricPanelItem>
          <MetricPanelItem>
            <MetricPanelLabel>This week</MetricPanelLabel>
            <MetricPanelContent>
              <MetricPanelValue>{formatDuration(sum("weekMs"))}</MetricPanelValue>
            </MetricPanelContent>
          </MetricPanelItem>
          <MetricPanelItem>
            <MetricPanelLabel>All time</MetricPanelLabel>
            <MetricPanelContent>
              <MetricPanelValue>{formatDuration(sum("totalMs"))}</MetricPanelValue>
            </MetricPanelContent>
          </MetricPanelItem>
          <MetricPanelItem>
            <MetricPanelLabel>Sessions</MetricPanelLabel>
            <MetricPanelContent>
              <MetricPanelValue>{sessions}</MetricPanelValue>
            </MetricPanelContent>
          </MetricPanelItem>
        </MetricPanelGrid>
      </MetricPanel>

      {projects.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">No projects yet.</p>
      ) : (
        projects.map((p) => (
          <ProjectCard
            key={p.id}
            onStart={() => void start(p)}
            onStop={() => void stop()}
            project={p}
            runningMs={running?.projectId === p.id ? now - running.startAt : null}
            stats={stats.find((s) => s.projectId === p.id)}
          />
        ))
      )}
    </div>
  );
}
