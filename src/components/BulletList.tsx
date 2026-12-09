import type { ReactNode } from "react";

interface BulletListProps {
  items: readonly ReactNode[];
  marker?: "accent" | "plum";
  className?: string;
  itemGapClassName?: string;
  markerSizeClassName?: string;
}

/**
 * Styled bullet list with Salarm accent (gold/plum-ring) or solid plum dots.
 */
export function BulletList({
  items,
  marker = "plum",
  className = "mt-3 space-y-2 text-sm text-[#1b0a22]",
  itemGapClassName = "gap-2.5",
  markerSizeClassName = marker === "accent" ? "h-2 w-2" : "h-1.5 w-1.5",
}: BulletListProps) {
  const markerColorClass =
    marker === "accent"
      ? "bg-[#ffcc00] ring-2 ring-[#22002b]/20"
      : "bg-[#22002b]";

  return (
    <ul className={className}>
      {items.map((item, idx) => (
        <li key={idx} className={`flex items-start ${itemGapClassName}`}>
          <span
            aria-hidden="true"
            className={`mt-2 shrink-0 rounded-full ${markerSizeClassName} ${markerColorClass}`}
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
