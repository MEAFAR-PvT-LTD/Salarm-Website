export interface ParsedLocation {
  raw: string;
  latitude: number;
  longitude: number;
  formatted: string;
}

export interface MasjidConfigParams {
  /** `n`: Name of the mosque or location */
  name: string | null;
  /** `loc`: Latitude and longitude */
  location: ParsedLocation | null;
  /** `loc` raw string when present but invalid */
  invalidLocationRaw: string | null;
  /** `c`: Configuration identifier */
  configId: string | null;
  /** `m`: Mode */
  mode: string | null;
  /** `i`: Additional configuration values */
  info: string | null;
  /** `e`: Encoded settings */
  encodedSettings: string | null;
  /** True if at least one recognized parameter was provided */
  hasAnyParam: boolean;
  /** True if the minimum useful parameters (name or location or config) are present */
  hasConfig: boolean;
  /** Raw preserved query string (without leading `?`) */
  rawQueryString: string;
}

const VALID_LAT_MIN = -90;
const VALID_LAT_MAX = 90;
const VALID_LNG_MIN = -180;
const VALID_LNG_MAX = 180;

/**
 * Parses a `lat,lng` string into validated numeric coordinates.
 */
export function parseCoordinates(raw: string | null): ParsedLocation | null {
  if (!raw) return null;
  const parts = raw.split(",").map((part) => part.trim());
  if (parts.length !== 2) return null;

  const latitude = Number(parts[0]);
  const longitude = Number(parts[1]);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < VALID_LAT_MIN ||
    latitude > VALID_LAT_MAX ||
    longitude < VALID_LNG_MIN ||
    longitude > VALID_LNG_MAX
  ) {
    return null;
  }

  return {
    raw,
    latitude,
    longitude,
    formatted: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
  };
}

function getNonEmptyParam(
  params: URLSearchParams,
  key: string
): string | null {
  const value = params.get(key);
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Modular parser for `/mc` QR code query parameters.
 * Preserves all parameters so they can be forwarded to the Android app deep link.
 */
export function parseMasjidConfigParams(
  searchParams: URLSearchParams
): MasjidConfigParams {
  const name = getNonEmptyParam(searchParams, "n");
  const rawLoc = getNonEmptyParam(searchParams, "loc");
  const location = parseCoordinates(rawLoc);
  const invalidLocationRaw = rawLoc && !location ? rawLoc : null;
  const configId = getNonEmptyParam(searchParams, "c");
  const mode = getNonEmptyParam(searchParams, "m");
  const info = getNonEmptyParam(searchParams, "i");
  const encodedSettings = getNonEmptyParam(searchParams, "e");

  const hasAnyParam = Boolean(
    name || rawLoc || configId || mode || info || encodedSettings
  );
  const hasConfig = Boolean(name || location || configId || encodedSettings);

  return {
    name,
    location,
    invalidLocationRaw,
    configId,
    mode,
    info,
    encodedSettings,
    hasAnyParam,
    hasConfig,
    rawQueryString: searchParams.toString(),
  };
}

/**
 * Builds the Android deep link URL preserving all configuration query parameters.
 */
export function buildSalarmDeepLink(rawQueryString: string): string {
  const base = "salarm://mc";
  return rawQueryString ? `${base}?${rawQueryString}` : base;
}

/**
 * Builds an Android Intent fallback URL for Chrome / Android browsers.
 */
export function buildSalarmIntentUrl(
  rawQueryString: string,
  fallbackDownloadUrl: string
): string {
  const pathWithQuery = rawQueryString ? `mc?${rawQueryString}` : "mc";
  const encodedFallback = encodeURIComponent(fallbackDownloadUrl);
  return `intent://${pathWithQuery}#Intent;scheme=salarm;S.browser_fallback_url=${encodedFallback};end`;
}

export const SAMPLE_MC_QUERY =
  "?n=Northern%20Sui%20Gas%20Society%20Jamia%20Masjid&loc=31.45472,74.39781&c=f18i90s&m=h&i=10,20&e=f%3A-20es%3Bj%3A13%3A30%3Bd%3A05%3A55%3Ba%3A%2B0lah%3Bm%3A%2B0em%3Bi%3A%2B0li";
