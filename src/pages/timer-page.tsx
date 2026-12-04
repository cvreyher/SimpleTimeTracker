import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/button/components/button";
import { ProjectDialog } from "@/components/tracker/project-dialog";
import { ProjectRow } from "@/components/tracker/project-row";
import { useTrackerContext } from "@/hooks/tracker-context";
import { useNow } from "@/hooks/use-tracker";
import { formatClock, PROJECT_COLORS } from "@/lib/format";

export function TimerPage() {
  const t = useTrackerContext();
  const now = useNow(t.running !== null);
  const runningProject = t.running ? t.projects.find((p) => p.id === t.running!.projectId) : undefined;
  const nextColor = PROJECT_COLORS[t.projects.length % PROJECT_COLORS.length];

  const addButton = (
    <Button variant="outline">
      <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
      New project
    </Button>
  );

  return (
    <div className="grid gap-6">
      <section className="flex flex-col items-center gap-1 rounded-2xl border border-shell-border bg-shell px-6 py-8 text-center">
        <span className="text-sm font-medium text-muted-foreground">
          {runningProject ? runningProject.name : "Nothing running"}
        </span>
        <span
          className="font-mono text-5xl font-semibold tracking-tight tabular-nums"
          style={{ color: runningProject?.color }}
        >
          {formatClock(t.running ? now - t.running.startAt : 0)}
        </span>
      </section>

      <section className="grid gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted-foreground">Projects</h2>
          <ProjectDialog
            initialColor={nextColor}
            onSubmit={t.createProject}
            submitLabel="Create"
            title="New project"
            trigger={addButton}
          />
        </div>

        {t.projects.length === 0 ? (
          <p className="rounded-[13px] border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Create your first project to start tracking.
          </p>
        ) : (
          t.projects.map((p) => (
            <ProjectRow
              key={p.id}
              onDelete={() => {
                if (confirm(`Delete "${p.name}" and all its time entries?`)) void t.deleteProject(p);
              }}
              onEdit={(name, color) => t.updateProject(p.id, name, color)}
              onStart={() => void t.start(p)}
              onStop={() => void t.stop()}
              project={p}
              runningMs={t.running?.projectId === p.id ? now - t.running.startAt : null}
              todayMs={t.stats.find((s) => s.projectId === p.id)?.todayMs ?? 0}
            />
          ))
        )}
      </section>
    </div>
  );
}
