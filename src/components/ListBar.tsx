import { type CSSProperties, type FC, type ReactNode, type RefObject } from "react";
import { ChevronDown, ChevronUp, ChevronsDownUp, ChevronsUpDown, LayoutGrid, Rows3 } from "lucide-react";
import { type RankItem } from "../types/RankTypes";
import { useScrollPosition } from "../hooks/useScrollPosition";

export type ListView = "list" | "grid";

interface ListBarProps {
  /** Items in display order (highest rank first) */
  items: RankItem[];
  listSize: number;
  /** The list's rows by rank, to track which one is scrolled to */
  cards: RefObject<Map<number, HTMLElement>>;
  /** Shown in the readout above the list */
  prompt: ReactNode;
  view: ListView;
  showViewToggle: boolean;
  allExpanded: boolean;
  onJump: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleAll: () => void;
  onToggleView: () => void;
}

const iconBtn =
  "w-8 h-8 flex items-center justify-center text-ink-3 bg-surface-3/70 border border-line hover:text-accent-ink hover:border-line-strong transition-colors";

/**
 * Sticky bar over the list: a rail of rank diamonds (passed ones filled,
 * the current one glowing), a readout of the current item, view and
 * expand controls, prev/next, and a scroll-progress hairline.
 */
const ListBar: FC<ListBarProps> = ({
  items,
  listSize,
  cards,
  prompt,
  view,
  showViewToggle,
  allExpanded,
  onJump,
  onPrev,
  onNext,
  onToggleAll,
  onToggleView,
}) => {
  const hasItems = items.length > 0;
  const { index: currentIndex, direction } = useScrollPosition(items, cards, view);
  const current = currentIndex >= 0 ? items[currentIndex] : undefined;

  return (
    <div className="sticky top-0 z-20 bg-surface-0/95 pointer-fine:bg-surface-0/85 pointer-fine:backdrop-blur-md border-b border-line vt-year-listbar">
      <div className="flex items-center gap-3 sm:gap-4 h-14 px-4">
        {/* Rank rail */}
        {hasItems ? (
          <nav aria-label="Jump to item" className="flex items-center shrink-0">
            {items.map((item, i) => {
              const isCurrent = i === currentIndex;
              const isPassed = i <= currentIndex;
              const isTop = item.rank === 1;
              return (
                <button
                  key={item.rank}
                  type="button"
                  onClick={() => onJump(i)}
                  title={`#${item.rank} ${item.name}`}
                  aria-label={`Number ${item.rank}: ${item.name}`}
                  aria-current={isCurrent || undefined}
                  className="group/dot w-4 h-8 flex items-center justify-center"
                >
                  <span
                    className={`block rotate-45 transition-all duration-300 ${isTop ? "w-2.5 h-2.5" : "w-2 h-2"} ${
                      isCurrent
                        ? "bg-accent scale-125 shadow-[0_0_10px_2px_var(--color-accent)]"
                        : isPassed
                          ? "bg-accent/70"
                          : isTop
                            ? "border border-accent group-hover/dot:bg-accent/60"
                            : "bg-zinc-700 group-hover/dot:bg-ink-4"
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        ) : (
          <span className="text-ink-4 text-xs font-mono tracking-[0.2em]">
            {listSize} to 1
          </span>
        )}

        {/* Readout: the current item, rolling as it changes */}
        <div className="hidden sm:block flex-1 min-w-0 h-5 overflow-hidden text-sm" aria-live="off">
          {current ? (
            <span
              key={current.rank}
              className="roll-in flex items-baseline gap-2 min-w-0"
              style={{ "--dir": direction } as CSSProperties}
            >
              <span className="text-accent-ink font-mono tabular-nums">#{current.rank}</span>
              <span className="truncate text-ink-2">{current.name}</span>
            </span>
          ) : (
            <span key="prompt" className="roll-in block truncate text-ink-4 text-xs font-mono leading-5">
              {prompt}
            </span>
          )}
        </div>

        {/* Controls */}
        {hasItems && (
          <div className="ml-auto flex items-center gap-1.5 shrink-0">
            {showViewToggle && (
              <button
                type="button"
                onClick={onToggleView}
                className={iconBtn}
                title={view === "list" ? "Grid view" : "List view"}
                aria-label={view === "list" ? "Show as grid" : "Show as list"}
              >
                {view === "list" ? (
                  <LayoutGrid className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Rows3 className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            )}
            {view === "list" && (
              <>
                <button
                  type="button"
                  onClick={onToggleAll}
                  className={iconBtn}
                  title={allExpanded ? "Collapse all" : "Expand all"}
                  aria-label={allExpanded ? "Collapse all items" : "Expand all items"}
                >
                  {allExpanded ? (
                    <ChevronsDownUp className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <ChevronsUpDown className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  )}
                </button>
                <button type="button" onClick={onPrev} className={iconBtn} title="Previous item (k)" aria-label="Previous item">
                  <ChevronUp className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                </button>
                <button type="button" onClick={onNext} className={iconBtn} title="Next item (j)" aria-label="Next item">
                  <ChevronDown className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Scroll progress (scroll-driven animation where supported) */}
      <span aria-hidden="true" className="scroll-progress absolute left-0 right-0 -bottom-px h-px bg-accent" />
    </div>
  );
};

export default ListBar;
