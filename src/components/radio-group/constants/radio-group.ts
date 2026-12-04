import { cn } from "cn";

export const RADIO_GROUP_ITEM_CLASS_NAME = cn(
  "flex aspect-square size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border bg-linear-to-b outline-none",
  "data-checked:border-primary/60 data-checked:from-[color-mix(in_oklab,var(--color-primary),black_8%)] data-checked:to-[color-mix(in_oklab,var(--color-primary),black_20%)] data-checked:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.18)]",
  "data-unchecked:border-foreground/25 data-unchecked:from-background data-unchecked:to-muted data-unchecked:shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_1px_2px_rgba(0,0,0,0.06)] dark:data-unchecked:from-input dark:data-unchecked:to-muted dark:data-unchecked:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.4)]",
  "transition-[border-color,box-shadow,--tw-gradient-from,--tw-gradient-to] duration-150 ease-out motion-reduce:transition-none",
  "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
  "aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 data-checked:aria-invalid:border-destructive data-unchecked:aria-invalid:border-destructive dark:aria-invalid:ring-destructive/40",
  "data-disabled:cursor-not-allowed data-disabled:opacity-50"
);

export const RADIO_GROUP_INDICATOR_CLASS_NAME =
  "flex size-full items-center justify-center transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-0 data-ending-style:opacity-0 data-starting-style:scale-0 data-starting-style:opacity-0 motion-reduce:transition-none";

export const RADIO_GROUP_CARD_CLASS_NAME = cn(
  "border-border text-foreground relative flex cursor-pointer items-start gap-3 rounded-xl border bg-linear-to-b from-background to-[color-mix(in_oklab,var(--color-muted),var(--color-background)_40%)] p-3.5 text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_1px_2px_rgba(0,0,0,0.06)] [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[1.25rem]",
  "dark:from-input/60 dark:to-muted/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.4)]",
  "has-data-checked:border-primary/60 has-data-checked:from-primary/4 has-data-checked:to-primary/10 has-data-checked:shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_0_0_1px_var(--color-primary),0_1px_2px_rgba(0,0,0,0.06)] dark:has-data-checked:from-primary/10 dark:has-data-checked:to-primary/16 dark:has-data-checked:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_var(--color-primary),0_1px_2px_rgba(0,0,0,0.4)]",
  "transition-[border-color,box-shadow,--tw-gradient-from,--tw-gradient-to] duration-150 ease-out motion-reduce:transition-none",
  "has-focus-visible:border-ring has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50 *:data-[slot=radio-group-item]:focus-visible:ring-0",
  "has-aria-invalid:border-destructive has-aria-invalid:ring-[3px] has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40",
  "has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50 *:data-[slot=radio-group-item]:data-disabled:opacity-100"
);
