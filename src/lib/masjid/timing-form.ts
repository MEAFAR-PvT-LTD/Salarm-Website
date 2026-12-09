import type {
  AnchorEvent,
  CalculationMethodName,
  HighLatitudeRuleName,
  MadhabName,
  MasjidEvent,
  RoundingDirection,
  SalahType,
} from "./types";

export const PRAYER_ORDER: SalahType[] = [
  "FAJR",
  "DHUHR",
  "ASR",
  "MAGHRIB",
  "ISHA",
  "JUMA",
];

export const PRAYER_LABELS: Record<SalahType, string> = {
  FAJR: "Fajr",
  SUNRISE: "Sunrise",
  DHUHR: "Zuhr",
  ASR: "Asr",
  MAGHRIB: "Maghrib",
  ISHA: "Isha",
  JUMA: "Juma",
};

export const MINUTES_PRESETS = [0, 2, 5, 10, 15, 20, 30, 45, 60] as const;

export const CALC_METHODS: Array<{
  value: CalculationMethodName | "CUSTOM";
  label: string;
}> = [
    { value: "MUSLIM_WORLD_LEAGUE", label: "Muslim World League" },
    { value: "EGYPTIAN", label: "Egyptian General Authority of Survey" },
    { value: "KARACHI", label: "University of Islamic Sciences, Karachi" },
    { value: "UMM_AL_QURA", label: "Umm Al-Qura University, Makkah" },
    { value: "DUBAI", label: "Dubai" },
    { value: "MOON_SIGHTING_COMMITTEE", label: "Moonsighting Committee" },
    {
      value: "NORTH_AMERICA",
      label: "Islamic Society of North America (ISNA)",
    },
    { value: "KUWAIT", label: "Kuwait" },
    { value: "QATAR", label: "Qatar" },
    { value: "SINGAPORE", label: "Majlis Ugama Islam Singapura" },
    { value: "OTHER", label: "Other (Default)" },
    { value: "CUSTOM", label: "Custom Angles / Interval" },
  ];

export const EXPLICIT_HIGH_LAT_RULES: Array<{
  value: Exclude<HighLatitudeRuleName, "AUTO">;
  label: string;
}> = [
    { value: "MIDDLE_OF_THE_NIGHT", label: "Middle of the Night" },
    { value: "SEVENTH_OF_THE_NIGHT", label: "Seventh of the Night" },
    { value: "TWILIGHT_ANGLE", label: "Twilight Angle" },
  ];

export const ANCHOR_OPTIONS: Array<{
  value: "FAJR" | "SUNRISE" | "DHUHR" | "ASR" | "MAGHRIB" | "ISHA";
  label: string;
}> = [
    { value: "FAJR", label: "Fajr" },
    { value: "SUNRISE", label: "Sunrise" },
    { value: "DHUHR", label: "Zuhr" },
    { value: "ASR", label: "Asr" },
    { value: "MAGHRIB", label: "Maghrib" },
    { value: "ISHA", label: "Isha" },
  ];

export interface TimingFormState {
  enabled: boolean;
  isFixed: boolean;
  fixedTime: string;
  offsetMinutes: string;
  offsetDirection: "AFTER" | "BEFORE";
  isLatest: boolean;
  anchorEvent: "FAJR" | "SUNRISE" | "DHUHR" | "ASR" | "MAGHRIB" | "ISHA";
  roundingEnabled: boolean;
  roundingDirection: RoundingDirection;
  roundingInterval: string;
  adjustmentEnabled: boolean;
  adjustmentMinutes: string;
  adjustmentDirection: "EARLIER" | "LATER";
}

/**
 * Returns the Auto label for High Latitude Rule based on the selected calculation method.
 * Moonsighting Committee uses Auto (Seasonal); others default to Auto (None).
 */
export function getAutoHighLatLabel(
  calcMethod: CalculationMethodName | "CUSTOM"
): string {
  return calcMethod === "MOON_SIGHTING_COMMITTEE"
    ? "Auto (Seasonal)"
    : "Auto (None)";
}

export function toAnchorOption(
  anchor: AnchorEvent | null | undefined
): TimingFormState["anchorEvent"] {
  if (!anchor) return "FAJR";
  if (anchor === "ASR_HANAFI" || anchor === "ASR_SHAFI") return "ASR";
  return anchor;
}

export function defaultTimingForPrayer(salahType: SalahType): TimingFormState {
  const isFixed = salahType === "DHUHR" || salahType === "JUMA";
  if (isFixed) {
    return {
      enabled: true,
      isFixed: true,
      fixedTime: "13:30",
      offsetMinutes: "0",
      offsetDirection: "AFTER",
      isLatest: false,
      anchorEvent: "DHUHR",
      roundingEnabled: false,
      roundingDirection: "NEAREST",
      roundingInterval: "5",
      adjustmentEnabled: false,
      adjustmentMinutes: "0",
      adjustmentDirection: "EARLIER",
    };
  }

  const isMaghrib = salahType === "MAGHRIB";
  return {
    enabled: true,
    isFixed: false,
    fixedTime: "13:30",
    offsetMinutes: isMaghrib ? "8" : "0",
    offsetDirection: "AFTER",
    isLatest: !isMaghrib,
    anchorEvent:
      salahType === "SUNRISE"
        ? "SUNRISE"
        : (salahType as TimingFormState["anchorEvent"]),
    roundingEnabled: false,
    roundingDirection: "NEAREST",
    roundingInterval: "5",
    adjustmentEnabled: false,
    adjustmentMinutes: "0",
    adjustmentDirection: "EARLIER",
  };
}

export function eventToFormState(
  salahType: SalahType,
  event: MasjidEvent | undefined
): TimingFormState {
  if (!event) {
    return {
      ...defaultTimingForPrayer(salahType),
      enabled: false,
    };
  }

  const def = event.definition;
  const isFixed =
    salahType === "DHUHR" || salahType === "JUMA" || def.isFixedTime;

  if (isFixed) {
    const hh = String(def.fixedHour ?? 13).padStart(2, "0");
    const mm = String(def.fixedMinute ?? 30).padStart(2, "0");
    return {
      ...defaultTimingForPrayer(salahType),
      enabled: true,
      isFixed: true,
      fixedTime: `${hh}:${mm}`,
    };
  }

  const offset = def.calculation?.offsetMinutes ?? 0;
  const roundInterval = def.calculation?.roundingIntervalMinutes ?? 0;
  const roundDir = def.calculation?.roundingDirection ?? null;
  const hasRounding = roundInterval > 0 && roundDir !== null;
  const adj = def.calculation?.adjustmentMinutes ?? 0;

  return {
    enabled: true,
    isFixed: false,
    fixedTime: "13:30",
    offsetMinutes: String(Math.abs(offset)),
    offsetDirection: offset >= 0 ? "AFTER" : "BEFORE",
    isLatest: def.anchor?.isMax ?? true,
    anchorEvent: toAnchorOption(def.anchor?.basicEvent),
    roundingEnabled: hasRounding,
    roundingDirection: roundDir ?? "NEAREST",
    roundingInterval: hasRounding ? String(roundInterval) : "5",
    adjustmentEnabled: hasRounding && adj !== 0,
    adjustmentMinutes: String(Math.abs(adj)),
    adjustmentDirection: adj > 0 ? "LATER" : "EARLIER",
  };
}

export function formStateToMasjidEvent(
  salahType: SalahType,
  state: TimingFormState,
  madhab: MadhabName
): MasjidEvent | null {
  if (!state.enabled) return null;

  const isFixed = salahType === "DHUHR" || salahType === "JUMA";
  if (isFixed) {
    const [hhStr, mmStr] = state.fixedTime.split(":");
    const fixedHour = Math.min(
      23,
      Math.max(0, Number.parseInt(hhStr || "13", 10) || 0)
    );
    const fixedMinute = Math.min(
      59,
      Math.max(0, Number.parseInt(mmStr || "0", 10) || 0)
    );
    return {
      salahType,
      isSelected: true,
      isManuallyDeselected: false,
      definition: {
        isFixedTime: true,
        fixedHour,
        fixedMinute,
        anchor: { basicEvent: "DHUHR", isMax: false },
        calculation: {
          offsetMinutes: 0,
          roundingDirection: null,
          roundingIntervalMinutes: 0,
          adjustmentMinutes: 0,
        },
      },
    };
  }

  const absOffset = Math.max(
    0,
    Number.parseInt(state.offsetMinutes || "0", 10) || 0
  );
  const offsetMinutes =
    state.offsetDirection === "BEFORE" ? -absOffset : absOffset;

  let basicEvent: AnchorEvent;
  if (state.anchorEvent === "ASR") {
    basicEvent = madhab === "HANAFI" ? "ASR_HANAFI" : "ASR_SHAFI";
  } else {
    basicEvent = state.anchorEvent;
  }

  const isMaghrib = salahType === "MAGHRIB" || basicEvent === "MAGHRIB";
  const roundingIntervalMinutes = state.roundingEnabled
    ? Math.max(1, Number.parseInt(state.roundingInterval || "5", 10) || 5)
    : 0;
  const roundingDirection = state.roundingEnabled
    ? state.roundingDirection
    : null;

  let adjustmentMinutes = 0;
  if (state.roundingEnabled && state.adjustmentEnabled) {
    const absAdj = Math.max(
      0,
      Number.parseInt(state.adjustmentMinutes || "0", 10) || 0
    );
    adjustmentMinutes =
      state.adjustmentDirection === "EARLIER" ? -absAdj : absAdj;
  }

  return {
    salahType,
    isSelected: true,
    isManuallyDeselected: false,
    definition: {
      isFixedTime: false,
      fixedHour: 0,
      fixedMinute: 0,
      anchor: {
        basicEvent,
        isMax: isMaghrib ? false : state.isLatest,
      },
      calculation: {
        offsetMinutes,
        roundingDirection,
        roundingIntervalMinutes,
        adjustmentMinutes,
      },
    },
  };
}

export function describeTimingSummary(state: TimingFormState): string {
  if (!state.enabled) return "Not configured";
  if (state.isFixed) return `Fixed at ${state.fixedTime}`;

  const offset = Math.max(
    0,
    Number.parseInt(state.offsetMinutes || "0", 10) || 0
  );
  const dirLabel = state.offsetDirection === "BEFORE" ? "before" : "after";
  const anchorLabel =
    ANCHOR_OPTIONS.find((a) => a.value === state.anchorEvent)?.label ??
    state.anchorEvent;

  const isMaghrib = state.anchorEvent === "MAGHRIB";
  const extremePart = isMaghrib
    ? anchorLabel
    : `${state.isLatest ? "latest" : "earliest"} time of ${anchorLabel}`;

  let summary =
    offset === 0
      ? `At ${extremePart}`
      : `${offset} min ${dirLabel} ${extremePart}`;

  if (state.roundingEnabled) {
    const rInt = Math.max(
      1,
      Number.parseInt(state.roundingInterval || "5", 10) || 5
    );
    const rDir =
      state.roundingDirection === "UP"
        ? "up to the nearest"
        : state.roundingDirection === "DOWN"
          ? "down to the nearest"
          : "to the nearest";
    summary += ` · Rounded ${rDir} ${rInt}m`;

    if (state.adjustmentEnabled) {
      const adj = Math.max(
        0,
        Number.parseInt(state.adjustmentMinutes || "0", 10) || 0
      );
      if (adj > 0) {
        summary += ` · Adjusted to ${adj}m ${state.adjustmentDirection === "EARLIER" ? "earlier" : "later"}`;
      }
    }
  }

  return summary;
}
