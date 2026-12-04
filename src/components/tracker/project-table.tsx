import { PlayIcon, StopIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { CSSProperties } from "react";
import { Link } from "react-router";

import { Button } from "@/components/button/components/button";
import { StatusBadge } from "@/components/status-badge/components/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/table/components/table";
import type { Entry, Project, ProjectStats } from "@/lib/api";
import { formatClock, formatDuration, formatRelative } from "@/lib/format";

import { ProjectMenu } from "./project-menu";

/** Makes the Notra button take the project's color. */
function colorVars(color: string) {
  return {
    "--primary": color,
    "--color-primary": color,
    "--primary-foreground": "#fff",
    "--color-primary-foreground": "#fff",
  } as CSSProperties;
}

type ProjectTableProps = {
  projects: Project[];
  stats: ProjectStats[];
  running: Entry | null;
  now: number;
  onStart: (p: Project) => void;
  onStop: () => void;
  onEdit: (p: Project, name: string, color: string) => Promise<void>;
  onDelete: (p: Project) => void;
};

export function ProjectTable({ projects, stats, running, now, onStart, onStop, onEdit, onDelete }: ProjectTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Project</TableHead>
          <TableHead className="text-right">Today</TableHead>
          <TableHead className="hidden text-right sm:table-cell">This week</TableHead>
          <TableHead className="hidden text-right md:table-cell">Total</TableHead>
          <TableHead className="w-0">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {projects.map((p) => {
          const s = stats.find((x) => x.projectId === p.id);
          const isRunning = running?.projectId === p.id;
          return (
            <TableRow key={p.id}>
              <TableCell className="h-14">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: p.color,
                      boxShadow: isRunning ? `0 0 0 4px color-mix(in oklab, ${p.color}, transparent 75%)` : undefined,
                    }}
                  />
                  <div className="min-w-0">
                    <Link
                      className="block truncate font-medium underline-offset-4 hover:underline"
                      to={`/projects/${p.id}`}
                    >
                      {p.name}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {s?.lastWorkedAt ? `Last worked ${formatRelative(s.lastWorkedAt)}` : "Not started yet"}
                    </div>
                  </div>
                  {isRunning && running && (
                    <StatusBadge
                      appearance={{ variant: "success" }}
                      className="font-mono"
                      label={formatClock(now - running.startAt)}
                    />
                  )}
                </div>
              </TableCell>
              <TableCell className="text-right">{formatDuration(s?.todayMs ?? 0)}</TableCell>
              <TableCell className="hidden text-right text-muted-foreground sm:table-cell">
                {formatDuration(s?.weekMs ?? 0)}
              </TableCell>
              <TableCell className="hidden text-right text-muted-foreground md:table-cell">
                {formatDuration(s?.totalMs ?? 0)}
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <ProjectMenu
                    onDelete={() => onDelete(p)}
                    onEdit={(name, color) => onEdit(p, name, color)}
                    project={p}
                  />
                  {isRunning ? (
                    <Button className="min-w-20" onClick={onStop} size="sm" variant="destructive">
                      <HugeiconsIcon icon={StopIcon} strokeWidth={2} />
                      Stop
                    </Button>
                  ) : (
                    <Button className="min-w-20" onClick={() => onStart(p)} size="sm" style={colorVars(p.color)}>
                      <HugeiconsIcon icon={PlayIcon} strokeWidth={2} />
                      Start
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
