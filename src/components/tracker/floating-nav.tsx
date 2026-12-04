import {
  ChartHistogramIcon,
  ComputerIcon,
  Home01Icon,
  Moon02Icon,
  Settings02Icon,
  Sun03Icon,
  TimeQuarterPassIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { cn } from "cn";
import { useTheme } from "next-themes";
import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router";

import { useTrackerContext } from "@/hooks/tracker-context";
import { useNow } from "@/hooks/use-tracker";
import { formatClock } from "@/lib/format";

const ITEMS: { to: string; label: string; icon: IconSvgElement }[] = [
  { to: "/", label: "Home", icon: Home01Icon },
  { to: "/stats", label: "Stats", icon: ChartHistogramIcon },
  { to: "/history", label: "History", icon: TimeQuarterPassIcon },
  { to: "/settings", label: "Settings", icon: Settings02Icon },
];

const THEMES = [
  { value: "system", label: "System theme", icon: ComputerIcon },
  { value: "light", label: "Light theme", icon: Sun03Icon },
  { value: "dark", label: "Dark theme", icon: Moon02Icon },
] as const;

type Indicator = { left: number; width: number };

/** Measures the active link so the white pill can slide to it. */
function useIndicator(pathname: string) {
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<Indicator | null>(null);
  const [animate, setAnimate] = useState(false);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const active = list.querySelector<HTMLElement>("[data-nav-item][aria-current=page]");
      setIndicator(active ? { left: active.offsetLeft, width: active.offsetWidth } : null);
    };
    measure();

    // Widths change when the font loads; follow without animating.
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [pathname]);

  // The first position is placed, not animated.
  useLayoutEffect(() => {
    if (indicator && !animate) requestAnimationFrame(() => setAnimate(true));
  }, [indicator, animate]);

  return { listRef, indicator, animate };
}

function ThemeToggle() {
  const { theme = "system", setTheme } = useTheme();
  const index = Math.max(0, THEMES.findIndex((t) => t.value === theme));
  const current = THEMES[index];
  const next = THEMES[(index + 1) % THEMES.length];

  return (
    <button
      aria-label={`${current.label}. Switch to ${next.label.toLowerCase()}`}
      className="relative grid size-9 place-items-center rounded-full text-muted-foreground outline-none transition-[color,transform] duration-150 ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.92]"
      onClick={() => setTheme(next.value)}
      title={current.label}
      type="button"
    >
      {THEMES.map((t) => (
        <HugeiconsIcon
          aria-hidden
          className={cn(
            "col-start-1 row-start-1 size-4 transition-[opacity,transform,filter] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            t.value === current.value
              ? "scale-100 rotate-0 opacity-100 blur-0"
              : "scale-50 -rotate-45 opacity-0 blur-[2px]",
          )}
          icon={t.icon}
          key={t.value}
          strokeWidth={2}
        />
      ))}
    </button>
  );
}

export function FloatingNav() {
  const { running, projects } = useTrackerContext();
  const { pathname } = useLocation();
  const now = useNow(running !== null);
  const runningProject = running ? projects.find((p) => p.id === running.projectId) : undefined;
  const { listRef, indicator, animate } = useIndicator(pathname);

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4"
    >
      <div className="pointer-events-auto flex items-center rounded-full border border-shell-border bg-shell/85 p-1 shadow-[0_8px_30px_-8px_rgba(0,0,0,0.25)] backdrop-blur-xl dark:shadow-[0_8px_30px_-8px_rgba(0,0,0,0.7)]">
        <div className="relative flex items-center gap-0.5" ref={listRef}>
          {indicator && (
            <span
              aria-hidden
              className={cn(
                "absolute inset-y-0 left-0 rounded-full bg-table-card shadow-table-card ring-1 ring-table-card-border",
                animate &&
                  "transition-[transform,width] duration-[420ms] ease-[cubic-bezier(0.32,1.25,0.5,1)] motion-reduce:transition-none",
              )}
              style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }}
            />
          )}

          {ITEMS.map((item) => (
            <NavLink
              className={({ isActive }) =>
                cn(
                  "group/nav relative z-10 flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-muted-foreground outline-none transition-colors duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                  isActive && "text-foreground",
                )
              }
              data-nav-item
              end={item.to === "/"}
              key={item.to}
              to={item.to}
            >
              <HugeiconsIcon
                className="size-4 transition-transform duration-150 ease-out group-active/nav:scale-90"
                icon={item.icon}
                strokeWidth={2}
              />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>

        {/* Grid rows collapse the timer pill to zero width, so it slides open instead of popping in. */}
        <div
          className={cn(
            "grid transition-[grid-template-columns,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            runningProject ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0",
          )}
        >
          <div className="min-w-0 overflow-hidden">
            {running && runningProject && (
              <NavLink
                className="ml-1 flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium whitespace-nowrap text-white tabular-nums transition-[background-color] duration-300"
                style={{ backgroundColor: runningProject.color }}
                title={`${runningProject.name} is running`}
                to={`/projects/${runningProject.id}`}
              >
                <span className="size-1.5 animate-pulse rounded-full bg-white" />
                <span className="font-mono">{formatClock(now - running.startAt)}</span>
              </NavLink>
            )}
          </div>
        </div>

        <span aria-hidden className="mx-1 h-5 w-px bg-border" />
        <ThemeToggle />
      </div>
    </nav>
  );
}
