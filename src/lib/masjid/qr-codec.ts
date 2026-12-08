import type {
  AnchorEvent,
  CalculationMethodName,
  HighLatitudeRuleName,
  MadhabName,
  Masjid,
  MasjidEvent,
  ParsedMasjidResult,
  RelationalDefinition,
  RoundingDirection,
  SalahType,
} from "./types";

export const SCHEME_PREFIX = "https://salarm.meafar.com/mc?";

const CALC_TO_CODE: Record<CalculationMethodName, string> = {
  MUSLIM_WORLD_LEAGUE: "mwl",
  EGYPTIAN: "egy",
  KARACHI: "kr",
  UMM_AL_QURA: "uaq",
  DUBAI: "dub",
  MOON_SIGHTING_COMMITTEE: "msc",
  NORTH_AMERICA: "na",
  KUWAIT: "kwt",
  QATAR: "qtr",
  SINGAPORE: "sg",
  OTHER: "oth",
};

const CODE_TO_CALC: Record<string, CalculationMethodName> = Object.fromEntries(
  Object.entries(CALC_TO_CODE).map(([k, v]) => [v, k as CalculationMethodName])
) as Record<string, CalculationMethodName>;

const SALAH_TYPE_TO_CODE: Record<SalahType, string> = {
  FAJR: "f",
  SUNRISE: "s",
  DHUHR: "d",
  ASR: "a",
  MAGHRIB: "m",
  ISHA: "i",
  JUMA: "j",
};

const CODE_TO_SALAH_TYPE: Record<string, SalahType> = Object.fromEntries(
  Object.entries(SALAH_TYPE_TO_CODE).map(([k, v]) => [v, k as SalahType])
) as Record<string, SalahType>;

const ANCHOR_TO_CODE: Record<AnchorEvent, string> = {
  FAJR: "f",
  SUNRISE: "s",
  DHUHR: "d",
  ASR_SHAFI: "as",
  ASR_HANAFI: "ah",
  MAGHRIB: "m",
  ISHA: "i",
};

const CODE_TO_ANCHOR: Record<string, AnchorEvent> = {
  ...Object.fromEntries(
    Object.entries(ANCHOR_TO_CODE).map(([k, v]) => [v, k as AnchorEvent])
  ),
  a: "ASR_HANAFI", // Legacy alias for Asr Hanafi
};

export interface CustomCalcParams {
  fajrAngle: number;
  ishaAngle: number;
  ishaInterval: number;
}

/**
 * Parses custom calculation method strings like "f18i90s" or "f18.5i17d".
 * Mirrors SalahUtils.parseCustomCalcMethod().
 */
export function parseCustomCalcMethod(
  str: string | null | undefined
): CustomCalcParams | null {
  if (!str || !str.trim()) return null;
  const s = str.trim().toLowerCase();
  if (!s.startsWith("f")) return null;

  const iIdx = s.indexOf("i");
  if (iIdx < 0) return null;

  const fajrStr = s.substring(1, iIdx);
  const fajr = Number(fajrStr);
  if (!Number.isFinite(fajr) || fajrStr.trim() === "") return null;

  let ishaPart = s.substring(iIdx + 1);
  const isInterval = ishaPart.endsWith("s");
  const isDegree = ishaPart.endsWith("d");
  if (isInterval || isDegree) {
    ishaPart = ishaPart.slice(0, -1);
  }
  if (ishaPart.trim() === "") return null;

  let ishaAngle = 18.0;
  let ishaInterval = 0;

  if (isInterval) {
    const parsedInt = Number.parseInt(ishaPart, 10);
    if (!Number.isFinite(parsedInt) || String(parsedInt) !== ishaPart.trim()) {
      return null;
    }
    ishaInterval = parsedInt;
  } else {
    const parsedAngle = Number(ishaPart);
    if (!Number.isFinite(parsedAngle)) return null;
    ishaAngle = parsedAngle;
  }

  return { fajrAngle: fajr, ishaAngle, ishaInterval };
}

function encodeUriComponent(value: string): string {
  return encodeURIComponent(value);
}

function decodeUriComponentSafe(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
}

function parseRawQueryParams(queryStr: string): Record<string, string> {
  const params: Record<string, string> = {};
  const qIdx = queryStr.indexOf("?");
  const raw = qIdx >= 0 ? queryStr.slice(qIdx + 1) : queryStr;
  if (!raw) return params;

  for (const pair of raw.split("&")) {
    const eqIdx = pair.indexOf("=");
    if (eqIdx > 0) {
      const key = pair.slice(0, eqIdx).trim();
      const val = pair.slice(eqIdx + 1).trim();
      params[key] = val;
    }
  }
  return params;
}

export function decodeMasjidEvent(rawEvent: string): MasjidEvent | null {
  if (!rawEvent || !rawEvent.includes(":")) return null;

  const rawDecoded = (decodeUriComponentSafe(rawEvent) ?? rawEvent).trim();
  const colonIdx = rawDecoded.indexOf(":");
  if (colonIdx < 0) return null;

  const typeCode = rawDecoded.slice(0, colonIdx).trim().toLowerCase();
  let defStr = rawDecoded.slice(colonIdx + 1).trim();

  const salahType = CODE_TO_SALAH_TYPE[typeCode];
  if (!salahType) return null;

  const definition: RelationalDefinition = {
    isFixedTime: false,
    fixedHour: 0,
    fixedMinute: 0,
    anchor: {
      basicEvent: "FAJR",
      isMax: false,
    },
    calculation: {
      offsetMinutes: 0,
      roundingDirection: null,
      roundingIntervalMinutes: 0,
      adjustmentMinutes: 0,
    },
  };

  // Fixed time e.g. 13:30
  if (defStr.includes(":")) {
    const timeParts = defStr.split(":");
    if (timeParts.length >= 2) {
      const h = Number.parseInt(timeParts[0].trim(), 10);
      const m = Number.parseInt(timeParts[1].trim(), 10);
      if (
        Number.isFinite(h) &&
        Number.isFinite(m) &&
        h >= 0 &&
        h <= 23 &&
        m >= 0 &&
        m <= 59
      ) {
        definition.isFixedTime = true;
        definition.fixedHour = h;
        definition.fixedMinute = m;
        return {
          salahType,
          isSelected: true,
          isManuallyDeselected: false,
          definition,
        };
      }
    }
    return null;
  }

  if (defStr.includes(" ")) {
    defStr = defStr.replace(/ /g, "+");
  }

  // Pattern: ^([+-]?\d+)([le])?(as|ah|[fsdmia])(?:r([nud])(\d+)(?:a([+-]?\d+))?)?$
  const match = defStr.match(
    /^([+-]?\d+)([le])?(as|ah|[fsdmia])(?:r([nud])(\d+)(?:a([+-]?\d+))?)?$/i
  );
  if (!match) return null;

  const offset = Number.parseInt(match[1], 10);
  if (!Number.isFinite(offset)) return null;

  const extreme = match[2];
  const anchorCode = match[3].toLowerCase();
  const roundDir = match[4]?.toLowerCase();
  const roundIntervalStr = match[5];
  const adjStr = match[6];

  definition.calculation.offsetMinutes = offset;
  definition.anchor.isMax = extreme ? extreme.toLowerCase() === "l" : false;
  definition.anchor.basicEvent = CODE_TO_ANCHOR[anchorCode] ?? "FAJR";

  if (roundDir && roundIntervalStr) {
    const interval = Number.parseInt(roundIntervalStr, 10);
    if (Number.isFinite(interval)) {
      definition.calculation.roundingIntervalMinutes = interval;
      let dir: RoundingDirection = "NEAREST";
      if (roundDir === "u") dir = "UP";
      else if (roundDir === "d") dir = "DOWN";
      definition.calculation.roundingDirection = dir;

      if (adjStr !== undefined) {
        const adj = Number.parseInt(adjStr, 10);
        if (Number.isFinite(adj)) {
          definition.calculation.adjustmentMinutes = adj;
        }
      }
    }
  }

  return {
    salahType,
    isSelected: true,
    isManuallyDeselected: false,
    definition,
  };
}

export function encodeMasjidEvent(event: MasjidEvent): string | null {
  if (!event || !event.salahType || !event.definition) return null;
  const typeCode = SALAH_TYPE_TO_CODE[event.salahType];
  if (!typeCode) return null;

  const def = event.definition;
  if (def.isFixedTime) {
    const hh = String(def.fixedHour).padStart(2, "0");
    const mm = String(def.fixedMinute).padStart(2, "0");
    return `${typeCode}:${hh}:${mm}`;
  }

  let out = `${typeCode}:`;
  const offset = def.calculation?.offsetMinutes ?? 0;
  out += offset >= 0 ? `+${offset}` : `${offset}`;

  if (def.anchor?.isMax) {
    out += "l";
  } else {
    out += "e";
  }

  const anchorCode = def.anchor?.basicEvent
    ? ANCHOR_TO_CODE[def.anchor.basicEvent]
    : undefined;
  out += anchorCode ?? typeCode;

  if (
    def.calculation &&
    def.calculation.roundingIntervalMinutes > 0 &&
    def.calculation.roundingDirection
  ) {
    const dirCode =
      def.calculation.roundingDirection === "UP"
        ? "u"
        : def.calculation.roundingDirection === "DOWN"
          ? "d"
          : "n";
    out += `r${dirCode}${def.calculation.roundingIntervalMinutes}`;
    if (def.calculation.adjustmentMinutes !== 0) {
      const adj = def.calculation.adjustmentMinutes;
      out += `a${adj >= 0 ? `+${adj}` : `${adj}`}`;
    }
  }

  return out;
}

/**
 * Decodes a Salarm Masjid QR URL or query string into a Masjid + events structure.
 * Mirrors MasjidQrCodec.decode().
 */
export function decodeMasjidQr(qrOrQuery: string): ParsedMasjidResult | null {
  if (!qrOrQuery || !qrOrQuery.trim()) return null;

  let content = qrOrQuery.trim();
  if (
    (content.startsWith('"') && content.endsWith('"')) ||
    (content.startsWith("'") && content.endsWith("'"))
  ) {
    if (content.length >= 2) {
      content = content.slice(1, -1).trim();
    }
  }

  // Support full URL (https://salarm.meafar.com/mc?...), salarm://mc?..., or raw query string (?n=... or n=...)
  const qIdx = content.indexOf("?");
  if (content.includes("://")) {
    if (!content.startsWith(SCHEME_PREFIX) && !content.startsWith("salarm://mc?")) {
      return null;
    }
    if (qIdx < 0) return null;
    content = content.slice(qIdx + 1);
  } else if (qIdx >= 0) {
    content = content.slice(qIdx + 1);
  }

  const params = parseRawQueryParams(content);
  if (Object.keys(params).length === 0) return null;

  const warnings: string[] = [];

  const masjid: Masjid = {
    name: "Masjid",
    showMasjidEvents: true,
    intervalsCount: 2,
    boundary1: 15,
    boundary2: 31,
    latitude: 0,
    longitude: 0,
    timezoneId: null,
    calcMethod: "MUSLIM_WORLD_LEAGUE",
    madhab: "SHAFI",
    highLatitudeRule: "AUTO",
  };

  if (params.n !== undefined) {
    const decodedName = decodeUriComponentSafe(params.n);
    if (decodedName && decodedName.trim()) {
      masjid.name = decodedName.trim();
    }
  }

  let hasValidLocation = false;
  const loc = decodeUriComponentSafe(params.loc);
  if (loc) {
    const parts = loc.split(",");
    if (parts.length >= 2) {
      const lat = Number(parts[0].trim());
      const lon = Number(parts[1].trim());
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lon) &&
        lat >= -90 &&
        lat <= 90 &&
        lon >= -180 &&
        lon <= 180
      ) {
        masjid.latitude = lat;
        masjid.longitude = lon;
        hasValidLocation = true;
      } else {
        warnings.push(`Invalid coordinates in loc parameter: "${loc}"`);
      }
    } else {
      warnings.push(`Malformed loc parameter: "${loc}"`);
    }
  } else {
    warnings.push("Missing required loc (latitude,longitude) parameter.");
  }

  if (params.tz !== undefined) {
    const tz = decodeUriComponentSafe(params.tz);
    masjid.timezoneId = tz && tz.trim() ? tz.trim() : null;
  }

  if (params.addr !== undefined) {
    const addr = decodeUriComponentSafe(params.addr);
    if (addr && addr.trim()) masjid.address = addr.trim();
  }
  if (params.city !== undefined) {
    const city = decodeUriComponentSafe(params.city);
    if (city && city.trim()) masjid.cityName = city.trim();
  }
  if (params.ctry !== undefined) {
    const ctry = decodeUriComponentSafe(params.ctry);
    if (ctry && ctry.trim()) masjid.countryName = ctry.trim();
  }

  const cCode = params.c ? decodeUriComponentSafe(params.c) : null;
  if (cCode) {
    const calcEnum = CODE_TO_CALC[cCode.toLowerCase()];
    if (calcEnum) {
      masjid.calcMethod = calcEnum;
    } else if (parseCustomCalcMethod(cCode) !== null) {
      masjid.calcMethod = cCode.trim();
    } else {
      warnings.push(
        `Unsupported calculation method "${cCode}", falling back to Muslim World League.`
      );
      masjid.calcMethod = "MUSLIM_WORLD_LEAGUE";
    }
  }

  const mCode = params.m?.toLowerCase();
  masjid.madhab = mCode === "h" ? "HANAFI" : "SHAFI";

  const hlCode = params.hl?.toLowerCase();
  let highLat: HighLatitudeRuleName = "AUTO";
  if (hlCode === "m") highLat = "MIDDLE_OF_THE_NIGHT";
  else if (hlCode === "s") highLat = "SEVENTH_OF_THE_NIGHT";
  else if (hlCode === "t") highLat = "TWILIGHT_ANGLE";
  masjid.highLatitudeRule = highLat;

  if (params.i !== undefined) {
    const iStr = decodeUriComponentSafe(params.i);
    if (iStr) {
      if (iStr.includes(",")) {
        const parts = iStr.split(",");
        masjid.intervalsCount = 3;
        const b1 = Number.parseInt(parts[0].trim(), 10);
        const b2 = Number.parseInt(parts[1].trim(), 10);
        if (Number.isFinite(b1) && Number.isFinite(b2) && b1 >= 1 && b2 > b1 && b2 <= 31) {
          masjid.boundary1 = b1;
          masjid.boundary2 = b2;
        } else {
          masjid.boundary1 = 10;
          masjid.boundary2 = 20;
        }
      } else {
        masjid.intervalsCount = 2;
        const b1 = Number.parseInt(iStr.trim(), 10);
        if (Number.isFinite(b1) && b1 >= 1 && b1 < 31) {
          masjid.boundary1 = b1;
          masjid.boundary2 = 31;
        } else {
          masjid.boundary1 = 15;
          masjid.boundary2 = 31;
        }
      }
    }
  }

  const events: MasjidEvent[] = [];
  if (params.e !== undefined) {
    const eventsStr = decodeUriComponentSafe(params.e);
    if (eventsStr) {
      for (const rawEvent of eventsStr.split(";")) {
        const trimmed = rawEvent.trim();
        if (!trimmed) continue;
        const ev = decodeMasjidEvent(trimmed);
        if (ev) {
          events.push(ev);
        } else {
          warnings.push(`Could not decode masjid event: "${trimmed}"`);
        }
      }
    }
  }

  return {
    masjid,
    events,
    hasValidLocation,
    warnings,
    rawQueryString: content,
  };
}

/**
 * Encodes a Masjid and its events back into the canonical Salarm QR URL.
 * Mirrors MasjidQrCodec.encode().
 */
export function encodeMasjidQr(
  masjid: Masjid,
  events: MasjidEvent[] = []
): string {
  const entries: Array<[string, string]> = [];

  if (masjid.name && masjid.name.trim()) {
    entries.push(["n", encodeUriComponent(masjid.name.trim())]);
  }

  entries.push([
    "loc",
    `${masjid.latitude.toFixed(5)},${masjid.longitude.toFixed(5)}`,
  ]);

  if (masjid.timezoneId && masjid.timezoneId.trim()) {
    entries.push(["tz", encodeUriComponent(masjid.timezoneId.trim())]);
  }

  if (masjid.address && masjid.address.trim()) {
    entries.push(["addr", encodeUriComponent(masjid.address.trim())]);
  }
  if (masjid.cityName && masjid.cityName.trim()) {
    entries.push(["city", encodeUriComponent(masjid.cityName.trim())]);
  }
  if (masjid.countryName && masjid.countryName.trim()) {
    entries.push(["ctry", encodeUriComponent(masjid.countryName.trim())]);
  }

  if (masjid.calcMethod && parseCustomCalcMethod(masjid.calcMethod) !== null) {
    entries.push(["c", masjid.calcMethod.trim()]);
  } else {
    const code = CALC_TO_CODE[masjid.calcMethod as CalculationMethodName];
    if (code) {
      entries.push(["c", code]);
    }
  }

  const madhabCode: MadhabName = masjid.madhab;
  entries.push(["m", madhabCode === "HANAFI" ? "h" : "s"]);

  if (masjid.highLatitudeRule === "MIDDLE_OF_THE_NIGHT") {
    entries.push(["hl", "m"]);
  } else if (masjid.highLatitudeRule === "SEVENTH_OF_THE_NIGHT") {
    entries.push(["hl", "s"]);
  } else if (masjid.highLatitudeRule === "TWILIGHT_ANGLE") {
    entries.push(["hl", "t"]);
  }

  if (masjid.intervalsCount === 3) {
    entries.push(["i", `${masjid.boundary1},${masjid.boundary2}`]);
  } else {
    entries.push(["i", String(masjid.boundary1 > 0 ? masjid.boundary1 : 15)]);
  }

  if (events.length > 0) {
    const encodedEvents = events
      .map(encodeMasjidEvent)
      .filter((e): e is string => Boolean(e));
    if (encodedEvents.length > 0) {
      entries.push(["e", encodeUriComponent(encodedEvents.join(";"))]);
    }
  }

  return SCHEME_PREFIX + entries.map(([k, v]) => `${k}=${v}`).join("&");
}
