import type { ReactNode } from "react";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  action?: ReactNode;
  titleClassName?: string;
  descriptionClassName?: string;
}

/**
 * Standardized section eyebrow, heading, and optional description/action.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "center",
  action,
  titleClassName = "text-3xl font-bold tracking-tight text-[#22002b] sm:text-4xl",
  descriptionClassName = "mt-3 text-base text-[#5a4663]",
}: SectionHeaderProps) {
  if (align === "left") {
    return (
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#430a52]">
            {eyebrow}
          </span>
          <h2 className={`mt-2 ${titleClassName}`}>{title}</h2>
          {description && <p className={descriptionClassName}>{description}</p>}
        </div>
        {action}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="text-xs font-bold uppercase tracking-widest text-[#430a52]">
        {eyebrow}
      </span>
      <h2 className={`mt-2 ${titleClassName}`}>{title}</h2>
      {description && <p className={descriptionClassName}>{description}</p>}
    </div>
  );
}
