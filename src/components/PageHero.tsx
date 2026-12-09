import type { ReactNode } from "react";

interface PageHeroProps {
  badgeIcon?: ReactNode;
  badgeLabel: string;
  title: string;
  description: string;
  children?: ReactNode;
}

/**
 * Shared dark-plum page hero header used by top-level subpages.
 */
export function PageHero({
  badgeIcon,
  badgeLabel,
  title,
  description,
  children,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-[#22002b] py-16 text-white sm:py-20">
      <div
        aria-hidden="true"
        className="bg-subtle-lattice pointer-events-none absolute inset-0 opacity-50"
      />
      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#ffcc00]/30 bg-[#ffcc00]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#ffcc00]">
          {badgeIcon}
          <span>{badgeLabel}</span>
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
          {description}
        </p>
        {children}
      </div>
    </section>
  );
}
