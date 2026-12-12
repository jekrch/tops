import { type CSSProperties, type FC } from "react";
import { type RankItem } from "../types/RankTypes";
import { imageColor } from "../utils/imageVariant";
import { coverMorphStyle } from "../utils/morph";
import Img from "./shared/Img";

interface GridViewProps {
  /** Items in display order (highest rank first) */
  items: RankItem[];
  /** Open an item in the list view */
  onSelect: (rank: number) => void;
}

/**
 * Poster wall of every cover. Covers share view-transition names with the
 * list's covers, so switching views morphs one into the other.
 */
const GridView: FC<GridViewProps> = ({ items, onSelect }) => (
  <ol className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-3 gap-y-6 px-4 py-6">
    {items.map((item) => {
      const isTop = item.rank === 1;
      return (
        <li key={item.rank} style={{ "--item-color": imageColor(item.cover_image) } as CSSProperties}>
          <button
            type="button"
            onClick={() => onSelect(item.rank)}
            className="group block w-full text-left"
          >
            <span className="relative block">
              <Img
                src={item.cover_image}
                size="md"
                alt={item.name}
                loading={item.rank <= 5 ? "eager" : "lazy"}
                style={coverMorphStyle(item.rank)}
                className={`vt-cover aspect-[2/3] w-full ring-1 pointer-fine:will-change-transform transition-[translate,box-shadow] duration-500 ease-out-expo group-hover:-translate-y-1 group-hover:shadow-[0_18px_40px_-16px_var(--color-item)] ${
                  isTop ? "ring-accent" : "ring-line-strong"
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-zinc-950/85 to-transparent"
              />
              <span
                className={`absolute left-2 bottom-1 text-5xl font-bold tabular-nums leading-none tracking-[-0.05em] ${
                  isTop ? "text-accent-ink" : "text-ink-1"
                }`}
              >
                <span className="sr-only">Number </span>
                {item.rank}
              </span>
            </span>
            <span className="mt-2.5 block text-sm font-semibold leading-snug text-ink-1 line-clamp-2 group-hover:text-accent-ink transition-colors">
              {item.name}
            </span>
            {item.category && (
              <span className="block text-xs text-ink-4 truncate">{item.category}</span>
            )}
          </button>
        </li>
      );
    })}
  </ol>
);

export default GridView;
