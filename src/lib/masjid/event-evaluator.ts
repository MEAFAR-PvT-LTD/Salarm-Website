import { calculateAllSalahTimes, type SalahTimes } from "./prayer-times";
import type {
  AnchorEvent,
  Masjid,
  MasjidEvent,
  MasjidInterval,
  RelationalAnchor,
  RelationalDefinition,
  RoundingDirection,
} from "./types";

export interface ZonedTimeParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  second: number; // 0-59
  weekday: string; // "Mon", "Fri", etc.
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getZonedFormatter(timeZone: string): Intl.DateTimeFormat {
  let fmt = formatterCache.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      weekday: "short",
    });
    formatterCache.set(timeZone, fmt);
  }
  return fmt;
}

export function getZonedParts(date: Date, timeZone: string): ZonedTimeParts {
  const parts = getZonedFormatter(timeZone).formatToParts(date);
  let year = 0;
  let month = 1;
  let day = 1;
  let hour = 0;
  let minute = 0;
  let second = 0;
  let weekday = "";

  for (const p of parts) {
    if (p.type === "year") year = Number.parseInt(p.value, 10);
    else if (p.type === "month") month = Number.parseInt(p.value, 10);
    else if (p.type === "day") day = Number.parseInt(p.value, 10);
    else if (p.type === "hour") hour = Number.parseInt(p.value, 10) % 24;
    else if (p.type === "minute") minute = Number.parseInt(p.value, 10);
    else if (p.type === "second") second = Number.parseInt(p.value, 10);
    else if (p.type === "weekday") weekday = p.value;
  }

  return { year, month, day, hour, minute, second, weekday };
}

function getTimeOfDayMillis(date: Date, timeZone: string): number {
  const { hour, minute, second } = getZonedParts(date, timeZone);
  return hour * 3600000 + minute * 60000 + second * 1000;
}

export function getMasjidIntervals(masjid: Masjid): MasjidInterval[] {
  if (masjid.intervalsCount === 2) {
    return [
      { startDay: 1, endDay: masjid.boundary1 },
      { startDay: masjid.boundary1 + 1, endDay: 31 },
    ];
  }
  return [
    { startDay: 1, endDay: masjid.boundary1 },
    { startDay: masjid.boundary1 + 1, endDay: masjid.boundary2 },
    { startDay: masjid.boundary2 + 1, endDay: 31 },
  ];
}

export function getEventTime(
  event: AnchorEvent,
  times: SalahTimes
): Date | null {
  switch (event) {
    case "FAJR":
      return times.fajr;
    case "SUNRISE":
      return times.sunrise;
    case "DHUHR":
      return times.dhuhr;
    case "ASR_SHAFI":
      return times.asrShafi;
    case "ASR_HANAFI":
      return times.asrHanafi;
    case "MAGHRIB":
      return times.maghrib;
    case "ISHA":
      return times.isha;
  }
}

export function applyCalculation(
  baseMillis: number,
  offsetMinutes: number,
  direction: RoundingDirection | null,
  intervalMinutes: number,
  adjustmentMinutes: number
): number {
  let millis = baseMillis + offsetMinutes * 60000;

  if (intervalMinutes > 0 && direction) {
    const intervalMillis = intervalMinutes * 60000;
    if (direction === "NEAREST") {
      millis = Math.round(millis / intervalMillis) * intervalMillis;
    } else if (direction === "UP") {
      millis = Math.ceil(millis / intervalMillis) * intervalMillis;
    } else if (direction === "DOWN") {
      millis = Math.floor(millis / intervalMillis) * intervalMillis;
    }

    if (adjustmentMinutes !== 0) {
      millis += adjustmentMinutes * 60000;
    }
  }

  return millis;
}

/**
 * Finds the earliest or latest time of an anchor event within the masjid's interval
 * containing `dayOfMonth` in `(year, monthZeroBased)`.
 * Mirrors SalahCalculator.getIntervalExtremeTime().
 */
export function getIntervalExtremeTime(
  year: number,
  monthZeroBased: number,
  dayOfMonth: number,
  masjid: Masjid,
  event: AnchorEvent,
  isMax: boolean,
  timeZone: string
): Date | null {
  const intervals = getMasjidIntervals(masjid);
  let targetInterval = intervals.find(
    (iv) => dayOfMonth >= iv.startDay && dayOfMonth <= iv.endDay
  );
  if (!targetInterval) {
    targetInterval = { startDay: 1, endDay: 31 };
  }

  const maxDayInMonth = new Date(year, monthZeroBased + 1, 0).getDate();
  const endDay = Math.min(targetInterval.endDay, maxDayInMonth);

  let targetEvent = event;
  if (event === "ASR_HANAFI" || event === "ASR_SHAFI") {
    targetEvent = masjid.madhab === "SHAFI" ? "ASR_SHAFI" : "ASR_HANAFI";
  }

  let extremeTime: Date | null = null;
  let extremeTod = 0;

  for (let day = Math.max(1, targetInterval.startDay); day <= endDay; day++) {
    const times = calculateAllSalahTimes(
      year,
      monthZeroBased,
      day,
      masjid.latitude,
      masjid.longitude,
      masjid.calcMethod,
      masjid.highLatitudeRule
    );
    const currentTime = getEventTime(targetEvent, times);
    if (!currentTime) continue;

    const currentTod = getTimeOfDayMillis(currentTime, timeZone);
    if (extremeTime === null) {
      extremeTime = currentTime;
      extremeTod = currentTod;
    } else if (isMax ? currentTod > extremeTod : currentTod < extremeTod) {
      extremeTime = currentTime;
      extremeTod = currentTod;
    }
  }

  return extremeTime;
}

export interface EvaluatedTime {
  /** Epoch millis for relational/calculated times, or null if fixed time */
  millis: number;
  /** Fixed hour/minute when isFixedTime is true, to format directly without timezone shift */
  fixedHour?: number;
  fixedMinute?: number;
}

export function evaluateAnchor(
  anchor: RelationalAnchor | null | undefined,
  times: SalahTimes | null,
  masjid?: Masjid
): number {
  if (!anchor || !anchor.basicEvent || !times) return 0;

  let targetEvent = anchor.basicEvent;
  if (
    masjid &&
    (targetEvent === "ASR_HANAFI" || targetEvent === "ASR_SHAFI")
  ) {
    targetEvent = masjid.madhab === "SHAFI" ? "ASR_SHAFI" : "ASR_HANAFI";
  }

  const time = getEventTime(targetEvent, times);
  return time ? time.getTime() : 0;
}

export function evaluateDefinition(
  definition: RelationalDefinition | null | undefined,
  times: SalahTimes | null,
  masjid?: Masjid
): EvaluatedTime | null {
  if (!definition) return null;

  if (definition.isFixedTime) {
    return {
      millis: 1,
      fixedHour: definition.fixedHour,
      fixedMinute: definition.fixedMinute,
    };
  }

  if (!definition.anchor || !definition.calculation || !times) return null;

  const anchorTime = evaluateAnchor(definition.anchor, times, masjid);
  if (anchorTime <= 0) return null;

  let targetMillis = applyCalculation(
    anchorTime,
    definition.calculation.offsetMinutes,
    definition.calculation.roundingDirection,
    definition.calculation.roundingIntervalMinutes,
    definition.calculation.adjustmentMinutes
  );

  if (definition.clip && definition.clip.anchor) {
    const clipAnchorTime = evaluateAnchor(definition.clip.anchor, times, masjid);
    if (clipAnchorTime > 0) {
      const clipMillis = applyCalculation(
        clipAnchorTime,
        definition.clip.offsetMinutes,
        definition.clip.roundingDirection,
        definition.clip.roundingIntervalMinutes,
        0
      );
      if (definition.clip.boundaryType === "NO_LATER_THAN") {
        if (targetMillis > clipMillis) targetMillis = clipMillis;
      } else if (definition.clip.boundaryType === "NO_EARLIER_THAN") {
        if (targetMillis < clipMillis) targetMillis = clipMillis;
      }
    }
  }

  return { millis: targetMillis };
}

/**
 * Evaluates a MasjidEvent for a given (year, monthZeroBased, dayOfMonth) in `timeZone`.
 * Mirrors SalahCalculator.evaluateMasjidEvent().
 */
export function evaluateMasjidEvent(
  event: MasjidEvent | null | undefined,
  masjid: Masjid,
  times: SalahTimes | null,
  year: number,
  monthZeroBased: number,
  dayOfMonth: number,
  timeZone: string,
  ignoreJumaDayCheck = true
): EvaluatedTime | null {
  if (!event || !event.definition) return null;

  if (!ignoreJumaDayCheck && event.salahType === "JUMA") {
    const probe = new Date(Date.UTC(year, monthZeroBased, dayOfMonth, 12, 0, 0));
    const { weekday } = getZonedParts(probe, timeZone);
    if (weekday !== "Fri") return null;
  }

  if (
    !event.definition.isFixedTime &&
    event.definition.anchor?.basicEvent &&
    event.definition.anchor.basicEvent !== "MAGHRIB" &&
    event.salahType !== "MAGHRIB"
  ) {
    const extreme = getIntervalExtremeTime(
      year,
      monthZeroBased,
      dayOfMonth,
      masjid,
      event.definition.anchor.basicEvent,
      event.definition.anchor.isMax,
      timeZone
    );
    if (extreme && event.definition.calculation) {
      const millis = applyCalculation(
        extreme.getTime(),
        event.definition.calculation.offsetMinutes,
        event.definition.calculation.roundingDirection,
        event.definition.calculation.roundingIntervalMinutes,
        event.definition.calculation.adjustmentMinutes
      );
      return { millis };
    }
  }

  return evaluateDefinition(event.definition, times, masjid);
}
