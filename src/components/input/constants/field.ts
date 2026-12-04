import { cva } from "class-variance-authority";
import { cn } from "cn";

/**
 * The recessed surface every text field shares: Input, InputGroup and
 * Textarea. Change the field look here and all three follow.
 */
export const FIELD_SURFACE_CLASS_NAME = cn(
  "text-foreground border-border w-full min-w-0 border bg-(--field-surface) outline-none placeholder:text-muted-foreground",
  "rounded-lg [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[0.75rem]",
  "[--field-surface:color-mix(in_oklab,var(--color-muted)_75%,var(--color-background))] dark:[--field-surface:color-mix(in_oklab,var(--color-background),black_8%)]",
  "shadow-[inset_0_1px_2px_rgba(0,0,0,0.07)] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]",
  "hover:border-[color-mix(in_oklab,var(--color-border),var(--color-foreground)_12%)]",
  "transition-[background-color,border-color,box-shadow] duration-150 ease-out motion-reduce:transition-none"
);

/** Focus, invalid and disabled states on the field element itself. */
export const FIELD_STATE_CLASS_NAME = cn(
  "focus-visible:border-ring focus-visible:bg-background focus-visible:ring-[3px] focus-visible:ring-ring/50",
  "aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
  "disabled:cursor-not-allowed disabled:opacity-50"
);

/**
 * The same states for a wrapper like InputGroup, driven by its control:
 * the ring goes around the whole group, not the input inside it.
 */
export const FIELD_GROUP_STATE_CLASS_NAME = cn(
  "has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:bg-background has-[[data-slot=input-group-control]:focus-visible]:ring-[3px] has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50",
  "has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-[3px] has-[[data-slot][aria-invalid=true]]:ring-destructive/20 dark:has-[[data-slot][aria-invalid=true]]:border-destructive/50 dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40",
  "has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:opacity-50"
);

/** Heights match Button sizes, so a field and a button line up in a row. */
export const fieldSizeVariants = cva("", {
  variants: {
    size: {
      sm: "h-7 text-compact leading-5 pointer-coarse:text-base",
      default: "h-8 text-sm pointer-coarse:text-base",
      lg: "h-9 text-sm pointer-coarse:text-base",
    },
  },
  defaultVariants: {
    size: "default",
  },
});
