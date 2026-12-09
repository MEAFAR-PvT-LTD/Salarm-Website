"use client";

import { useMemo, useRef, useState } from "react";
import { Download, ImagePlus, RotateCcw, X } from "lucide-react";
import { generateMasjidCardData } from "@/lib/masjid/card-data";
import {
  createBrowserMeasureText,
  getVirtualDimensions,
  renderMasjidCardToCanvas,
  renderMasjidCardToSvg,
} from "@/lib/masjid/card-layout";
import {
  buildPdfFromJpegPages,
  jpegDataUrlToBytes,
} from "@/lib/masjid/pdf-export";
import type {
  Masjid,
  MasjidCardData,
  MasjidEvent,
  PaperFormat,
} from "@/lib/masjid/types";
import { FieldLabel, LabeledTextInput } from "../FormPrimitives";
import { MasjidCardCanvas } from "./MasjidCardCanvas";

interface MasjidCardProps {
  masjid: Masjid;
  events: MasjidEvent[];
  qrContent: string;
}

type ModeOption = "CARD" | "A4";
type CardSideOption = "FRONT" | "BACK";
type A4OrientationOption = "PORTRAIT" | "LANDSCAPE";

function loadImageFromSrc(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function loadDefaultIcon(): Promise<HTMLImageElement | null> {
  return loadImageFromSrc("/ic_masjid_timings.svg");
}

function renderDataToOffscreenCanvas(
  data: MasjidCardData,
  widthPx: number,
  iconImage: HTMLImageElement | null
): HTMLCanvasElement {
  const { width: vWidth, height: vHeight } = getVirtualDimensions(data.format);
  const heightPx = Math.round(widthPx * (vHeight / vWidth));
  const canvas = document.createElement("canvas");
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    renderMasjidCardToCanvas(ctx, data, widthPx, heightPx, iconImage);
  }
  return canvas;
}

function slugifyMasjidName(name: string): string {
  return (
    (name || "masjid")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "masjid"
  );
}

function canvasToJpegPage(
  canvas: HTMLCanvasElement,
  pageWidthPt: number,
  pageHeightPt: number
) {
  return {
    jpegBytes: jpegDataUrlToBytes(canvas.toDataURL("image/jpeg", 0.96)),
    widthPx: canvas.width,
    heightPx: canvas.height,
    pageWidthPt,
    pageHeightPt,
  };
}

interface SegmentedTabOption<T extends string> {
  value: T;
  label: string;
}

function SegmentedTabs<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
}: {
  ariaLabel: string;
  value: T;
  options: readonly SegmentedTabOption<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex rounded-full border border-[#e7dce9] bg-white p-1 shadow-xs"
    >
      {options.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(opt.value)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              isSelected
                ? "bg-[#22002b] text-white"
                : "text-[#5a4663] hover:text-[#22002b]"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function MasjidCard({ masjid, events, qrContent }: MasjidCardProps) {
  const [mode, setMode] = useState<ModeOption>("CARD");
  const [cardSide, setCardSide] = useState<CardSideOption>("FRONT");
  const [a4Orientation, setA4Orientation] =
    useState<A4OrientationOption>("PORTRAIT");

  const [customName, setCustomName] = useState<string | null>(null);
  const [customSubtitle, setCustomSubtitle] = useState<string | null>(null);
  const [customFooterFront, setCustomFooterFront] = useState<string | null>(
    null
  );
  const [customFooterBack, setCustomFooterBack] = useState<string | null>(null);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const format: PaperFormat =
    mode === "CARD"
      ? "CARD"
      : a4Orientation === "PORTRAIT"
        ? "A4_PORTRAIT"
        : "A4_LANDSCAPE";
  const isFront = mode === "CARD" ? cardSide === "FRONT" : true;

  const applyOverrides = useMemo(
    () => (base: MasjidCardData): MasjidCardData => ({
      ...base,
      masjidName: customName !== null ? customName : base.masjidName,
      subtitle: customSubtitle !== null ? customSubtitle : base.subtitle,
      footerTextFront:
        customFooterFront !== null ? customFooterFront : base.footerTextFront,
      footerTextBack:
        customFooterBack !== null ? customFooterBack : base.footerTextBack,
      iconUri: customImage !== null ? customImage : base.iconUri,
    }),
    [
      customName,
      customSubtitle,
      customFooterFront,
      customFooterBack,
      customImage,
    ]
  );

  const cardData = useMemo(() => {
    const base = generateMasjidCardData(masjid, events, {
      isFront,
      format,
      qrContent,
    });
    return applyOverrides(base);
  }, [masjid, events, isFront, format, qrContent, applyOverrides]);

  const masjidSlug = useMemo(
    () => slugifyMasjidName(cardData.masjidName),
    [cardData.masjidName]
  );

  const fileSlug = useMemo(() => {
    const suffix =
      format === "CARD"
        ? isFront
          ? "front"
          : "back"
        : format === "A4_PORTRAIT"
          ? "a4-portrait"
          : "a4-landscape";
    return `${masjidSlug}-${suffix}`;
  }, [masjidSlug, format, isFront]);

  const loadIconForExport = () =>
    customImage !== null ? loadImageFromSrc(customImage) : loadDefaultIcon();

  const handleDownloadPng = async () => {
    const icon = await loadIconForExport();
    const widthPx = format === "A4_LANDSCAPE" ? 1600 : 1200;
    const canvas = renderDataToOffscreenCanvas(cardData, widthPx, icon);
    canvas.toBlob((blob) => {
      if (blob) triggerDownload(blob, `${fileSlug}.png`);
    }, "image/png");
  };

  const handleDownloadSvg = () => {
    const svg = renderMasjidCardToSvg(cardData, createBrowserMeasureText());
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    triggerDownload(blob, `${fileSlug}.svg`);
  };

  const handleDownloadPdf = async () => {
    const icon = await loadIconForExport();
    let pdfBytes: Uint8Array;
    let pdfName: string;

    if (format === "CARD") {
      const frontData = applyOverrides(
        generateMasjidCardData(masjid, events, {
          isFront: true,
          format: "CARD",
          qrContent,
        })
      );
      const backData = applyOverrides(
        generateMasjidCardData(masjid, events, {
          isFront: false,
          format: "CARD",
          qrContent,
        })
      );
      const frontCanvas = renderDataToOffscreenCanvas(frontData, 1200, icon);
      const backCanvas = renderDataToOffscreenCanvas(backData, 1200, icon);
      const { width: vW, height: vH } = getVirtualDimensions("CARD");
      pdfBytes = buildPdfFromJpegPages([
        canvasToJpegPage(frontCanvas, vW, vH),
        canvasToJpegPage(backCanvas, vW, vH),
      ]);
      pdfName = `${masjidSlug}-card-${Date.now().toLocaleString()}.pdf`;
    } else {
      const widthPx = format === "A4_LANDSCAPE" ? 1600 : 1200;
      const canvas = renderDataToOffscreenCanvas(cardData, widthPx, icon);
      const pageWidthPt = format === "A4_LANDSCAPE" ? 841.89 : 595.28;
      const pageHeightPt = format === "A4_LANDSCAPE" ? 595.28 : 841.89;
      pdfBytes = buildPdfFromJpegPages([
        canvasToJpegPage(canvas, pageWidthPt, pageHeightPt),
      ]);
      pdfName = `${fileSlug}-${Date.now().toLocaleString()}.pdf`;
    }

    triggerDownload(
      new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" }),
      pdfName
    );
  };

  const hasCustomEdits =
    customName !== null ||
    customSubtitle !== null ||
    customFooterFront !== null ||
    customFooterBack !== null ||
    customImage !== null;

  const handleResetEdits = () => {
    setCustomName(null);
    setCustomSubtitle(null);
    setCustomFooterFront(null);
    setCustomFooterBack(null);
    setCustomImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setCustomImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const containerMaxWidth =
    format === "A4_LANDSCAPE"
      ? "max-w-[740px]"
      : format === "A4_PORTRAIT"
        ? "max-w-[520px]"
        : "max-w-[440px]";

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {/* Controls: (Card | A4) (Front/Portrait | Back/Landscape) + (PNG | SVG | PDF) */}
      <div className="flex w-full max-w-[740px] flex-wrap items-center justify-center gap-2">
        <SegmentedTabs
          ariaLabel="Paper format"
          value={mode}
          onChange={setMode}
          options={[
            { value: "CARD", label: "Card" },
            { value: "A4", label: "A4" },
          ]}
        />

        {mode === "CARD" ? (
          <SegmentedTabs
            ariaLabel="Card side"
            value={cardSide}
            onChange={setCardSide}
            options={[
              { value: "FRONT", label: "Front" },
              { value: "BACK", label: "Back" },
            ]}
          />
        ) : (
          <SegmentedTabs
            ariaLabel="A4 orientation"
            value={a4Orientation}
            onChange={setA4Orientation}
            options={[
              { value: "PORTRAIT", label: "Portrait" },
              { value: "LANDSCAPE", label: "Landscape" },
            ]}
          />
        )}

        {/* 3. Download: PNG | SVG | PDF */}
        <div className="inline-flex items-center gap-1 rounded-full border border-[#e7dce9] bg-white p-1 shadow-xs">
          <span className="inline-flex items-center gap-1 pl-2.5 pr-1 text-[11px] font-semibold text-[#5a4663]">
            <Download className="h-3 w-3" aria-hidden="true" />
          </span>
          {(
            [
              { label: "PNG", title: "Download as PNG", onClick: handleDownloadPng },
              { label: "SVG", title: "Download as SVG", onClick: handleDownloadSvg },
              { label: "PDF", title: "Download as PDF", onClick: handleDownloadPdf },
            ] as const
          ).map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={btn.onClick}
              title={btn.title}
              className="rounded-full px-2.5 py-1 text-xs font-semibold text-[#22002b] transition-colors hover:bg-[#f3edf6]"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rendered Vector SVG Preview */}
      <div className={`w-full ${containerMaxWidth} transition-all`}>
        <MasjidCardCanvas data={cardData} />
      </div>

      {/* Editable Card Text & Image Inputs */}
      <div className="w-full max-w-[440px] rounded-2xl border border-[#e7dce9] bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#22002b]">
            Customize Card
          </h2>
          {hasCustomEdits && (
            <button
              type="button"
              onClick={handleResetEdits}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5a4663] hover:text-[#22002b]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>

        <div className="mt-3 space-y-3">
          <div>
            <FieldLabel htmlFor="mc-edit-image" size="xs">
              Masjid Image / Logo
            </FieldLabel>
            <div className="mt-1 flex items-center gap-2">
              <input
                ref={fileInputRef}
                id="mc-edit-image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="sr-only"
              />
              <label
                htmlFor="mc-edit-image"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3 py-2 text-xs font-semibold text-[#22002b] transition-colors hover:border-[#22002b]/40 hover:bg-[#f3edf6]"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{customImage ? "Change Image" : "Upload Image"}</span>
              </label>
              {customImage && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={customImage}
                    alt="Custom masjid logo preview"
                    className="h-8 w-8 rounded-lg border border-[#e7dce9] object-contain"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="inline-flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-medium text-[#5a4663] hover:bg-[#faf8fb] hover:text-[#22002b]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <LabeledTextInput
            id="mc-edit-name"
            label="Masjid Name"
            labelSize="xs"
            surface="subtle"
            type="text"
            value={cardData.masjidName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Masjid name"
          />

          <LabeledTextInput
            id="mc-edit-subtitle"
            label="Masjid Subtitle"
            labelSize="xs"
            surface="subtle"
            type="text"
            value={cardData.subtitle}
            onChange={(e) => setCustomSubtitle(e.target.value)}
            placeholder="Address, city, or subtitle"
          />

          {(format !== "CARD" || isFront) && (
            <LabeledTextInput
              id="mc-edit-footer-front"
              label={
                format === "CARD"
                  ? "Masjid Footer (Front)"
                  : "Masjid Footer (Line 1 / Front)"
              }
              labelSize="xs"
              surface="subtle"
              type="text"
              value={cardData.footerTextFront}
              onChange={(e) => setCustomFooterFront(e.target.value)}
              placeholder="e.g. Duhr at 1:30, Juma at 1:45"
            />
          )}

          {(format !== "CARD" || !isFront) && (
            <LabeledTextInput
              id="mc-edit-footer-back"
              label={
                format === "CARD"
                  ? "Masjid Footer (Back)"
                  : "Masjid Footer (Line 2 / Back)"
              }
              labelSize="xs"
              surface="subtle"
              type="text"
              value={cardData.footerTextBack}
              onChange={(e) => setCustomFooterBack(e.target.value)}
              placeholder="e.g. Mgrb at time, changes daily"
            />
          )}
        </div>
      </div>
    </div>
  );
}
