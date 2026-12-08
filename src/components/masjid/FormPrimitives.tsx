import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";

export const INPUT_BASE_CLASS =
  "w-full rounded-xl border border-[#e7dce9] px-3.5 py-2 text-sm text-[#1b0a22] transition-colors focus:border-[#22002b] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40";

interface FieldLabelProps {
  htmlFor?: string;
  children: ReactNode;
  size?: "sm" | "xs";
  className?: string;
}

export function FieldLabel({
  htmlFor,
  children,
  size = "sm",
  className = "",
}: FieldLabelProps) {
  const sizeClass =
    size === "xs"
      ? "text-[11px] font-semibold text-[#5a4663]"
      : "text-sm font-bold text-[#22002b]";
  return (
    <label htmlFor={htmlFor} className={`block ${sizeClass} ${className}`}>
      {children}
    </label>
  );
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  surface?: "subtle" | "white";
}

export function TextInput({
  surface = "white",
  className = "",
  ...props
}: TextInputProps) {
  const bgClass = surface === "subtle" ? "bg-[#faf8fb]" : "bg-white";
  return (
    <input
      {...props}
      className={`${INPUT_BASE_CLASS} ${bgClass} ${className}`}
    />
  );
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  surface?: "subtle" | "white";
}

export function SelectInput({
  surface = "white",
  className = "",
  children,
  ...props
}: SelectInputProps) {
  const bgClass = surface === "subtle" ? "bg-[#faf8fb]" : "bg-white";
  return (
    <select
      {...props}
      className={`${INPUT_BASE_CLASS} ${bgClass} ${className}`}
    >
      {children}
    </select>
  );
}

type ButtonVariant = "primary" | "secondary" | "dark" | "pill" | "pillActive";

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "rounded-full bg-[#ffcc00] px-8 py-3 text-sm font-bold text-[#22002b] shadow-sm hover:bg-[#ffd633] hover:shadow-md active:scale-[0.99]",
  secondary:
    "rounded-full border border-[#22002b]/20 bg-white px-6 py-3 text-sm font-bold text-[#22002b] hover:bg-[#f3edf6]",
  dark: "rounded-lg bg-[#22002b] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#2f043b]",
  pill: "rounded-full border border-[#22002b]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#22002b] hover:bg-[#f3edf6]",
  pillActive:
    "rounded-full border border-[#22002b] bg-[#22002b] px-3 py-1.5 text-xs font-semibold text-white",
};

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
      className={`inline-flex items-center justify-center gap-1.5 transition-all disabled:opacity-60 ${BUTTON_VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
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
