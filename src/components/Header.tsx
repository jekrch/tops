import { type CSSProperties, type FC, Fragment, useEffect, useRef } from "react";
import { type ListConfig, type ListMeta, fillTemplate } from "../types/ListConfig";

interface HeaderProps {
  config: ListConfig;
  /** Backdrop images (already resolved to variants) */
  bgImages: string[];
  years: string[];
  disabledYears?: Set<string>;
  activeYear?: string;
  onSelectYear?: (year: string) => void;
  onPreviewYear?: (year: string) => void;
}

/** Stagger index for the page-load entrance (see .enter in App.css) */
const enter = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Fill a config template, wrapping each occurrence of `token` in a span.
 * `firstClassName` is added to the first occurrence only (view-transition
 * names must be unique on the page).
 */
function renderHighlighted(
  template: string,
  token: string,
  meta: ListMeta,
  className: string,
  firstClassName = ""
) {
  const value = fillTemplate(token, meta);
  const parts = template.split(token);
  return parts.map((part, i) => (
    <Fragment key={i}>
      {fillTemplate(part, meta)}
      {i < parts.length - 1 && (
        <span className={i === 0 && firstClassName ? `${className} ${firstClassName}` : className}>
          {value}
        </span>
      )}
    </Fragment>
  ));
}

/**
 * The backdrop images side by side, with thin gutters like comic panels.
 * Each layer drifts on the same clock, so stacked copies stay aligned.
 */
const Panels: FC<{ images: string[]; className?: string }> = ({ images, className = "" }) => (
  <div className={`absolute -inset-2 flex gap-1 drift ${className}`}>
    {/* <img> rather than CSS backgrounds so the year transition can
        wait for them to decode before snapshotting */}
    {images.map((src, i) => (
      <img
        key={i}
        src={src}
        alt=""
        decoding="async"
        className="flex-1 min-w-0 h-full object-cover"
      />
    ))}
  </div>
);

const Header: FC<HeaderProps> = ({
  config,
  bgImages,
  years,
  disabledYears,
  activeYear,
  onSelectYear,
  onPreviewYear,
}) => {
  const { branding, meta, content } = config;
  const initials = branding.authorInitials?.split("") || [];
  const headerRef = useRef<HTMLElement>(null);

  // Pause the backdrop drift while the header is out of view (.drift in App.css)
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const observer = new IntersectionObserver(([entry]) => {
      header.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return (
    <header ref={headerRef} className="grain relative bg-surface-2 border-b border-line overflow-hidden vt-year-header">
      {/* Backdrop: the year's art as panels, with an angled edge. Soft and
          shaded behind the text; sharp and bright in focus windows over the
          empty space beside it (wide screens only). */}
      {bgImages.length > 0 && (
        <div
          aria-hidden="true"
          className="absolute inset-0 vt-year-backdrop [clip-path:polygon(0_0,100%_0,100%_72%,0_100%)]"
        >
          <Panels images={bgImages} className="blur-[2px] saturate-125 opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-b from-surface-2/25 to-surface-2/55 max-sm:to-surface-2/70" />
          {/* Extra shade behind the title and badge so they stay readable over busy art */}
          <div className="absolute inset-0 bg-gradient-to-r from-surface-2/85 via-surface-2/25 to-surface-2/65" />

          {/* Focus window: the same panels, in sync, fading in through soft
              ellipses placed clear of the text (.focus-window in App.css) */}
          <div className="focus-window absolute inset-0">
            <Panels images={bgImages} className="saturate-110" />
            <div className="absolute inset-0 bg-surface-2/10" />
          </div>

          {/* Settle into the panel color toward the angled edge */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent from-45% to-surface-2" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,var(--color-accent-soft),transparent_55%)]" />
        </div>
      )}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-14">
        <div className="flex flex-col gap-7">
          {/* Title Block */}
          <div className="flex items-center justify-between gap-6 vt-year-heading">
            <div className="flex items-stretch gap-4 sm:gap-5 min-w-0">
              <div className="enter-bar w-1.5 sm:w-2 shrink-0 bg-accent" />
              <div className="min-w-0 py-1">
                <div className="enter" style={enter(0)}>
                  {branding.authorLink ? (
                    <a
                      href={branding.authorLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs uppercase tracking-[0.3em] text-accent-ink font-semibold hover:text-ink-1 transition-colors"
                    >
                      {branding.authorName}
                    </a>
                  ) : (
                    <p className="text-xs uppercase tracking-[0.3em] text-accent-ink font-semibold">
                      {branding.authorName}
                    </p>
                  )}
                </div>
                <h1
                  className="enter mt-2 text-[clamp(2.25rem,6.5vw,4.5rem)] leading-[0.95] font-bold tracking-[-0.04em]"
                  style={enter(1)}
                >
                  {renderHighlighted(
                    meta.title,
                    "{n}",
                    meta,
                    "bg-gradient-to-br from-accent-ink to-accent bg-clip-text text-transparent"
                  )}
                </h1>
                {meta.subtitle && (
                  <p className="enter mt-3 text-ink-3 text-sm sm:text-base" style={enter(2)}>
                    {renderHighlighted(
                      meta.subtitle,
                      "{year}",
                      meta,
                      "text-accent-ink font-semibold",
                      "inline-block vt-year-num-subtitle"
                    )}
                  </p>
                )}
              </div>
            </div>

            {/* Author Badge */}
            {initials.length >= 2 && (
              <div className="enter isolate relative hidden md:flex flex-col items-end gap-1.5 shrink-0" style={enter(2)}>
                {/* Soft local shade, so the badge reads over light art */}
                <span
                  aria-hidden="true"
                  className="absolute -inset-x-10 -inset-y-8 -z-10 bg-[radial-gradient(closest-side,rgb(24_24_27/0.8),transparent)]"
                />
                <div className="flex items-baseline gap-1 text-5xl font-bold tracking-[-0.04em] leading-none">
                  <span className="text-accent">{initials[0]}</span>
                  <span className="text-zinc-600">{initials[1]}</span>
                </div>
                <div className="w-full h-0.5 bg-gradient-to-r from-accent to-transparent" />
                <span className="text-ink-4 text-xs font-mono tracking-[0.3em] vt-year-num-badge">
                  {meta.year}
                </span>
              </div>
            )}
          </div>

          {/* Year Switcher */}
          {years.length > 1 && (
            <nav
              aria-label="List year"
              className="enter flex flex-wrap items-center gap-2 vt-year-switcher"
              style={enter(3)}
            >
              {years.map((year) => {
                const isActive = year === activeYear;
                const isDisabled = !isActive && !!disabledYears?.has(year);
                return (
                  <button
                    key={year}
                    type="button"
                    onClick={() => onSelectYear?.(year)}
                    onPointerEnter={() => onPreviewYear?.(year)}
                    onFocus={() => onPreviewYear?.(year)}
                    disabled={isDisabled}
                    title={isDisabled ? "Coming soon" : undefined}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative px-3 py-1.5 text-xs font-mono tracking-[0.2em] border transition-colors duration-300 ${
                      isActive
                        ? "border-transparent text-accent-ink"
                        : isDisabled
                          ? "border-line text-zinc-700 cursor-not-allowed"
                          : "border-line-strong text-ink-4 hover:text-ink-1 hover:border-ink-4"
                    }`}
                  >
                    {/* Only the active button renders the indicator; its shared
                        view-transition-name makes it glide between years */}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute -inset-px border border-accent bg-accent/10 vt-year-indicator"
                      />
                    )}
                    <span className="relative">{year}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* Intro Note */}
          {content.introText && (
            <div className="enter max-w-2xl vt-year-intro" style={enter(4)}>
              <p className="text-ink-3 text-sm sm:text-[0.9375rem] leading-relaxed border-l-2 border-line-strong pl-4">
                {content.introText}
              </p>
            </div>
          )}
        </div>

        {/* Tucked against the hero's bottom edge, clear of the intro */}
        {content.headerLink && (
          <p
            className="enter absolute bottom-2 left-4 sm:left-6 text-ink-4 text-[0.6875rem] leading-4"
            style={enter(5)}
          >
            {content.headerLink.text}{" "}
            <a
              href={content.headerLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-4 underline decoration-line-strong underline-offset-2 hover:text-accent-ink hover:decoration-accent transition-colors"
            >
              {content.headerLink.linkText}
            </a>
          </p>
        )}
      </div>
    </header>
  );
};

export default Header;
