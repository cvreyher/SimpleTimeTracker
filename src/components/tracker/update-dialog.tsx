import { invoke } from "@tauri-apps/api/core";
import { relaunch } from "@tauri-apps/plugin-process";
import { check, type Update } from "@tauri-apps/plugin-updater";
import { useEffect, useState } from "react";

import { Button } from "@/components/button/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/dialog/components/dialog";

type Phase =
  | { kind: "idle" }
  | { kind: "downloading"; progress: number }
  | { kind: "installing" }
  | { kind: "error"; message: string };

async function install(
  update: Update,
  onProgress: (percent: number) => void,
  onInstalling: () => void,
) {
  let total = 0;
  let received = 0;
  await update.download((event) => {
    if (event.event === "Started") total = event.data.contentLength ?? 0;
    if (event.event === "Progress") {
      received += event.data.chunkLength;
      if (total > 0) onProgress(Math.min(99, Math.round((received / total) * 100)));
    }
  });
  onInstalling();
  // The installer replaces the sidecar binary, which fails on Windows while it runs.
  await invoke("stop_backend");
  await update.install();
  await relaunch();
}

export function UpdateDialog() {
  const [update, setUpdate] = useState<Update | null>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });

  useEffect(() => {
    if (!("__TAURI_INTERNALS__" in window) || import.meta.env.DEV) return;
    let cancelled = false;
    check()
      .then((found) => {
        if (cancelled || !found) return;
        setUpdate(found);
        setPhase({ kind: "downloading", progress: 0 });
        install(
          found,
          (progress) => setPhase({ kind: "downloading", progress }),
          () => setPhase({ kind: "installing" }),
        ).catch((err: unknown) => setPhase({ kind: "error", message: String(err) }));
      })
      .catch((err: unknown) => console.warn("Update check failed", err));
    return () => {
      cancelled = true;
    };
  }, []);

  if (!update) return null;

  const busy = phase.kind === "downloading" || phase.kind === "installing";

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open && !busy) setUpdate(null);
      }}
      open
    >
      <DialogContent showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle>Update to version {update.version}</DialogTitle>
          <DialogDescription>
            {phase.kind === "error"
              ? `The update could not be installed: ${phase.message}`
              : "A new version is downloading. The app restarts automatically when it is done."}
          </DialogDescription>
        </DialogHeader>
        {update.body && phase.kind !== "error" && (
          <p className="max-h-40 overflow-y-auto whitespace-pre-line text-muted-foreground text-sm">
            {update.body}
          </p>
        )}
        <DialogFooter>
          {phase.kind === "error" ? (
            <Button onClick={() => setUpdate(null)} variant="outline">
              Close
            </Button>
          ) : (
            <Button
              className="tabular-nums"
              loading={phase.kind === "installing"}
              progress={phase.kind === "downloading" ? phase.progress : undefined}
            >
              {phase.kind === "downloading" ? `Downloading… ${phase.progress}%` : "Installing…"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
