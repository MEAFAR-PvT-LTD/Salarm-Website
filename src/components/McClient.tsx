"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  Download,
  ExternalLink,
  MapPin,
  QrCode,
  Smartphone,
} from "lucide-react";
import {
  SAMPLE_MC_QUERY,
  buildSalarmDeepLink,
  parseMasjidConfigParams,
} from "@/lib/mc";

export function McClient() {
  const searchParams = useSearchParams();
  const parsed = parseMasjidConfigParams(searchParams);
  const deepLink = buildSalarmDeepLink(parsed.rawQueryString);

  const displayName =
    parsed.name ??
    (parsed.hasConfig ? "Masjid Salarm Configuration" : "Salarm QR Configuration");

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      {/* Main Card */}
      <div className="overflow-hidden rounded-3xl border border-[#e7dce9] bg-white shadow-lg shadow-[#22002b]/8">
        {/* Card Header */}
        <div className="relative overflow-hidden bg-[#22002b] px-6 py-8 text-white sm:px-8">
          <div
            aria-hidden="true"
            className="bg-subtle-lattice pointer-events-none absolute inset-0 opacity-50"
          />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ffcc00]/30 bg-[#ffcc00]/10 px-3 py-1 text-xs font-semibold text-[#ffcc00]">
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Salarm Mosque QR Configuration</span>
            </div>

            <div className="mt-5 flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#ffcc00] text-[#22002b]">
                <Building2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {displayName}
                </h1>
                {parsed.location && (
                  <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-[#ffcc00] sm:text-sm">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{parsed.location.formatted}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Missing or invalid parameter notices */}
          {!parsed.hasAnyParam && (
            <div className="rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-5 text-sm text-[#5a4663]">
              <p className="font-semibold text-[#22002b]">
                No mosque configuration parameters detected in this URL.
              </p>
              <p className="mt-1.5 leading-relaxed">
                This page is designed to open when you scan a Salarm QR code at
                a mosque or on a printed timesheet. You can still download
                Salarm below or preview an example configuration.
              </p>
              <Link
                href={`/mc${SAMPLE_MC_QUERY}`}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#22002b] underline decoration-[#ffcc00] decoration-2 underline-offset-4 hover:text-[#430a52]"
              >
                <span>Preview sample mosque configuration</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}

          {parsed.invalidLocationRaw && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Invalid coordinate format received
                </p>
                <p className="mt-0.5 text-amber-800">
                  The <code className="font-mono">loc</code> parameter (
                  <code className="font-mono">{parsed.invalidLocationRaw}</code>
                  ) could not be parsed as valid latitude/longitude coordinates.
                  All raw parameters are still preserved in the app link below.
                </p>
              </div>
            </div>
          )}

          {/* Explanation */}
          <p className="text-sm leading-relaxed text-[#5a4663] sm:text-base">
            This QR code is associated with a{" "}
            <strong className="font-semibold text-[#22002b]">Salarm</strong>{" "}
            configuration. Opening it in the Salarm Android app imports the
            mosque&apos;s location and schedule settings directly.
          </p>

          {/* Primary Actions */}
          <div className="flex flex-col gap-3">
            {parsed.hasAnyParam && (
              <a
                href={deepLink}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#ffcc00] px-6 py-3.5 text-base font-bold text-[#22002b] shadow-sm transition-all hover:bg-[#ffd633] active:scale-[0.99]"
              >
                <Smartphone className="h-5 w-5" aria-hidden="true" />
                <span>Open in Salarm App</span>
              </a>
            )}

            <Link
              href="/download"
              className={`inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-base font-bold transition-all active:scale-[0.99] ${
                parsed.hasAnyParam
                  ? "border border-[#22002b]/20 bg-[#faf8fb] text-[#22002b] hover:bg-[#f3edf6]"
                  : "bg-[#ffcc00] text-[#22002b] shadow-sm hover:bg-[#ffd633]"
              }`}
            >
              <Download className="h-5 w-5" aria-hidden="true" />
              <span>Download Salarm for Android</span>
            </Link>
          </div>

          <p className="text-center text-xs text-[#5a4663]">
            Salarm is currently available on Android only. If the app does not
            open automatically, install Salarm first and scan the QR code again.
          </p>

          {/* Coordinates + Raw Parameters Summary */}
          {parsed.hasAnyParam && (
            <div className="rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#22002b]">
                Detected Configuration Details
              </h2>

              <dl className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
                {parsed.name && (
                  <div className="rounded-xl bg-white p-3 ring-1 ring-[#e7dce9]">
                    <dt className="font-medium text-[#5a4663]">
                      Name (<code className="font-mono">n</code>)
                    </dt>
                    <dd className="mt-1 font-semibold text-[#22002b]">
                      {parsed.name}
                    </dd>
                  </div>
                )}

                {parsed.location && (
                  <div className="rounded-xl bg-white p-3 ring-1 ring-[#e7dce9]">
                    <dt className="font-medium text-[#5a4663]">
                      Coordinates (<code className="font-mono">loc</code>)
                    </dt>
                    <dd className="mt-1 font-mono font-semibold text-[#22002b]">
                      {parsed.location.formatted}
                    </dd>
                  </div>
                )}

                {parsed.configId && (
                  <div className="rounded-xl bg-white p-3 ring-1 ring-[#e7dce9]">
                    <dt className="font-medium text-[#5a4663]">
                      Config ID (<code className="font-mono">c</code>)
                    </dt>
                    <dd className="mt-1 font-mono text-[#22002b]">
                      {parsed.configId}
                    </dd>
                  </div>
                )}

                {parsed.mode && (
                  <div className="rounded-xl bg-white p-3 ring-1 ring-[#e7dce9]">
                    <dt className="font-medium text-[#5a4663]">
                      Mode (<code className="font-mono">m</code>)
                    </dt>
                    <dd className="mt-1 font-mono text-[#22002b]">
                      {parsed.mode}
                    </dd>
                  </div>
                )}

                {parsed.info && (
                  <div className="rounded-xl bg-white p-3 ring-1 ring-[#e7dce9]">
                    <dt className="font-medium text-[#5a4663]">
                      Additional (<code className="font-mono">i</code>)
                    </dt>
                    <dd className="mt-1 font-mono text-[#22002b]">
                      {parsed.info}
                    </dd>
                  </div>
                )}

                {parsed.encodedSettings && (
                  <div className="rounded-xl bg-white p-3 ring-1 ring-[#e7dce9] sm:col-span-2">
                    <dt className="font-medium text-[#5a4663]">
                      Encoded Settings (<code className="font-mono">e</code>)
                    </dt>
                    <dd className="mt-1 break-all font-mono text-[#22002b]">
                      {parsed.encodedSettings}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
