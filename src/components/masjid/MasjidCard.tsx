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

  const fileSlug = useMemo(() => {
    const slug = (cardData.masjidName || "masjid")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const suffix =
      format === "CARD"
        ? isFront
          ? "front"
          : "back"
        : format === "A4_PORTRAIT"
          ? "a4-portrait"
          : "a4-landscape";
    return `${slug || "masjid"}-${suffix}`;
  }, [cardData.masjidName, format, isFront]);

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
      const pdfBytes = buildPdfFromJpegPages([
        {
          jpegBytes: jpegDataUrlToBytes(
            frontCanvas.toDataURL("image/jpeg", 0.96)
          ),
          widthPx: frontCanvas.width,
          heightPx: frontCanvas.height,
          pageWidthPt: vW,
          pageHeightPt: vH,
        },
        {
          jpegBytes: jpegDataUrlToBytes(
            backCanvas.toDataURL("image/jpeg", 0.96)
          ),
          widthPx: backCanvas.width,
          heightPx: backCanvas.height,
          pageWidthPt: vW,
          pageHeightPt: vH,
        },
      ]);
      const pdfName = `${
        (cardData.masjidName || "masjid")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "masjid"
      }-card.pdf`;
      triggerDownload(
        new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" }),
        pdfName
      );
    } else {
      const widthPx = format === "A4_LANDSCAPE" ? 1600 : 1200;
      const canvas = renderDataToOffscreenCanvas(cardData, widthPx, icon);
      const pageWidthPt = format === "A4_LANDSCAPE" ? 841.89 : 595.28;
      const pageHeightPt = format === "A4_LANDSCAPE" ? 595.28 : 841.89;
      const pdfBytes = buildPdfFromJpegPages([
        {
          jpegBytes: jpegDataUrlToBytes(canvas.toDataURL("image/jpeg", 0.96)),
          widthPx: canvas.width,
          heightPx: canvas.height,
          pageWidthPt,
          pageHeightPt,
        },
      ]);
      triggerDownload(
        new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" }),
        `${fileSlug}.pdf`
      );
    }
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
        {/* 1. Card | A4 */}
        <div
          role="tablist"
          aria-label="Paper format"
          className="inline-flex rounded-full border border-[#e7dce9] bg-white p-1 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "CARD"}
            onClick={() => setMode("CARD")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === "CARD"
                ? "bg-[#22002b] text-white"
                : "text-[#5a4663] hover:text-[#22002b]"
            }`}
          >
            Card
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "A4"}
            onClick={() => setMode("A4")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === "A4"
                ? "bg-[#22002b] text-white"
                : "text-[#5a4663] hover:text-[#22002b]"
            }`}
          >
            A4
          </button>
        </div>

        {/* 2. Front/Portrait | Back/Landscape */}
        <div
          role="tablist"
          aria-label={mode === "CARD" ? "Card side" : "A4 orientation"}
          className="inline-flex rounded-full border border-[#e7dce9] bg-white p-1 shadow-xs"
        >
          {mode === "CARD" ? (
            <>
              <button
                type="button"
                role="tab"
                aria-selected={cardSide === "FRONT"}
                onClick={() => setCardSide("FRONT")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  cardSide === "FRONT"
                    ? "bg-[#22002b] text-white"
                    : "text-[#5a4663] hover:text-[#22002b]"
                }`}
              >
                Front
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={cardSide === "BACK"}
                onClick={() => setCardSide("BACK")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  cardSide === "BACK"
                    ? "bg-[#22002b] text-white"
                    : "text-[#5a4663] hover:text-[#22002b]"
                }`}
              >
                Back
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                role="tab"
                aria-selected={a4Orientation === "PORTRAIT"}
                onClick={() => setA4Orientation("PORTRAIT")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  a4Orientation === "PORTRAIT"
                    ? "bg-[#22002b] text-white"
                    : "text-[#5a4663] hover:text-[#22002b]"
                }`}
              >
                Portrait
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={a4Orientation === "LANDSCAPE"}
                onClick={() => setA4Orientation("LANDSCAPE")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  a4Orientation === "LANDSCAPE"
                    ? "bg-[#22002b] text-white"
                    : "text-[#5a4663] hover:text-[#22002b]"
                }`}
              >
                Landscape
              </button>
            </>
          )}
        </div>

        {/* 3. Download: PNG | SVG | PDF */}
        <div className="inline-flex items-center gap-1 rounded-full border border-[#e7dce9] bg-white p-1 shadow-xs">
          <span className="inline-flex items-center gap-1 pl-2.5 pr-1 text-[11px] font-semibold text-[#5a4663]">
            <Download className="h-3 w-3" aria-hidden="true" />
          </span>
          <button
            type="button"
            onClick={handleDownloadPng}
            title="Download as PNG"
            className="rounded-full px-2.5 py-1 text-xs font-semibold text-[#22002b] transition-colors hover:bg-[#f3edf6]"
          >
            PNG
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            title="Download as SVG"
            className="rounded-full px-2.5 py-1 text-xs font-semibold text-[#22002b] transition-colors hover:bg-[#f3edf6]"
          >
            SVG
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            title="Download as PDF"
            className="rounded-full px-2.5 py-1 text-xs font-semibold text-[#22002b] transition-colors hover:bg-[#f3edf6]"
          >
            PDF
          </button>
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
            <span className="block text-xs font-medium text-[#5a4663]">
              Masjid Image / Logo
            </span>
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

          <div>
            <label
              htmlFor="mc-edit-name"
              className="block text-xs font-medium text-[#5a4663]"
            >
              Masjid Name
            </label>
            <input
              id="mc-edit-name"
              type="text"
              value={cardData.masjidName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Masjid name"
              className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3 py-2 text-sm text-[#22002b] outline-none focus:border-[#22002b]"
            />
          </div>

          <div>
            <label
              htmlFor="mc-edit-subtitle"
              className="block text-xs font-medium text-[#5a4663]"
            >
              Masjid Subtitle
            </label>
            <input
              id="mc-edit-subtitle"
              type="text"
              value={cardData.subtitle}
              onChange={(e) => setCustomSubtitle(e.target.value)}
              placeholder="Address, city, or subtitle"
              className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3 py-2 text-sm text-[#22002b] outline-none focus:border-[#22002b]"
            />
          </div>

          {(format !== "CARD" || isFront) && (
            <div>
              <label
                htmlFor="mc-edit-footer-front"
                className="block text-xs font-medium text-[#5a4663]"
              >
                {format === "CARD"
                  ? "Masjid Footer (Front)"
                  : "Masjid Footer (Line 1 / Front)"}
              </label>
              <input
                id="mc-edit-footer-front"
                type="text"
                value={cardData.footerTextFront}
                onChange={(e) => setCustomFooterFront(e.target.value)}
                placeholder="e.g. Duhr at 1:30, Juma at 1:45"
                className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3 py-2 text-sm text-[#22002b] outline-none focus:border-[#22002b]"
              />
            </div>
          )}

          {(format !== "CARD" || !isFront) && (
            <div>
              <label
                htmlFor="mc-edit-footer-back"
                className="block text-xs font-medium text-[#5a4663]"
              >
                {format === "CARD"
                  ? "Masjid Footer (Back)"
                  : "Masjid Footer (Line 2 / Back)"}
              </label>
              <input
                id="mc-edit-footer-back"
                type="text"
                value={cardData.footerTextBack}
                onChange={(e) => setCustomFooterBack(e.target.value)}
                placeholder="e.g. Mgrb at time, changes daily"
                className="mt-1 w-full rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3 py-2 text-sm text-[#22002b] outline-none focus:border-[#22002b]"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
