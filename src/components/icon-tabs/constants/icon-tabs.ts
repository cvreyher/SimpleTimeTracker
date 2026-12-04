export const ICON_TABS_INDICATOR_MS = 300;

/**
 * A small dualtone block: the shell is the track and the active tab is the
 * lifted card in its 2px rim. The corner is a 12px squircle (8px round where
 * corner-shape is unsupported), like Notra buttons and fields.
 */
export const ICON_TABS_TRACK_CLASS_NAME =
  "rounded-[0.5rem] border border-shell-border bg-shell [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[0.75rem]";

/** The track's corner minus its 1px border and 2px rim, so both share a centre. */
export const ICON_TABS_INNER_RADIUS_CLASS_NAME =
  "rounded-[0.3125rem] [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[0.5625rem]";

/** The active tab's surface: the dualtone card. */
export const ICON_TABS_INDICATOR_CLASS_NAME = `${ICON_TABS_INNER_RADIUS_CLASS_NAME} border border-table-card-border bg-table-card shadow-table-card`;
