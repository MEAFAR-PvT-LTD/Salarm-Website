export interface NominatimAddress {
  amenity?: string;
  building?: string;
  road?: string;
  house_number?: string;
  neighbourhood?: string;
  allotments?: string;
  quarter?: string;
  suburb?: string;
  subdivision?: string;
  borough?: string;
  city_district?: string;
  district?: string;
  subdistrict?: string;
  hamlet?: string;
  croft?: string;
  isolated_dwelling?: string;
  village?: string;
  town?: string;
  city?: string;
  municipality?: string;
  county?: string;
  state_district?: string;
  historical_division?: string;
  state?: string;
  region?: string;
  postcode?: string;
  country?: string;
  country_code?: string;
}

export interface NominatimResult {
  name?: string;
  display_name: string;
  addresstype?: string;
  lat: string;
  lon: string;
  address?: NominatimAddress;
}

const SUBDIVISION_PATTERN =
  /\b(tehsil|taluka|subdistrict|sub-district|union council|ward|sector|phase|block)\b/i;

function cleanTrim(value?: string): string {
  return value ? value.trim() : "";
}

function isSubdivisionName(value: string): boolean {
  return SUBDIVISION_PATTERN.test(value);
}

/**
 * Extracts a city/district base name when a field explicitly denotes a District
 * (e.g. "Lahore District" -> "Lahore", "District Lahore" -> "Lahore").
 * Intentionally ignores generic US/UK counties like "Hampshire County".
 */
function extractDistrictBaseName(raw?: string): string {
  const value = cleanTrim(raw);
  if (!value || isSubdivisionName(value)) return "";
  if (!/\bdistrict\b/i.test(value)) return "";
  const stripped = value
    .replace(/\s+district$/i, "")
    .replace(/^district\s+/i, "")
    .trim();
  return stripped;
}

function extractDivisionBaseName(raw?: string): string {
  const value = cleanTrim(raw);
  if (!value || isSubdivisionName(value)) return "";
  if (!/\bdivision\b/i.test(value)) return "";
  return value
    .replace(/\s+division$/i, "")
    .replace(/^division\s+/i, "")
    .trim();
}

/**
 * Extracts the actual city-level name from a Nominatim result, distinguishing
 * between neighbourhoods, villages, tehsils, districts, divisions, and cities.
 *
 * In South Asian / Pakistani Nominatim data, `address.city` is often omitted
 * for housing societies or absorbed villages (e.g. DHA Phase 6 / Leel in Lahore),
 * while `village`/`town` holds the micro-locality and `county`/`state_district`
 * holds "Lahore District" / "Lahore Division".
 */
export function extractCityFromNominatim(item: NominatimResult): string {
  const addr = item.address;

  const explicitCity = cleanTrim(addr?.city);
  if (explicitCity && !isSubdivisionName(explicitCity)) {
    return explicitCity;
  }

  if (
    item.name &&
    item.addresstype === "city" &&
    !isSubdivisionName(item.name)
  ) {
    return item.name.trim();
  }

  const rawDistrictCity =
    extractDistrictBaseName(addr?.district) ||
    extractDistrictBaseName(addr?.county) ||
    extractDistrictBaseName(addr?.state_district);

  const divisionCity =
    extractDivisionBaseName(addr?.historical_division) ||
    extractDivisionBaseName(addr?.state_district);

  // If a division name is a clean prefix of a subdivided city district
  // (e.g. "Karachi Division" + "Karachi South District"), prefer "Karachi".
  const districtCity =
    rawDistrictCity &&
    divisionCity &&
    rawDistrictCity.toLowerCase().startsWith(`${divisionCity.toLowerCase()} `)
      ? divisionCity
      : rawDistrictCity;

  const town = cleanTrim(addr?.town);
  if (town && !isSubdivisionName(town)) {
    // In metropolitan districts where a society/area is tagged as `town`
    // (e.g. town: "Defense", subdistrict: "Lahore Cantonment Tehsil",
    // county: "Lahore District"), prefer the overarching city ("Lahore").
    const subdistrict = cleanTrim(addr?.subdistrict).toLowerCase();
    if (districtCity && subdistrict.includes(districtCity.toLowerCase())) {
      return districtCity;
    }
    return town;
  }

  // Prefer an explicit administrative district (e.g. "Lahore District" -> "Lahore")
  // over smaller localities such as villages, hamlets, or suburbs.
  if (districtCity) {
    return districtCity;
  }

  const municipality = cleanTrim(addr?.municipality);
  if (municipality && !isSubdivisionName(municipality)) {
    return municipality;
  }

  if (
    item.name &&
    (item.addresstype === "town" || item.addresstype === "municipality") &&
    !isSubdivisionName(item.name)
  ) {
    return item.name.trim();
  }

  // Fall back to village only when no city, town, district, or municipality exists
  // (e.g. rural villages in the UK/US/Europe).
  const village = cleanTrim(addr?.village);
  if (village && !isSubdivisionName(village)) {
    return village;
  }

  if (
    item.name &&
    item.addresstype === "village" &&
    !isSubdivisionName(item.name)
  ) {
    return item.name.trim();
  }

  const cityDistrict = cleanTrim(addr?.city_district);
  if (cityDistrict && !isSubdivisionName(cityDistrict)) {
    return cityDistrict;
  }

  if (divisionCity) {
    return divisionCity;
  }

  return "";
}

export function extractStreetFromNominatim(addr?: NominatimAddress): string {
  if (!addr) return "";
  const roadPart = [addr.house_number, addr.road].filter(Boolean).join(" ");
  if (roadPart) return roadPart;
  return (
    addr.amenity ||
    addr.building ||
    addr.neighbourhood ||
    addr.suburb ||
    ""
  );
}
