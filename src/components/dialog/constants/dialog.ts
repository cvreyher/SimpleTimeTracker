export const DIALOG_POPUP_MOTION_CLASS_NAME =
  "transition-[opacity,scale,translate,clip-path] duration-200 ease-out data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:opacity-0 motion-safe:data-ending-style:scale-[0.96] motion-safe:data-starting-style:scale-[0.96]";

export const DIALOG_BACKDROP_MOTION_CLASS_NAME =
  "transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:opacity-0";

/** Height of the nested dialog in front, set on a stacked parent popup. */
export const DIALOG_STACK_HEIGHT_VAR = "--nested-dialog-height";

/** Scale of a stacked parent popup while a nested dialog is in front. */
export const DIALOG_STACK_SCALE_VAR = "--nested-dialog-scale";

/** Scale for a stacked parent no wider than the nested dialog. */
export const DIALOG_STACK_MAX_SCALE = 0.95;

/**
 * The `stacked` variant: when a dialog opens another one, the parent shrinks
 * to the nested dialog's height and scales down (0.95, or less if it is wider
 * than the nested one), then lifts so its top edge peeks out 0.75rem above
 * it. Closing the nested dialog reverses it. The `(1 - scale) * 50%` term in
 * the lift compensates for scaling around the centre.
 *
 * The clip starts on the card's own edge (1px out for the ring, with its
 * corner radius), because `clip-path: none` can't interpolate and a looser
 * start inset makes the cut lag behind and show up as a hard edge. That is
 * also why the variant is opt-in: it clips shadows outside the card.
 *
 * A veil over the content hides the old step quickly on the way in, and on
 * the way out waits until the dialog in front has mostly faded, so the two
 * steps never read as one double-exposed layer.
 *
 * Without measured values (e.g. a Sheet nested in the dialog) the fallbacks
 * treat the nested dialog as the parent's own size.
 */
export const DIALOG_STACKED_CLASS_NAME =
  "[clip-path:inset(-1px_round_calc(0.75rem_+_1px))] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-inherit after:opacity-0 after:transition-opacity after:delay-75 after:duration-150 after:ease-out data-nested-dialog-open:scale-[var(--nested-dialog-scale,0.95)] data-nested-dialog-open:translate-y-[calc(-0.5_*_var(--nested-dialog-height,100%)_-_0.75rem_-_(1_-_var(--nested-dialog-scale,0.95))_*_50%)] data-nested-dialog-open:[clip-path:inset(-1px_-1px_calc(100%_-_var(--nested-dialog-height,100%))_-1px_round_calc(0.75rem_+_1px))] data-nested-dialog-open:after:opacity-100 data-nested-dialog-open:after:delay-0 data-nested-dialog-open:after:duration-100 motion-reduce:transition-opacity";

/**
 * A dialog in front of a stacked one turns opaque in 120ms (its scale keeps
 * 200ms), so the card shrinking behind it stops showing through sooner, and
 * leaves in 100ms, ahead of the card growing back. The durations follow the
 * order of the properties in `DIALOG_POPUP_MOTION_CLASS_NAME`.
 */
export const DIALOG_IN_STACK_POPUP_CLASS_NAME =
  "[transition-duration:120ms,200ms,200ms,200ms]! data-ending-style:duration-100!";

/** Dialogs in front of a stacked one reuse its backdrop instead of dimming twice. */
export const DIALOG_NESTED_BACKDROP_CLASS_NAME =
  "bg-transparent supports-backdrop-filter:backdrop-blur-none";
