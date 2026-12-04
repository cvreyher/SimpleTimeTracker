import { createHashRouter, Navigate, Outlet, RouterProvider, useLocation } from "react-router";

import { Toaster } from "@/components/sonner/components/sonner";
import { FloatingNav } from "@/components/tracker/floating-nav";
import { UpdateDialog } from "@/components/tracker/update-dialog";
import { TrackerProvider, useTrackerContext } from "@/hooks/tracker-context";
import { HistoryPage } from "@/pages/history-page";
import { DashboardPage } from "@/pages/dashboard-page";
import { ProjectPage } from "@/pages/project-page";
import { SettingsPage } from "@/pages/settings-page";
import { StatsPage } from "@/pages/stats-page";

const TITLES: Record<string, string> = {
  "/stats": "Statistics",
  "/history": "History",
  "/settings": "Settings",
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
        {TITLES[pathname] && (
          <header className="mb-6 flex items-baseline justify-between gap-4">
            <h1 className="font-display text-2xl font-medium tracking-tight">{TITLES[pathname]}</h1>
            {dataDir && pathname !== "/settings" && (
              <span className="truncate text-xs text-muted-foreground" title={dataDir}>
                {dataDir}
              </span>
            )}
          </header>
        )}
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
      { index: true, element: <DashboardPage /> },
      { path: "projects/:id", element: <ProjectPage /> },
      { path: "stats", element: <StatsPage /> },
      { path: "history", element: <HistoryPage /> },
      { path: "settings", element: <SettingsPage /> },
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
