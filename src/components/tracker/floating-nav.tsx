import { ChartHistogramIcon, Clock01Icon, TimeQuarterPassIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { cn } from "cn";
import { NavLink } from "react-router";

import { useNow } from "@/hooks/use-tracker";
import { useTrackerContext } from "@/hooks/tracker-context";
import { formatClock } from "@/lib/format";

const ITEMS: { to: string; label: string; icon: IconSvgElement }[] = [
  { to: "/", label: "Timer", icon: Clock01Icon },
  { to: "/stats", label: "Stats", icon: ChartHistogramIcon },
  { to: "/history", label: "History", icon: TimeQuarterPassIcon },
];

export function FloatingNav() {
  const { running, projects } = useTrackerContext();
  const now = useNow(running !== null);
  const runningProject = running ? projects.find((p) => p.id === running.projectId) : undefined;

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 pointer-events-none"
    >
      <div className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-shell-border bg-shell/85 p-1 shadow-[0_8px_30px_-8px_rgba(0,0,0,0.25)] backdrop-blur-xl">
        {ITEMS.map((item) => (
          <NavLink
            className={({ isActive }) =>
              cn(
                "flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-muted-foreground outline-none transition-[background-color,color,box-shadow] duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                isActive &&
                  "bg-table-card text-foreground shadow-table-card ring-1 ring-table-card-border",
              )
            }
            end={item.to === "/"}
            key={item.to}
            to={item.to}
          >
            <HugeiconsIcon className="size-4" icon={item.icon} strokeWidth={2} />
            <span>{item.label}</span>
          </NavLink>
        ))}

        {running && runningProject && (
          <NavLink
            className="ml-1 flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium text-white tabular-nums animate-in fade-in zoom-in-95 duration-200"
            style={{ backgroundColor: runningProject.color }}
            title={`${runningProject.name} is running`}
            to="/"
          >
            <span className="size-1.5 animate-pulse rounded-full bg-white" />
            <span className="font-mono">{formatClock(now - running.startAt)}</span>
          </NavLink>
        )}
      </div>
    </nav>
  );
}
