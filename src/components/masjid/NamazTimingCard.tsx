"use client";

import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import {
  ANCHOR_OPTIONS,
  PRAYER_LABELS,
  describeTimingSummary,
  type TimingFormState,
} from "@/lib/masjid/timing-form";
import type { RoundingDirection, SalahType } from "@/lib/masjid/types";
import {
  FieldLabel,
  LabeledSelectInput,
  Tag,
  TextInput,
  ToggleSwitch,
} from "./FormPrimitives";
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
          <ToggleSwitch
            checked={state.enabled}
            onChange={(enabled) => onUpdate({ enabled })}
            aria-label={`Include ${PRAYER_LABELS[salahType]} timing`}
          />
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
                  <MinutesInput
                    id={`offset-min-${salahType}`}
                    label="Minutes"
                    value={state.offsetMinutes}
                    onChange={(val) => onUpdate({ offsetMinutes: val })}
                  />

                  <LabeledSelectInput
                    id={`offset-dir-${salahType}`}
                    label="Direction"
                    labelSize="xs"
                    value={state.offsetDirection}
                    onChange={(e) =>
                      onUpdate({
                        offsetDirection: e.target.value as "AFTER" | "BEFORE",
                      })
                    }
                    className="font-semibold"
                  >
                    <option value="AFTER">after</option>
                    <option value="BEFORE">before</option>
                  </LabeledSelectInput>

                  {!isMaghribAnchor && (
                    <LabeledSelectInput
                      id={`extreme-${salahType}`}
                      label="Interval Extreme"
                      labelSize="xs"
                      value={state.isLatest ? "LATEST" : "EARLIEST"}
                      onChange={(e) =>
                        onUpdate({
                          isLatest: e.target.value === "LATEST",
                        })
                      }
                      className="font-semibold"
                    >
                      <option value="LATEST">latest time of</option>
                      <option value="EARLIEST">earliest time of</option>
                    </LabeledSelectInput>
                  )}

                  <LabeledSelectInput
                    id={`anchor-${salahType}`}
                    label="Reference Event"
                    labelSize="xs"
                    value={state.anchorEvent}
                    onChange={(e) =>
                      onUpdate({
                        anchorEvent: e.target
                          .value as TimingFormState["anchorEvent"],
                      })
                    }
                    className="font-semibold"
                  >
                    {ANCHOR_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </LabeledSelectInput>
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
                          <LabeledSelectInput
                            id={`round-dir-${salahType}`}
                            label="Rounding Direction"
                            labelSize="xs"
                            surface="subtle"
                            value={state.roundingDirection}
                            onChange={(e) =>
                              onUpdate({
                                roundingDirection: e.target
                                  .value as RoundingDirection,
                              })
                            }
                          >
                            <option value="NEAREST">To the nearest</option>
                            <option value="UP">Up to</option>
                            <option value="DOWN">Down to</option>
                          </LabeledSelectInput>
                          <MinutesInput
                            id={`round-int-${salahType}`}
                            label="Interval"
                            min={1}
                            value={state.roundingInterval}
                            onChange={(val) =>
                              onUpdate({ roundingInterval: val })
                            }
                            className="bg-[#faf8fb]"
                          />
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
                            <MinutesInput
                              id={`adj-min-${salahType}`}
                              label="Adjustment (minutes)"
                              value={state.adjustmentMinutes}
                              onChange={(val) =>
                                onUpdate({ adjustmentMinutes: val })
                              }
                              className="bg-[#faf8fb]"
                            />
                            <LabeledSelectInput
                              id={`adj-dir-${salahType}`}
                              label="Direction"
                              labelSize="xs"
                              surface="subtle"
                              value={state.adjustmentDirection}
                              onChange={(e) =>
                                onUpdate({
                                  adjustmentDirection: e.target.value as
                                    | "EARLIER"
                                    | "LATER",
                                })
                              }
                            >
                              <option value="EARLIER">Minutes earlier</option>
                              <option value="LATER">Minutes later</option>
                            </LabeledSelectInput>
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
