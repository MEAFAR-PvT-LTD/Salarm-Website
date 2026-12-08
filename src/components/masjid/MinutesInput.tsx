"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { MINUTES_PRESETS } from "@/lib/masjid/timing-form";

interface MinutesInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  presets?: readonly number[];
  className?: string;
}

/**
 * Numeric minutes input with a preset dropdown (0, 2, 5, 10, 15, 20, 30, 45, 60)
 * that also supports typing any custom number directly.
 */
export function MinutesInput({
  id,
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
    <div ref={containerRef} className="relative mt-1">
      <div className="flex items-center">
        <input
          id={id}
          type="number"
          min={min}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setOpen(true)}
          className={`w-full rounded-xl border border-[#e7dce9] py-2 pl-3 pr-9 text-sm font-semibold text-[#1b0a22] focus:border-[#22002b] focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40 ${className}`}
        />
        <button
          type="button"
          aria-label="Choose preset minutes"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="absolute right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#5a4663] transition-colors hover:bg-[#f3edf6] hover:text-[#22002b]"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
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
