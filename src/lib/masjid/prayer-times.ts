import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PrayerTimes,
} from "adhan";
import tzlookup from "tz-lookup";
import { parseCustomCalcMethod } from "./qr-codec";
import type {
  CalculationMethodName,
  HighLatitudeRuleName,
  MadhabName,
  Masjid,
} from "./types";

export interface SalahTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asrShafi: Date;
  asrHanafi: Date;
  maghrib: Date;
  isha: Date;
}

/**
 * Checks whether an IANA timezone identifier is valid in this JS runtime.
 */
export function isValidTimeZone(tz: string | null | undefined): tz is string {
  if (!tz || !tz.trim()) return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz.trim() });
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves the applicable IANA timezone for a Masjid.
 * Uses explicit masjid.timezoneId when valid, otherwise falls back to offline lat/lon lookup.
 */
export function resolveMasjidTimezone(masjid: Masjid): string {
  if (isValidTimeZone(masjid.timezoneId)) {
    return masjid.timezoneId.trim();
  }
  try {
    const lookedUp = tzlookup(masjid.latitude, masjid.longitude);
    if (isValidTimeZone(lookedUp)) {
      return lookedUp;
    }
  } catch {
    // Fall through to UTC
  }
  return "UTC";
}

function mapCalculationMethod(methodName: string): CalculationParameters {
  switch (methodName as CalculationMethodName) {
    case "MUSLIM_WORLD_LEAGUE":
      return CalculationMethod.MuslimWorldLeague();
    case "EGYPTIAN":
      return CalculationMethod.Egyptian();
    case "KARACHI":
      return CalculationMethod.Karachi();
    case "UMM_AL_QURA":
      return CalculationMethod.UmmAlQura();
    case "DUBAI":
      return CalculationMethod.Dubai();
    case "MOON_SIGHTING_COMMITTEE":
      return CalculationMethod.MoonsightingCommittee();
    case "NORTH_AMERICA":
      return CalculationMethod.NorthAmerica();
    case "KUWAIT":
      return CalculationMethod.Kuwait();
    case "QATAR":
      return CalculationMethod.Qatar();
    case "SINGAPORE":
      return CalculationMethod.Singapore();
    case "OTHER":
      return CalculationMethod.Other();
    default:
      return CalculationMethod.MuslimWorldLeague();
  }
}

export function getCalculationParameters(
  calcMethodStr: string,
  highLatRuleStr: HighLatitudeRuleName | string | null | undefined,
  latitude?: number,
  longitude?: number
): CalculationParameters {
  const custom = parseCustomCalcMethod(calcMethodStr);
  let params: CalculationParameters;

  if (custom) {
    params = new CalculationParameters(
      "Other",
      custom.fajrAngle,
      custom.ishaAngle,
      custom.ishaInterval > 0 ? custom.ishaInterval : undefined
    );
  } else {
    params = mapCalculationMethod(calcMethodStr);
  }

  const hl = highLatRuleStr ? highLatRuleStr.trim().toUpperCase() : "AUTO";
  if (hl === "MIDDLE_OF_THE_NIGHT") {
    params.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight;
  } else if (hl === "SEVENTH_OF_THE_NIGHT") {
    params.highLatitudeRule = HighLatitudeRule.SeventhOfTheNight;
  } else if (hl === "TWILIGHT_ANGLE") {
    params.highLatitudeRule = HighLatitudeRule.TwilightAngle;
  } else if (
    latitude !== undefined &&
    longitude !== undefined &&
    !params.highLatitudeRule
  ) {
    params.highLatitudeRule = HighLatitudeRule.recommended(
      new Coordinates(latitude, longitude)
    );
  }

  return params;
}

type RoundingMode = "TO" | "UP" | "DOWN";

function roundDate(date: Date, mode: RoundingMode): Date {
  const time = date.getTime();
  let rounded: number;
  if (mode === "UP") {
    rounded = Math.ceil(time / 60000) * 60000;
  } else if (mode === "DOWN") {
    rounded = Math.floor(time / 60000) * 60000;
  } else {
    rounded = Math.round(time / 60000) * 60000;
  }
  return new Date(rounded);
}

/**
 * Calculates all Salah times for a specific calendar date (year, month 0-11, day 1-31).
 * Mirrors SalahCalculator.calculateAllSalahTimes() including Android's default per-prayer rounding.
 */
export function calculateAllSalahTimes(
  year: number,
  monthZeroBased: number,
  dayOfMonth: number,
  latitude: number,
  longitude: number,
  calcMethodStr: string,
  highLatRuleStr: HighLatitudeRuleName | string | null | undefined
): SalahTimes {
  const coordinates = new Coordinates(latitude, longitude);
  // Construct local noon Date so adhan-js's getFullYear/getMonth/getDate match (year, month, day)
  const date = new Date(year, monthZeroBased, dayOfMonth, 12, 0, 0, 0);

  const hanafiParams = getCalculationParameters(
    calcMethodStr,
    highLatRuleStr,
    latitude,
    longitude
  );
  hanafiParams.madhab = Madhab.Hanafi;

  const shafiParams = getCalculationParameters(
    calcMethodStr,
    highLatRuleStr,
    latitude,
    longitude
  );
  shafiParams.madhab = Madhab.Shafi;

  const hanafi = new PrayerTimes(coordinates, date, hanafiParams);
  const shafi = new PrayerTimes(coordinates, date, shafiParams);

  // Match Android SalahCalculator.applyRounding() defaults from PreferencesDefaultValues
  return {
    fajr: roundDate(hanafi.fajr, "TO"),
    sunrise: roundDate(hanafi.sunrise, "DOWN"),
    dhuhr: roundDate(hanafi.dhuhr, "UP"),
    asrShafi: roundDate(shafi.asr, "UP"),
    asrHanafi: roundDate(hanafi.asr, "UP"),
    maghrib: roundDate(hanafi.maghrib, "UP"),
    isha: roundDate(hanafi.isha, "UP"),
  };
}

export function getMadhabEnum(madhab: MadhabName): typeof Madhab[keyof typeof Madhab] {
  return madhab === "HANAFI" ? Madhab.Hanafi : Madhab.Shafi;
}
