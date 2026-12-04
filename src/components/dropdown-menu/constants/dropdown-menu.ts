export const DROPDOWN_POPUP_CLASS_NAME =
  "ring-0 data-open:animate-none data-closed:animate-none p-1 shadow-none z-50 max-h-[min(24rem,var(--available-height))] origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-[0.875rem] border border-table-card-border bg-table-card text-popover-foreground shadow-[0_0_0_2px_var(--color-table-shell),0_0_0_3px_var(--color-table-shell-border),inset_0_1px_0_rgba(255,255,255,0.8),0_1px_2px_rgba(0,0,0,0.05),0_12px_32px_-8px_rgba(0,0,0,0.16)] outline-none transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [corner-shape:squircle] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:opacity-0 motion-safe:data-ending-style:scale-[0.97] motion-safe:data-starting-style:scale-[0.97] motion-reduce:transition-none dark:shadow-[0_0_0_2px_var(--color-table-shell),0_0_0_3px_var(--color-table-shell-border),inset_0_1px_0_rgba(255,255,255,0.06),0_2px_4px_rgba(0,0,0,0.3),0_16px_32px_-8px_rgba(0,0,0,0.6)]";

export const DROPDOWN_ITEM_CLASS_NAME =
  "relative flex min-h-8 cursor-pointer border-y border-transparent bg-clip-padding select-none items-center gap-2 rounded-[0.625rem] px-2.5 py-1 text-sm leading-5 outline-hidden [overflow-wrap:anywhere] transition-none [corner-shape:squircle] data-inset:pl-[2.125rem] focus:bg-table-shell focus:text-foreground focus:**:text-foreground data-highlighted:bg-table-shell data-highlighted:text-foreground dark:data-highlighted:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] data-popup-open:bg-table-shell data-popup-open:text-foreground data-open:bg-transparent data-open:text-foreground data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50 *:[svg]:text-muted-foreground data-highlighted:*:[svg]:text-foreground [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0";

export const DROPDOWN_INDICATOR_ITEM_CLASS_NAME =
  "pr-[2.125rem] *:data-[slot$=indicator]:right-2.5 *:data-[slot$=indicator]:size-4";

// A group's label is a small uppercase eyebrow, like a card's heading.
export const DROPDOWN_LABEL_CLASS_NAME =
  "px-2.5 pt-2 pb-1 text-2xs font-medium uppercase tracking-wider text-subtle-foreground data-inset:pl-[2.125rem]";

export const DROPDOWN_SEPARATOR_CLASS_NAME = "mx-1.5 my-1 h-px bg-table-row-border";

export const DROPDOWN_SHORTCUT_CLASS_NAME =
  "ml-auto shrink-0 pl-4 font-sans text-xs tracking-wider text-subtle-foreground tabular-nums group-focus/dropdown-menu-item:text-subtle-foreground";
