import { FolderOpenIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "@/components/alert/components/alert";
import { Button } from "@/components/button/components/button";
import { TitleCard } from "@/components/card/components/title-card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/dialog/components/dialog";
import { RadioGroup, RadioGroupCard } from "@/components/radio-group/components/radio-group";
import { useTrackerContext } from "@/hooks/tracker-context";
import { isTauri, storage, type StorageInfo } from "@/lib/storage";

type Move = { path: string | null; hasData: boolean };
type MoveMode = "copy" | "use";

export function SettingsPage() {
  const { dataDir, running } = useTrackerContext();
  const { theme = "system", setTheme } = useTheme();
  const [info, setInfo] = useState<StorageInfo | null>(null);
  const [move, setMove] = useState<Move | null>(null);
  const [mode, setMode] = useState<MoveMode>("copy");
  const [busy, setBusy] = useState(false);
  const desktop = isTauri();

  useEffect(() => {
    if (desktop) void storage.info().then(setInfo);
  }, [desktop]);

  async function choose(path: string | null) {
    const target = path ?? info?.default ?? null;
    if (target === info?.current) return;
    const hasData = target ? await storage.hasData(target) : false;
    setMode(hasData ? "use" : "copy");
    setMove({ path, hasData });
  }

  async function pick() {
    try {
      const path = await storage.pickFolder(info?.current);
      if (path) await choose(path);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function confirm() {
    if (!move) return;
    setBusy(true);
    try {
      // The app restarts once this succeeds.
      await storage.setDir(move.path, mode === "copy");
    } catch (e) {
      toast.error(String(e));
      setBusy(false);
    }
  }

  const current = info?.current ?? dataDir ?? "—";

  return (
    <div className="grid gap-6">
      <TitleCard
        footer={
          desktop ? (
            <>
              {info && !info.isDefault ? (
                <Button onClick={() => void choose(null)} size="sm" variant="ghost-muted">
                  Use default folder
                </Button>
              ) : (
                <span />
              )}
              <Button disabled={!info} onClick={() => void pick()} size="sm" variant="outline">
                <HugeiconsIcon icon={FolderOpenIcon} strokeWidth={2} />
                Change folder…
              </Button>
            </>
          ) : undefined
        }
        heading="Storage location"
      >
        <div className="grid gap-1 py-1">
          <span className="text-sm text-muted-foreground">Your projects and time entries are saved in</span>
          <code className="truncate font-mono text-sm" title={current}>
            {current}
          </code>
          {info?.isDefault && <span className="text-xs text-muted-foreground">Default folder</span>}
        </div>
      </TitleCard>

      {!desktop && (
        <Alert variant="info">
          <AlertTitle>Only in the desktop app</AlertTitle>
          <AlertDescription>
            In the browser the backend decides the folder. Start it with <code>--data-dir</code> to change it.
          </AlertDescription>
        </Alert>
      )}

      <TitleCard heading="Appearance">
        <RadioGroup className="py-1 sm:grid-cols-3" onValueChange={(v) => setTheme(v as string)} value={theme}>
          <RadioGroupCard description="Follow the OS" value="system">
            System
          </RadioGroupCard>
          <RadioGroupCard description="Always light" value="light">
            Light
          </RadioGroupCard>
          <RadioGroupCard description="Always dark" value="dark">
            Dark
          </RadioGroupCard>
        </RadioGroup>
      </TitleCard>

      <Dialog onOpenChange={(open) => !open && !busy && setMove(null)} open={move !== null}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change storage location</DialogTitle>
            <DialogDescription className="break-all">
              {move?.path ?? info?.default ?? ""}
            </DialogDescription>
          </DialogHeader>

          <RadioGroup onValueChange={(v) => setMode(v as MoveMode)} value={mode}>
            <RadioGroupCard
              description={
                move?.hasData
                  ? "Not possible: this folder already has its own data."
                  : "Copies your projects and entries. The old files stay as a backup."
              }
              disabled={move?.hasData}
              value="copy"
            >
              Move my data there
            </RadioGroupCard>
            <RadioGroupCard
              description={
                move?.hasData
                  ? "Opens the data that is already in this folder, e.g. from a synced drive."
                  : "Starts with an empty tracker. Your current data stays where it is."
              }
              value="use"
            >
              {move?.hasData ? "Use the data in this folder" : "Start fresh there"}
            </RadioGroupCard>
          </RadioGroup>

          {running && (
            <Alert variant="warning">A timer is running. It keeps running in the copied data.</Alert>
          )}

          <DialogFooter>
            <Button disabled={busy} onClick={() => setMove(null)} variant="outline">
              Cancel
            </Button>
            <Button disabled={busy} onClick={() => void confirm()}>
              {busy ? "Restarting…" : "Switch and restart"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
