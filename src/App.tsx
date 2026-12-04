import { createHashRouter, Navigate, Outlet, RouterProvider, useLocation } from "react-router";

import { Toaster } from "@/components/sonner/components/sonner";
import { FloatingNav } from "@/components/tracker/floating-nav";
import { UpdateDialog } from "@/components/tracker/update-dialog";
import { TrackerProvider, useTrackerContext } from "@/hooks/tracker-context";
import { HistoryPage } from "@/pages/history-page";
import { StatsPage } from "@/pages/stats-page";
import { TimerPage } from "@/pages/timer-page";

const TITLES: Record<string, string> = {
  "/": "Timer",
  "/stats": "Statistics",
  "/history": "History",
};

function Layout() {
  const { ready, error, dataDir } = useTrackerContext();
  const { pathname } = useLocation();

  if (error) {
    return (
      <div className="grid min-h-svh place-items-center p-6 text-center">
        <div>
          <p className="font-semibold">Could not reach the local backend</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (!ready) {
    return <div className="grid min-h-svh place-items-center text-sm text-muted-foreground">Starting…</div>;
  }

  return (
    <div className="min-h-svh">
      <main className="mx-auto max-w-3xl px-5 pt-8 pb-32">
        <header className="mb-6 flex items-baseline justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">{TITLES[pathname] ?? "Simple Time Tracker"}</h1>
          {dataDir && (
            <span className="truncate text-xs text-muted-foreground" title={dataDir}>
              {dataDir}
            </span>
          )}
        </header>
        <div className="animate-in fade-in slide-in-from-bottom-1 duration-200" key={pathname}>
          <Outlet />
        </div>
      </main>
      <FloatingNav />
    </div>
  );
}

const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <TimerPage /> },
      { path: "stats", element: <StatsPage /> },
      { path: "history", element: <HistoryPage /> },
      { path: "*", element: <Navigate replace to="/" /> },
    ],
  },
]);

export default function App() {
  return (
    <TrackerProvider>
      <RouterProvider router={router} />
      <Toaster position="top-center" />
      <UpdateDialog />
    </TrackerProvider>
  );
}
