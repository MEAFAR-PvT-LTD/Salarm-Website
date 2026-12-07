import {
  evaluateDefinition,
  evaluateMasjidEvent,
  getMasjidIntervals,
  getZonedParts,
  type EvaluatedTime,
} from "./event-evaluator";
import { calculateAllSalahTimes, resolveMasjidTimezone } from "./prayer-times";
import { encodeMasjidQr } from "./qr-codec";
import type {
  Masjid,
  MasjidCardData,
  MasjidEvent,
  MonthGroup,
  PaperFormat,
  SalahType,
} from "./types";

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Formats an evaluated time in 12-hour h:mm format (no AM/PM) in the masjid's timezone.
 * Mirrors MasjidCardRenderer.formatTime().
 */
export function formatEvaluatedTime(
  evaluated: EvaluatedTime | null,
  timeZone: string
): string {
  if (!evaluated) return "--:--";

  if (
    evaluated.fixedHour !== undefined &&
    evaluated.fixedMinute !== undefined
  ) {
    let hour12 = evaluated.fixedHour % 12;
    if (hour12 === 0) hour12 = 12;
    return `${hour12}:${String(evaluated.fixedMinute).padStart(2, "0")}`;
  }

  if (evaluated.millis <= 0) return "--:--";
  const { hour, minute } = getZonedParts(new Date(evaluated.millis), timeZone);
  let hour12 = hour % 12;
  if (hour12 === 0) hour12 = 12;
  return `${hour12}:${String(minute).padStart(2, "0")}`;
}

function findEvent(
  events: MasjidEvent[],
  salahType: SalahType
): MasjidEvent | undefined {
  return events.find((e) => e.salahType === salahType);
}

export function calculateDefaultFooterFront(
  masjid: Masjid,
  events: MasjidEvent[],
  timeZone: string,
  referenceYear: number,
  referenceMonthZeroBased: number,
  referenceDay: number
): string {
  const dhuhrEvent = findEvent(events, "DHUHR");
  const jumaEvent = findEvent(events, "JUMA");

  const needsCalc =
    (dhuhrEvent && !dhuhrEvent.definition.isFixedTime) ||
    (jumaEvent && !jumaEvent.definition.isFixedTime);

  const times = needsCalc
    ? calculateAllSalahTimes(
        referenceYear,
        referenceMonthZeroBased,
        referenceDay,
        masjid.latitude,
        masjid.longitude,
        masjid.calcMethod,
        masjid.highLatitudeRule
      )
    : null;

  const dhuhrTime = dhuhrEvent
    ? formatEvaluatedTime(
        evaluateDefinition(dhuhrEvent.definition, times, masjid),
        timeZone
      )
    : "--:--";
  const jumaTime = jumaEvent
    ? formatEvaluatedTime(
        evaluateDefinition(jumaEvent.definition, times, masjid),
        timeZone
      )
    : "--:--";

  const isDhuhrEmpty = dhuhrTime === "--:--";
  const isJumaEmpty = jumaTime === "--:--";

  if (isDhuhrEmpty && isJumaEmpty) return "";
  if (isJumaEmpty) return `Duhr at ${dhuhrTime}`;
  if (isDhuhrEmpty) return `Juma at ${jumaTime}`;
  if (dhuhrTime === jumaTime) return `Duhr and Juma at ${dhuhrTime}`;
  return `Duhr at ${dhuhrTime}, Juma at ${jumaTime}`;
}

export function calculateDefaultFooterBack(
  masjid: Masjid,
  events: MasjidEvent[],
  timeZone: string
): string {
  const maghribEvent = findEvent(events, "MAGHRIB");
  if (maghribEvent && maghribEvent.definition.isFixedTime) {
    const maghribTime = formatEvaluatedTime(
      evaluateDefinition(maghribEvent.definition, null, masjid),
      timeZone
    );
    return `Mgrb at ${maghribTime}`;
  }

  const offset = maghribEvent
    ? maghribEvent.definition.calculation.offsetMinutes
    : 8;

  if (offset === 0) return "Mgrb at time, changes daily";
  if (offset > 0) return `Mgrb at +${offset}m, changes daily`;
  return `Mgrb at -${Math.abs(offset)}m, changes daily`;
}

export function buildSubtitle(masjid: Masjid): string {
  if (masjid.subtitle !== undefined && masjid.subtitle !== null) {
    return masjid.subtitle;
  }
  const parts: string[] = [];
  if (masjid.address?.trim()) parts.push(masjid.address.trim());
  if (masjid.cityName?.trim()) parts.push(masjid.cityName.trim());
  if (masjid.countryName?.trim()) parts.push(masjid.countryName.trim());
  return parts.join(", ");
}

/**
 * Generates MasjidCardData for either the Front (Jan-Jun) or Back (Jul-Dec) of the CR80 card.
 * Mirrors MasjidCardRenderer.generateData() + populatePrayerTimes().
 */
export function generateMasjidCardData(
  masjid: Masjid,
  events: MasjidEvent[],
  options?: {
    isFront?: boolean;
    format?: PaperFormat;
    qrContent?: string;
    year?: number;
  }
): MasjidCardData {
  const format: PaperFormat = options?.format ?? "CARD";
  const isFront = options?.isFront ?? true;
  const timeZone = resolveMasjidTimezone(masjid);
  const now = new Date();
  const zonedNow = getZonedParts(now, timeZone);
  const year = options?.year ?? zonedNow.year;

  const fajrEvent = findEvent(events, "FAJR");
  const asrEvent = findEvent(events, "ASR");
  const maghribEvent = findEvent(events, "MAGHRIB");
  const ishaEvent = findEvent(events, "ISHA");

  const startMonth = format === "CARD" ? (isFront ? 0 : 6) : 0;
  const endMonth = format === "CARD" ? (isFront ? 5 : 11) : 11;
  const intervals = getMasjidIntervals(masjid);

  const months: MonthGroup[] = [];
  for (let m = startMonth; m <= endMonth; m++) {
    const group: MonthGroup = {
      monthName: SHORT_MONTHS[m],
      rows: [],
    };

    for (const interval of intervals) {
      const st = calculateAllSalahTimes(
        year,
        m,
        interval.startDay,
        masjid.latitude,
        masjid.longitude,
        masjid.calcMethod,
        masjid.highLatitudeRule
      );

      const fajr = formatEvaluatedTime(
        evaluateMasjidEvent(
          fajrEvent,
          masjid,
          st,
          year,
          m,
          interval.startDay,
          timeZone
        ),
        timeZone
      );
      const asr = formatEvaluatedTime(
        evaluateMasjidEvent(
          asrEvent,
          masjid,
          st,
          year,
          m,
          interval.startDay,
          timeZone
        ),
        timeZone
      );
      const maghrib = formatEvaluatedTime(
        evaluateMasjidEvent(
          maghribEvent,
          masjid,
          st,
          year,
          m,
          interval.startDay,
          timeZone
        ),
        timeZone
      );
      const isha = formatEvaluatedTime(
        evaluateMasjidEvent(
          ishaEvent,
          masjid,
          st,
          year,
          m,
          interval.startDay,
          timeZone
        ),
        timeZone
      );

      group.rows.push({
        day: interval.startDay,
        fajr,
        asr,
        maghrib,
        isha,
      });
    }

    months.push(group);
  }

  const masjidName = masjid.displayName?.trim() || masjid.name || "Masjid";
  const subtitle = buildSubtitle(masjid);
  const footerTextFront =
    masjid.footerTextFront ??
    calculateDefaultFooterFront(
      masjid,
      events,
      timeZone,
      year,
      zonedNow.month - 1,
      zonedNow.day
    );
  const footerTextBack =
    masjid.footerTextBack ??
    calculateDefaultFooterBack(masjid, events, timeZone);

  const qrContent = options?.qrContent ?? encodeMasjidQr(masjid, events);

  return {
    masjidName,
    subtitle,
    iconUri: masjid.iconUri,
    qrContent,
    footerTextFront,
    footerTextBack,
    isFront,
    format,
    months,
  };
}
