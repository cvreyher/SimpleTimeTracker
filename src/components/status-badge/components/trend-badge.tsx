import { ArrowDownRight01Icon, ArrowUpRight01Icon, MinusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cnfast";
import type { ComponentProps } from "react";

import { Badge } from "./ui/badge";

type TrendTone = "up" | "down" | "flat";

type TrendBadgeProps = Omit<ComponentProps<typeof Badge>, "variant"> & {
  /** Whether the change is good (up), bad (down) or neutral. */
  tone: TrendTone;
  showIcon?: boolean;
  /** `plain` drops the badge background, for inline readouts. */
  appearance?: "badge" | "plain";
};

const VARIANT = { up: "success", down: "destructive", flat: "secondary" } as const;
const ICON = { up: ArrowUpRight01Icon, down: ArrowDownRight01Icon, flat: MinusSignIcon };

/** Notra's trend badge, rebuilt on the registry Badge since it ships only as a workspace component. */
export function TrendBadge({
  tone,
  showIcon = true,
  appearance = "badge",
  className,
  children,
  ...props
}: TrendBadgeProps) {
  return (
    <Badge
      className={cn("tabular-nums", appearance === "plain" && "bg-transparent px-0 dark:bg-transparent", className)}
      shape="rounded"
      variant={VARIANT[tone]}
      {...props}
    >
      {showIcon && <HugeiconsIcon aria-hidden="true" icon={ICON[tone]} strokeWidth={2} />}
      {children}
    </Badge>
  );
}

/** Change from `prev` to `cur` as a badge label and tone; null when there is nothing to compare. */
export function trend(cur: number, prev: number, higherIsBetter = true) {
  if (cur === 0 && prev === 0) return null;
  if (prev === 0) return { label: "New", tone: "up" as TrendTone };
  const pct = Math.round(((cur - prev) / prev) * 100);
  if (pct === 0) return { label: "0%", tone: "flat" as TrendTone };
  const good = pct > 0 === higherIsBetter;
  return { label: `${pct > 0 ? "+" : "−"}${Math.abs(pct)}%`, tone: (good ? "up" : "down") as TrendTone };
}
