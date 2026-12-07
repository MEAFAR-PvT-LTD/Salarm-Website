"use client";

import { useEffect, useRef } from "react";
import {
  createBrowserMeasureText,
  getVirtualDimensions,
  renderMasjidCardToSvg,
} from "@/lib/masjid/card-layout";
import type { MasjidCardData } from "@/lib/masjid/types";

interface MasjidCardCanvasProps {
  data: MasjidCardData;
}

export function MasjidCardCanvas({ data }: MasjidCardCanvasProps) {
  const { width: vWidth, height: vHeight } = getVirtualDimensions(data.format);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = createBrowserMeasureText();
    el.innerHTML = renderMasjidCardToSvg(data, measure);
  }, [data]);

  const sideLabel =
    data.format === "CARD"
      ? data.isFront
        ? "Jan-Jun"
        : "Jul-Dec"
      : data.format === "A4_PORTRAIT"
        ? "A4 Portrait"
        : "A4 Landscape";

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`${data.masjidName} Prayer Timetable (${sideLabel})`}
      className="w-full overflow-hidden rounded-sm bg-white shadow-xl shadow-[#22002b]/12 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
      style={{ aspectRatio: `${vWidth} / ${vHeight}` }}
    />
  );
}
