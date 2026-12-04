import { Delete02Icon, PencilEdit02Icon, PlayIcon, StopIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { CSSProperties } from "react";
import { Link } from "react-router";

import { Button } from "@/components/button/components/button";
import type { Project } from "@/lib/api";
import { formatClock, formatDuration } from "@/lib/format";

import { ProjectDialog } from "./project-dialog";

type ProjectRowProps = {
  project: Project;
  todayMs: number;
  /** Elapsed ms of the running session, when this project is running. */
  runningMs: number | null;
  onStart: () => void;
  onStop: () => void;
  onEdit: (name: string, color: string) => Promise<void>;
  onDelete: () => void;
};

/** Makes the Notra button take the project's color. */
function colorVars(color: string) {
  return {
    "--primary": color,
    "--color-primary": color,
    "--primary-foreground": "#fff",
    "--color-primary-foreground": "#fff",
  } as CSSProperties;
}

export function ProjectRow({
  project,
  todayMs,
  runningMs,
  onStart,
  onStop,
  onEdit,
  onDelete,
}: ProjectRowProps) {
  const isRunning = runningMs !== null;

  return (
    <div
      className="group/row flex items-center gap-3 rounded-[13px] border border-table-card-border bg-table-card p-3 pl-4 shadow-table-card transition-colors"
      style={isRunning ? { borderColor: project.color } : undefined}
    >
      <span
        className="size-3 shrink-0 rounded-full"
        style={{
          backgroundColor: project.color,
          boxShadow: isRunning
            ? `0 0 0 4px color-mix(in oklab, ${project.color}, transparent 75%)`
            : undefined,
        }}
      />
      <div className="min-w-0 flex-1">
        <Link
          className="block truncate font-semibold tracking-tight underline-offset-4 outline-none hover:underline focus-visible:underline"
          to={`/projects/${project.id}`}
        >
          {project.name}
        </Link>
        <div className="text-xs text-muted-foreground tabular-nums">
          {isRunning ? (
            <span className="font-mono text-foreground">{formatClock(runningMs)}</span>
          ) : (
            <>Today {formatDuration(todayMs)}</>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover/row:opacity-100 focus-within:opacity-100">
        <ProjectDialog
          initialColor={project.color}
          initialName={project.name}
          onSubmit={onEdit}
          submitLabel="Save"
          title="Edit project"
          trigger={
            <Button aria-label="Edit project" size="icon-sm" variant="ghost-muted">
              <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} />
            </Button>
          }
        />
        <Button aria-label="Delete project" onClick={onDelete} size="icon-sm" variant="ghost-muted">
          <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
        </Button>
      </div>

      {isRunning ? (
        <Button className="min-w-24" onClick={onStop} size="lg" variant="destructive">
          <HugeiconsIcon icon={StopIcon} strokeWidth={2} />
          Stop
        </Button>
      ) : (
        <Button className="min-w-24" onClick={onStart} size="lg" style={colorVars(project.color)}>
          <HugeiconsIcon icon={PlayIcon} strokeWidth={2} />
          Start
        </Button>
      )}
    </div>
  );
}
