"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { MINUTES_PRESETS } from "@/lib/masjid/timing-form";
import { INPUT_BASE_CLASS } from "../FormPrimitives";

interface MinutesInputProps {
  id: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  presets?: readonly number[];
  className?: string;
}

/**
 * Numeric minutes input with a "min" unit label and a preset dropdown
 * (0, 2, 5, 10, 15, 20, 30, 45, 60) that also supports typing a custom number.
 */
export function MinutesInput({
  id,
  label,
  value,
  onChange,
  min = 0,
  presets = MINUTES_PRESETS,
  className = "bg-white",
}: MinutesInputProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label
          htmlFor={id}
          className="block text-[11px] font-semibold text-[#5a4663]"
        >
          {label}
        </label>
      )}
      <div className={`relative flex items-center ${label ? "mt-1" : ""}`}>
        <input
          id={id}
          type="number"
          min={min}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setOpen(true)}
          className={`${INPUT_BASE_CLASS} py-2 pl-3 pr-16 font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${className}`}
        />
        <button
          type="button"
          aria-label="Choose preset minutes"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="absolute right-1.5 inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#5a4663] transition-colors hover:bg-[#f3edf6] hover:text-[#22002b]"
        >
          <span>min</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {open && (
        <ul
          role="listbox"
          aria-label="Minute presets"
          className="absolute z-30 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-[#e7dce9] bg-white py-1 shadow-lg"
        >
          {presets.map((preset) => {
            const isSelected = value.trim() === String(preset);
            return (
              <li key={preset}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange(String(preset));
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-[#22002b] text-white"
                      : "text-[#1b0a22] hover:bg-[#f3edf6]"
                  }`}
                >
                  <span>{preset} min</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
