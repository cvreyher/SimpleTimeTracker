import { useState, type FormEvent, type ReactElement } from "react";

import { Button } from "@/components/button/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/dialog/components/dialog";
import { Input } from "@/components/input/components/input";
import { PROJECT_COLORS } from "@/lib/format";

type ProjectDialogProps = {
  /** Omit when opening the dialog from elsewhere, e.g. a menu item, with `open`. */
  trigger?: ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  submitLabel: string;
  initialName?: string;
  initialColor?: string;
  onSubmit: (name: string, color: string) => Promise<void>;
};

export function ProjectDialog({
  trigger,
  title,
  submitLabel,
  initialName = "",
  initialColor = PROJECT_COLORS[0],
  onSubmit,
  open: controlledOpen,
  onOpenChange,
}: ProjectDialogProps) {
  const [ownOpen, setOwnOpen] = useState(false);
  const open = controlledOpen ?? ownOpen;
  const [prevOpen, setPrevOpen] = useState(open);
  const [name, setName] = useState(initialName);
  const [color, setColor] = useState(initialColor);
  const [saving, setSaving] = useState(false);

  // Reset the form whenever the dialog opens, however it was opened.
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setName(initialName);
      setColor(initialColor);
    }
  }

  function setOpen(next: boolean) {
    setOwnOpen(next);
    onOpenChange?.(next);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    await onSubmit(name.trim(), color);
    setSaving(false);
    setOpen(false);
  }

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent>
        <form className="grid gap-5" onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>Give it a name and pick a color for its start button.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="project-name">
              Name
            </label>
            <Input
              autoFocus
              id="project-name"
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Client website"
              value={name}
            />
          </div>

          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-medium">Color</legend>
            <div className="flex flex-wrap gap-2">
              {PROJECT_COLORS.map((c) => (
                <button
                  aria-label={c}
                  aria-pressed={c === color}
                  className="size-8 rounded-full ring-offset-2 ring-offset-background transition-transform outline-none hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-foreground"
                  key={c}
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  type="button"
                />
              ))}
              <label
                className="relative size-8 cursor-pointer overflow-hidden rounded-full border border-dashed border-border"
                title="Custom color"
              >
                <input
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                  onChange={(e) => setColor(e.target.value)}
                  type="color"
                  value={color}
                />
                <span
                  className="absolute inset-1.5 rounded-full"
                  style={{
                    background: PROJECT_COLORS.includes(color)
                      ? "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)"
                      : color,
                  }}
                />
              </label>
            </div>
          </fieldset>

          <DialogFooter showCloseButton closeLabel="Cancel">
            <Button disabled={!name.trim()} loading={saving} type="submit">
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
