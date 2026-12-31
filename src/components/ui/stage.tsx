// The dark green top every page opens with, as in the phone app: a big serif
// title whose words between *stars* are set in lime italics. It follows
// <Navbar />, which is the same colour, so the two read as one block.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, Search } from "lucide-react";

export function StageWords({ children }: { children: string }) {
  return children.split("*").map((part, i) =>
    i % 2 ? (
      <em key={i} className="text-lime">
        {part}
      </em>
    ) : (
      part
    ),
  );
}

/** Two soft lamps that come on as the page opens, then rest. */
export function StageLight() {
  return (
    <span aria-hidden="true" className="stage-light">
      <i />
      <i />
    </span>
  );
}

export function Stage({
  title,
  body,
  back,
  aside,
  children,
  center = false,
  className = "",
}: {
  title: string;
  body?: ReactNode;
  back?: { to: string; label: string };
  /** Sits beside the title on wide screens. */
  aside?: ReactNode;
  /** Controls under the title: search, tabs, buttons. */
  children?: ReactNode;
  center?: boolean;
  className?: string;
}) {
  return (
    <section className={`stage ${className}`}>
      <StageLight />
      <div className="page relative pb-10 pt-6 lg:pb-14 lg:pt-10">
        {back && (
          <Link
            to={back.to}
            className="mb-6 inline-flex h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 pl-2.5 pr-4 text-sm font-semibold text-white transition-colors hover:bg-white/20"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            {back.label}
          </Link>
        )}
        <div className={aside ? "grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16" : ""}>
          <div className={center ? "mx-auto max-w-3xl text-center" : ""}>
            <h1 className="stage-rise max-w-4xl font-display text-[2.375rem] leading-[1.1] tracking-[-0.02em] text-white text-balance sm:text-5xl lg:text-6xl">
              <StageWords>{title}</StageWords>
            </h1>
            {body && (
              <div className={`stage-rise mt-4 max-w-xl text-base leading-relaxed text-white/75 ${center ? "mx-auto" : ""}`}>
                {body}
              </div>
            )}
            {children && <div className="stage-rise mt-7">{children}</div>}
          </div>
          {aside}
        </div>
      </div>
    </section>
  );
}

/** The white search field on the dark top. Without onSubmit it filters as you type. */
export function StageSearch({
  value,
  onChange,
  placeholder,
  onSubmit,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  onSubmit?: () => void;
}) {
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className="flex h-15 max-w-2xl items-center rounded-full bg-white p-1.5 pl-5 text-ink focus-within:ring-3 focus-within:ring-lime"
    >
      <Search className="h-5 w-5 shrink-0 text-ink-3" aria-hidden="true" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        enterKeyHint="search"
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-ink-3"
      />
      {onSubmit && (
        <button
          type="submit"
          className="h-full rounded-full bg-primary px-6 text-[15px] font-bold text-white transition-colors hover:bg-primary-press"
        >
          Search
        </button>
      )}
    </form>
  );
}

/** Buttons for the dark top. */
// eslint-disable-next-line react-refresh/only-export-components
export const stageButton =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-lime px-6 text-[15px] font-bold text-stage transition hover:brightness-105 active:scale-[0.98]";
// eslint-disable-next-line react-refresh/only-export-components
export const stageGhost =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 text-[15px] font-semibold text-white transition hover:bg-white/20 active:scale-[0.98]";
