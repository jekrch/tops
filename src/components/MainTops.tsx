import { type CSSProperties, type FC, Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { type RankItem } from "../types/RankTypes";
import { type ListConfig, fillTemplate } from "../types/ListConfig";
import { backgroundImagesFor } from "../utils/listImages";
import { imageColor } from "../utils/imageVariant";
import { runViewMorph } from "../utils/yearTransition";
import RankCard from "./shared/RankCard";
import RankInlineDetail from "./shared/InlineDetail";
import Toast, { type ToastMessage } from "./shared/Toast";
import Header from "./Header";
import ListBar, { type ListView } from "./ListBar";
import GridView from "./GridView";
import { currentIndexOf } from "../hooks/useScrollPosition";

interface MainTopsProps {
  /** The list configuration to display */
  config: ListConfig;
  /** The ranked items to display */
  items: RankItem[];
  /** All available list years, in display order */
  years?: string[];
  /** Years shown in the switcher but not selectable */
  disabledYears?: Set<string>;
  /** The year currently being shown */
  activeYear?: string;
  /** Called when the user picks a different year */
  onSelectYear?: (year: string) => void;
  /** Called when the user hovers or focuses a year, before picking it */
  onPreviewYear?: (year: string) => void;
}

/** Height of the sticky ListBar, which covers the top of the viewport */
const LIST_BAR_HEIGHT = 56;

/** The entrance animation plays once per page load, not on year switches */
let hasEntered = false;

/** Replace `{tap}` with "tap" on touch screens and "click" with a mouse. */
function renderExpandPrompt(prompt: string) {
  const parts = prompt.split("{tap}");
  return parts.map((part, i) => (
    <Fragment key={i}>
      {part}
      {i < parts.length - 1 && (
        <>
          <span className="pointer-fine:hidden">tap</span>
          <span className="hidden pointer-fine:inline">click</span>
        </>
      )}
    </Fragment>
  ));
}

/** The item rank in the URL hash (#3), if it names one of `items` */
function readHashRank(items: RankItem[]): number | null {
  const match = /^#(\d+)$/.exec(window.location.hash);
  const rank = match ? Number(match[1]) : NaN;
  return items.some((rankItem) => rankItem.rank === rank) ? rank : null;
}

/** Point the URL at an item (or at none) without adding history entries */
function writeHashRank(rank: number | null) {
  const url = new URL(window.location.href);
  url.hash = rank === null ? "" : String(rank);
  if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
}

/** A diamond in the accent color, for the tab icon */
function faviconFor(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="7" y="7" width="18" height="18" transform="rotate(45 16 16)" fill="${color}"/><rect x="12.5" y="12.5" width="7" height="7" transform="rotate(45 16 16)" fill="#0c0c0e"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

const MainTops: FC<MainTopsProps> = ({
  config,
  items,
  years = [],
  disabledYears,
  activeYear,
  onSelectYear,
  onPreviewYear,
}) => {
  const { branding, meta, content, theme } = config;
  const pageTitle = fillTemplate(meta.pageTitle ?? "", meta);
  const hasItems = items.length > 0;
  const featureTop = content.featureTop ?? true;
  const showViewToggle = (content.gridView ?? true) && hasItems;
  const reviewLabel = content.reviewLabel ?? branding.authorInitials;

  // Sort by rank descending (highest to 1) for the list
  const sortedItems = useMemo(() => [...items].sort((a, b) => b.rank - a.rank), [items]);

  // Opened from an item link (#3) when the page loads
  const [initialRank] = useState(() => readHashRank(items));
  const [expandedRanks, setExpandedRanks] = useState<Set<number>>(
    () => new Set(initialRank === null ? [] : [initialRank])
  );
  const [view, setView] = useState<ListView>("list");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [enter] = useState(() => !hasEntered);

  // Cached per list, so they're known (and prefetched) before the year
  // switch renders this list and the view transition snapshots it.
  const bgImages = backgroundImagesFor(items);
  const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const listRef = useRef<HTMLDivElement>(null);
  // Rank to scroll to once its detail panel finishes opening
  const pendingScrollRank = useRef<number | null>(null);

  useEffect(() => {
    hasEntered = true;
  }, []);

  useEffect(() => {
    if (pageTitle) document.title = pageTitle;
  }, [pageTitle]);

  // Expose the accent as --accent on <html> (the `accent` Tailwind color), so
  // portaled content like the lightbox picks it up too, and carry it into the
  // browser chrome and tab icon. Layout effect so it's applied before paint
  // and before the year view transition's snapshot.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent", theme.accentColor);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.accentColor);
    document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.setAttribute("href", faviconFor(theme.accentColor));
    return () => {
      root.style.removeProperty("--accent");
    };
  }, [theme.accentColor]);

  // --- Navigation ---------------------------------------------------------

  const scrollToCard = useCallback((rank: number, behavior: ScrollBehavior = "smooth") => {
    cardRefs.current.get(rank)?.scrollIntoView({ behavior, block: "start" });
  }, []);

  // Land on a linked item when the page loads
  useEffect(() => {
    if (initialRank === null) return;
    const frame = requestAnimationFrame(() => scrollToCard(initialRank, "auto"));
    return () => cancelAnimationFrame(frame);
  }, [initialRank, scrollToCard]);

  /**
   * Expand an item and scroll it to the top once its panel has finished
   * opening (near the bottom of the page there isn't room until it has).
   */
  const expandAndScroll = useCallback(
    (rank: number) => {
      writeHashRank(rank);
      if (expandedRanks.has(rank)) {
        pendingScrollRank.current = null;
        scrollToCard(rank);
        return;
      }
      pendingScrollRank.current = rank;
      setExpandedRanks((prev) => new Set(prev).add(rank));
    },
    [expandedRanks, scrollToCard]
  );

  const handleOpened = (rank: number) => {
    if (pendingScrollRank.current !== rank) return;
    pendingScrollRank.current = null;
    scrollToCard(rank);
  };

  // Follow edits to the hash (e.g. pasting an item link into the same tab)
  useEffect(() => {
    const onHashChange = () => {
      const rank = readHashRank(items);
      if (rank === null) return;
      setView("list");
      expandAndScroll(rank);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [items, expandAndScroll]);

  // Let go of an item link (#3) once its item has been in view and the reader
  // has scrolled it away, so the URL doesn't keep pointing at it. It must be
  // seen first: right after the hash is set, the page may still be scrolling
  // toward the item.
  useEffect(() => {
    let frame = 0;
    let rank: number | null = null;
    let seen = false;
    const update = () => {
      frame = 0;
      const hashRank = readHashRank(items);
      if (hashRank !== rank) {
        rank = hashRank;
        seen = false;
      }
      if (rank === null) return;
      const el = cardRefs.current.get(rank);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const inView = rect.bottom > LIST_BAR_HEIGHT && rect.top < window.innerHeight;
      if (inView) {
        seen = true;
      } else if (seen) {
        writeHashRank(null);
        rank = null;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, [items]);

  // Navigate to an item: expand it and scroll to it. Scroll right away (the
  // card's top doesn't move as it expands) and again once open, in case the
  // page was too short to reach it at first.
  const navigateToIndex = (index: number) => {
    const rankItem = sortedItems[index];
    if (!rankItem) return;
    if (view === "grid") {
      openFromGrid(rankItem.rank);
      return;
    }
    if (!expandedRanks.has(rankItem.rank)) scrollToCard(rankItem.rank);
    expandAndScroll(rankItem.rank);
  };

  // Measured on demand: the scroll position lives in ListBar, so scrolling
  // doesn't re-render the whole list
  const goToPrev = () => {
    const index = currentIndexOf(sortedItems, cardRefs.current);
    navigateToIndex(index > 0 ? index - 1 : sortedItems.length - 1);
  };

  const goToNext = () => {
    const index = currentIndexOf(sortedItems, cardRefs.current);
    navigateToIndex(index < sortedItems.length - 1 ? index + 1 : 0);
  };

  const handleCardClick = (rank: number) => {
    if (!expandedRanks.has(rank)) {
      expandAndScroll(rank);
      return;
    }
    if (pendingScrollRank.current === rank) pendingScrollRank.current = null;
    if (readHashRank(items) === rank) writeHashRank(null);
    setExpandedRanks((prev) => {
      const next = new Set(prev);
      next.delete(rank);
      return next;
    });
  };

  const allExpanded = hasItems && expandedRanks.size === items.length;

  const toggleAll = () => {
    pendingScrollRank.current = null;
    if (allExpanded) {
      writeHashRank(null);
      setExpandedRanks(new Set());
    } else {
      setExpandedRanks(new Set(items.map((rankItem) => rankItem.rank)));
    }
  };

  const collapseAll = () => {
    if (expandedRanks.size === 0) return;
    pendingScrollRank.current = null;
    writeHashRank(null);
    setExpandedRanks(new Set());
  };

  // --- List <-> grid ------------------------------------------------------

  /** Keep the top of the list in view when its height changes under the user */
  const keepListTopInView = () => {
    const list = listRef.current;
    if (!list) return;
    const top = list.getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > top) window.scrollTo({ top });
  };

  const toggleView = () => {
    runViewMorph(
      () => setView((current) => (current === "list" ? "grid" : "list")),
      keepListTopInView
    );
  };

  /** From the grid: switch to the list with the item open and in view */
  const openFromGrid = (rank: number) => {
    writeHashRank(rank);
    pendingScrollRank.current = null;
    runViewMorph(
      () => {
        setView("list");
        setExpandedRanks((prev) => new Set(prev).add(rank));
      },
      () => scrollToCard(rank, "auto")
    );
  };

  // --- Sharing ------------------------------------------------------------

  const showToast = useCallback((text: string) => setToast({ id: Date.now(), text }), []);
  const hideToast = useCallback(() => setToast(null), []);

  const shareItem = async (rankItem: RankItem) => {
    const url = new URL(window.location.href);
    url.hash = String(rankItem.rank);
    const title = `#${rankItem.rank} ${rankItem.name}${pageTitle ? ` · ${pageTitle}` : ""}`;

    // The share sheet on phones; a copied link on desktops
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url: url.href });
      } catch {
        // Dismissed
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url.href);
      showToast("Link copied");
    } catch {
      showToast(url.href);
    }
  };

  // --- Keyboard -----------------------------------------------------------

  const selectYearStep = (step: 1 | -1) => {
    const start = years.indexOf(activeYear ?? "");
    for (let i = start + step; i >= 0 && i < years.length; i += step) {
      if (!disabledYears?.has(years[i])) {
        onSelectYear?.(years[i]);
        return;
      }
    }
  };

  // j/k: next/previous item, Esc: collapse all, [ and ]: newer/older year.
  // Re-bound every render so the handlers see current state.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      // The lightbox has its own keys
      if (document.querySelector(".tops-lightbox")) return;

      switch (e.key) {
        case "j":
          if (hasItems) goToNext();
          break;
        case "k":
          if (hasItems) goToPrev();
          break;
        case "Escape":
          collapseAll();
          break;
        case "[":
          selectYearStep(-1);
          break;
        case "]":
          selectYearStep(1);
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const setCardRef = (rank: number, el: HTMLDivElement | null) => {
    if (el) {
      cardRefs.current.set(rank, el);
    } else {
      cardRefs.current.delete(rank);
    }
  };

  const footerLinks = [branding.authorLink, ...(branding.footerLinks ?? [])].filter((href) => !!href);

  return (
    <div className="min-h-screen bg-surface-0 text-ink-1" data-enter={enter || undefined}>
      <Header
        config={config}
        bgImages={bgImages}
        years={years}
        disabledYears={disabledYears}
        activeYear={activeYear}
        onSelectYear={onSelectYear}
        onPreviewYear={onPreviewYear}
      />

      <main className="max-w-3xl mx-auto">
        <ListBar
          items={sortedItems}
          listSize={meta.listSize}
          cards={cardRefs}
          prompt={expandedRanks.size > 0 || !content.expandPrompt ? "" : renderExpandPrompt(content.expandPrompt)}
          view={view}
          showViewToggle={showViewToggle}
          allExpanded={allExpanded}
          onJump={navigateToIndex}
          onPrev={goToPrev}
          onNext={goToNext}
          onToggleAll={toggleAll}
          onToggleView={toggleView}
        />

        {/* Year Content (animated as one layer on year switch) */}
        <div ref={listRef} className="vt-year-list">
          {/* Empty State */}
          {!hasItems && (
            <div className="px-4 py-20 text-center">
              <p className="text-ink-3 text-sm">
                The <span className="text-accent-ink font-semibold">{meta.year}</span> list is still in the works.
              </p>
              <p className="text-ink-4 text-xs font-mono mt-2">check back soon</p>
            </div>
          )}

          {view === "grid" ? (
            <GridView items={sortedItems} onSelect={openFromGrid} />
          ) : (
            <div className="divide-y divide-line">
              {sortedItems.map((rankItem, i) => {
                const isOpen = expandedRanks.has(rankItem.rank);
                const detailId = `rank-${rankItem.rank}-detail`;
                return (
                  <div
                    key={rankItem.rank}
                    ref={(el) => setCardRef(rankItem.rank, el)}
                    className="enter scroll-mt-14"
                    style={
                      {
                        "--item-color": imageColor(rankItem.cover_image),
                        "--i": Math.min(i, 8) + 4,
                      } as CSSProperties
                    }
                  >
                    <RankCard
                      item={rankItem}
                      isSelected={isOpen}
                      onClick={() => handleCardClick(rankItem.rank)}
                      controls={detailId}
                      featured={featureTop && rankItem.rank === 1}
                    />
                    <RankInlineDetail
                      id={detailId}
                      item={rankItem}
                      isOpen={isOpen}
                      reviewLabel={reviewLabel}
                      onOpened={() => handleOpened(rankItem.rank)}
                      onShare={() => shareItem(rankItem)}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Footer */}
          <footer className="flex flex-col items-center gap-5 px-4 pt-10 pb-12">
            <div aria-hidden="true" className="flex items-center gap-2">
              <div className="w-2 h-2 bg-accent opacity-40 rotate-45" />
              <div className="w-3 h-3 bg-accent opacity-60 rotate-45" />
              <div className="w-4 h-4 bg-accent rotate-45" />
              <div className="w-3 h-3 bg-accent opacity-60 rotate-45" />
              <div className="w-2 h-2 bg-accent opacity-40 rotate-45" />
            </div>
            {hasItems && (
              <p className="hidden pointer-fine:block text-ink-4 text-xs font-mono">
                j / k to move · esc to collapse{years.length > 1 ? " · [ ] to change year" : ""}
              </p>
            )}
            {footerLinks.length > 0 && (
              <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
                {footerLinks.map((href) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink-4 hover:text-accent-ink text-xs transition-colors"
                  >
                    {href?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                  </a>
                ))}
              </div>
            )}
          </footer>
        </div>
      </main>

      <Toast message={toast} onDone={hideToast} />
    </div>
  );
};

export default MainTops;
