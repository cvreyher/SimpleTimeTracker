import { Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/button/components/button";
import { useTrackerContext } from "@/hooks/tracker-context";
import { api, type Entry } from "@/lib/api";
import { formatDuration } from "@/lib/format";

const dayFormat = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" });
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });

export function HistoryPage() {
  const { projects, running, stats } = useTrackerContext();
  const [entries, setEntries] = useState<Entry[]>([]);

  // Reload whenever the tracker state changes (start/stop/delete).
  useEffect(() => {
    void api.entries().then(setEntries);
  }, [running, stats]);

  const byDay = useMemo(() => {
    const groups = new Map<string, Entry[]>();
    for (const e of entries) {
      const key = dayFormat.format(e.startAt);
      groups.set(key, [...(groups.get(key) ?? []), e]);
    }
    return [...groups];
  }, [entries]);

  async function remove(id: number) {
    try {
      await api.deleteEntry(id);
      setEntries((list) => list.filter((e) => e.id !== id));
      toast.success("Entry deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  if (entries.length === 0) {
    return <p className="pt-12 text-center text-sm text-muted-foreground">No time tracked yet.</p>;
  }

  return (
    <div className="grid gap-6">
      {byDay.map(([day, list]) => (
        <section className="rounded-2xl border border-shell-border bg-shell px-0.5 pb-0.5" key={day}>
          <div className="flex items-center justify-between px-3.5 py-2.5 text-sm">
            <h2 className="font-semibold">{day}</h2>
            <span className="text-muted-foreground tabular-nums">
              {formatDuration(list.reduce((a, e) => a + ((e.endAt ?? Date.now()) - e.startAt), 0))}
            </span>
          </div>
          <ul className="divide-y divide-border rounded-[13px] border border-table-card-border bg-table-card shadow-table-card">
            {list.map((e) => {
              const p = projects.find((x) => x.id === e.projectId);
              return (
                <li className="group/entry flex items-center gap-3 px-3.5 py-2.5 text-sm" key={e.id}>
                  <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: p?.color }} />
                  <span className="min-w-0 flex-1 truncate font-medium">{p?.name ?? "Deleted project"}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {timeFormat.format(e.startAt)} – {e.endAt ? timeFormat.format(e.endAt) : "now"}
                  </span>
                  <span className="w-16 text-right font-medium tabular-nums">
                    {formatDuration((e.endAt ?? Date.now()) - e.startAt)}
                  </span>
                  <Button
                    aria-label="Delete entry"
                    className="opacity-0 group-hover/entry:opacity-100 focus-visible:opacity-100"
                    disabled={!e.endAt}
                    onClick={() => void remove(e.id)}
                    size="icon-xs"
                    variant="ghost-muted"
                  >
                    <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
