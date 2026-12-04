import { createContext, use, type ReactNode } from "react";

import { useTracker } from "./use-tracker";

type Tracker = ReturnType<typeof useTracker>;

const TrackerContext = createContext<Tracker | null>(null);

export function TrackerProvider({ children }: { children: ReactNode }) {
  return <TrackerContext value={useTracker()}>{children}</TrackerContext>;
}

export function useTrackerContext() {
  const ctx = use(TrackerContext);
  if (!ctx) throw new Error("useTrackerContext must be used inside <TrackerProvider>");
  return ctx;
}
