import { PlayIcon, StopIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { CSSProperties } from "react";

import { MarketingButton } from "@/components/marketing-button";
import type { Project, ProjectStats } from "@/lib/api";
import { formatClock, formatDuration, formatRelative } from "@/lib/format";

import { DitherBackground } from "./dither-background";

type ProjectHeroProps = {
  project: Project;
  stats: ProjectStats | undefined;
  /** Elapsed ms of the running session, when this project is running. */
  runningMs: number | null;
  onStart: () => void;
  onStop: () => void;
};

export function ProjectHero({ project, stats, runningMs, onStart, onStop }: ProjectHeroProps) {
  const isRunning = runningMs !== null;

  const subtitle = isRunning
    ? `Running for ${formatClock(runningMs)} · ${formatDuration(stats?.todayMs ?? 0)} today`
    : stats?.sessions
      ? `${formatDuration(stats.totalMs)} over ${stats.sessions} ${stats.sessions === 1 ? "session" : "sessions"} · last worked ${formatRelative(stats.lastWorkedAt)}`
      : "No time tracked yet. Press start to begin.";

  return (
    <section
      className="relative isolate overflow-hidden rounded-[13px] px-6 py-12 text-center text-white sm:py-14"
      style={
        {
          "--project-color": project.color,
          background: `linear-gradient(180deg, color-mix(in oklab, ${project.color} 12%, #16151f) 0%, color-mix(in oklab, ${project.color} 28%, #1c1b28) 100%)`,
        } as CSSProperties
      }
    >
      <DitherBackground active={isRunning} color={`color-mix(in oklab, ${project.color} 70%, white)`} />

      <div className="relative flex flex-col items-center gap-4">
        <h2 className="max-w-[18ch] text-4xl leading-[1.05] font-medium tracking-[-0.03em] text-balance sm:text-5xl">
          {project.name}
        </h2>
        <p className="max-w-[40ch] text-base text-pretty text-white/75 tabular-nums">{subtitle}</p>
        <MarketingButton
          className="mt-4 min-w-40"
          onClick={isRunning ? onStop : onStart}
          size="lg"
          variant="project"
        >
          <HugeiconsIcon icon={isRunning ? StopIcon : PlayIcon} strokeWidth={2} />
          {isRunning ? "Stop" : "Start"}
        </MarketingButton>
      </div>
    </section>
  );
}
