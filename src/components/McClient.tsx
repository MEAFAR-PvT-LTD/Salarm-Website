"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  QrCode,
  Smartphone,
} from "lucide-react";
import { MasjidCard } from "@/components/masjid/MasjidCard";
import {
  SAMPLE_MC_QUERY,
  buildSalarmDeepLink,
} from "@/lib/mc";
import { SCHEME_PREFIX, decodeMasjidQr } from "@/lib/masjid/qr-codec";
import { resolveMasjidTimezone } from "@/lib/masjid/prayer-times";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.qwibbler.salarm";

export function McClient() {
  const searchParams = useSearchParams();
  const rawQuery = searchParams.toString();
  const hasAnyParam = rawQuery.trim().length > 0;
  const parsed = hasAnyParam ? decodeMasjidQr(rawQuery) : null;
  const deepLink = buildSalarmDeepLink(rawQuery);
  const qrQuery = rawQuery.replace(/\+/g, "%20");
  const canonicalQrUrl = qrQuery ? `${SCHEME_PREFIX}${qrQuery}` : "Salarm";
  const playStoreUrl = qrQuery
    ? `${PLAY_STORE_URL}&referrer=${encodeURIComponent(canonicalQrUrl)}`
    : PLAY_STORE_URL;

  if (!hasAnyParam) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="overflow-hidden rounded-3xl border border-[#e7dce9] bg-white p-6 shadow-sm sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#22002b]/15 bg-[#faf8fb] px-3 py-1 text-xs font-semibold text-[#22002b]">
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Salarm Masjid Card</span>
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#22002b]">
            No masjid configuration found
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5a4663]">
            This page displays a masjid&apos;s prayer timetable card when you
            scan its Salarm QR code. Scan a masjid QR code to view its timetable
            in your browser, or preview a sample card below.
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/masjid"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ffcc00] px-6 py-3 text-sm font-bold text-[#22002b] shadow-xs transition-all hover:bg-[#ffd633]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create a Masjid</span>
            </Link>
            <Link
              href={`/mc${SAMPLE_MC_QUERY}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#22002b]/20 bg-[#faf8fb] px-6 py-3 text-sm font-bold text-[#22002b] transition-all hover:bg-[#f3edf6]"
            >
              <span>Preview Sample Masjid Card</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#22002b]/20 bg-[#faf8fb] px-6 py-3 text-sm font-bold text-[#22002b] transition-all hover:bg-[#f3edf6]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Salarm for Android</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!parsed || !parsed.hasValidLocation) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="overflow-hidden rounded-3xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <div>
              <h1 className="text-xl font-extrabold text-[#22002b]">
                Incomplete or invalid masjid QR code
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5a4663]">
                This link does not contain valid location coordinates (
                <code className="font-mono text-xs">loc=lat,lng</code>), so the
                prayer timetable card cannot be calculated.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={deepLink}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ffcc00] px-6 py-3 text-sm font-bold text-[#22002b] shadow-xs transition-all hover:bg-[#ffd633]"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Open in Salarm App</span>
            </a>
            <Link
              href={`/mc${SAMPLE_MC_QUERY}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#22002b]/20 bg-[#faf8fb] px-6 py-3 text-sm font-bold text-[#22002b] transition-all hover:bg-[#f3edf6]"
            >
              <span>Preview Sample Masjid Card</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const resolvedTz = resolveMasjidTimezone(parsed.masjid);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-col items-center gap-6">
        <MasjidCard
          masjid={parsed.masjid}
          events={parsed.events}
          qrContent={canonicalQrUrl}
        />

        {parsed.warnings.length > 0 && (
          <div className="w-full max-w-[440px] rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <p className="font-semibold">Notice</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {parsed.warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="w-full max-w-[440px] rounded-2xl border border-[#e7dce9] bg-white p-5 shadow-xs">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <a
              href={deepLink}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#ffcc00] px-5 py-2.5 text-sm font-bold text-[#22002b] shadow-xs transition-all hover:bg-[#ffd633]"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Open in Salarm</span>
            </a>
            <a
              href={playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#22002b]/20 bg-[#faf8fb] px-5 py-2.5 text-sm font-bold text-[#22002b] transition-all hover:bg-[#f3edf6]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Get Android App</span>
            </a>
          </div>
          <Link
            href={`/masjid?${rawQuery}`}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#22002b]/20 bg-[#faf8fb] px-5 py-2.5 text-sm font-bold text-[#22002b] transition-all hover:bg-[#f3edf6]"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Edit the masjid</span>
          </Link>
          <p className="mt-3 text-center text-[11px] text-[#5a4663]">
            Timezone: <span className="font-mono">{resolvedTz}</span> &middot;{" "}
            {parsed.masjid.latitude.toFixed(4)},{" "}
            {parsed.masjid.longitude.toFixed(4)}
          </p>
        </div>
      </div>
    </div>
  );
}
