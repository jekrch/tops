import { type FC, type ReactNode, type TransitionEvent, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Share2, ZoomIn } from "lucide-react";
import { type RankItem } from "../../types/RankTypes";
import { imageColor, imageVariant } from "../../utils/imageVariant";
import Img from "./Img";
import { useImageLightbox } from "./useImageLightbox";

interface InlineDetailProps {
  /** DOM id, referenced by the card's aria-controls */
  id: string;
  item: RankItem;
  isOpen: boolean;
  /** Label for the review comment */
  reviewLabel?: string;
  /** Called once the open animation has finished */
  onOpened?: () => void;
  /** Share a link to this item */
  onShare?: () => void;
}

/**
 * Collapsible detail panel under a RankCard. The content mounts the first
 * time the panel opens, so collapsed items don't download their images, and
 * stays mounted afterwards so closing still animates.
 */
const RankInlineDetail: FC<InlineDetailProps> = ({
  id,
  item,
  isOpen,
  reviewLabel,
  onOpened,
  onShare,
}) => {
  const [hasOpened, setHasOpened] = useState(isOpen);
  if (isOpen && !hasOpened) setHasOpened(true);

  const handleTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (isOpen && e.target === e.currentTarget && e.propertyName === "grid-template-rows") {
      onOpened?.();
    }
  };

  return (
    <div
      id={id}
      inert={!isOpen}
      data-open={isOpen}
      onTransitionEnd={handleTransitionEnd}
      className={`
        grid transition-[grid-template-rows,opacity] duration-500 ease-in-out
        ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}
      `}
    >
      <div className="min-h-0 overflow-hidden">
        {hasOpened && <DetailContent item={item} reviewLabel={reviewLabel} onShare={onShare} />}
      </div>
    </div>
  );
};

function pickRandom<T>(values: T[]): T | null {
  return values.length > 0 ? values[Math.floor(Math.random() * values.length)] : null;
}

/** "Read more at BOOM! Studios": the source's name when it's the same site, else the host */
function linkLabel(item: RankItem): string {
  try {
    const host = new URL(item.link).hostname.replace(/^www\./, "");
    const source = item.description_source;
    if (source && new URL(source.link).hostname.replace(/^www\./, "") === host) return source.name;
    return host;
  } catch {
    return "the publisher";
  }
}

const DetailContent: FC<{ item: RankItem; reviewLabel?: string; onShare?: () => void }> = ({
  item,
  reviewLabel,
  onShare,
}) => {
  const allImages = useMemo(
    () => [item.cover_image, ...item.sample_images],
    [item.cover_image, item.sample_images]
  );
  const lightbox = useImageLightbox(allImages, item.name, imageColor(item.cover_image));
  const stripRef = useRef<HTMLDivElement>(null);

  // Picked once when the content first mounts
  const [bgImage] = useState(() => pickRandom(item.sample_images));

  const description = item.description.trim();

  const scrollStrip = (direction: 1 | -1) => {
    const strip = stripRef.current;
    if (strip) strip.scrollBy({ left: direction * strip.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <>
      <div className="relative border-t border-line bg-surface-2/80">
        {/* Wash in the item's own color */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklch,var(--color-item)_14%,transparent),transparent_65%)]"
        />

        <div className="stagger relative p-4 sm:p-5 space-y-6">
          {/* Cover and credits */}
          <div className="flex gap-4 sm:gap-5">
            <button
              {...lightbox.trigger(0)}
              className="group relative shrink-0 w-28 sm:w-32 cursor-zoom-in ring-1 ring-line-strong hover:ring-accent transition-shadow duration-200"
            >
              <Img
                src={item.cover_image}
                size="md"
                alt={item.name}
                className="aspect-[2/3] w-full"
                imgClassName="transition-transform duration-500 ease-out-expo group-hover:scale-105"
              />
              <ZoomOverlay iconClassName="w-6 h-6" />
            </button>

            <div className="relative flex-1 min-w-0 overflow-hidden">
              {bgImage && (
                <img
                  src={imageVariant(bgImage, "md")}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 [mask-image:linear-gradient(to_left,black,transparent_85%)]"
                />
              )}

              <div className="relative space-y-3">
                {item.category && (
                  <span className="inline-block px-2 py-0.5 bg-surface-3 text-accent-ink text-xs font-semibold uppercase tracking-wider border-l-2 border-accent">
                    {item.category}
                  </span>
                )}
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs">
                  {item.attributions.map((attr) => (
                    <div key={attr.label} className="contents">
                      <dt className="font-semibold uppercase tracking-wider text-ink-4">{attr.label}</dt>
                      <dd className="text-ink-2">{attr.values.join(", ")}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          {/* Review: the reason the item is on the list, so it leads */}
          {item.review_comment && (
            <figure className="relative pl-7 sm:pl-10">
              <span
                aria-hidden="true"
                className="absolute -top-1 left-0 text-5xl sm:text-6xl font-bold leading-none text-accent/50 select-none"
              >
                “
              </span>
              <blockquote className="text-ink-1 text-base sm:text-[1.0625rem] leading-relaxed whitespace-pre-line">
                {item.review_comment}
              </blockquote>
              {reviewLabel && (
                <figcaption className="mt-3 flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-accent-ink">
                  <span aria-hidden="true" className="w-4 h-px bg-accent" />
                  {reviewLabel}
                </figcaption>
              )}
            </figure>
          )}

          {/* Publisher description, de-emphasized */}
          {description && (
            <ClampedText id={`rank-${item.rank}-description`} text={description}>
                {item.description_source && (
                  <span>
                    via{" "}
                    <a
                      href={item.description_source.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 decoration-accent/40"
                    >
                      {item.description_source.name}
                    </a>
                  </span>
                )}
            </ClampedText>
          )}

          {/* Sample pages: a snapping strip */}
          {item.sample_images.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-ink-4">
                  Sample Pages
                </h4>
                {item.sample_images.length > 3 && (
                  <div className="hidden pointer-fine:flex gap-1">
                    <StripButton label="Scroll samples left" onClick={() => scrollStrip(-1)}>
                      <ChevronLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                    </StripButton>
                    <StripButton label="Scroll samples right" onClick={() => scrollStrip(1)}>
                      <ChevronRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                    </StripButton>
                  </div>
                )}
              </div>
              <div
                ref={stripRef}
                className="no-scrollbar edge-fade -mx-4 sm:-mx-5 px-4 sm:px-5 flex gap-2 overflow-x-auto snap-x snap-mandatory scroll-px-4 sm:scroll-px-5 py-1"
              >
                {item.sample_images.map((img, idx) => (
                  <button
                    key={img}
                    {...lightbox.trigger(idx + 1)}
                    className="group relative shrink-0 snap-start w-24 sm:w-28 ring-1 ring-line-strong hover:ring-2 hover:ring-accent transition-shadow duration-200 cursor-zoom-in"
                  >
                    <Img
                      src={img}
                      size="sm"
                      alt={`${item.name} sample ${idx + 1}`}
                      loading="lazy"
                      className="aspect-[2/3] w-full"
                    />
                    <ZoomOverlay iconClassName="w-5 h-5" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border border-accent/60 text-accent-ink hover:bg-accent hover:border-accent hover:text-zinc-950 transition-colors duration-300"
            >
              Read more at {linkLabel(item)}
              <ArrowRight
                aria-hidden="true"
                className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={2}
              />
            </a>
            {onShare && (
              <button
                type="button"
                onClick={onShare}
                className="inline-flex items-center gap-2 px-3 py-2.5 text-sm text-ink-3 border border-line-strong hover:text-ink-1 hover:border-ink-4 transition-colors duration-300"
              >
                <Share2 aria-hidden="true" className="w-4 h-4" strokeWidth={2} />
                Share
              </button>
            )}
          </div>
        </div>
      </div>

      {lightbox.viewer}
    </>
  );
};

/** Length of the collapse/expand animation (ms) */
const CLAMP_DURATION = 450;

/**
 * Text clamped to four lines with a soft fade, and a More/Less toggle when it
 * actually overflows. Opening and closing animate the height (Web Animations
 * on max-height, measured before and after the change) while the fade eases
 * in or out (.clamp-fade in App.css). `children` go beside the toggle.
 */
const ClampedText: FC<{ id: string; text: string; children?: ReactNode }> = ({ id, text, children }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);

  // Measure while clamped (on mount and whenever the width changes)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      if (el.dataset.clamped !== undefined) setOverflows(el.scrollHeight > el.clientHeight + 1);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const el = ref.current;
    const from = el?.getBoundingClientRect().height ?? 0;
    flushSync(() => setOpen((value) => !value));
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = el.getBoundingClientRect().height;
    el.animate([{ maxHeight: `${from}px` }, { maxHeight: `${to}px` }], {
      duration: CLAMP_DURATION,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
  };

  return (
    <div className="space-y-1.5">
      <p
        ref={ref}
        id={id}
        data-clamped={!open || undefined}
        data-faded={(!open && overflows) || undefined}
        className="clamp-fade overflow-hidden text-ink-3 text-sm leading-relaxed whitespace-pre-line"
      >
        {text}
      </p>
      <p className="flex items-center gap-3 text-xs text-ink-4">
        {overflows && (
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={id}
            className="group inline-flex items-center gap-1 font-semibold text-accent-ink hover:text-ink-1 transition-colors"
          >
            {open ? "Less" : "More"}
            <ChevronDown
              aria-hidden="true"
              className={`w-3.5 h-3.5 transition-transform duration-[450ms] ease-out-expo ${open ? "rotate-180" : ""}`}
              strokeWidth={2.5}
            />
          </button>
        )}
        {children}
      </p>
    </div>
  );
};

const StripButton: FC<{ label: string; onClick: () => void; children: ReactNode }> = ({
  label,
  onClick,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className="w-7 h-7 flex items-center justify-center text-ink-3 border border-line-strong hover:text-ink-1 hover:border-accent transition-colors"
  >
    {children}
  </button>
);

/** Darkening overlay with a zoom icon, shown when hovering an image tile. */
const ZoomOverlay: FC<{ iconClassName: string }> = ({ iconClassName }) => (
  <span className="absolute inset-0 flex items-center justify-center bg-zinc-950/0 group-hover:bg-zinc-950/50 transition-colors duration-200">
    <ZoomIn
      aria-hidden="true"
      className={`${iconClassName} text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200`}
      strokeWidth={2}
    />
  </span>
);

export default RankInlineDetail;
