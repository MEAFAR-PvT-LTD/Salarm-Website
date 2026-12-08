"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Check, Sparkles } from "lucide-react";
import tzlookup from "tz-lookup";
import { formatEvaluatedTime } from "@/lib/masjid/card-data";
import {
  evaluateMasjidEvent,
  getMasjidIntervals,
  getZonedParts,
} from "@/lib/masjid/event-evaluator";
import {
  calculateAllSalahTimes,
  isValidTimeZone,
} from "@/lib/masjid/prayer-times";
import {
  decodeMasjidQr,
  encodeMasjidQr,
  parseCustomCalcMethod,
} from "@/lib/masjid/qr-codec";
import {
  PRAYER_LABELS,
  PRAYER_ORDER,
  defaultTimingForPrayer,
  eventToFormState,
  formStateToMasjidEvent,
  type TimingFormState,
} from "@/lib/masjid/timing-form";
import type {
  CalculationMethodName,
  HighLatitudeRuleName,
  MadhabName,
  Masjid,
  MasjidEvent,
  SalahType,
} from "@/lib/masjid/types";
import { MasjidDetailsSection } from "./MasjidDetailsSection";
import { NamazTimingCard } from "./NamazTimingCard";

function getSupportedTimezones(): string[] {
  try {
    if (typeof Intl !== "undefined" && "supportedValuesOf" in Intl) {
      return (
        Intl as unknown as { supportedValuesOf: (k: string) => string[] }
      ).supportedValuesOf("timeZone");
    }
  } catch {
    // Fallback below
  }
  return [
    "UTC",
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "Europe/London",
    "Europe/Paris",
    "Asia/Karachi",
    "Asia/Riyadh",
    "Asia/Dubai",
    "Asia/Kuala_Lumpur",
    "Asia/Singapore",
  ];
}

function getInitialFormData(rawQuery: string) {
  const hasQuery = rawQuery.trim().length > 0;
  const parsed = hasQuery ? decodeMasjidQr(rawQuery) : null;

  if (parsed) {
    const customCalc = parseCustomCalcMethod(parsed.masjid.calcMethod);
    const timings: Record<SalahType, TimingFormState> = {
      FAJR: eventToFormState(
        "FAJR",
        parsed.events.find((e) => e.salahType === "FAJR"),
      ),
      SUNRISE: defaultTimingForPrayer("SUNRISE"),
      DHUHR: eventToFormState(
        "DHUHR",
        parsed.events.find((e) => e.salahType === "DHUHR"),
      ),
      JUMA: eventToFormState(
        "JUMA",
        parsed.events.find((e) => e.salahType === "JUMA"),
      ),
      ASR: eventToFormState(
        "ASR",
        parsed.events.find((e) => e.salahType === "ASR"),
      ),
      MAGHRIB: eventToFormState(
        "MAGHRIB",
        parsed.events.find((e) => e.salahType === "MAGHRIB"),
      ),
      ISHA: eventToFormState(
        "ISHA",
        parsed.events.find((e) => e.salahType === "ISHA"),
      ),
    };

    return {
      isEditing: true,
      name: parsed.masjid.name,
      latitude: parsed.hasValidLocation ? String(parsed.masjid.latitude) : "",
      longitude: parsed.hasValidLocation ? String(parsed.masjid.longitude) : "",
      timezoneId: parsed.masjid.timezoneId ?? "",
      address: parsed.masjid.address ?? "",
      cityName: parsed.masjid.cityName ?? "",
      countryName: parsed.masjid.countryName ?? "",
      calcMethodSelect: customCalc
        ? ("CUSTOM" as const)
        : (parsed.masjid.calcMethod as CalculationMethodName),
      customFajrAngle: customCalc ? String(customCalc.fajrAngle) : "18",
      customIshaType:
        customCalc && customCalc.ishaInterval > 0
          ? ("INTERVAL" as const)
          : ("ANGLE" as const),
      customIshaValue: customCalc
        ? String(
            customCalc.ishaInterval > 0
              ? customCalc.ishaInterval
              : customCalc.ishaAngle,
          )
        : "17",
      madhab: parsed.masjid.madhab,
      highLatitudeRule: parsed.masjid.highLatitudeRule,
      intervalsCount: parsed.masjid.intervalsCount,
      boundary1: parsed.masjid.boundary1,
      boundary2: parsed.masjid.boundary2,
      timings,
    };
  }

  return {
    isEditing: false,
    name: "",
    latitude: "",
    longitude: "",
    timezoneId: "",
    address: "",
    cityName: "",
    countryName: "",
    calcMethodSelect: "KARACHI" as CalculationMethodName | "CUSTOM",
    customFajrAngle: "18",
    customIshaType: "ANGLE" as "ANGLE" | "INTERVAL",
    customIshaValue: "17",
    madhab: "HANAFI" as MadhabName,
    highLatitudeRule: "AUTO" as HighLatitudeRuleName,
    intervalsCount: 2 as 2 | 3,
    boundary1: 15,
    boundary2: 31,
    timings: {
      FAJR: defaultTimingForPrayer("FAJR"),
      SUNRISE: defaultTimingForPrayer("SUNRISE"),
      DHUHR: defaultTimingForPrayer("DHUHR"),
      JUMA: defaultTimingForPrayer("JUMA"),
      ASR: defaultTimingForPrayer("ASR"),
      MAGHRIB: defaultTimingForPrayer("MAGHRIB"),
      ISHA: defaultTimingForPrayer("ISHA"),
    } as Record<SalahType, TimingFormState>,
  };
}

function MasjidEditorForm({ rawQuery }: { rawQuery: string }) {
  const router = useRouter();
  const initial = useMemo(() => getInitialFormData(rawQuery), [rawQuery]);
  const timezones = useMemo(() => getSupportedTimezones(), []);

  const [name, setName] = useState(initial.name);
  const [latitude, setLatitude] = useState(initial.latitude);
  const [longitude, setLongitude] = useState(initial.longitude);
  const [timezoneId, setTimezoneId] = useState(initial.timezoneId);
  const [address, setAddress] = useState(initial.address);
  const [cityName, setCityName] = useState(initial.cityName);
  const [countryName, setCountryName] = useState(initial.countryName);

  const [calcMethodSelect, setCalcMethodSelect] = useState(
    initial.calcMethodSelect,
  );
  const [customFajrAngle, setCustomFajrAngle] = useState(
    initial.customFajrAngle,
  );
  const [customIshaType, setCustomIshaType] = useState<"ANGLE" | "INTERVAL">(
    initial.customIshaType,
  );
  const [customIshaValue, setCustomIshaValue] = useState(
    initial.customIshaValue,
  );
  const [madhab, setMadhab] = useState<MadhabName>(initial.madhab);
  const [highLatitudeRule, setHighLatitudeRule] =
    useState<HighLatitudeRuleName>(initial.highLatitudeRule);

  const [intervalsCount, setIntervalsCount] = useState<2 | 3>(
    initial.intervalsCount,
  );
  const [boundary1, setBoundary1] = useState(initial.boundary1);
  const [boundary2, setBoundary2] = useState(initial.boundary2);

  const [timings, setTimings] = useState<Record<SalahType, TimingFormState>>(
    initial.timings,
  );

  // Track which timing cards have advanced options (rounding/adjustment) expanded
  const [expandedAdvanced, setExpandedAdvanced] = useState<
    Record<string, boolean>
  >(() => {
    const init: Record<string, boolean> = {};
    for (const p of PRAYER_ORDER) {
      if (initial.timings[p].roundingEnabled) init[p] = true;
    }
    return init;
  });

  const [errors, setErrors] = useState<string[]>([]);

  const parsedLat = Number(latitude);
  const parsedLon = Number(longitude);
  const hasValidCoords =
    latitude.trim() !== "" &&
    longitude.trim() !== "" &&
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLon) &&
    parsedLat >= -90 &&
    parsedLat <= 90 &&
    parsedLon >= -180 &&
    parsedLon <= 180;

  const detectedTimezone = useMemo(() => {
    if (!hasValidCoords) return "UTC";
    try {
      const tz = tzlookup(parsedLat, parsedLon);
      return isValidTimeZone(tz) ? tz : "UTC";
    } catch {
      return "UTC";
    }
  }, [hasValidCoords, parsedLat, parsedLon]);

  const effectiveTimezone = isValidTimeZone(timezoneId)
    ? timezoneId
    : detectedTimezone;

  const effectiveCalcMethod = useMemo(() => {
    if (calcMethodSelect !== "CUSTOM") return calcMethodSelect;
    const f = Number(customFajrAngle);
    const i = Number(customIshaValue);
    if (!Number.isFinite(f) || !Number.isFinite(i))
      return "MUSLIM_WORLD_LEAGUE";
    return customIshaType === "INTERVAL"
      ? `f${f}i${Math.round(i)}s`
      : `f${f}i${i}d`;
  }, [calcMethodSelect, customFajrAngle, customIshaType, customIshaValue]);

  const previewMasjid: Masjid = useMemo(
    () => ({
      name: name.trim() || "Masjid",
      showMasjidEvents: true,
      intervalsCount,
      boundary1,
      boundary2: intervalsCount === 2 ? 31 : boundary2,
      latitude: hasValidCoords ? parsedLat : 0,
      longitude: hasValidCoords ? parsedLon : 0,
      address: address.trim() || undefined,
      cityName: cityName.trim() || undefined,
      countryName: countryName.trim() || undefined,
      timezoneId: timezoneId.trim() || null,
      calcMethod: effectiveCalcMethod,
      madhab,
      highLatitudeRule,
    }),
    [
      name,
      intervalsCount,
      boundary1,
      boundary2,
      hasValidCoords,
      parsedLat,
      parsedLon,
      address,
      cityName,
      countryName,
      timezoneId,
      effectiveCalcMethod,
      madhab,
      highLatitudeRule,
    ],
  );

  const livePreviewTimes = useMemo(() => {
    if (!hasValidCoords) return null;
    const now = new Date();
    const { year, month, day } = getZonedParts(now, effectiveTimezone);
    const salahTimes = calculateAllSalahTimes(
      year,
      month - 1,
      day,
      parsedLat,
      parsedLon,
      effectiveCalcMethod,
      highLatitudeRule,
    );

    const result: Partial<Record<SalahType, string>> = {};
    for (const salahType of PRAYER_ORDER) {
      const ev = formStateToMasjidEvent(salahType, timings[salahType], madhab);
      if (!ev) continue;
      const evaluated = evaluateMasjidEvent(
        ev,
        previewMasjid,
        salahTimes,
        year,
        month - 1,
        day,
        effectiveTimezone,
        true,
      );
      result[salahType] = formatEvaluatedTime(evaluated, effectiveTimezone);
    }
    return result;
  }, [
    hasValidCoords,
    effectiveTimezone,
    parsedLat,
    parsedLon,
    effectiveCalcMethod,
    highLatitudeRule,
    timings,
    madhab,
    previewMasjid,
  ]);

  const intervalSummary = useMemo(() => {
    const ivs = getMasjidIntervals(previewMasjid);
    if (ivs.length === 2) {
      return `2 intervals: Days 1–${ivs[0].endDay} & ${ivs[1].startDay}–31`;
    }
    return `3 intervals: Days 1–${ivs[0].endDay}, ${ivs[1].startDay}–${ivs[1].endDay} & ${ivs[2].startDay}–31`;
  }, [previewMasjid]);

  const updateTiming = (
    salahType: SalahType,
    patch: Partial<TimingFormState>,
  ) => {
    setTimings((prev) => ({
      ...prev,
      [salahType]: { ...prev[salahType], ...patch },
    }));
  };

  const handleIntervalsCountChange = (count: 2 | 3) => {
    setIntervalsCount(count);
    if (count === 2) {
      setBoundary1(15);
      setBoundary2(31);
    } else {
      setBoundary1(10);
      setBoundary2(20);
    }
  };

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors: string[] = [];

    if (!name.trim()) {
      validationErrors.push("Masjid name is required.");
    }

    if (!hasValidCoords) {
      validationErrors.push(
        "Valid latitude (-90 to 90) and longitude (-180 to 180) are required.",
      );
    }

    if (calcMethodSelect === "CUSTOM") {
      const f = Number(customFajrAngle);
      const i = Number(customIshaValue);
      if (!Number.isFinite(f) || f <= 0 || f > 30) {
        validationErrors.push("Custom Fajr angle must be between 0 and 30°.");
      }
      if (customIshaType === "INTERVAL") {
        if (!Number.isFinite(i) || i <= 0 || i > 300) {
          validationErrors.push(
            "Custom Isha interval must be between 1 and 300 minutes.",
          );
        }
      } else if (!Number.isFinite(i) || i <= 0 || i > 30) {
        validationErrors.push("Custom Isha angle must be between 0 and 30°.");
      }
    }

    if (intervalsCount === 2) {
      if (boundary1 < 1 || boundary1 > 29) {
        validationErrors.push(
          "Interval boundary must be between day 1 and 29.",
        );
      }
    } else if (boundary1 < 1 || boundary1 >= boundary2 || boundary2 > 30) {
      validationErrors.push(
        "3-interval boundaries must satisfy 1 ≤ first < second ≤ 30.",
      );
    }

    for (const salahType of PRAYER_ORDER) {
      const st = timings[salahType];
      if (!st.enabled) continue;
      if (st.isFixed) {
        if (!/^\d{2}:\d{2}$/.test(st.fixedTime)) {
          validationErrors.push(
            `${PRAYER_LABELS[salahType]} requires a valid fixed time.`,
          );
        }
      } else {
        const off = Number(st.offsetMinutes);
        if (!Number.isFinite(off) || off < 0) {
          validationErrors.push(
            `${PRAYER_LABELS[salahType]} offset minutes must be 0 or greater.`,
          );
        }
        if (st.roundingEnabled) {
          const rInt = Number(st.roundingInterval);
          if (!Number.isFinite(rInt) || rInt < 1) {
            validationErrors.push(
              `${PRAYER_LABELS[salahType]} rounding interval must be at least 1 minute.`,
            );
          }
          if (st.adjustmentEnabled) {
            const adj = Number(st.adjustmentMinutes);
            if (!Number.isFinite(adj) || adj < 0) {
              validationErrors.push(
                `${PRAYER_LABELS[salahType]} adjustment minutes must be 0 or greater.`,
              );
            }
          }
        }
      }
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setErrors([]);

    const masjid: Masjid = {
      ...previewMasjid,
      name: name.trim(),
      latitude: parsedLat,
      longitude: parsedLon,
      timezoneId: timezoneId.trim() || effectiveTimezone,
    };

    const events: MasjidEvent[] = [];
    for (const salahType of PRAYER_ORDER) {
      const ev = formStateToMasjidEvent(salahType, timings[salahType], madhab);
      if (ev) events.push(ev);
    }

    const encodedUrl = encodeMasjidQr(masjid, events);
    const qIdx = encodedUrl.indexOf("?");
    const queryString = qIdx >= 0 ? encodedUrl.slice(qIdx + 1) : "";
    router.push(`/mc?${queryString}`);
  };

  return (
    <form onSubmit={validateAndSubmit} className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#22002b]/15 bg-white px-3 py-1 text-xs font-semibold text-[#22002b]">
            <Sparkles
              className="h-3.5 w-3.5 text-[#ffcc00]"
              aria-hidden="true"
            />
            <span>
              {initial.isEditing
                ? "Edit Masjid Configuration"
                : "New Masjid Card"}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#22002b] sm:text-4xl">
            {initial.isEditing ? "Edit Masjid" : "Create a Masjid"}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#5a4663]">
            Configure the masjid&apos;s location, calculation settings, monthly
            intervals, and jamaat timings to generate its printable Masjid Card
            and Salarm QR code.
          </p>
        </div>
      </div>

      {/* Validation Errors */}
      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <p className="font-bold">
                Please fix the following before saving:
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Section 1: Masjid Details */}
      <MasjidDetailsSection
        name={name}
        onNameChange={setName}
        latitude={latitude}
        longitude={longitude}
        timezoneId={timezoneId}
        hasValidCoords={hasValidCoords}
        detectedTimezone={detectedTimezone}
        timezones={timezones}
        onCoordinatesChange={(lat, lon) => {
          setLatitude(lat);
          setLongitude(lon);
        }}
        onTimezoneChange={setTimezoneId}
        address={address}
        onAddressChange={setAddress}
        cityName={cityName}
        onCityNameChange={setCityName}
        countryName={countryName}
        onCountryNameChange={setCountryName}
        calcMethodSelect={calcMethodSelect}
        onCalcMethodSelectChange={setCalcMethodSelect}
        customFajrAngle={customFajrAngle}
        onCustomFajrAngleChange={setCustomFajrAngle}
        customIshaType={customIshaType}
        onCustomIshaTypeChange={setCustomIshaType}
        customIshaValue={customIshaValue}
        onCustomIshaValueChange={setCustomIshaValue}
        madhab={madhab}
        onMadhabChange={setMadhab}
        highLatitudeRule={highLatitudeRule}
        onHighLatitudeRuleChange={setHighLatitudeRule}
        intervalsCount={intervalsCount}
        onIntervalsCountChange={handleIntervalsCountChange}
        boundary1={boundary1}
        onBoundary1Change={setBoundary1}
        boundary2={boundary2}
        onBoundary2Change={setBoundary2}
        intervalSummary={intervalSummary}
      />

      {/* Section 2: Namaz Timings */}
      <section
        aria-labelledby="namaz-timings-heading"
        className="rounded-3xl border border-[#e7dce9] bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="border-b border-[#e7dce9] pb-4">
          <h2
            id="namaz-timings-heading"
            className="text-xl font-extrabold tracking-tight text-[#22002b]"
          >
            Namaz Timings
          </h2>
          <p className="mt-1 text-xs text-[#5a4663]">
            Configure jamaat times for each prayer. Zuhr and Juma use fixed
            times; Fajr, Asr, Maghrib, and Isha are calculated relative to
            prayer times within each interval.
          </p>
        </div>

        <div className="mt-6 grid gap-4">
          {PRAYER_ORDER.map((salahType) => (
            <NamazTimingCard
              key={salahType}
              salahType={salahType}
              state={timings[salahType]}
              isAdvancedOpen={Boolean(expandedAdvanced[salahType])}
              previewTime={livePreviewTimes?.[salahType]}
              onUpdate={(patch) => updateTiming(salahType, patch)}
              onToggleAdvanced={() =>
                setExpandedAdvanced((prev) => ({
                  ...prev,
                  [salahType]: !prev[salahType],
                }))
              }
            />
          ))}
        </div>
      </section>

      {/* Bottom Save Bar */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        {initial.isEditing && (
          <button
            type="button"
            onClick={() => router.push(`/mc?${rawQuery}`)}
            className="inline-flex items-center justify-center rounded-full border border-[#22002b]/20 bg-white px-6 py-3 text-sm font-bold text-[#22002b] transition-colors hover:bg-[#f3edf6]"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#ffcc00] px-8 py-3 text-sm font-bold text-[#22002b] shadow-sm transition-all hover:bg-[#ffd633] hover:shadow-md active:scale-[0.99]"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>
            {initial.isEditing
              ? "Save Changes & View Card"
              : "Save & View Masjid Card"}
          </span>
        </button>
      </div>
    </form>
  );
}

export function MasjidEditorClient() {
  const searchParams = useSearchParams();
  const rawQuery = searchParams.toString();

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <MasjidEditorForm key={rawQuery} rawQuery={rawQuery} />
    </div>
  );
}
