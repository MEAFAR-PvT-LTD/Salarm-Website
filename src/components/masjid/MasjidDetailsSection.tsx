"use client";

import { Compass } from "lucide-react";
import {
  CALC_METHODS,
  EXPLICIT_HIGH_LAT_RULES,
  getAutoHighLatLabel,
} from "@/lib/masjid/timing-form";
import type {
  CalculationMethodName,
  HighLatitudeRuleName,
  MadhabName,
} from "@/lib/masjid/types";
import { LocationPicker } from "./LocationPicker";

interface MasjidDetailsSectionProps {
  name: string;
  onNameChange: (v: string) => void;
  latitude: string;
  longitude: string;
  timezoneId: string;
  hasValidCoords: boolean;
  detectedTimezone: string;
  timezones: string[];
  onCoordinatesChange: (lat: string, lon: string) => void;
  onTimezoneChange: (tz: string) => void;
  address: string;
  onAddressChange: (v: string) => void;
  cityName: string;
  onCityNameChange: (v: string) => void;
  countryName: string;
  onCountryNameChange: (v: string) => void;
  calcMethodSelect: CalculationMethodName | "CUSTOM";
  onCalcMethodSelectChange: (v: CalculationMethodName | "CUSTOM") => void;
  customFajrAngle: string;
  onCustomFajrAngleChange: (v: string) => void;
  customIshaType: "ANGLE" | "INTERVAL";
  onCustomIshaTypeChange: (v: "ANGLE" | "INTERVAL") => void;
  customIshaValue: string;
  onCustomIshaValueChange: (v: string) => void;
  madhab: MadhabName;
  onMadhabChange: (v: MadhabName) => void;
  highLatitudeRule: HighLatitudeRuleName;
  onHighLatitudeRuleChange: (v: HighLatitudeRuleName) => void;
  intervalsCount: 2 | 3;
  onIntervalsCountChange: (v: 2 | 3) => void;
  boundary1: number;
  onBoundary1Change: (v: number) => void;
  boundary2: number;
  onBoundary2Change: (v: number) => void;
  intervalSummary: string;
}

export function MasjidDetailsSection(props: MasjidDetailsSectionProps) {
  const autoHighLatLabel = getAutoHighLatLabel(props.calcMethodSelect);

  return (
    <section
      aria-labelledby="masjid-details-heading"
      className="rounded-3xl border border-[#e7dce9] bg-white p-5 shadow-sm sm:p-8"
    >
      <div className="border-b border-[#e7dce9] pb-4">
        <h2
          id="masjid-details-heading"
          className="text-xl font-extrabold tracking-tight text-[#22002b]"
        >
          Masjid Details
        </h2>
        <p className="mt-1 text-xs text-[#5a4663]">
          Basic information, coordinates, calculation rules, and timetable
          intervals.
        </p>
      </div>

      <div className="mt-6 space-y-6">
        {/* Masjid Name */}
        <div>
          <label
            htmlFor="masjid-name"
            className="block text-sm font-bold text-[#22002b]"
          >
            Masjid Name <span className="text-red-600">*</span>
          </label>
          <input
            id="masjid-name"
            type="text"
            value={props.name}
            onChange={(e) => props.onNameChange(e.target.value)}
            placeholder="e.g. Jamia Masjid Al-Noor"
            className="mt-1.5 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-4 py-2.5 text-sm text-[#1b0a22] transition-colors focus:border-[#22002b] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
          />
        </div>

        {/* Location & Timezone */}
        <LocationPicker
          latitude={props.latitude}
          longitude={props.longitude}
          timezoneId={props.timezoneId}
          hasValidCoords={props.hasValidCoords}
          detectedTimezone={props.detectedTimezone}
          timezones={props.timezones}
          onCoordinatesChange={props.onCoordinatesChange}
          onTimezoneChange={props.onTimezoneChange}
          onAddressResolved={({ address, cityName, countryName }) => {
            if (address !== undefined) props.onAddressChange(address);
            if (cityName !== undefined) props.onCityNameChange(cityName);
            if (countryName !== undefined)
              props.onCountryNameChange(countryName);
          }}
        />

        {/* Address, City, Country */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label
              htmlFor="masjid-address"
              className="block text-sm font-bold text-[#22002b]"
            >
              Street Address{" "}
              <span className="text-xs font-normal text-[#5a4663]">
                (optional, shown on card)
              </span>
            </label>
            <input
              id="masjid-address"
              type="text"
              value={props.address}
              onChange={(e) => props.onAddressChange(e.target.value)}
              placeholder="e.g. 123 Main Street"
              className="mt-1.5 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-4 py-2.5 text-sm text-[#1b0a22] focus:border-[#22002b] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
            />
          </div>
          <div>
            <label
              htmlFor="masjid-city"
              className="block text-sm font-bold text-[#22002b]"
            >
              City
            </label>
            <input
              id="masjid-city"
              type="text"
              value={props.cityName}
              onChange={(e) => props.onCityNameChange(e.target.value)}
              placeholder="e.g. Lahore"
              className="mt-1.5 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-4 py-2.5 text-sm text-[#1b0a22] focus:border-[#22002b] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="masjid-country"
              className="block text-sm font-bold text-[#22002b]"
            >
              Country
            </label>
            <input
              id="masjid-country"
              type="text"
              value={props.countryName}
              onChange={(e) => props.onCountryNameChange(e.target.value)}
              placeholder="e.g. Pakistan"
              className="mt-1.5 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-4 py-2.5 text-sm text-[#1b0a22] focus:border-[#22002b] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
            />
          </div>
        </div>

        {/* Calculation Settings */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="masjid-calc-method"
              className="block text-sm font-bold text-[#22002b]"
            >
              Calculation Method
            </label>
            <select
              id="masjid-calc-method"
              value={props.calcMethodSelect}
              onChange={(e) =>
                props.onCalcMethodSelectChange(
                  e.target.value as CalculationMethodName | "CUSTOM"
                )
              }
              className="mt-1.5 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3.5 py-2.5 text-sm text-[#1b0a22] focus:border-[#22002b] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
            >
              {CALC_METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="masjid-high-lat"
              className="block text-sm font-bold text-[#22002b]"
            >
              High Latitude Rule
            </label>
            <select
              id="masjid-high-lat"
              value={props.highLatitudeRule}
              onChange={(e) =>
                props.onHighLatitudeRuleChange(
                  e.target.value as HighLatitudeRuleName
                )
              }
              className="mt-1.5 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3.5 py-2.5 text-sm text-[#1b0a22] focus:border-[#22002b] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
            >
              <option value="AUTO">{autoHighLatLabel}</option>
              {EXPLICIT_HIGH_LAT_RULES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="masjid-madhab"
              className="block text-sm font-bold text-[#22002b]"
            >
              Asr Juristic Method (Madhab)
            </label>
            <select
              id="masjid-madhab"
              value={props.madhab}
              onChange={(e) =>
                props.onMadhabChange(e.target.value as MadhabName)
              }
              className="mt-1.5 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3.5 py-2.5 text-sm text-[#1b0a22] focus:border-[#22002b] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
            >
              <option value="SHAFI">Shafi / Standard (1x shadow)</option>
              <option value="HANAFI">Hanafi (2x shadow)</option>
            </select>
          </div>
        </div>

        {/* Custom Calculation Method Angles */}
        {props.calcMethodSelect === "CUSTOM" && (
          <div className="rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#22002b]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Custom Calculation Parameters</span>
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="custom-fajr-angle"
                  className="block text-xs font-semibold text-[#5a4663]"
                >
                  Fajr Angle (degrees)
                </label>
                <input
                  id="custom-fajr-angle"
                  type="number"
                  step="0.1"
                  value={props.customFajrAngle}
                  onChange={(e) => props.onCustomFajrAngleChange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-white px-3 py-2 text-sm text-[#1b0a22] focus:border-[#22002b] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="custom-isha-type"
                  className="block text-xs font-semibold text-[#5a4663]"
                >
                  Isha Mode
                </label>
                <select
                  id="custom-isha-type"
                  value={props.customIshaType}
                  onChange={(e) =>
                    props.onCustomIshaTypeChange(
                      e.target.value as "ANGLE" | "INTERVAL"
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-white px-3 py-2 text-sm text-[#1b0a22] focus:border-[#22002b] focus:outline-none"
                >
                  <option value="ANGLE">Twilight Angle (degrees)</option>
                  <option value="INTERVAL">Minutes after Maghrib</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="custom-isha-val"
                  className="block text-xs font-semibold text-[#5a4663]"
                >
                  {props.customIshaType === "INTERVAL"
                    ? "Isha Interval (minutes)"
                    : "Isha Angle (degrees)"}
                </label>
                <input
                  id="custom-isha-val"
                  type="number"
                  step={props.customIshaType === "INTERVAL" ? "1" : "0.1"}
                  value={props.customIshaValue}
                  onChange={(e) => props.onCustomIshaValueChange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-white px-3 py-2 text-sm text-[#1b0a22] focus:border-[#22002b] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Monthly Timetable Intervals */}
        <div className="rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#22002b]">
                Monthly Timetable Intervals
              </h3>
              <p className="mt-0.5 text-xs text-[#5a4663]">
                How each month is split into fixed-time blocks on the Masjid
                Card.
              </p>
            </div>
            <div
              role="group"
              aria-label="Interval count"
              className="inline-flex rounded-full border border-[#e7dce9] bg-white p-1"
            >
              {([2, 3] as const).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => props.onIntervalsCountChange(count)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    props.intervalsCount === count
                      ? "bg-[#22002b] text-white"
                      : "text-[#5a4663] hover:text-[#22002b]"
                  }`}
                >
                  {count} Intervals
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="interval-b1"
                className="flex items-center justify-between text-xs font-semibold text-[#5a4663]"
              >
                <span>First interval ends on day</span>
                <span className="font-mono font-bold text-[#22002b]">
                  Day {props.boundary1}
                </span>
              </label>
              <input
                id="interval-b1"
                type="range"
                min={1}
                max={
                  props.intervalsCount === 2
                    ? 29
                    : Math.max(1, props.boundary2 - 1)
                }
                value={props.boundary1}
                onChange={(e) => props.onBoundary1Change(Number(e.target.value))}
                className="mt-2 w-full accent-[#22002b]"
              />
            </div>

            {props.intervalsCount === 3 && (
              <div>
                <label
                  htmlFor="interval-b2"
                  className="flex items-center justify-between text-xs font-semibold text-[#5a4663]"
                >
                  <span>Second interval ends on day</span>
                  <span className="font-mono font-bold text-[#22002b]">
                    Day {props.boundary2}
                  </span>
                </label>
                <input
                  id="interval-b2"
                  type="range"
                  min={Math.min(30, props.boundary1 + 1)}
                  max={30}
                  value={props.boundary2}
                  onChange={(e) =>
                    props.onBoundary2Change(Number(e.target.value))
                  }
                  className="mt-2 w-full accent-[#22002b]"
                />
              </div>
            )}
          </div>

          <p className="mt-3 text-center text-xs font-medium text-[#22002b]">
            {props.intervalSummary}
          </p>
        </div>
      </div>
    </section>
  );
}
