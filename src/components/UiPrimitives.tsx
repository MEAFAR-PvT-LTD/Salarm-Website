import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "secondarySubtle"
  | "dark"
  | "darkOutline"
  | "pill"
  | "pillActive";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "rounded-full bg-[#ffcc00] px-8 py-3 text-sm font-bold text-[#22002b] shadow-sm hover:bg-[#ffd633] hover:shadow-md active:scale-[0.99]",
  secondary:
    "rounded-full border border-[#22002b]/20 bg-white px-6 py-3 text-sm font-bold text-[#22002b] hover:bg-[#f3edf6]",
  secondarySubtle:
    "rounded-full border border-[#22002b]/20 bg-[#faf8fb] px-6 py-3 text-sm font-bold text-[#22002b] hover:bg-[#f3edf6]",
  dark: "rounded-lg bg-[#22002b] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#2f043b]",
  darkOutline:
    "rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-base font-semibold text-white hover:border-[#ffcc00]/50 hover:bg-white/10",
  pill: "rounded-full border border-[#22002b]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#22002b] hover:bg-[#f3edf6]",
  pillActive:
    "rounded-full border border-[#22002b] bg-[#22002b] px-3 py-1.5 text-xs font-semibold text-white",
};

export function getButtonClassName(
  variant: ButtonVariant = "secondary",
  className = ""
): string {
  return `inline-flex items-center justify-center gap-1.5 transition-all disabled:opacity-60 ${BUTTON_VARIANTS[variant]} ${className}`;
}

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function ActionButton({
  variant = "secondary",
  type = "button",
  className = "",
  children,
  ...props
}: ActionButtonProps) {
  return (
    <button
      type={type}
      {...props}
      className={getButtonClassName(variant, className)}
    >
      {children}
    </button>
  );
}

interface ActionLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  external?: boolean;
}

/**
 * Renders a Next.js Link for internal routes or a standard anchor for external/deep links.
 */
export function ActionLink({
  href,
  variant = "secondary",
  external = false,
  className = "",
  children,
  ...props
}: ActionLinkProps) {
  const classes = getButtonClassName(variant, className);
  const isInternalRoute = href.startsWith("/") && !external;

  if (isInternalRoute) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  const externalProps = external
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <a href={href} className={classes} {...externalProps} {...props}>
      {children}
    </a>
  );
}

type TagVariant = "subtle" | "accent" | "outline";

interface TagProps {
  variant?: TagVariant;
  children: ReactNode;
  className?: string;
}

const TAG_VARIANTS: Record<TagVariant, string> = {
  subtle: "bg-[#f3edf6] text-[#5a4663]",
  accent: "bg-[#ffcc00]/30 text-[#22002b] font-bold",
  outline: "border border-[#e7dce9] bg-white text-[#22002b]",
};

export function Tag({
  variant = "subtle",
  children,
  className = "",
}: TagProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${TAG_VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

interface SectionCardProps {
  headingId: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function SectionCard({
  headingId,
  title,
  description,
  children,
}: SectionCardProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="rounded-3xl border border-[#e7dce9] bg-white p-5 shadow-sm sm:p-8"
    >
      <div className="border-b border-[#e7dce9] pb-4">
        <h2
          id={headingId}
          className="text-xl font-extrabold tracking-tight text-[#22002b]"
        >
          {title}
        </h2>
        <p className="mt-1 text-xs text-[#5a4663]">{description}</p>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}
