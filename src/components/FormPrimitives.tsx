import type {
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

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  "aria-label": string;
}

export function ToggleSwitch({
  checked,
  onChange,
  "aria-label": ariaLabel,
}: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
        checked ? "bg-[#22002b]" : "bg-[#d5c8da]"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

interface BinaryToggleOption<T extends string> {
  value: T;
  label: string;
}

interface BinaryToggleProps<T extends string> {
  id?: string;
  label: ReactNode;
  value: T;
  options: [BinaryToggleOption<T>, BinaryToggleOption<T>];
  onChange: (value: T) => void;
  surface?: "subtle" | "white";
}

export function BinaryToggle<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
  surface = "white",
}: BinaryToggleProps<T>) {
  const bgClass = surface === "subtle" ? "bg-[#faf8fb]" : "bg-white";
  return (
    <div>
      <FieldLabel htmlFor={id} size="xs">
        {label}
      </FieldLabel>
      <div
        role="group"
        className={`mt-1 grid grid-cols-2 rounded-xl border border-[#e7dce9] p-1 ${bgClass}`}
      >
        {options.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <button
              id={isSelected ? undefined : id}
              key={opt.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(opt.value)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isSelected
                  ? "bg-[#22002b] text-white shadow-xs"
                  : "text-[#5a4663] hover:text-[#22002b]"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface LabeledTextInputProps extends TextInputProps {
  id: string;
  label: ReactNode;
  labelSize?: "sm" | "xs";
  wrapperClassName?: string;
}

export function LabeledTextInput({
  id,
  label,
  labelSize = "sm",
  wrapperClassName = "",
  className = "",
  ...props
}: LabeledTextInputProps) {
  return (
    <div className={wrapperClassName}>
      <FieldLabel htmlFor={id} size={labelSize}>
        {label}
      </FieldLabel>
      <TextInput id={id} className={`mt-1 ${className}`} {...props} />
    </div>
  );
}

interface LabeledSelectInputProps extends SelectInputProps {
  id: string;
  label: ReactNode;
  labelSize?: "sm" | "xs";
  wrapperClassName?: string;
}

export function LabeledSelectInput({
  id,
  label,
  labelSize = "sm",
  wrapperClassName = "",
  className = "",
  children,
  ...props
}: LabeledSelectInputProps) {
  return (
    <div className={wrapperClassName}>
      <FieldLabel htmlFor={id} size={labelSize}>
        {label}
      </FieldLabel>
      <SelectInput id={id} className={`mt-1 ${className}`} {...props}>
        {children}
      </SelectInput>
    </div>
  );
}
