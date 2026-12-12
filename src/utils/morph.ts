import type { CSSProperties } from "react";

/**
 * Style for a cover that takes part in the list <-> grid morph: with the
 * `vt-cover` class, it gets this view-transition name while the morph runs
 * (see yearTransition.css). The same rank must have it in both layouts.
 */
export function coverMorphStyle(rank: number): CSSProperties {
  return { "--vt-cover": `cover-${rank}` } as CSSProperties;
}
