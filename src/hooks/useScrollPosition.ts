import { type RefObject, useEffect, useState } from "react";
import { type RankItem } from "../types/RankTypes";

/** A card counts as "current" once its top is this close to the viewport top */
const CURRENT_THRESHOLD = 120;

/** Index (in `items`) of the item scrolled to, or -1 above the list */
export function currentIndexOf(items: RankItem[], cards: Map<number, HTMLElement>): number {
  let index = -1;
  items.forEach((rankItem, i) => {
    const el = cards.get(rankItem.rank);
    if (el && el.getBoundingClientRect().top <= CURRENT_THRESHOLD) index = i;
  });
  return index;
}

/**
 * The item scrolled to, and which way it last moved (+1 down the list, -1
 * up), updated at most once a frame. Keep it in the smallest component that
 * shows it: every change re-renders whatever holds this state.
 */
export function useScrollPosition(
  items: RankItem[],
  cards: RefObject<Map<number, HTMLElement>>,
  /** Re-measure when this changes (e.g. the cards were swapped out) */
  layoutKey?: unknown
) {
  const [position, setPosition] = useState({ index: -1, direction: 1 });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const index = currentIndexOf(items, cards.current);
      setPosition((prev) =>
        prev.index === index ? prev : { index, direction: index > prev.index ? 1 : -1 }
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items, cards, layoutKey]);

  return position;
}
