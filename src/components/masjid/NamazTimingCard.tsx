"use client";

import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import {
  ANCHOR_OPTIONS,
  PRAYER_LABELS,
  describeTimingSummary,
  type TimingFormState,
} from "@/lib/masjid/timing-form";
import type { RoundingDirection, SalahType } from "@/lib/masjid/types";
import { MinutesInput } from "./MinutesInput";

interface NamazTimingCardProps {
  salahType: SalahType;
  state: TimingFormState;
  isAdvancedOpen: boolean;
  previewTime?: string;
  onUpdate: (patch: Partial<TimingFormState>) => void;
  onToggleAdvanced: () => void;
}

export function NamazTimingCard({
  salahType,
  state,
  isAdvancedOpen,
  previewTime,
  onUpdate,
  onToggleAdvanced,
}: NamazTimingCardProps) {
  const isFixed = salahType === "DHUHR" || salahType === "JUMA";
  const isMaghribAnchor = state.anchorEvent === "MAGHRIB";

  return (
    <div
      className={`rounded-2xl border p-4 transition-colors sm:p-5 ${
        state.enabled
          ? "border-[#e7dce9] bg-[#faf8fb]"
          : "border-[#e7dce9]/60 bg-[#faf8fb]/50 opacity-75"
      }`}
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={state.enabled}
            aria-label={`Include ${PRAYER_LABELS[salahType]} timing`}
            onClick={() => onUpdate({ enabled: !state.enabled })}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              state.enabled ? "bg-[#22002b]" : "bg-[#d5c8da]"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                state.enabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-[#22002b]">
                {PRAYER_LABELS[salahType]}
              </h3>
              <span className="rounded-full bg-[#f3edf6] px-2 py-0.5 text-[11px] font-semibold text-[#5a4663]">
                {isFixed ? "Fixed Time" : "Relative Time"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#5a4663]">
              {describeTimingSummary(state)}
            </p>
          </div>
        </div>

        {state.enabled && previewTime && previewTime !== "--:--" && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#e7dce9] bg-white px-3 py-1 text-xs font-bold text-[#22002b]">
            <Clock className="h-3.5 w-3.5 text-[#ffcc00]" />
            <span>Today: {previewTime}</span>
          </div>
        )}
      </div>

      {/* Card Controls */}
      {state.enabled && (
        <div className="mt-4 border-t border-[#e7dce9]/80 pt-4">
          {isFixed ? (
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor={`fixed-time-${salahType}`}
                className="text-xs font-bold text-[#22002b]"
              >
                Jamaat Time:
              </label>
              <input
                id={`fixed-time-${salahType}`}
                type="time"
                value={state.fixedTime}
                onChange={(e) => onUpdate({ fixedTime: e.target.value })}
                className="rounded-xl border border-[#e7dce9] bg-white px-3.5 py-2 font-mono text-sm font-semibold text-[#1b0a22] focus:border-[#22002b] focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
              />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Primary Relative Row */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#5a4663]">
                  Event time set at
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label
                      htmlFor={`offset-min-${salahType}`}
                      className="block text-[11px] font-semibold text-[#5a4663]"
                    >
                      Minutes
                    </label>
                    <MinutesInput
                      id={`offset-min-${salahType}`}
                      value={state.offsetMinutes}
                      onChange={(val) => onUpdate({ offsetMinutes: val })}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`offset-dir-${salahType}`}
                      className="block text-[11px] font-semibold text-[#5a4663]"
                    >
                      Direction
                    </label>
                    <select
                      id={`offset-dir-${salahType}`}
                      value={state.offsetDirection}
                      onChange={(e) =>
                        onUpdate({
                          offsetDirection: e.target.value as
                            | "AFTER"
                            | "BEFORE",
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-white px-3 py-2 text-sm font-semibold text-[#1b0a22] focus:border-[#22002b] focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
                    >
                      <option value="AFTER">Minutes after</option>
                      <option value="BEFORE">Minutes before</option>
                    </select>
                  </div>

                  {!isMaghribAnchor && (
                    <div>
                      <label
                        htmlFor={`extreme-${salahType}`}
                        className="block text-[11px] font-semibold text-[#5a4663]"
                      >
                        Interval Extreme
                      </label>
                      <select
                        id={`extreme-${salahType}`}
                        value={state.isLatest ? "LATEST" : "EARLIEST"}
                        onChange={(e) =>
                          onUpdate({
                            isLatest: e.target.value === "LATEST",
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-white px-3 py-2 text-sm font-semibold text-[#1b0a22] focus:border-[#22002b] focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
                      >
                        <option value="LATEST">Latest time of</option>
                        <option value="EARLIEST">Earliest time of</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor={`anchor-${salahType}`}
                      className="block text-[11px] font-semibold text-[#5a4663]"
                    >
                      Reference Event
                    </label>
                    <select
                      id={`anchor-${salahType}`}
                      value={state.anchorEvent}
                      onChange={(e) =>
                        onUpdate({
                          anchorEvent: e.target
                            .value as TimingFormState["anchorEvent"],
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-white px-3 py-2 text-sm font-semibold text-[#1b0a22] focus:border-[#22002b] focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
                    >
                      {ANCHOR_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Progressive Disclosure for Rounding & Adjustment */}
              <div>
                <button
                  type="button"
                  onClick={onToggleAdvanced}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#22002b] hover:underline"
                >
                  {isAdvancedOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {isAdvancedOpen
                      ? "Hide rounding & adjustment options"
                      : "Rounding & adjustment options"}
                  </span>
                  {state.roundingEnabled && !isAdvancedOpen && (
                    <span className="rounded-full bg-[#ffcc00]/30 px-2 py-0.5 text-[10px] font-bold text-[#22002b]">
                      Active
                    </span>
                  )}
                </button>

                {isAdvancedOpen && (
                  <div className="mt-3 space-y-3 rounded-xl border border-[#e7dce9] bg-white p-3.5">
                    <div>
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#22002b]">
                        <input
                          type="checkbox"
                          checked={state.roundingEnabled}
                          onChange={(e) =>
                            onUpdate({
                              roundingEnabled: e.target.checked,
                              adjustmentEnabled: e.target.checked
                                ? state.adjustmentEnabled
                                : false,
                            })
                          }
                          className="h-4 w-4 rounded accent-[#22002b]"
                        />
                        <span>Round calculated time</span>
                      </label>

                      {state.roundingEnabled && (
                        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`round-dir-${salahType}`}
                              className="block text-[11px] font-semibold text-[#5a4663]"
                            >
                              Rounding Direction
                            </label>
                            <select
                              id={`round-dir-${salahType}`}
                              value={state.roundingDirection}
                              onChange={(e) =>
                                onUpdate({
                                  roundingDirection: e.target
                                    .value as RoundingDirection,
                                })
                              }
                              className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3 py-2 text-sm text-[#1b0a22] focus:border-[#22002b] focus:outline-none"
                            >
                              <option value="NEAREST">To the nearest</option>
                              <option value="UP">Up to</option>
                              <option value="DOWN">Down to</option>
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor={`round-int-${salahType}`}
                              className="block text-[11px] font-semibold text-[#5a4663]"
                            >
                              Interval (minutes)
                            </label>
                            <MinutesInput
                              id={`round-int-${salahType}`}
                              min={1}
                              value={state.roundingInterval}
                              onChange={(val) =>
                                onUpdate({ roundingInterval: val })
                              }
                              className="bg-[#faf8fb]"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {state.roundingEnabled && (
                      <div className="border-t border-[#e7dce9] pt-3">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#22002b]">
                          <input
                            type="checkbox"
                            checked={state.adjustmentEnabled}
                            onChange={(e) =>
                              onUpdate({
                                adjustmentEnabled: e.target.checked,
                              })
                            }
                            className="h-4 w-4 rounded accent-[#22002b]"
                          />
                          <span>Post-rounding adjustment</span>
                        </label>

                        {state.adjustmentEnabled && (
                          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor={`adj-min-${salahType}`}
                                className="block text-[11px] font-semibold text-[#5a4663]"
                              >
                                Adjustment (minutes)
                              </label>
                              <MinutesInput
                                id={`adj-min-${salahType}`}
                                value={state.adjustmentMinutes}
                                onChange={(val) =>
                                  onUpdate({ adjustmentMinutes: val })
                                }
                                className="bg-[#faf8fb]"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`adj-dir-${salahType}`}
                                className="block text-[11px] font-semibold text-[#5a4663]"
                              >
                                Direction
                              </label>
                              <select
                                id={`adj-dir-${salahType}`}
                                value={state.adjustmentDirection}
                                onChange={(e) =>
                                  onUpdate({
                                    adjustmentDirection: e.target.value as
                                      | "EARLIER"
                                      | "LATER",
                                  })
                                }
                                className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3 py-2 text-sm text-[#1b0a22] focus:border-[#22002b] focus:outline-none"
                              >
                                <option value="EARLIER">Minutes earlier</option>
                                <option value="LATER">Minutes later</option>
                              </select>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
