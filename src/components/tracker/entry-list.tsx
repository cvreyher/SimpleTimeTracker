import { Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMemo, useState } from "react";
import { Link } from "react-router";

import { Button } from "@/components/button/components/button";
import { StatusBadge } from "@/components/status-badge/components/status-badge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/table/components/table";
import { useNow } from "@/hooks/use-tracker";
import { entryMs, startOfDay } from "@/lib/analytics";
import type { Entry, Project } from "@/lib/api";
import { formatDuration } from "@/lib/format";

const dayFormat = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short" });
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });
const PAGE = 50;

function dayLabel(day: number, now: number) {
  const today = startOfDay(now);
  if (day === today) return "Today";
  if (day === startOfDay(today - 1)) return "Yesterday";
  return dayFormat.format(day);
}

type EntryListProps = {
  entries: Entry[];
  projects: Project[];
  onDelete: (id: number) => Promise<void> | void;
  /** On a project page the project column is redundant. */
  hideProject?: boolean;
};

export function EntryList({ entries, projects, onDelete, hideProject = false }: EntryListProps) {
  const now = useNow(entries.some((e) => e.endAt === null));
  const [limit, setLimit] = useState(PAGE);
  const sorted = useMemo(() => [...entries].sort((a, b) => b.startAt - a.startAt), [entries]);
  const projectById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);
  const shown = sorted.slice(0, limit);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Day</TableHead>
          {!hideProject && <TableHead>Project</TableHead>}
          <TableHead>Time</TableHead>
          <TableHead className="text-right">Duration</TableHead>
          <TableHead className="w-0">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {shown.map((e, i) => {
          const p = projectById.get(e.projectId);
          const day = startOfDay(e.startAt);
          const firstOfDay = i === 0 || startOfDay(shown[i - 1].startAt) !== day;
          return (
            <TableRow className="group/entry" key={e.id}>
              <TableCell className={firstOfDay ? "font-medium" : "text-transparent select-none"}>
                {dayLabel(day, now)}
              </TableCell>
              {!hideProject && (
                <TableCell>
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: p?.color }} />
                    {p ? (
                      <Link className="truncate underline-offset-4 hover:underline" to={`/projects/${p.id}`}>
                        {p.name}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">Deleted project</span>
                    )}
                  </div>
                </TableCell>
              )}
              <TableCell className="text-muted-foreground">
                <div className="flex items-center gap-2">
                  {timeFormat.format(e.startAt)} – {e.endAt ? timeFormat.format(e.endAt) : "now"}
                  {!e.endAt && <StatusBadge appearance={{ variant: "success" }} label="Running" />}
                </div>
              </TableCell>
              <TableCell className="text-right font-medium">{formatDuration(entryMs(e, now))}</TableCell>
              <TableCell>
                <Button
                  aria-label="Delete entry"
                  className="opacity-0 group-hover/entry:opacity-100 focus-visible:opacity-100"
                  disabled={!e.endAt}
                  onClick={() => {
                    if (confirm("Delete this entry?")) void onDelete(e.id);
                  }}
                  size="icon-xs"
                  variant="ghost-muted"
                >
                  <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
      {sorted.length > limit && (
        <TableCaption>
          <Button onClick={() => setLimit((l) => l + PAGE)} size="sm" variant="outline">
            Show more ({sorted.length - limit} left)
          </Button>
        </TableCaption>
      )}
    </Table>
  );
}
