import test from "node:test";
import assert from "node:assert/strict";
import {
  decodeMasjidEvent,
  decodeMasjidQr,
  encodeMasjidQr,
  parseCustomCalcMethod,
} from "../qr-codec";
import {
  calculateAllSalahTimes,
  resolveMasjidTimezone,
} from "../prayer-times";
import {
  evaluateMasjidEvent,
  getMasjidIntervals,
} from "../event-evaluator";
import {
  formatEvaluatedTime,
  generateMasjidCardData,
} from "../card-data";
import {
  fallbackMeasureText,
  getCardFooterText,
  getVirtualDimensions,
  measureAndFitFooter,
  measureAndFitHeader,
  renderMasjidCardToSvg,
  wrapText,
} from "../card-layout";
import { buildPdfFromJpegPages } from "../pdf-export";

test("1. Basic masjid with Karachi calculation method", () => {
  const url =
    "https://salarm.meafar.com/mc?n=Jamia%20Masjid&loc=31.52040,74.35870&c=kr&m=h&i=15";
  const parsed = decodeMasjidQr(url);
  assert.ok(parsed);
  assert.equal(parsed.hasValidLocation, true);
  assert.equal(parsed.masjid.name, "Jamia Masjid");
  assert.equal(parsed.masjid.calcMethod, "KARACHI");
  assert.equal(parsed.masjid.madhab, "HANAFI");
  assert.equal(parsed.masjid.intervalsCount, 2);
  assert.equal(parsed.masjid.boundary1, 15);
  assert.equal(resolveMasjidTimezone(parsed.masjid), "Asia/Karachi");
});

test("2 & 3. Hanafi vs Shafi madhab produces later Asr for Hanafi", () => {
  const hanafiTimes = calculateAllSalahTimes(
    2026,
    5,
    15,
    31.5204,
    74.3587,
    "KARACHI",
    "AUTO"
  );
  assert.ok(
    hanafiTimes.asrHanafi.getTime() > hanafiTimes.asrShafi.getTime(),
    "Hanafi Asr should be later than Shafi Asr"
  );

  const shafiUrl =
    "https://salarm.meafar.com/mc?n=Shafi%20Masjid&loc=31.52040,74.35870&c=mwl&m=s";
  const hanafiUrl =
    "https://salarm.meafar.com/mc?n=Hanafi%20Masjid&loc=31.52040,74.35870&c=mwl&m=h";

  const shafiParsed = decodeMasjidQr(shafiUrl)!;
  const hanafiParsed = decodeMasjidQr(hanafiUrl)!;
  assert.equal(shafiParsed.masjid.madhab, "SHAFI");
  assert.equal(hanafiParsed.masjid.madhab, "HANAFI");
});

test("4. Custom calculation method parsing (interval and degree)", () => {
  const p1 = parseCustomCalcMethod("f18i90s");
  assert.deepEqual(p1, { fajrAngle: 18, ishaAngle: 18, ishaInterval: 90 });

  const p2 = parseCustomCalcMethod("f18.5i17.5d");
  assert.deepEqual(p2, { fajrAngle: 18.5, ishaAngle: 17.5, ishaInterval: 0 });

  const parsed = decodeMasjidQr(
    "https://salarm.meafar.com/mc?n=Custom&loc=31.45472,74.39781&c=f18i90s&m=h"
  )!;
  assert.equal(parsed.masjid.calcMethod, "f18i90s");

  const times = calculateAllSalahTimes(
    2026,
    0,
    1,
    31.45472,
    74.39781,
    "f18i90s",
    "AUTO"
  );
  // Isha should be ~90 minutes after Maghrib (within rounding of 1 min)
  const diffMinutes =
    (times.isha.getTime() - times.maghrib.getTime()) / 60000;
  assert.ok(
    diffMinutes >= 89 && diffMinutes <= 91,
    `Expected ~90m between Maghrib and Isha, got ${diffMinutes}`
  );
});

test("5. Custom timezone override is respected regardless of host timezone", () => {
  const url =
    "https://salarm.meafar.com/mc?n=NYC%20Masjid&loc=40.71280,-74.00600&tz=America%2FNew_York&c=na&m=s";
  const parsed = decodeMasjidQr(url)!;
  assert.equal(parsed.masjid.timezoneId, "America/New_York");
  assert.equal(resolveMasjidTimezone(parsed.masjid), "America/New_York");

  const card = generateMasjidCardData(parsed.masjid, parsed.events, {
    isFront: true,
    year: 2026,
  });
  assert.equal(card.months.length, 6);
  assert.equal(card.months[0].monthName, "Jan");
});

test("6. Multiple prayer intervals (2 and 3 intervals)", () => {
  const twoIv = decodeMasjidQr(
    "https://salarm.meafar.com/mc?n=Two&loc=31.45,74.39&i=15"
  )!;
  assert.deepEqual(getMasjidIntervals(twoIv.masjid), [
    { startDay: 1, endDay: 15 },
    { startDay: 16, endDay: 31 },
  ]);

  const threeIv = decodeMasjidQr(
    "https://salarm.meafar.com/mc?n=Three&loc=31.45,74.39&i=10,20"
  )!;
  assert.deepEqual(getMasjidIntervals(threeIv.masjid), [
    { startDay: 1, endDay: 10 },
    { startDay: 11, endDay: 20 },
    { startDay: 21, endDay: 31 },
  ]);
});

test("7. Fixed-time events (e.g. Dhuhr 05:55, Juma 13:30)", () => {
  const sampleUrl =
    "https://salarm.meafar.com/mc?n=Northern%20Sui%20Gas%20Society%20Jamia%20Masjid&loc=31.45472,74.39781&c=f18i90s&m=h&i=10,20&e=f%3A-20es%3Bj%3A13%3A30%3Bd%3A05%3A55%3Ba%3A%2B0lah%3Bm%3A%2B0em%3Bi%3A%2B0li";
  const parsed = decodeMasjidQr(sampleUrl)!;
  assert.equal(parsed.events.length, 6);

  const cardFront = generateMasjidCardData(parsed.masjid, parsed.events, {
    isFront: true,
    year: 2026,
  });
  assert.equal(cardFront.footerTextFront, "Duhr at 5:55, Juma at 1:30");

  const cardBack = generateMasjidCardData(parsed.masjid, parsed.events, {
    isFront: false,
    year: 2026,
  });
  assert.equal(cardBack.footerTextBack, "Mgrb at time, changes daily");
  assert.equal(cardBack.months.length, 6);
  assert.equal(cardBack.months[0].monthName, "Jul");
  assert.equal(cardBack.months[0].rows.length, 3);
});

test("8. Relational events with offsets, extreme (e/l), rounding, adjustment, and legacy alias", () => {
  const ev1 = decodeMasjidEvent("f:+15efrn5a+5");
  assert.ok(ev1);
  assert.equal(ev1.salahType, "FAJR");
  assert.equal(ev1.definition.calculation.offsetMinutes, 15);
  assert.equal(ev1.definition.anchor.isMax, false);
  assert.equal(ev1.definition.anchor.basicEvent, "FAJR");
  assert.equal(ev1.definition.calculation.roundingDirection, "NEAREST");
  assert.equal(ev1.definition.calculation.roundingIntervalMinutes, 5);
  assert.equal(ev1.definition.calculation.adjustmentMinutes, 5);

  // Legacy 'a' alias -> ASR_HANAFI
  const evLegacy = decodeMasjidEvent("a:+10la");
  assert.ok(evLegacy);
  assert.equal(evLegacy.definition.anchor.basicEvent, "ASR_HANAFI");
  assert.equal(evLegacy.definition.anchor.isMax, true);

  const parsed = decodeMasjidQr(
    "https://salarm.meafar.com/mc?n=Rel&loc=31.45472,74.39781&c=kr&m=h&i=15&e=f%3A-30es%3Bm%3A%2B5em"
  )!;
  const st = calculateAllSalahTimes(
    2026,
    0,
    1,
    31.45472,
    74.39781,
    "KARACHI",
    "AUTO"
  );
  const maghribEv = parsed.events.find((e) => e.salahType === "MAGHRIB")!;
  const maghribEval = evaluateMasjidEvent(
    maghribEv,
    parsed.masjid,
    st,
    2026,
    0,
    1,
    "Asia/Karachi"
  )!;
  assert.equal(
    formatEvaluatedTime(maghribEval, "Asia/Karachi"),
    formatEvaluatedTime(
      { millis: st.maghrib.getTime() + 5 * 60000 },
      "Asia/Karachi"
    )
  );
});

test("9. Missing optional parameters use Android defaults", () => {
  const parsed = decodeMasjidQr(
    "https://salarm.meafar.com/mc?loc=24.8607,67.0011"
  )!;
  assert.equal(parsed.hasValidLocation, true);
  assert.equal(parsed.masjid.name, "Masjid");
  assert.equal(parsed.masjid.calcMethod, "MUSLIM_WORLD_LEAGUE");
  assert.equal(parsed.masjid.madhab, "SHAFI");
  assert.equal(parsed.masjid.highLatitudeRule, "AUTO");
  assert.equal(parsed.masjid.intervalsCount, 2);
  assert.equal(parsed.masjid.boundary1, 15);
  assert.equal(parsed.events.length, 0);

  const reencoded = encodeMasjidQr(parsed.masjid, parsed.events);
  assert.ok(reencoded.startsWith("https://salarm.meafar.com/mc?"));
});

test("10. Malformed QR URLs are handled gracefully", () => {
  assert.equal(decodeMasjidQr(""), null);
  assert.equal(decodeMasjidQr("https://example.com/mc?n=Test"), null);

  const missingLoc = decodeMasjidQr("https://salarm.meafar.com/mc?n=NoLoc")!;
  assert.equal(missingLoc.hasValidLocation, false);

  const badLoc = decodeMasjidQr(
    "https://salarm.meafar.com/mc?n=BadLoc&loc=999,abc"
  )!;
  assert.equal(badLoc.hasValidLocation, false);
});

test("11. Card text wrapping & header/footer fitting", () => {
  const monoMeasure = (s: string, size: number) => s.length * size * 0.55;
  const wrapped = wrapText("Northern Sui Gas Society Jamia Masjid", 200, (s) =>
    monoMeasure(s, 24)
  );
  assert.ok(wrapped.length >= 2);

  const header = measureAndFitHeader(
    "Very Long Masjid Name That Needs To Wrap And Fit Inside The Header Box",
    "Lahore, Pakistan",
    400.6,
    110,
    monoMeasure
  );
  assert.ok(header.totalHeight <= 110);
  assert.ok(header.titleFontSize >= 6 && header.titleFontSize <= 36);

  const footer = measureAndFitFooter(
    "Duhr at 1:30, Juma at 1:45",
    570.6,
    100,
    monoMeasure
  );
  assert.ok(footer.totalHeight <= 100);
  assert.ok(footer.fontSize >= 6 && footer.fontSize <= 24);
});

test("12. Plus-encoded spaces from URLSearchParams decode to spaces, not +", () => {
  const query =
    "n=Northern+Sui+Gas+Society+Jamia+Masjid&loc=31.45472%2C74.39781&c=f18i90s&m=h&i=10%2C20&e=f%3A-20es%3Bj%3A13%3A30%3Bd%3A05%3A55%3Ba%3A%2B0lah%3Bm%3A%2B0em%3Bi%3A%2B0li";
  const parsed = decodeMasjidQr(query)!;
  assert.equal(parsed.masjid.name, "Northern Sui Gas Society Jamia Masjid");
  assert.equal(parsed.events.length, 6);
});

test("13. A4 Portrait and A4 Landscape generate all 12 months and combined footer", () => {
  const parsed = decodeMasjidQr(
    "https://salarm.meafar.com/mc?n=A4%20Masjid&loc=31.45472,74.39781&c=kr&m=h&i=15&e=d:13:30;j:13:45;m:+0em"
  )!;

  const portrait = generateMasjidCardData(parsed.masjid, parsed.events, {
    format: "A4_PORTRAIT",
    year: 2026,
  });
  assert.equal(portrait.months.length, 12);
  assert.equal(portrait.months[0].monthName, "Jan");
  assert.equal(portrait.months[11].monthName, "Dec");
  assert.deepEqual(getVirtualDimensions("A4_PORTRAIT"), {
    width: 1000,
    height: 1414.2,
  });
  assert.equal(
    getCardFooterText(portrait),
    "Duhr at 1:30, Juma at 1:45\nMgrb at time, changes daily"
  );

  const landscape = generateMasjidCardData(parsed.masjid, parsed.events, {
    format: "A4_LANDSCAPE",
    year: 2026,
  });
  assert.equal(landscape.months.length, 12);
  assert.deepEqual(getVirtualDimensions("A4_LANDSCAPE"), {
    width: 1414.2,
    height: 1000,
  });
});

test("14. SVG rendering produces valid SVG for Card, A4 Portrait, and A4 Landscape", () => {
  const parsed = decodeMasjidQr(
    "https://salarm.meafar.com/mc?n=SVG%20Masjid&loc=31.45472,74.39781&c=kr&m=h&i=15&e=d:13:30"
  )!;
  const cardData = generateMasjidCardData(parsed.masjid, parsed.events, {
    format: "CARD",
    isFront: true,
    year: 2026,
  });
  const svg = renderMasjidCardToSvg(cardData, fallbackMeasureText);
  assert.ok(svg.startsWith("<svg "));
  assert.ok(svg.includes('viewBox="0 0 630.60 1000.00"'));
  assert.ok(svg.includes("SVG Masjid"));
  assert.ok(svg.includes("Duhr at 1:30"));
  assert.ok(svg.endsWith("</svg>"));

  const a4Land = generateMasjidCardData(parsed.masjid, parsed.events, {
    format: "A4_LANDSCAPE",
    year: 2026,
  });
  const a4Svg = renderMasjidCardToSvg(a4Land, fallbackMeasureText);
  assert.ok(a4Svg.includes('viewBox="0 0 1414.20 1000.00"'));
  assert.ok(a4Svg.includes("Jul"));
});

test("15. PDF builder produces valid PDF header, pages, and EOF marker", () => {
  const dummyJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
  const pdf = buildPdfFromJpegPages([
    {
      jpegBytes: dummyJpeg,
      widthPx: 100,
      heightPx: 150,
      pageWidthPt: 630.6,
      pageHeightPt: 1000,
    },
    {
      jpegBytes: dummyJpeg,
      widthPx: 100,
      heightPx: 150,
      pageWidthPt: 630.6,
      pageHeightPt: 1000,
    },
  ]);
  const text = new TextDecoder("latin1").decode(pdf);
  assert.ok(text.startsWith("%PDF-1.4\n"));
  assert.ok(text.includes("/Count 2"));
  assert.ok(text.includes("/Filter /DCTDecode"));
  assert.ok(text.trimEnd().endsWith("%%EOF"));
});
