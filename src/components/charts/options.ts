import type { EChartsCoreOption } from "echarts/core";

import type { Project } from "@/lib/api";
import { formatDuration } from "@/lib/format";

import { type ChartColors, tooltipStyle } from "./echart";

const HOUR = 3_600_000;

/** `time` values are milliseconds and drawn in hours; `count` values are drawn as they are. */
export type Unit = "time" | "count";

const toAxis = (unit: Unit) => (v: number) => (unit === "time" ? Math.round((v / HOUR) * 100) / 100 : v);
const fromAxis = (unit: Unit, v: number) => (unit === "time" ? formatDuration(v * HOUR) : String(v));

function axes(c: ChartColors, labels: string[], unit: Unit) {
  return {
    grid: { left: 4, right: 4, top: 12, bottom: 4, containLabel: true },
    xAxis: {
      type: "category",
      data: labels,
      axisLine: { lineStyle: { color: c.grid } },
      axisTick: { show: false },
      axisLabel: { color: c.muted, fontSize: 11, hideOverlap: true },
    },
    yAxis: {
      type: "value",
      minInterval: unit === "count" ? 1 : undefined,
      splitLine: { lineStyle: { color: c.grid, type: "dashed" } },
      axisLabel: { color: c.muted, fontSize: 11, formatter: (v: number) => (unit === "time" ? `${v}h` : `${v}`) },
    },
  };
}

type AxisParam = { seriesName: string; value: number; color: string; axisValueLabel: string };

function axisTooltip(c: ChartColors, unit: Unit) {
  return {
    ...tooltipStyle(c),
    trigger: "axis",
    axisPointer: { type: "shadow", shadowStyle: { color: c.grid, opacity: 0.5 } },
    formatter: (params: AxisParam[]) => {
      const rows = params
        .filter((p) => p.value > 0)
        .map(
          (p) =>
            `<div style="display:flex;gap:12px;align-items:center;justify-content:space-between"><span><span style="display:inline-block;width:8px;height:8px;border-radius:9px;background:${p.color};margin-right:6px"></span>${p.seriesName}</span><b>${fromAxis(unit, p.value)}</b></div>`,
        );
      const total = params.reduce((a, p) => a + p.value, 0);
      return `<div style="min-width:150px"><div style="opacity:.7;margin-bottom:4px">${params[0]?.axisValueLabel ?? ""}</div>${rows.join("") || "Nothing"}${rows.length > 1 ? `<div style="margin-top:4px;opacity:.7">Total ${fromAxis(unit, Math.round(total * 100) / 100)}</div>` : ""}</div>`;
    },
  };
}

/** Stacked bars, one series per project. */
export function stackedOption(
  c: ChartColors,
  labels: string[],
  projects: Project[],
  rows: Map<number, number[]>,
  unit: Unit = "time",
): EChartsCoreOption {
  const conv = toAxis(unit);
  const series = projects
    .filter((p) => rows.get(p.id)?.some((v) => v > 0))
    .map((p, i, list) => ({
      name: p.name,
      type: "bar",
      stack: "total",
      barMaxWidth: 28,
      itemStyle: { color: p.color, borderRadius: i === list.length - 1 ? [5, 5, 0, 0] : 0 },
      emphasis: { focus: "series" },
      data: rows.get(p.id)!.map(conv),
    }));

  return {
    ...axes(c, labels, unit),
    tooltip: axisTooltip(c, unit),
    series: series.length ? series : [{ type: "bar", data: labels.map(() => 0), name: "None" }],
  };
}

/** One series as a smooth area line. */
export function areaOption(c: ChartColors, labels: string[], values: number[], color: string, name: string, unit: Unit = "time") {
  return {
    ...axes(c, labels, unit),
    tooltip: { ...axisTooltip(c, unit), axisPointer: { type: "line", lineStyle: { color: c.muted } } },
    series: [
      {
        name,
        type: "line",
        smooth: 0.35,
        symbol: "circle",
        symbolSize: 6,
        showSymbol: false,
        lineStyle: { width: 2.5, color },
        itemStyle: { color },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: `${color}55` },
              { offset: 1, color: `${color}00` },
            ],
          },
        },
        data: values.map(toAxis(unit)),
      },
    ],
  } satisfies EChartsCoreOption;
}

type CalendarDatum = { value: [string, number]; itemStyle?: { opacity: number } };

/** A GitHub-style calendar heatmap of time per day, with square cells. */
export function calendarOption(
  c: ChartColors,
  range: [string, string],
  data: CalendarDatum[],
  color: string,
  layout: { cell: number; left: number; gap: number },
) {
  const conv = toAxis("time");
  const max = Math.max(1, ...data.map((d) => conv(d.value[1])));
  return {
    tooltip: {
      ...tooltipStyle(c),
      formatter: (p: { value: [string, number] }) =>
        `${new Date(`${p.value[0]}T00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}<br/><b>${p.value[1] ? formatDuration(p.value[1] * HOUR) : "No time"}</b>`,
    },
    // Discrete steps like GitHub: empty, then four shades of the color.
    visualMap: {
      show: false,
      type: "piecewise",
      pieces: [
        { value: 0, color: c.surface },
        { gt: 0, lte: max * 0.25, color: `${color}55` },
        { gt: max * 0.25, lte: max * 0.5, color: `${color}88` },
        { gt: max * 0.5, lte: max * 0.75, color: `${color}bb` },
        { gt: max * 0.75, color },
      ],
    },
    calendar: {
      range,
      top: 22,
      left: layout.left,
      cellSize: [layout.cell, layout.cell],
      splitLine: { show: false },
      itemStyle: { color: "transparent", borderColor: "transparent", borderWidth: 0 },
      yearLabel: { show: false },
      monthLabel: { color: c.muted, fontSize: 11, nameMap: "EN", align: "left" },
      dayLabel: { color: c.muted, fontSize: 10, firstDay: 1, nameMap: ["", "Mon", "", "Wed", "", "Fri", ""] },
    },
    series: [
      {
        type: "heatmap",
        coordinateSystem: "calendar",
        itemStyle: { borderRadius: Math.max(2, layout.cell / 5), borderColor: c.card, borderWidth: layout.gap },
        emphasis: { itemStyle: { borderColor: c.text, borderWidth: 1 } },
        data: data.map((d) => ({ value: [d.value[0], conv(d.value[1])], itemStyle: d.itemStyle })),
      },
    ],
  } satisfies EChartsCoreOption;
}

/** Share of time per project as a donut. */
export function donutOption(c: ChartColors, items: { name: string; value: number; color: string }[]) {
  return {
    tooltip: {
      ...tooltipStyle(c),
      trigger: "item",
      formatter: (p: { name: string; value: number; percent: number }) =>
        `${p.name}<br/><b>${formatDuration(p.value)}</b> · ${p.percent}%`,
    },
    series: [
      {
        type: "pie",
        radius: ["62%", "88%"],
        padAngle: 2,
        itemStyle: { borderRadius: 6 },
        label: { show: false },
        emphasis: { scale: true, scaleSize: 4 },
        data: items.map((i) => ({ name: i.name, value: i.value, itemStyle: { color: i.color } })),
      },
    ],
  } satisfies EChartsCoreOption;
}

/** Simple bars, e.g. per hour of day or weekday. */
export function barsOption(c: ChartColors, labels: string[], values: number[], color: string, name: string) {
  return stackedOption(c, labels, [{ id: 0, name, color } as Project], new Map([[0, values]]));
}
