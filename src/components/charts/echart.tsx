import { BarChart, HeatmapChart, LineChart, PieChart } from "echarts/charts";
import {
  CalendarComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  VisualMapComponent,
} from "echarts/components";
import * as echarts from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsCoreOption } from "echarts/core";
import { cn } from "cn";
import { useTheme } from "next-themes";
import { type CSSProperties, useEffect, useRef } from "react";

echarts.use([
  BarChart,
  LineChart,
  PieChart,
  HeatmapChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  CalendarComponent,
  VisualMapComponent,
  CanvasRenderer,
]);

export type ChartColors = {
  text: string;
  muted: string;
  grid: string;
  surface: string;
  /** Background of the card the chart sits on; used for gaps between cells. */
  card: string;
  tooltipBg: string;
  tooltipFg: string;
};

const LIGHT: ChartColors = {
  text: "#171717",
  muted: "#737373",
  grid: "#eeeeee",
  surface: "#ebedf0",
  card: "#ffffff",
  tooltipBg: "#171717",
  tooltipFg: "#fafafa",
};

const DARK: ChartColors = {
  text: "#fafafa",
  muted: "#a3a3a3",
  grid: "#292929",
  surface: "#2c2c2c",
  card: "#1f1f1f",
  tooltipBg: "#fafafa",
  tooltipFg: "#171717",
};

export function useChartColors() {
  const { resolvedTheme } = useTheme();
  return resolvedTheme === "dark" ? DARK : LIGHT;
}

/** Shared tooltip look, matching the Notra tooltip surface. */
export function tooltipStyle(c: ChartColors) {
  return {
    backgroundColor: c.tooltipBg,
    borderWidth: 0,
    padding: [6, 10],
    textStyle: { color: c.tooltipFg, fontSize: 12, fontFamily: "Inter Variable, sans-serif" },
    extraCssText: "border-radius:10px;box-shadow:0 6px 16px -4px rgba(0,0,0,.24);",
  };
}

type EChartProps = {
  option: EChartsCoreOption;
  className?: string;
  style?: CSSProperties;
};

export function EChart({ option, className, style }: EChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chart = echarts.init(el, undefined, { renderer: "canvas" });
    chartRef.current = chart;
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    chartRef.current?.setOption(
      { textStyle: { fontFamily: "Inter Variable, sans-serif" }, animationDuration: 500, ...option },
      { notMerge: true },
    );
  }, [option]);

  return <div className={cn("h-56 w-full min-w-0", className)} ref={ref} style={style} />;
}
