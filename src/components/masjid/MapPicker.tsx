"use client";

import { useEffect, useRef } from "react";
import type L from "leaflet";
import "leaflet/dist/leaflet.css";

interface MapPickerProps {
  latitude: number | null;
  longitude: number | null;
  onSelectLocation: (lat: number, lon: number) => void;
}

const DEFAULT_CENTER: [number, number] = [21.4225, 39.8262]; // Makkah default when no coords set

function createPinIcon(leaflet: typeof import("leaflet")) {
  return leaflet.divIcon({
    className: "",
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:#22002b;border:3px solid #ffcc00;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

/**
 * Interactive Leaflet map for picking masjid coordinates by clicking or dragging the pin.
 */
export function MapPicker({
  latitude,
  longitude,
  onSelectLocation,
}: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelectLocation);

  useEffect(() => {
    onSelectRef.current = onSelectLocation;
  }, [onSelectLocation]);

  const hasCoords =
    latitude !== null &&
    longitude !== null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);

  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      const leaflet = (await import("leaflet")).default;
      if (cancelled || !containerRef.current || mapRef.current) return;

      const initialCenter: [number, number] = hasCoords
        ? [latitude!, longitude!]
        : DEFAULT_CENTER;
      const initialZoom = hasCoords ? 14 : 3;

      const map = leaflet.map(containerRef.current, {
        center: initialCenter,
        zoom: initialZoom,
        zoomControl: true,
      });

      leaflet
        .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 19,
        })
        .addTo(map);

      const pinIcon = createPinIcon(leaflet);

      const placeMarker = (lat: number, lon: number) => {
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lon]);
        } else {
          const marker = leaflet
            .marker([lat, lon], { icon: pinIcon, draggable: true })
            .addTo(map);
          marker.on("dragend", () => {
            const pos = marker.getLatLng();
            onSelectRef.current(pos.lat, pos.lng);
          });
          markerRef.current = marker;
        }
      };

      if (hasCoords) {
        placeMarker(latitude!, longitude!);
      }

      map.on("click", (e: L.LeafletMouseEvent) => {
        placeMarker(e.latlng.lat, e.latlng.lng);
        onSelectRef.current(e.latlng.lat, e.latlng.lng);
      });

      mapRef.current = map;
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
    // Only initialize once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external coordinate updates (e.g. from search results or manual typing)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !hasCoords) return;

    const currentCenter = map.getCenter();
    const dist =
      Math.abs(currentCenter.lat - latitude!) +
      Math.abs(currentCenter.lng - longitude!);

    if (markerRef.current) {
      markerRef.current.setLatLng([latitude!, longitude!]);
    } else {
      import("leaflet").then(({ default: leaflet }) => {
        if (!mapRef.current || markerRef.current) return;
        const pinIcon = createPinIcon(leaflet);
        const marker = leaflet
          .marker([latitude!, longitude!], { icon: pinIcon, draggable: true })
          .addTo(mapRef.current);
        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          onSelectRef.current(pos.lat, pos.lng);
        });
        markerRef.current = marker;
      });
    }

    if (dist > 0.0005) {
      map.setView([latitude!, longitude!], Math.max(map.getZoom(), 13), {
        animate: true,
      });
    }
  }, [hasCoords, latitude, longitude]);

  return (
    <div className="overflow-hidden rounded-xl border border-[#e7dce9]">
      <div ref={containerRef} className="h-64 w-full z-0" />
      <p className="border-t border-[#e7dce9] bg-[#faf8fb] px-3 py-1.5 text-[11px] text-[#5a4663]">
        Click anywhere on the map or drag the pin to set the masjid&apos;s
        exact coordinates.
      </p>
    </div>
  );
}
