"use client";

import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import {
  ANCHOR_OPTIONS,
  PRAYER_LABELS,
  describeTimingSummary,
  type TimingFormState,
} from "@/lib/masjid/timing-form";
import type { RoundingDirection, SalahType } from "@/lib/masjid/types";
import { FieldLabel, SelectInput, Tag, TextInput } from "./FormPrimitives";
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
              <Tag variant="subtle">
                {isFixed ? "Fixed Time" : "Relative Time"}
              </Tag>
            </div>
            <p className="mt-0.5 text-xs text-[#5a4663]">
              {describeTimingSummary(state)}
            </p>
          </div>
        </div>

        {state.enabled && previewTime && previewTime !== "--:--" && (
          <Tag variant="outline" className="px-3 py-1 text-xs font-bold">
            <Clock className="h-3.5 w-3.5 text-[#ffcc00]" />
            <span>Today: {previewTime}</span>
          </Tag>
        )}
      </div>

      {/* Card Controls */}
      {state.enabled && (
        <div className="mt-4 border-t border-[#e7dce9]/80 pt-4">
          {isFixed ? (
            <div className="flex flex-wrap items-center gap-3">
              <FieldLabel htmlFor={`fixed-time-${salahType}`}>
                Jamaat Time:
              </FieldLabel>
              <TextInput
                id={`fixed-time-${salahType}`}
                type="time"
                value={state.fixedTime}
                onChange={(e) => onUpdate({ fixedTime: e.target.value })}
                className="w-auto font-mono font-semibold"
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#5a4663]">
                  Event time set at
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <FieldLabel htmlFor={`offset-min-${salahType}`} size="xs">
                      Minutes
                    </FieldLabel>
                    <MinutesInput
                      id={`offset-min-${salahType}`}
                      value={state.offsetMinutes}
                      onChange={(val) => onUpdate({ offsetMinutes: val })}
                    />
                  </div>

                  <div>
                    <FieldLabel htmlFor={`offset-dir-${salahType}`} size="xs">
                      Direction
                    </FieldLabel>
                    <SelectInput
                      id={`offset-dir-${salahType}`}
                      value={state.offsetDirection}
                      onChange={(e) =>
                        onUpdate({
                          offsetDirection: e.target.value as "AFTER" | "BEFORE",
                        })
                      }
                      className="mt-1 font-semibold"
                    >
                      <option value="AFTER">Minutes after</option>
                      <option value="BEFORE">Minutes before</option>
                    </SelectInput>
                  </div>

                  {!isMaghribAnchor && (
                    <div>
                      <FieldLabel htmlFor={`extreme-${salahType}`} size="xs">
                        Interval Extreme
                      </FieldLabel>
                      <SelectInput
                        id={`extreme-${salahType}`}
                        value={state.isLatest ? "LATEST" : "EARLIEST"}
                        onChange={(e) =>
                          onUpdate({
                            isLatest: e.target.value === "LATEST",
                          })
                        }
                        className="mt-1 font-semibold"
                      >
                        <option value="LATEST">Latest time of</option>
                        <option value="EARLIEST">Earliest time of</option>
                      </SelectInput>
                    </div>
                  )}

                  <div>
                    <FieldLabel htmlFor={`anchor-${salahType}`} size="xs">
                      Reference Event
                    </FieldLabel>
                    <SelectInput
                      id={`anchor-${salahType}`}
                      value={state.anchorEvent}
                      onChange={(e) =>
                        onUpdate({
                          anchorEvent: e.target
                            .value as TimingFormState["anchorEvent"],
                        })
                      }
                      className="mt-1 font-semibold"
                    >
                      {ANCHOR_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </SelectInput>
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
                    <Tag variant="accent">Active</Tag>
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
                            <FieldLabel
                              htmlFor={`round-dir-${salahType}`}
                              size="xs"
                            >
                              Rounding Direction
                            </FieldLabel>
                            <SelectInput
                              id={`round-dir-${salahType}`}
                              surface="subtle"
                              value={state.roundingDirection}
                              onChange={(e) =>
                                onUpdate({
                                  roundingDirection: e.target
                                    .value as RoundingDirection,
                                })
                              }
                              className="mt-1"
                            >
                              <option value="NEAREST">To the nearest</option>
                              <option value="UP">Up to</option>
                              <option value="DOWN">Down to</option>
                            </SelectInput>
                          </div>
                          <div>
                            <FieldLabel
                              htmlFor={`round-int-${salahType}`}
                              size="xs"
                            >
                              Interval (minutes)
                            </FieldLabel>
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
                              <FieldLabel
                                htmlFor={`adj-min-${salahType}`}
                                size="xs"
                              >
                                Adjustment (minutes)
                              </FieldLabel>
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
                              <FieldLabel
                                htmlFor={`adj-dir-${salahType}`}
                                size="xs"
                              >
                                Direction
                              </FieldLabel>
                              <SelectInput
                                id={`adj-dir-${salahType}`}
                                surface="subtle"
                                value={state.adjustmentDirection}
                                onChange={(e) =>
                                  onUpdate({
                                    adjustmentDirection: e.target.value as
                                      | "EARLIER"
                                      | "LATER",
                                  })
                                }
                                className="mt-1"
                              >
                                <option value="EARLIER">Minutes earlier</option>
                                <option value="LATER">Minutes later</option>
                              </SelectInput>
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
