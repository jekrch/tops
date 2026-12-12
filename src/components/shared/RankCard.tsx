import { type FC, type PointerEvent } from "react";
import { ChevronDown } from "lucide-react";
import { type RankItem } from "../../types/RankTypes";
import { coverMorphStyle } from "../../utils/morph";
import Img from "./Img";

interface RankCardProps {
  item: RankItem;
  isSelected: boolean;
  onClick: () => void;
  /** id of the detail panel this card expands */
  controls: string;
  /** Larger row for the list's #1 */
  featured?: boolean;
}

/** Track the pointer for the row spotlight (see .spotlight in App.css) */
function trackPointer(e: PointerEvent<HTMLButtonElement>) {
  if (e.pointerType !== "mouse") return;
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

const RankCard: FC<RankCardProps> = ({ item, isSelected, onClick, controls, featured = false }) => {
  const cardAttributions = item.attributions.filter((attr) => attr.showOnCard);

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerMove={trackPointer}
      aria-expanded={isSelected}
      aria-controls={controls}
      className={`
        spotlight focus-inset group relative w-full text-left overflow-hidden
        transition-colors duration-300
        ${isSelected
          ? "bg-[linear-gradient(90deg,color-mix(in_oklch,var(--color-item)_18%,var(--color-surface-1)),var(--color-surface-1)_75%)]"
          : featured
            ? "bg-[linear-gradient(90deg,var(--color-accent-soft),var(--color-surface-1)_70%)] hover:bg-surface-2"
            : "bg-surface-1/60 hover:bg-surface-2/80"
        }
      `}
    >
      {/* Accent edge: draws in when the row opens */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1 bg-accent origin-top transition-transform duration-500 ease-out-expo ${
          isSelected ? "scale-y-100" : "scale-y-0"
        }`}
      />
      {featured && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-accent via-accent/40 to-transparent"
        />
      )}

      <div className={`relative flex items-center gap-3 sm:gap-5 px-4 ${featured ? "py-5 sm:py-7" : "py-4"}`}>
        {/* Rank numeral: outlined until hovered or open */}
        <span
          data-active={isSelected || undefined}
          className={`rank-num shrink-0 text-center font-bold tabular-nums leading-none tracking-[-0.04em] ${
            featured ? "w-14 sm:w-20 text-6xl sm:text-7xl" : "w-12 sm:w-16 text-4xl sm:text-5xl"
          }`}
        >
          {item.rank}
        </span>

        {/* Cover: lifts, with a glow in the cover's own color */}
        <Img
          src={item.cover_image}
          size={featured ? "md" : "sm"}
          alt={item.name}
          loading={featured ? "eager" : "lazy"}
          style={coverMorphStyle(item.rank)}
          className={`
            vt-cover shrink-0 aspect-[2/3] ring-1 pointer-fine:will-change-transform transition-[translate,box-shadow] duration-500 ease-out-expo
            ${featured ? "w-24 sm:w-28" : "w-[4.5rem]"}
            ${isSelected
              ? "ring-accent/70 shadow-[0_10px_30px_-10px_var(--color-item)]"
              : "ring-line-strong group-hover:-translate-y-0.5 group-hover:shadow-[0_10px_30px_-12px_var(--color-item)]"
            }
          `}
        />

        {/* Item Info */}
        <div className="flex-1 min-w-0">
          {featured && (
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-accent-ink">
              No. 1
            </p>
          )}
          <h3
            className={`font-semibold leading-tight tracking-[-0.01em] line-clamp-2 transition-colors duration-300 ${
              featured ? "text-xl sm:text-2xl" : "text-base sm:text-lg"
            } ${isSelected ? "text-accent-ink" : "text-ink-1"}`}
          >
            {item.name}
          </h3>
          {item.category && (
            <p className="mt-0.5 text-ink-3 text-sm truncate">{item.category}</p>
          )}
          {cardAttributions.length > 0 && (
            <p className="text-ink-4 text-xs truncate">
              {cardAttributions.map((attr) => attr.values.join(", ")).join(" · ")}
            </p>
          )}
        </div>

        {/* Expand Indicator */}
        <ChevronDown
          aria-hidden="true"
          className={`shrink-0 w-5 h-5 transition-[rotate,color] duration-300 ${
            isSelected ? "rotate-180 text-accent-ink" : "text-ink-4 group-hover:text-accent-ink"
          }`}
          strokeWidth={2}
        />
      </div>
    </button>
  );
};

export default RankCard;
