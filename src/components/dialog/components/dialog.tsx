"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import type * as React from "react";

import { Button } from "@/components/ui/button";

import {
  DIALOG_BACKDROP_MOTION_CLASS_NAME,
  DIALOG_IN_STACK_POPUP_CLASS_NAME,
  DIALOG_NESTED_BACKDROP_CLASS_NAME,
  DIALOG_POPUP_MOTION_CLASS_NAME,
  DIALOG_STACKED_CLASS_NAME,
} from "../constants/dialog";
import { useDialogStack } from "../hooks/use-dialog-stack";
import type { DialogVariant } from "../types/dialog";

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({
  className,
  instant = false,
  ...props
}: DialogPrimitive.Backdrop.Props & { instant?: boolean }) {
  return (
    <DialogPrimitive.Backdrop
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/20 supports-backdrop-filter:backdrop-blur-xs dark:bg-black/40",
        !instant && DIALOG_BACKDROP_MOTION_CLASS_NAME,
        className,
      )}
      data-slot="dialog-overlay"
      {...props}
    />
  );
}

type DialogContentProps = DialogPrimitive.Popup.Props & {
  keepMounted?: boolean;
  showCloseButton?: boolean;
  closeLabel?: string;
  /** Opens and closes without motion, for dialogs summoned from the keyboard. */
  instant?: boolean;
  /**
   * `stacked` shrinks this dialog into a card peeking out behind dialogs
   * opened from inside it, and grows it back when they close.
   */
  variant?: DialogVariant;
  /** `none` drops the padding and gap and clips the corners, for content that brings its own layout. */
  padding?: "default" | "none";
  /**
   * `scroll` scrolls the whole dialog when its content is taller than its max
   * height; `body` keeps the header and footer in place and scrolls the
   * `DialogBody` between them.
   */
  overflow?: "default" | "scroll" | "body";
  /** `shell` uses the app shell surface with a border and a deep shadow, as the command palette does. */
  surface?: "default" | "shell";
};

function DialogContent({
  className,
  children,
  keepMounted = false,
  showCloseButton = true,
  closeLabel = "Close",
  instant = false,
  variant = "default",
  padding = "default",
  overflow = "default",
  surface = "default",
  ref,
  ...props
}: DialogContentProps) {
  const stacked = variant === "stacked";
  const stack = useDialogStack({ stacked, ref });
  return stack.provide(
    <DialogPortal keepMounted={keepMounted}>
      {/* Base UI skips backdrops of nested dialogs; without one, outside presses
          land on the parent's backdrop and neither dialog dismisses. */}
      <DialogOverlay
        className={cn(stack.inStack && DIALOG_NESTED_BACKDROP_CLASS_NAME)}
        forceRender
        instant={instant}
      />
      <DialogPrimitive.Popup
        className={cn(
          "group/dialog-content fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-5 surface-neutral rounded-2xl border-2 border-shell bg-table-card p-6 text-card-foreground text-sm outline-none ring-1 ring-shell-border inset-ring-1 inset-ring-table-card-border dark:shadow-table-card sm:max-w-sm",
          !instant && DIALOG_POPUP_MOTION_CLASS_NAME,
          !instant && stack.inStack && DIALOG_IN_STACK_POPUP_CLASS_NAME,
          stacked && DIALOG_STACKED_CLASS_NAME,
          padding === "none" && "gap-0 overflow-hidden p-0",
          overflow === "scroll" && "overflow-y-auto",
          overflow === "body" && "flex max-h-[85svh] flex-col",
          surface === "shell" &&
            "rounded-2xl border border-shell-border bg-shell shadow-2xl ring-0 inset-ring-0",
          className,
        )}
        data-padding={padding}
        data-slot="dialog-content"
        data-variant={variant}
        ref={stack.popupRef}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={<Button className="absolute top-4 right-4" size="icon-sm" variant="ghost" />}
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
            <span className="sr-only">{closeLabel}</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>,
  );
}

function DialogHeader({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * `divided` pads the header and rules it off from the body, with room for
   * the close button, for dialogs with `padding="none"`.
   */
  variant?: "default" | "divided";
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-col gap-2 pr-8",
        variant === "divided" && "border-b px-6 py-5 pr-14",
        className,
      )}
      data-slot="dialog-header"
      data-variant={variant}
      {...props}
    />
  );
}

function DialogFooter({
  className,
  showCloseButton = false,
  closeLabel = "Close",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean;
  closeLabel?: string;
}) {
  return (
    <div
      className={cn(
        "-mx-6 -mb-6 flex shrink-0 flex-col-reverse gap-2 rounded-b-xl border-t px-6 py-4 group-data-[padding=none]/dialog-content:m-0 sm:flex-row sm:justify-end",
        className,
      )}
      data-slot="dialog-footer"
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          {closeLabel}
        </DialogPrimitive.Close>
      )}
    </div>
  );
}

/** The part of the dialog between header and footer that scrolls, with `overflow="body"`. */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("-mx-6 min-h-0 flex-1 overflow-y-auto px-6 [scrollbar-width:thin]", className)}
      data-slot="dialog-body"
      {...props}
    />
  );
}

function DialogTitle({
  className,
  size = "default",
  wrap = "default",
  ...props
}: DialogPrimitive.Title.Props & {
  /** `lg` is a larger title for dialogs that lead with it. */
  size?: "default" | "lg";
  /** `balance` evens out the lines of a long title; `truncate` keeps it on one line. */
  wrap?: "default" | "balance" | "truncate";
}) {
  return (
    <DialogPrimitive.Title
      className={cn(
        // Trimmed to the cap height so the space above matches the side padding.
        "font-semibold text-lg leading-snug [text-box:trim-start_cap_alphabetic]",
        size === "lg" && "text-xl",
        wrap === "balance" && "text-balance",
        wrap === "truncate" && "truncate",
        className,
      )}
      data-slot="dialog-title"
      {...props}
    />
  );
}

function DialogDescription({
  className,
  size = "default",
  wrap = "default",
  ...props
}: DialogPrimitive.Description.Props & {
  /** `lead` sets the description as a large, balanced headline in the foreground color. */
  size?: "default" | "lead";
  /** `anywhere` breaks long names or URLs instead of overflowing. */
  wrap?: "default" | "anywhere";
}) {
  return (
    <DialogPrimitive.Description
      className={cn(
        "text-muted-foreground text-sm *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        size === "lead" && "text-balance font-semibold text-foreground text-lg leading-snug",
        wrap === "anywhere" && "wrap-anywhere",
        className,
      )}
      data-slot="dialog-description"
      {...props}
    />
  );
}

export type { DialogContentProps };
export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
