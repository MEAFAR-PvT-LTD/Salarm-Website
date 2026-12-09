"use client";

import type { ReactNode } from "react";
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
import { ActionLink, Tag } from "@/components/UiPrimitives";
import { SAMPLE_MC_QUERY, buildSalarmDeepLink } from "@/lib/mc";
import { SCHEME_PREFIX, decodeMasjidQr } from "@/lib/masjid/qr-codec";
import { resolveMasjidTimezone } from "@/lib/masjid/prayer-times";
import { PLAY_STORE_URL } from "@/lib/releases";

function McStatusCard({
  borderClassName = "border-[#e7dce9]",
  children,
}: {
  borderClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6 sm:py-16">
      <div
        className={`overflow-hidden rounded-3xl border ${borderClassName} bg-white p-6 shadow-sm sm:p-8`}
      >
        {children}
      </div>
    </div>
  );
}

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
      <McStatusCard>
        <Tag
          variant="outline"
          className="border-[#22002b]/15 bg-[#faf8fb] px-3 py-1 text-xs"
        >
          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Salarm Masjid Card</span>
        </Tag>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#22002b]">
          No masjid configuration found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5a4663]">
          This page displays a masjid&apos;s prayer timetable card when you scan
          its Salarm QR code. Scan a masjid QR code to view its timetable in
          your browser, or preview a sample card below.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <ActionLink href="/masjid" variant="primary" className="w-full px-6">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create a Masjid</span>
          </ActionLink>
          <ActionLink
            href={`/mc${SAMPLE_MC_QUERY}`}
            variant="secondarySubtle"
            className="w-full"
          >
            <span>Preview Sample Masjid Card</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </ActionLink>
          <ActionLink
            href={playStoreUrl}
            external
            variant="secondarySubtle"
            className="w-full"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Salarm for Android</span>
          </ActionLink>
        </div>
      </McStatusCard>
    );
  }

  if (!parsed || !parsed.hasValidLocation) {
    return (
      <McStatusCard borderClassName="border-amber-200">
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
          <ActionLink href={deepLink} variant="primary" className="w-full px-6">
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            <span>Open in Salarm App</span>
          </ActionLink>
          <ActionLink
            href={`/mc${SAMPLE_MC_QUERY}`}
            variant="secondarySubtle"
            className="w-full"
          >
            <span>Preview Sample Masjid Card</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </ActionLink>
        </div>
      </McStatusCard>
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
            <ActionLink
              href={deepLink}
              variant="primary"
              className="flex-1 px-5 py-2.5"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Open in Salarm</span>
            </ActionLink>
            <ActionLink
              href={playStoreUrl}
              external
              variant="secondarySubtle"
              className="flex-1 px-5 py-2.5"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Get Android App</span>
            </ActionLink>
          </div>
          <ActionLink
            href={`/masjid?${rawQuery}`}
            variant="secondarySubtle"
            className="mt-2.5 w-full px-5 py-2.5"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Edit the masjid</span>
          </ActionLink>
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
