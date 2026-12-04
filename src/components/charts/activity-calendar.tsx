import { useEffect, useMemo, useRef, useState } from "react";

import { addDays, dailyTotals, dayKey, dayRange, startOfDay, startOfWeek } from "@/lib/analytics";
import type { Entry } from "@/lib/api";

import { EChart, useChartColors } from "./echart";
import { calendarOption } from "./options";

const LEFT = 34;
const TOP = 22;
const RIGHT = 24;
/** Preferred square size; short ranges are padded back in time until the width is filled. */
const TARGET_CELL = 15;
const GAP = 3;

type ActivityCalendarProps = {
  entries: Entry[];
  now: number;
  /** The highlighted range; days around it are drawn faded. */
  from: number;
  to: number;
  color: string;
  maxCell?: number;
};

/** A GitHub-style contribution calendar with square cells that fill the width. */
export function ActivityCalendar({ entries, now, from, to, color, maxCell = 18 }: ActivityCalendarProps) {
  const colors = useChartColors();
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const last = startOfDay(to);
  const wanted = Math.round((addDays(last, 1) - startOfWeek(from)) / (7 * 86_400_000));
  const usable = Math.max(0, width - LEFT - RIGHT);
  // Fill the width at about TARGET_CELL; long ranges shrink cells down to 8px, then keep the latest weeks.
  const fill = Math.min(53, Math.max(4, Math.floor(usable / TARGET_CELL)));
  const weeks = Math.min(Math.max(fill, wanted), Math.floor(usable / 8) || 53);
  const cell = width ? Math.max(8, Math.min(maxCell, Math.floor(usable / weeks))) : 12;
  const first = addDays(startOfWeek(last), -(weeks - 1) * 7);

  const option = useMemo(() => {
    const days = dayRange(first, Math.round((last - first) / 86_400_000) + 1);
    const totals = dailyTotals(entries, days, now);
    const inRange = (d: number) => d >= startOfDay(from) && d <= last;
    const data = days.map((d, i) => ({
      value: [dayKey(d), totals[i]] as [string, number],
      itemStyle: inRange(d) ? undefined : { opacity: 0.35 },
    }));
    return calendarOption(colors, [dayKey(first), dayKey(last)], data, color, { cell, left: LEFT, gap: GAP });
  }, [entries, now, first, last, from, colors, color, cell]);

  return (
    <div className="w-full min-w-0" ref={ref}>
      {width > 0 && <EChart option={option} style={{ height: TOP + cell * 7 + 4 }} />}
    </div>
  );
}
