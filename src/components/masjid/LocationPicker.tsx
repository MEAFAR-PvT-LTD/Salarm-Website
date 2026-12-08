"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Globe, Loader2, Map, MapPin, Navigation, Search } from "lucide-react";
import tzlookup from "tz-lookup";
import { isValidTimeZone } from "@/lib/masjid/prayer-times";

const MapPicker = dynamic(
  () => import("./MapPicker").then((mod) => mod.MapPicker),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 w-full items-center justify-center rounded-xl border border-[#e7dce9] bg-[#faf8fb] text-xs text-[#5a4663]">
        Loading interactive map...
      </div>
    ),
  }
);

interface NominatimAddress {
  road?: string;
  house_number?: string;
  suburb?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  county?: string;
  state?: string;
  country?: string;
}

interface NominatimResult {
  name?: string;
  display_name: string;
  addresstype?: string;
  lat: string;
  lon: string;
  address?: NominatimAddress;
}

/**
 * Extracts the actual city/town/village name from a Nominatim result,
 * avoiding district/suburb/county fields when a city name is available.
 */
function extractCityFromNominatim(item: NominatimResult): string {
  const addr = item.address;
  if (addr) {
    if (addr.city) return addr.city;
    if (addr.town) return addr.town;
    if (addr.village) return addr.village;
    if (addr.municipality) return addr.municipality;
  }
  if (
    item.name &&
    (item.addresstype === "city" ||
      item.addresstype === "town" ||
      item.addresstype === "village" ||
      item.addresstype === "municipality")
  ) {
    return item.name;
  }
  return addr?.state || "";
}

function extractStreetFromNominatim(addr?: NominatimAddress): string {
  if (!addr) return "";
  return [addr.house_number, addr.road].filter(Boolean).join(" ");
}

interface LocationPickerProps {
  latitude: string;
  longitude: string;
  timezoneId: string;
  hasValidCoords: boolean;
  detectedTimezone: string;
  timezones: string[];
  onCoordinatesChange: (lat: string, lon: string) => void;
  onTimezoneChange: (tz: string) => void;
  onAddressResolved: (details: {
    address?: string;
    cityName?: string;
    countryName?: string;
  }) => void;
}

export function LocationPicker({
  latitude,
  longitude,
  timezoneId,
  hasValidCoords,
  detectedTimezone,
  timezones,
  onCoordinatesChange,
  onTimezoneChange,
  onAddressResolved,
}: LocationPickerProps) {
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<NominatimResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  const parsedLat = Number(latitude);
  const parsedLon = Number(longitude);

  const applyCoordinatesAndTimezone = (lat: number, lon: number) => {
    onCoordinatesChange(lat.toFixed(5), lon.toFixed(5));
    try {
      const tz = tzlookup(lat, lon);
      if (isValidTimeZone(tz)) onTimezoneChange(tz);
    } catch {
      // ignore
    }
  };

  const reverseGeocode = async (lat: number, lon: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&lat=${encodeURIComponent(
          lat
        )}&lon=${encodeURIComponent(lon)}`
      );
      if (!res.ok) return;
      const data = (await res.json()) as NominatimResult;
      const city = extractCityFromNominatim(data);
      const street = extractStreetFromNominatim(data.address);
      onAddressResolved({
        address: street || undefined,
        cityName: city || undefined,
        countryName: data.address?.country || undefined,
      });
    } catch {
      // Reverse geocoding is best-effort
    }
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }
    setGeoLoading(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        applyCoordinatesAndTimezone(pos.coords.latitude, pos.coords.longitude);
        reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        setGeoLoading(false);
      },
      (err) => {
        setGeoError(err.message || "Unable to retrieve your location.");
        setGeoLoading(false);
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handleSearchLocation = async () => {
    const q = searchQuery.trim();
    if (!q) return;
    setSearchLoading(true);
    setSearchError(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(
          q
        )}`
      );
      if (!res.ok) throw new Error("Search failed");
      const data = (await res.json()) as NominatimResult[];
      setSearchResults(data);
      if (data.length === 0) {
        setSearchError("No matching locations found.");
      }
    } catch {
      setSearchError(
        "Could not search right now. You can click the map or enter coordinates manually."
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const applySearchResult = (item: NominatimResult) => {
    const lat = Number(item.lat);
    const lon = Number(item.lon);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      applyCoordinatesAndTimezone(lat, lon);
    }
    const city = extractCityFromNominatim(item);
    const street = extractStreetFromNominatim(item.address);
    onAddressResolved({
      address: street || undefined,
      cityName: city || undefined,
      countryName: item.address?.country || undefined,
    });
    setSearchResults([]);
  };

  const handleMapSelect = (lat: number, lon: number) => {
    applyCoordinatesAndTimezone(lat, lon);
    reverseGeocode(lat, lon);
  };

  return (
    <div className="rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#22002b]" aria-hidden="true" />
          <span className="text-sm font-bold text-[#22002b]">
            Location Coordinates <span className="text-red-600">*</span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={geoLoading}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#22002b]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#22002b] transition-colors hover:bg-[#f3edf6] disabled:opacity-60"
          >
            {geoLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Navigation className="h-3.5 w-3.5" />
            )}
            <span>Use current location</span>
          </button>
          <button
            type="button"
            onClick={() => setLookupOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              lookupOpen
                ? "border-[#22002b] bg-[#22002b] text-white"
                : "border-[#22002b]/20 bg-white text-[#22002b] hover:bg-[#f3edf6]"
            }`}
          >
            <Map className="h-3.5 w-3.5" />
            <span>{lookupOpen ? "Hide map & search" : "Search city / map"}</span>
          </button>
        </div>
      </div>

      {geoError && <p className="mt-2 text-xs text-red-700">{geoError}</p>}

      {lookupOpen && (
        <div className="mt-3 space-y-3 rounded-xl border border-[#e7dce9] bg-white p-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSearchLocation();
                }
              }}
              placeholder="Search city, street, or masjid name..."
              className="flex-1 rounded-lg border border-[#e7dce9] bg-[#faf8fb] px-3 py-1.5 text-sm text-[#1b0a22] focus:border-[#22002b] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSearchLocation}
              disabled={searchLoading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#22002b] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#2f043b] disabled:opacity-60"
            >
              {searchLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Search className="h-3.5 w-3.5" />
              )}
              <span>Search</span>
            </button>
          </div>

          {searchError && (
            <p className="text-xs text-amber-700">{searchError}</p>
          )}

          {searchResults.length > 0 && (
            <ul className="divide-y divide-[#e7dce9] rounded-lg border border-[#e7dce9]">
              {searchResults.map((res, idx) => (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => applySearchResult(res)}
                    className="w-full px-3 py-2 text-left text-xs text-[#22002b] transition-colors hover:bg-[#f3edf6]"
                  >
                    <span className="font-semibold">{res.display_name}</span>
                    <span className="ml-2 font-mono text-[11px] text-[#5a4663]">
                      ({Number(res.lat).toFixed(4)},{" "}
                      {Number(res.lon).toFixed(4)})
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <MapPicker
            latitude={hasValidCoords ? parsedLat : null}
            longitude={hasValidCoords ? parsedLon : null}
            onSelectLocation={handleMapSelect}
          />
        </div>
      )}

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="masjid-lat"
            className="block text-xs font-semibold text-[#5a4663]"
          >
            Latitude
          </label>
          <input
            id="masjid-lat"
            type="number"
            step="any"
            value={latitude}
            onChange={(e) => onCoordinatesChange(e.target.value, longitude)}
            placeholder="e.g. 31.5204"
            className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-white px-3.5 py-2 font-mono text-sm text-[#1b0a22] focus:border-[#22002b] focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
          />
        </div>
        <div>
          <label
            htmlFor="masjid-lon"
            className="block text-xs font-semibold text-[#5a4663]"
          >
            Longitude
          </label>
          <input
            id="masjid-lon"
            type="number"
            step="any"
            value={longitude}
            onChange={(e) => onCoordinatesChange(latitude, e.target.value)}
            placeholder="e.g. 74.3587"
            className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-white px-3.5 py-2 font-mono text-sm text-[#1b0a22] focus:border-[#22002b] focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
          />
        </div>
      </div>

      {/* Timezone */}
      <div className="mt-4">
        <label
          htmlFor="masjid-timezone"
          className="flex items-center gap-1.5 text-xs font-semibold text-[#5a4663]"
        >
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Timezone</span>
          {hasValidCoords && !timezoneId && (
            <span className="rounded-full bg-[#f3edf6] px-2 py-0.5 text-[11px] font-medium text-[#22002b]">
              Auto-detected: {detectedTimezone}
            </span>
          )}
        </label>
        <select
          id="masjid-timezone"
          value={timezoneId}
          onChange={(e) => onTimezoneChange(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-white px-3.5 py-2 text-sm text-[#1b0a22] focus:border-[#22002b] focus:outline-none focus:ring-2 focus:ring-[#ffcc00]/40"
        >
          <option value="">
            Auto ({hasValidCoords ? detectedTimezone : "from coordinates"})
          </option>
          {timezones.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
