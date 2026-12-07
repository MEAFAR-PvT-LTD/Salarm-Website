import QRCode from "qrcode";
import type { MasjidCardData, PaperFormat } from "./types";

export const CARD_WIDTH = 630.6;
export const CARD_HEIGHT = 1000;
export const A4_WIDTH = 1000;
export const A4_HEIGHT = 1414.2;

export const COLOR_TEXT = "#000000";
export const COLOR_SECONDARY_TEXT = "#555555";
export const COLOR_LINE = "#000000";
export const COLOR_BORDER = "#000000";
export const COLOR_BACKGROUND = "#FFFFFF";

export function getVirtualDimensions(format: PaperFormat): {
  width: number;
  height: number;
} {
  if (format === "A4_PORTRAIT") {
    return { width: A4_WIDTH, height: A4_HEIGHT };
  }
  if (format === "A4_LANDSCAPE") {
    return { width: A4_HEIGHT, height: A4_WIDTH };
  }
  return { width: CARD_WIDTH, height: CARD_HEIGHT };
}

export interface HeaderLayout {
  titleLines: string[];
  titleFontSize: number;
  titleLineSpacing: number;
  subtitleLines: string[];
  subtitleFontSize: number;
  subtitleLineSpacing: number;
  totalHeight: number;
}

export interface TextLayout {
  lines: string[];
  fontSize: number;
  lineSpacing: number;
  totalHeight: number;
}

export type MeasureTextFn = (text: string, fontSize: number, bold: boolean) => number;

export type TextAlign = "left" | "center" | "right";

export interface DrawTarget {
  drawLine(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    width: number,
    color: string
  ): void;
  drawText(
    text: string,
    x: number,
    y: number,
    size: number,
    align: TextAlign,
    color: string,
    bold: boolean,
    rotateDegrees?: number
  ): void;
  drawRect(
    left: number,
    top: number,
    right: number,
    bottom: number,
    strokeWidth: number,
    color: string,
    fill: boolean
  ): void;
  drawIcon(left: number, top: number, right: number, bottom: number): void;
}

/**
 * Fallback character-width estimator when no DOM canvas is available (e.g. SSR/Node tests).
 */
export function fallbackMeasureText(
  text: string,
  fontSize: number,
  bold: boolean
): number {
  const factor = bold ? 0.58 : 0.54;
  return text.length * fontSize * factor;
}

/**
 * Creates a MeasureTextFn backed by an offscreen HTML5 Canvas when in a browser.
 */
export function createBrowserMeasureText(): MeasureTextFn {
  if (typeof document === "undefined") {
    return fallbackMeasureText;
  }
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return fallbackMeasureText;
  return (s, size, bold) => {
    ctx.font = `${bold ? "bold " : ""}${size}px sans-serif`;
    return ctx.measureText(s).width;
  };
}

/**
 * Wraps text into lines fitting within maxWidth.
 * Exact port of MasjidCardRenderer.wrapText().
 */
export function wrapText(
  text: string,
  maxWidth: number,
  measureWidth: (s: string) => number
): string[] {
  const result: string[] = [];
  if (!text || !text.trim()) {
    result.push("");
    return result;
  }

  const lines = text.trim().split(/\r?\n/);
  for (const line of lines) {
    if (!line.trim()) {
      result.push("");
      continue;
    }

    const words = line.trim().split(/[ \t]+/);
    let currentLine = "";

    for (const word of words) {
      if (currentLine.length === 0) {
        if (measureWidth(word) <= maxWidth) {
          currentLine = word;
        } else {
          let sb = "";
          for (const c of word) {
            if (measureWidth(sb + c) <= maxWidth) {
              sb += c;
            } else {
              if (sb.length > 0) result.push(sb);
              sb = c;
            }
          }
          if (sb.length > 0) currentLine = sb;
        }
      } else {
        const candidate = `${currentLine} ${word}`;
        if (measureWidth(candidate) <= maxWidth) {
          currentLine = candidate;
        } else {
          result.push(currentLine);
          currentLine = "";
          if (measureWidth(word) <= maxWidth) {
            currentLine = word;
          } else {
            let sb = "";
            for (const c of word) {
              if (measureWidth(sb + c) <= maxWidth) {
                sb += c;
              } else {
                if (sb.length > 0) result.push(sb);
                sb = c;
              }
            }
            if (sb.length > 0) currentLine = sb;
          }
        }
      }
    }

    if (currentLine.length > 0) {
      result.push(currentLine);
    }
  }

  return result;
}

/**
 * Exact port of MasjidCardRenderer.measureAndFitHeader().
 */
export function measureAndFitHeader(
  titleText: string,
  subtitleText: string,
  maxWidth: number,
  maxHeight: number,
  measureText: MeasureTextFn
): HeaderLayout {
  const hasSubtitle = Boolean(subtitleText && subtitleText.trim().length > 0);
  const initialTitleSize = 36;
  const initialSubSize = 20;
  const minTitleSize = 6;

  const computeAtSize = (tSize: number): HeaderLayout => {
    const scale = tSize / initialTitleSize;
    const sSize = hasSubtitle ? Math.max(5, initialSubSize * scale) : 0;

    const titleLineSpacing = tSize * 1.15;
    const tLines = wrapText(titleText, maxWidth, (s) =>
      measureText(s, tSize, true)
    );
    const titleHeight = tLines.length * titleLineSpacing;

    let sLines: string[] = [];
    let subLineSpacing = 0;
    let subHeight = 0;
    let gap = 0;

    if (hasSubtitle) {
      subLineSpacing = sSize * 1.15;
      sLines = wrapText(subtitleText.trim(), maxWidth, (s) =>
        measureText(s, sSize, false)
      );
      subHeight = sLines.length * subLineSpacing;
      gap = 4 * scale;
    }

    const totalHeight = titleHeight + gap + subHeight;
    return {
      titleLines: tLines,
      titleFontSize: tSize,
      titleLineSpacing,
      subtitleLines: sLines,
      subtitleFontSize: sSize,
      subtitleLineSpacing: subLineSpacing,
      totalHeight,
    };
  };

  for (let tSize = initialTitleSize; tSize >= minTitleSize; tSize -= 0.5) {
    const layout = computeAtSize(tSize);
    if (layout.totalHeight <= maxHeight) {
      return layout;
    }
  }

  return computeAtSize(minTitleSize);
}

/**
 * Exact port of MasjidCardRenderer.measureAndFitFooter().
 */
export function measureAndFitFooter(
  footer: string,
  maxWidth: number,
  maxHeight: number,
  measureText: MeasureTextFn
): TextLayout {
  const initialSize = 24;
  const minSize = 6;

  const computeAtSize = (currentSize: number): TextLayout => {
    const lineSpacing = currentSize * 1.2;
    const allWrappedLines = wrapText(footer.trim(), maxWidth, (s) =>
      measureText(s, currentSize, false)
    );
    const totalHeight = allWrappedLines.length * lineSpacing;
    return {
      lines: allWrappedLines,
      fontSize: currentSize,
      lineSpacing,
      totalHeight,
    };
  };

  for (let currentSize = initialSize; currentSize >= minSize; currentSize -= 0.5) {
    const layout = computeAtSize(currentSize);
    if (layout.totalHeight <= maxHeight) {
      return layout;
    }
  }

  return computeAtSize(minSize);
}

/**
 * Mirrors MasjidCardData.getFooterText().
 */
export function getCardFooterText(data: MasjidCardData): string {
  if (data.format === "CARD") {
    return data.isFront ? data.footerTextFront : data.footerTextBack;
  }
  const front = data.footerTextFront ? data.footerTextFront.trim() : "";
  const back = data.footerTextBack ? data.footerTextBack.trim() : "";
  if (front && back) return `${front}\n${back}`;
  return front || back;
}

function drawQrCode(
  target: DrawTarget,
  text: string,
  left: number,
  top: number,
  size: number,
  color: string
) {
  try {
    const qr = QRCode.create(text || "Salarm", { errorCorrectionLevel: "L" });
    const matrixSize = qr.modules.size;
    const moduleSize = size / matrixSize;

    for (let r = 0; r < matrixSize; r++) {
      for (let c = 0; c < matrixSize; c++) {
        if (qr.modules.get(r, c)) {
          const mLeft = left + c * moduleSize;
          const mTop = top + r * moduleSize;
          const mRight = c === matrixSize - 1 ? left + size : mLeft + moduleSize;
          const mBottom = r === matrixSize - 1 ? top + size : mTop + moduleSize;
          target.drawRect(mLeft, mTop, mRight, mBottom, 0, color, true);
        }
      }
    }
  } catch {
    target.drawRect(left, top, left + size, top + size, 1, color, false);
    target.drawText("QR", left + size / 2, top + size / 2 + 5, 16, "center", color, false, 0);
  }
}

function renderCard(
  target: DrawTarget,
  data: MasjidCardData,
  measureText: MeasureTextFn
) {
  target.drawRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 0, COLOR_BACKGROUND, true);
  target.drawRect(5, 5, CARD_WIDTH - 5, CARD_HEIGHT - 5, 2, COLOR_BORDER, false);

  const padding = 30;
  const headerTopY = padding;

  const iconSize = 70;
  const iconLeft = padding;
  const iconTop = headerTopY;
  const iconRight = iconLeft + iconSize;
  target.drawIcon(iconLeft, iconTop, iconRight, iconTop + iconSize);

  const qrSize = 70;
  const qrLeft = CARD_WIDTH - padding - qrSize;
  const qrTop = headerTopY;
  const qrText =
    data.qrContent && data.qrContent.trim()
      ? data.qrContent
      : data.masjidName || "Salarm";

  drawQrCode(target, qrText, qrLeft, qrTop, qrSize, COLOR_TEXT);

  const gap = 15;
  const titleLeftBound = iconRight + gap;
  const titleRightBound = qrLeft - gap;
  const availableWidth = titleRightBound - titleLeftBound;
  const centerX = (titleLeftBound + titleRightBound) / 2;

  const headerHeight = 110;
  const headerLayout = measureAndFitHeader(
    data.masjidName || "",
    data.subtitle || "",
    availableWidth,
    headerHeight,
    measureText
  );

  let currentY: number;
  if (headerLayout.totalHeight <= iconSize) {
    currentY = headerTopY + (iconSize - headerLayout.totalHeight) / 2;
  } else {
    currentY = headerTopY + (headerHeight - headerLayout.totalHeight) / 2;
  }

  for (const line of headerLayout.titleLines) {
    currentY += headerLayout.titleFontSize;
    target.drawText(line, centerX, currentY, headerLayout.titleFontSize, "center", COLOR_TEXT, true, 0);
    currentY += headerLayout.titleLineSpacing - headerLayout.titleFontSize;
  }

  if (headerLayout.subtitleLines.length > 0) {
    currentY += 4 * (headerLayout.titleFontSize / 36);
    for (const line of headerLayout.subtitleLines) {
      currentY += headerLayout.subtitleFontSize;
      target.drawText(line, centerX, currentY, headerLayout.subtitleFontSize, "center", COLOR_SECONDARY_TEXT, false, 0);
      currentY += headerLayout.subtitleLineSpacing - headerLayout.subtitleFontSize;
    }
  }

  let maxIntervals = 0;
  for (const month of data.months) {
    maxIntervals = Math.max(maxIntervals, month.rows.length);
  }

  const tableLeft = 90;
  const tableRight = 540;
  const tableHeaderY = 180;
  const headerSize = 30;
  const monthToDay = 40;
  const monthNameX = 117.5;
  const dayX = monthNameX + monthToDay;
  const dayToSalah = 90;
  const colSalahMargin = 85;
  const colX_fajr = dayX + dayToSalah;
  const colX_asr = colX_fajr + colSalahMargin;
  const colX_mgrb = colX_asr + colSalahMargin;
  const colX_isha = colX_mgrb + colSalahMargin;

  target.drawText("Fajr", colX_fajr, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Asr", colX_asr, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Mgrb", colX_mgrb, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Isha", colX_isha, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);

  currentY = tableHeaderY + 15;
  target.drawLine(tableLeft, currentY, tableRight, currentY, 1.5, COLOR_LINE);

  currentY += maxIntervals > 2 ? 30 : 40;

  const rowHeight = maxIntervals > 2 ? 33 : 44;
  const textSize = maxIntervals > 2 ? 27 : 35;

  for (const month of data.months) {
    const monthStartY = currentY - rowHeight + 10;
    const monthEndY = monthStartY + month.rows.length * rowHeight;

    target.drawText(
      month.monthName,
      monthNameX,
      (monthStartY + monthEndY) / 2,
      textSize,
      "center",
      COLOR_TEXT,
      true,
      -90
    );

    for (const row of month.rows) {
      target.drawText(String(row.day), dayX, currentY, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.fajr, colX_fajr, currentY, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.asr, colX_asr, currentY, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.maghrib, colX_mgrb, currentY, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.isha, colX_isha, currentY, textSize, "center", COLOR_TEXT, false, 0);
      currentY += rowHeight;
    }

    target.drawLine(tableLeft, currentY - rowHeight / 2, tableRight, currentY - rowHeight / 2, 1, COLOR_LINE);
    currentY += rowHeight / 2;
  }

  const footer = getCardFooterText(data);
  if (footer && footer.trim()) {
    const footerMaxWidth = CARD_WIDTH - padding * 2;
    const footerBottomY = CARD_HEIGHT - padding;
    const footerTopY = Math.max(180, currentY);
    const maxFooterHeight = Math.max(30, footerBottomY - footerTopY);

    const footerLayout = measureAndFitFooter(
      footer.trim(),
      footerMaxWidth,
      maxFooterHeight,
      measureText
    );

    let footerY = footerTopY + (maxFooterHeight - footerLayout.totalHeight) / 2;

    for (const line of footerLayout.lines) {
      footerY += footerLayout.fontSize;
      if (line) {
        target.drawText(line, CARD_WIDTH / 2, footerY, footerLayout.fontSize, "center", COLOR_TEXT, false, 0);
      }
      footerY += footerLayout.lineSpacing - footerLayout.fontSize;
    }
  }
}

function renderA4Portrait(
  target: DrawTarget,
  data: MasjidCardData,
  measureText: MeasureTextFn
) {
  const width = A4_WIDTH;
  const height = A4_HEIGHT;

  target.drawRect(0, 0, width, height, 0, COLOR_BACKGROUND, true);
  target.drawRect(15, 15, width - 15, height - 15, 2, COLOR_BORDER, false);

  const padding = 50;
  const headerTopY = padding;

  const iconSize = 90;
  const iconLeft = padding;
  const iconTop = headerTopY;
  target.drawIcon(iconLeft, iconTop, iconLeft + iconSize, iconTop + iconSize);

  const qrSize = 90;
  const qrLeft = width - padding - qrSize;
  const qrTop = headerTopY;
  const qrText =
    data.qrContent && data.qrContent.trim()
      ? data.qrContent
      : data.masjidName || "Salarm";

  drawQrCode(target, qrText, qrLeft, qrTop, qrSize, COLOR_TEXT);

  const gap = 20;
  const titleLeftBound = iconLeft + iconSize + gap;
  const titleRightBound = qrLeft - gap;
  const availableWidth = titleRightBound - titleLeftBound;
  const centerX = width / 2;

  const headerHeight = 130;
  const headerLayout = measureAndFitHeader(
    data.masjidName || "",
    data.subtitle || "",
    availableWidth,
    headerHeight,
    measureText
  );

  let currentY = headerTopY + (headerHeight - headerLayout.totalHeight) / 2;
  for (const line of headerLayout.titleLines) {
    currentY += headerLayout.titleFontSize;
    target.drawText(line, centerX, currentY, headerLayout.titleFontSize, "center", COLOR_TEXT, true, 0);
    currentY += headerLayout.titleLineSpacing - headerLayout.titleFontSize;
  }

  if (headerLayout.subtitleLines.length > 0) {
    currentY += 4 * (headerLayout.titleFontSize / 36);
    for (const line of headerLayout.subtitleLines) {
      currentY += headerLayout.subtitleFontSize;
      target.drawText(line, centerX, currentY, headerLayout.subtitleFontSize, "center", COLOR_SECONDARY_TEXT, false, 0);
      currentY += headerLayout.subtitleLineSpacing - headerLayout.subtitleFontSize;
    }
  }

  const tableLeft = 235;
  const tableRight = 765;
  const tableHeaderY = headerTopY + headerHeight + 25;
  const headerSize = 32;

  const monthToDay = 35;
  const monthNameX = 272.5;
  const dayX = monthNameX + monthToDay;
  const dayToSalah = 105;
  const colSalahMargin = 100;
  const colX_fajr = dayX + dayToSalah;
  const colX_asr = colX_fajr + colSalahMargin;
  const colX_mgrb = colX_asr + colSalahMargin;
  const colX_isha = colX_mgrb + colSalahMargin;

  target.drawText("Fajr", colX_fajr, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Asr", colX_asr, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Mgrb", colX_mgrb, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Isha", colX_isha, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);

  currentY = tableHeaderY + 18;
  target.drawLine(tableLeft, currentY, tableRight, currentY, 1.5, COLOR_LINE);

  let totalRows = 0;
  for (const month of data.months) {
    totalRows += month.rows.length;
  }
  const footerReservedHeight = 110;
  const availableTableHeight = height - padding - footerReservedHeight - currentY;
  const numMonthDividers = Math.max(1, data.months.length);
  const rowHeight = Math.min(36, Math.max(22, (availableTableHeight - numMonthDividers * 10) / Math.max(1, totalRows)));
  const textSize = Math.min(28, Math.max(18, rowHeight * 0.78));

  currentY += rowHeight;

  for (const month of data.months) {
    const monthStartY = currentY - rowHeight + 10;
    const monthEndY = monthStartY + month.rows.length * rowHeight;

    target.drawText(
      month.monthName,
      monthNameX,
      (monthStartY + monthEndY) / 2,
      textSize,
      "center",
      COLOR_TEXT,
      true,
      -90
    );

    for (const row of month.rows) {
      target.drawText(String(row.day), dayX, currentY, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.fajr, colX_fajr, currentY, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.asr, colX_asr, currentY, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.maghrib, colX_mgrb, currentY, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.isha, colX_isha, currentY, textSize, "center", COLOR_TEXT, false, 0);
      currentY += rowHeight;
    }

    target.drawLine(tableLeft, currentY - rowHeight / 2, tableRight, currentY - rowHeight / 2, 1, COLOR_LINE);
    currentY += rowHeight / 2;
  }

  const footer = getCardFooterText(data);
  if (footer && footer.trim()) {
    const footerMaxWidth = width - padding * 2;
    const footerBottomY = height - padding;
    const footerTopY = Math.max(height - footerReservedHeight - padding, currentY);
    const maxFooterHeight = Math.max(30, footerBottomY - footerTopY);

    const footerLayout = measureAndFitFooter(
      footer.trim(),
      footerMaxWidth,
      maxFooterHeight,
      measureText
    );
    let footerY = footerTopY + (maxFooterHeight - footerLayout.totalHeight) / 2;

    for (const line of footerLayout.lines) {
      footerY += footerLayout.fontSize;
      if (line) {
        target.drawText(line, width / 2, footerY, footerLayout.fontSize, "center", COLOR_TEXT, false, 0);
      }
      footerY += footerLayout.lineSpacing - footerLayout.fontSize;
    }
  }
}

function renderA4Landscape(
  target: DrawTarget,
  data: MasjidCardData,
  measureText: MeasureTextFn
) {
  const width = A4_HEIGHT;
  const height = A4_WIDTH;

  target.drawRect(0, 0, width, height, 0, COLOR_BACKGROUND, true);
  target.drawRect(15, 15, width - 15, height - 15, 2, COLOR_BORDER, false);

  const paddingX = 75;
  const paddingY = 60;
  const headerTopY = paddingY;

  const iconSize = 80;
  const iconLeft = paddingX;
  const iconTop = headerTopY;
  target.drawIcon(iconLeft, iconTop, iconLeft + iconSize, iconTop + iconSize);

  const qrSize = 80;
  const qrLeft = width - paddingX - qrSize;
  const qrTop = headerTopY;
  const qrText =
    data.qrContent && data.qrContent.trim()
      ? data.qrContent
      : data.masjidName || "Salarm";

  drawQrCode(target, qrText, qrLeft, qrTop, qrSize, COLOR_TEXT);

  const gap = 20;
  const titleLeftBound = iconLeft + iconSize + gap;
  const titleRightBound = qrLeft - gap;
  const availableWidth = titleRightBound - titleLeftBound;
  const centerX = width / 2;

  const headerHeight = 110;
  const headerLayout = measureAndFitHeader(
    data.masjidName || "",
    data.subtitle || "",
    availableWidth,
    headerHeight,
    measureText
  );

  let currentY = headerTopY + (headerHeight - headerLayout.totalHeight) / 2;
  for (const line of headerLayout.titleLines) {
    currentY += headerLayout.titleFontSize;
    target.drawText(line, centerX, currentY, headerLayout.titleFontSize, "center", COLOR_TEXT, true, 0);
    currentY += headerLayout.titleLineSpacing - headerLayout.titleFontSize;
  }

  if (headerLayout.subtitleLines.length > 0) {
    currentY += 4 * (headerLayout.titleFontSize / 36);
    for (const line of headerLayout.subtitleLines) {
      currentY += headerLayout.subtitleFontSize;
      target.drawText(line, centerX, currentY, headerLayout.subtitleFontSize, "center", COLOR_SECONDARY_TEXT, false, 0);
      currentY += headerLayout.subtitleLineSpacing - headerLayout.subtitleFontSize;
    }
  }

  const tableHeaderY = headerTopY + headerHeight + 20;
  const headerSize = 28;

  const leftTableStart = 127;
  const leftTableEnd = 580;
  const rightTableStart = 834.1;
  const rightTableEnd = 1287.1;

  const monthToDay = 35;
  const dayToSalah = 85;
  const colSalahMargin = 85;

  const L_monthNameX = 158.5;
  const L_dayX = L_monthNameX + monthToDay;
  const L_fajr = L_dayX + dayToSalah;
  const L_asr = L_fajr + colSalahMargin;
  const L_mgrb = L_asr + colSalahMargin;
  const L_isha = L_mgrb + colSalahMargin;

  const R_monthNameX = 865.6;
  const R_dayX = R_monthNameX + monthToDay;
  const R_fajr = R_dayX + dayToSalah;
  const R_asr = R_fajr + colSalahMargin;
  const R_mgrb = R_asr + colSalahMargin;
  const R_isha = R_mgrb + colSalahMargin;

  target.drawText("Fajr", L_fajr, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Asr", L_asr, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Mgrb", L_mgrb, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Isha", L_isha, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);

  target.drawText("Fajr", R_fajr, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Asr", R_asr, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Mgrb", R_mgrb, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);
  target.drawText("Isha", R_isha, tableHeaderY, headerSize, "center", COLOR_TEXT, true, 0);

  const headerLineY = tableHeaderY + 15;
  target.drawLine(leftTableStart, headerLineY, leftTableEnd, headerLineY, 1.5, COLOR_LINE);
  target.drawLine(rightTableStart, headerLineY, rightTableEnd, headerLineY, 1.5, COLOR_LINE);

  let maxIntervals = 0;
  for (const month of data.months) {
    maxIntervals = Math.max(maxIntervals, month.rows.length);
  }
  const rowHeight = maxIntervals > 2 ? 32 : 40;
  const textSize = maxIntervals > 2 ? 25 : 31;
  const tableStartY = headerLineY + (maxIntervals > 2 ? 28 : 36);

  let currentY_L = tableStartY;
  const leftLimit = Math.min(6, data.months.length);
  for (let i = 0; i < leftLimit; i++) {
    const month = data.months[i];
    const monthStartY = currentY_L - rowHeight + 10;
    const monthEndY = monthStartY + month.rows.length * rowHeight;

    target.drawText(month.monthName, L_monthNameX, (monthStartY + monthEndY) / 2, textSize, "center", COLOR_TEXT, true, -90);

    for (const row of month.rows) {
      target.drawText(String(row.day), L_dayX, currentY_L, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.fajr, L_fajr, currentY_L, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.asr, L_asr, currentY_L, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.maghrib, L_mgrb, currentY_L, textSize, "center", COLOR_TEXT, false, 0);
      target.drawText(row.isha, L_isha, currentY_L, textSize, "center", COLOR_TEXT, false, 0);
      currentY_L += rowHeight;
    }

    target.drawLine(leftTableStart, currentY_L - rowHeight / 2, leftTableEnd, currentY_L - rowHeight / 2, 1, COLOR_LINE);
    currentY_L += rowHeight / 2;
  }

  let currentY_R = tableStartY;
  const totalMonths = data.months.length;
  if (totalMonths > 6) {
    for (let i = 6; i < Math.min(12, totalMonths); i++) {
      const month = data.months[i];
      const monthStartY = currentY_R - rowHeight + 10;
      const monthEndY = monthStartY + month.rows.length * rowHeight;

      target.drawText(month.monthName, R_monthNameX, (monthStartY + monthEndY) / 2, textSize, "center", COLOR_TEXT, true, -90);

      for (const row of month.rows) {
        target.drawText(String(row.day), R_dayX, currentY_R, textSize, "center", COLOR_TEXT, false, 0);
        target.drawText(row.fajr, R_fajr, currentY_R, textSize, "center", COLOR_TEXT, false, 0);
        target.drawText(row.asr, R_asr, currentY_R, textSize, "center", COLOR_TEXT, false, 0);
        target.drawText(row.maghrib, R_mgrb, currentY_R, textSize, "center", COLOR_TEXT, false, 0);
        target.drawText(row.isha, R_isha, currentY_R, textSize, "center", COLOR_TEXT, false, 0);
        currentY_R += rowHeight;
      }

      target.drawLine(rightTableStart, currentY_R - rowHeight / 2, rightTableEnd, currentY_R - rowHeight / 2, 1, COLOR_LINE);
      currentY_R += rowHeight / 2;
    }
  }

  const tableMaxY = Math.max(currentY_L, currentY_R);
  target.drawLine(centerX, tableHeaderY - 10, centerX, tableMaxY - 10, 1, COLOR_LINE);

  const footer = getCardFooterText(data);
  if (footer && footer.trim()) {
    const footerMaxWidth = width - paddingX * 2;
    const footerBottomY = height - paddingY;
    const footerTopY = Math.max(tableMaxY + 10, height - 85);
    const maxFooterHeight = Math.max(30, footerBottomY - footerTopY);

    const footerLayout = measureAndFitFooter(
      footer.trim(),
      footerMaxWidth,
      maxFooterHeight,
      measureText
    );
    let footerY = footerTopY + (maxFooterHeight - footerLayout.totalHeight) / 2;

    for (const line of footerLayout.lines) {
      footerY += footerLayout.fontSize;
      if (line) {
        target.drawText(line, centerX, footerY, footerLayout.fontSize, "center", COLOR_TEXT, false, 0);
      }
      footerY += footerLayout.lineSpacing - footerLayout.fontSize;
    }
  }
}

export function renderMasjidCard(
  target: DrawTarget,
  data: MasjidCardData,
  measureText: MeasureTextFn
) {
  if (data.format === "A4_PORTRAIT") {
    renderA4Portrait(target, data, measureText);
  } else if (data.format === "A4_LANDSCAPE") {
    renderA4Landscape(target, data, measureText);
  } else {
    renderCard(target, data, measureText);
  }
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const MASJID_ICON_SVG_INNER = `
  <path d="m10.688,43.968c-3.661,0 -6.656,-1.45 -6.656,-5.111V8.64c0,-2.534 2.074,-4.608 4.608,-4.608H39.36c2.534,0 4.608,2.074 4.608,4.608V37.312c0,3.661 -2.995,6.656 -6.656,6.656v-2.343c-1.864,-1.544 -2.599,-1.86 -2.599,-1.86 0,0 2.34,-1.887 2.915,-2.697 1.253,-1.766 4.398,-9.285 -2.256,-13.97 -2.385,-1.679 -9.691,-5.095 -9.691,-5.095 -1.592,-3.812 -1.733,-5.444 -1.68,-9.48 0.053,4.035 -0.088,5.668 -1.68,9.48 0,0 -7.307,3.416 -9.691,5.095 -6.653,4.685 -3.509,12.204 -2.256,13.97 0.575,0.809 2.915,2.697 2.915,2.697 0,0 -0.735,0.315 -2.599,1.86v2.343z" fill="none" stroke="#000000" stroke-width="2.304" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="m16.729,45.12q-0.857,0 -1.467,-0.61Q14.652,43.9 14.652,43.043l0,-14.541q0,-0.857 0.61,-1.467Q15.872,26.424 16.729,26.424l1.039,0l0,-2.077l2.077,0l0,2.077l8.309,0l0,-2.077l2.077,0l0,2.077l1.039,0q0.857,0 1.467,0.61 0.61,0.61 0.61,1.467l0,14.541q0,0.857 -0.61,1.467Q32.128,45.12 31.271,45.12ZM16.729,43.043L31.271,43.043L31.271,32.656L16.729,32.656ZM16.729,30.579l14.541,0l0,-2.077L16.729,28.501ZM16.729,30.579l0,-2.077z" fill="#000000"/>
`;

/**
 * Renders MasjidCardData to a self-contained vector SVG string.
 * Mirrors MasjidCardExporter.SvgDrawTarget.
 */
export function renderMasjidCardToSvg(
  data: MasjidCardData,
  measureText?: MeasureTextFn
): string {
  const { width, height } = getVirtualDimensions(data.format);
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width.toFixed(2)} ${height.toFixed(2)}" width="${width.toFixed(2)}" height="${height.toFixed(2)}">`,
  ];

  const target: DrawTarget = {
    drawLine(x1, y1, x2, y2, strokeWidth, color) {
      parts.push(
        `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${color}" stroke-width="${strokeWidth.toFixed(2)}" />`
      );
    },
    drawText(text, x, y, size, align, color, bold, rotateDegrees = 0) {
      if (!text) return;
      const anchor =
        align === "left" ? "start" : align === "right" ? "end" : "middle";
      const weight = bold ? ' font-weight="bold"' : "";
      const transform =
        rotateDegrees !== 0
          ? ` transform="rotate(${rotateDegrees.toFixed(2)}, ${x.toFixed(2)}, ${y.toFixed(2)})"`
          : "";
      parts.push(
        `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-family="sans-serif" font-size="${size.toFixed(2)}" text-anchor="${anchor}" fill="${color}"${weight}${transform}>${escapeXml(text)}</text>`
      );
    },
    drawRect(left, top, right, bottom, strokeWidth, color, fill) {
      const style = fill
        ? `fill="${color}"`
        : `fill="none" stroke="${color}" stroke-width="${strokeWidth.toFixed(2)}"`;
      parts.push(
        `<rect x="${left.toFixed(2)}" y="${top.toFixed(2)}" width="${(right - left).toFixed(2)}" height="${(bottom - top).toFixed(2)}" ${style} />`
      );
    },
    drawIcon(left, top, right, bottom) {
      const width = right - left;
      const height = bottom - top;
      if (data.iconUri) {
        parts.push(
          `<image x="${left.toFixed(2)}" y="${top.toFixed(2)}" width="${width.toFixed(2)}" height="${height.toFixed(2)}" href="${escapeXml(data.iconUri)}" preserveAspectRatio="xMidYMid meet" />`
        );
      } else {
        parts.push(
          `<svg x="${left.toFixed(2)}" y="${top.toFixed(2)}" width="${width.toFixed(2)}" height="${height.toFixed(2)}" viewBox="0 0 48 48">${MASJID_ICON_SVG_INNER}</svg>`
        );
      }
    },
  };

  renderMasjidCard(target, data, measureText ?? createBrowserMeasureText());
  parts.push("</svg>");
  return parts.join("\n");
}

/**
 * Renders MasjidCardData onto an HTML5 Canvas (used for PNG / PDF rasterization).
 */
export function renderMasjidCardToCanvas(
  ctx: CanvasRenderingContext2D,
  data: MasjidCardData,
  pixelWidth: number,
  pixelHeight: number,
  iconImage?: HTMLImageElement | null
) {
  const { width: vWidth, height: vHeight } = getVirtualDimensions(data.format);

  ctx.save();
  const scale = Math.min(pixelWidth / vWidth, pixelHeight / vHeight);
  ctx.scale(scale, scale);

  const target: DrawTarget = {
    drawLine(x1, y1, x2, y2, width, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    },
    drawText(text, x, y, size, align, color, bold, rotateDegrees = 0) {
      if (!text) return;
      ctx.fillStyle = color;
      ctx.font = `${bold ? "bold " : ""}${size}px sans-serif`;
      ctx.textAlign = align;
      ctx.textBaseline = "alphabetic";
      if (rotateDegrees !== 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((rotateDegrees * Math.PI) / 180);
        ctx.fillText(text, 0, 0);
        ctx.restore();
      } else {
        ctx.fillText(text, x, y);
      }
    },
    drawRect(left, top, right, bottom, strokeWidth, color, fill) {
      if (fill) {
        ctx.fillStyle = color;
        ctx.fillRect(left, top, right - left, bottom - top);
      } else {
        ctx.strokeStyle = color;
        ctx.lineWidth = strokeWidth;
        ctx.strokeRect(left, top, right - left, bottom - top);
      }
    },
    drawIcon(left, top, right, bottom) {
      if (iconImage && iconImage.complete && iconImage.naturalWidth > 0) {
        const boxW = right - left;
        const boxH = bottom - top;
        const scale = Math.min(
          boxW / iconImage.naturalWidth,
          boxH / iconImage.naturalHeight
        );
        const drawW = iconImage.naturalWidth * scale;
        const drawH = iconImage.naturalHeight * scale;
        const drawX = left + (boxW - drawW) / 2;
        const drawY = top + (boxH - drawH) / 2;
        ctx.drawImage(iconImage, drawX, drawY, drawW, drawH);
      }
    },
  };

  const measureText: MeasureTextFn = (s, size, bold) => {
    ctx.font = `${bold ? "bold " : ""}${size}px sans-serif`;
    return ctx.measureText(s).width;
  };

  renderMasjidCard(target, data, measureText);
  ctx.restore();
}
