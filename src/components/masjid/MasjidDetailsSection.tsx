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
import {
  FieldLabel,
  SectionCard,
  SelectInput,
  TextInput,
} from "./FormPrimitives";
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
    <SectionCard
      headingId="masjid-details-heading"
      title="Masjid Details"
      description="Basic information, coordinates, calculation rules, and timetable intervals."
    >
      <div className="space-y-6">
        {/* Masjid Name */}
        <div>
          <FieldLabel htmlFor="masjid-name">
            Masjid Name <span className="text-red-600">*</span>
          </FieldLabel>
          <TextInput
            id="masjid-name"
            surface="subtle"
            type="text"
            value={props.name}
            onChange={(e) => props.onNameChange(e.target.value)}
            placeholder="e.g. Jamia Masjid Al-Noor"
            className="mt-1.5 px-4 py-2.5"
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
            props.onAddressChange(address);
            props.onCityNameChange(cityName);
            props.onCountryNameChange(countryName);
          }}
        />

        {/* Address, City, Country */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <FieldLabel htmlFor="masjid-address">
              Street Address{" "}
              <span className="text-xs font-normal text-[#5a4663]">
                (optional, shown on card)
              </span>
            </FieldLabel>
            <TextInput
              id="masjid-address"
              surface="subtle"
              type="text"
              value={props.address}
              onChange={(e) => props.onAddressChange(e.target.value)}
              placeholder="e.g. 123 Main Street"
              className="mt-1.5 px-4 py-2.5"
            />
          </div>
          <div>
            <FieldLabel htmlFor="masjid-city">City</FieldLabel>
            <TextInput
              id="masjid-city"
              surface="subtle"
              type="text"
              value={props.cityName}
              onChange={(e) => props.onCityNameChange(e.target.value)}
              placeholder="e.g. Lahore"
              className="mt-1.5 px-4 py-2.5"
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="masjid-country">Country</FieldLabel>
            <TextInput
              id="masjid-country"
              surface="subtle"
              type="text"
              value={props.countryName}
              onChange={(e) => props.onCountryNameChange(e.target.value)}
              placeholder="e.g. Pakistan"
              className="mt-1.5 px-4 py-2.5"
            />
          </div>
        </div>

        {/* Calculation Settings */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="masjid-calc-method">
              Calculation Method
            </FieldLabel>
            <SelectInput
              id="masjid-calc-method"
              surface="subtle"
              value={props.calcMethodSelect}
              onChange={(e) =>
                props.onCalcMethodSelectChange(
                  e.target.value as CalculationMethodName | "CUSTOM"
                )
              }
              className="mt-1.5 py-2.5"
            >
              {CALC_METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </SelectInput>
          </div>

          <div>
            <FieldLabel htmlFor="masjid-high-lat">
              High Latitude Rule
            </FieldLabel>
            <SelectInput
              id="masjid-high-lat"
              surface="subtle"
              value={props.highLatitudeRule}
              onChange={(e) =>
                props.onHighLatitudeRuleChange(
                  e.target.value as HighLatitudeRuleName
                )
              }
              className="mt-1.5 py-2.5"
            >
              <option value="AUTO">{autoHighLatLabel}</option>
              {EXPLICIT_HIGH_LAT_RULES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </SelectInput>
          </div>

          <div>
            <FieldLabel htmlFor="masjid-madhab">
              Asr Juristic Method (Madhab)
            </FieldLabel>
            <SelectInput
              id="masjid-madhab"
              surface="subtle"
              value={props.madhab}
              onChange={(e) =>
                props.onMadhabChange(e.target.value as MadhabName)
              }
              className="mt-1.5 py-2.5"
            >
              <option value="SHAFI">Shafi / Standard (1x shadow)</option>
              <option value="HANAFI">Hanafi (2x shadow)</option>
            </SelectInput>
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
                <FieldLabel htmlFor="custom-fajr-angle" size="xs">
                  Fajr Angle (degrees)
                </FieldLabel>
                <TextInput
                  id="custom-fajr-angle"
                  type="number"
                  step="0.1"
                  value={props.customFajrAngle}
                  onChange={(e) => props.onCustomFajrAngleChange(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <FieldLabel htmlFor="custom-isha-type" size="xs">
                  Isha Mode
                </FieldLabel>
                <SelectInput
                  id="custom-isha-type"
                  value={props.customIshaType}
                  onChange={(e) =>
                    props.onCustomIshaTypeChange(
                      e.target.value as "ANGLE" | "INTERVAL"
                    )
                  }
                  className="mt-1"
                >
                  <option value="ANGLE">Twilight Angle (degrees)</option>
                  <option value="INTERVAL">Minutes after Maghrib</option>
                </SelectInput>
              </div>
              <div>
                <FieldLabel htmlFor="custom-isha-val" size="xs">
                  {props.customIshaType === "INTERVAL"
                    ? "Isha Interval (minutes)"
                    : "Isha Angle (degrees)"}
                </FieldLabel>
                <TextInput
                  id="custom-isha-val"
                  type="number"
                  step={props.customIshaType === "INTERVAL" ? "1" : "0.1"}
                  value={props.customIshaValue}
                  onChange={(e) => props.onCustomIshaValueChange(e.target.value)}
                  className="mt-1"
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
              <FieldLabel
                htmlFor="interval-b1"
                size="xs"
                className="flex items-center justify-between"
              >
                <span>First interval ends on day</span>
                <span className="font-mono font-bold text-[#22002b]">
                  Day {props.boundary1}
                </span>
              </FieldLabel>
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
                <FieldLabel
                  htmlFor="interval-b2"
                  size="xs"
                  className="flex items-center justify-between"
                >
                  <span>Second interval ends on day</span>
                  <span className="font-mono font-bold text-[#22002b]">
                    Day {props.boundary2}
                  </span>
                </FieldLabel>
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
    </SectionCard>
  );
}
