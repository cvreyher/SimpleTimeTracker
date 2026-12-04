import { Calendar01Icon, Calendar03Icon, Calendar04Icon, InfinityIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMemo } from "react";
import { useSearchParams } from "react-router";

import { Alert, AlertDescription, AlertTitle } from "@/components/alert/components/alert";
import { IconTabs, IconTabsList, IconTabsTrigger } from "@/components/icon-tabs/components/icon-tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select/components/select";
import { ActivityPanel } from "@/components/tracker/activity-panel";
import { EntryList } from "@/components/tracker/entry-list";
import { useTrackerContext } from "@/hooks/tracker-context";
import { useMinute } from "@/hooks/use-tracker";
import { addDays, entryEnd, startOfDay, startOfWeek } from "@/lib/analytics";

const RANGES = {
  week: { label: "Week", long: "This week", icon: Calendar01Icon },
  month: { label: "30 days", long: "Last 30 days", icon: Calendar03Icon },
  year: { label: "Year", long: "Last 12 months", icon: Calendar04Icon },
  all: { label: "All", long: "All time", icon: InfinityIcon },
} as const;

type Range = keyof typeof RANGES;


function rangeStart(range: Range, now: number, firstEntry: number) {
  const today = startOfDay(now);
  if (range === "week") return startOfWeek(now);
  if (range === "month") return addDays(today, -29);
  if (range === "year") return addDays(today, -364);
  return startOfDay(Math.min(firstEntry, now));
}

export function HistoryPage() {
  const t = useTrackerContext();
  const minute = useMinute(t.running !== null);
  const [params, setParams] = useSearchParams();
  const range = (params.get("range") as Range) in RANGES ? (params.get("range") as Range) : "week";
  const projectFilter = params.get("project") ?? "all";

  function update(key: string, value: string, fallback: string) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === fallback) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );
  }

  const data = useMemo(() => {
    const filtered =
      projectFilter === "all" ? t.entries : t.entries.filter((e) => e.projectId === Number(projectFilter));
    const firstEntry = filtered.reduce((a, e) => Math.min(a, e.startAt), minute);
    const from = rangeStart(range, minute, firstEntry);
    const days = Math.max(1, Math.round((startOfDay(minute) - from) / 86_400_000) + 1);
    return { filtered, from, days, inRange: filtered.filter((e) => entryEnd(e, minute) > from) };
  }, [t.entries, range, projectFilter, minute]);

  const single = t.projects.find((p) => String(p.id) === projectFilter);

  const projectItems = [
    { value: "all", label: "All projects" },
    ...t.projects.map((p) => ({ value: String(p.id), label: p.name })),
  ];

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <IconTabs onValueChange={(v) => update("range", v as string, "week")} value={range}>
          <IconTabsList value={range}>
            {(Object.keys(RANGES) as Range[]).map((key) => (
              <IconTabsTrigger
                icon={<HugeiconsIcon className="size-3.5" icon={RANGES[key].icon} strokeWidth={2} />}
                key={key}
                value={key}
              >
                {RANGES[key].label}
              </IconTabsTrigger>
            ))}
          </IconTabsList>
        </IconTabs>

        <Select
          items={projectItems}
          onValueChange={(v) => update("project", (v as string) ?? "all", "all")}
          value={projectFilter}
        >
          <SelectTrigger className="min-w-44" size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {projectItems.map((item) => {
              const p = t.projects.find((x) => String(x.id) === item.value);
              return (
                <SelectItem key={item.value} value={item.value}>
                  {p && <span className="size-2 rounded-full" style={{ backgroundColor: p.color }} />}
                  {item.label}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      {data.inRange.length === 0 ? (
        <Alert variant="default">
          <AlertTitle>No time tracked in this range</AlertTitle>
          <AlertDescription>Try a longer range or another project.</AlertDescription>
        </Alert>
      ) : (
        <>
          <ActivityPanel
            compare={range !== "all"}
            days={data.days}
            entries={data.filtered}
            from={data.from}
            key={`${range}-${projectFilter}`}
            now={minute}
            projects={t.projects}
            rangeLabel={RANGES[range].long}
            single={single}
          />
          <EntryList entries={data.inRange} hideProject={!!single} onDelete={t.deleteEntry} projects={t.projects} />
        </>
      )}
    </div>
  );
}
