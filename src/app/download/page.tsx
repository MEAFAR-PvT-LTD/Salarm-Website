import type { Metadata } from "next";
import { Suspense } from "react";
import { Info, Smartphone } from "lucide-react";
import {
  ReleasesLoadingSkeleton,
  ReleasesSection,
} from "@/components/ReleasesSection";
import { GITHUB_README_URL } from "@/lib/releases";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.qwibbler.salarm";

export const metadata: Metadata = {
  title: "Download & Releases",
  description:
    "Download Salarm for Android, view release notes, changelogs, and check release history.",
};

export default function DownloadPage() {
  return (
    <div className="flex flex-col">
      {/* Header */}
      <section className="relative overflow-hidden bg-[#22002b] py-16 text-white sm:py-20">
        <div
          aria-hidden="true"
          className="bg-subtle-lattice pointer-events-none absolute inset-0 opacity-50"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#ffcc00]/30 bg-[#ffcc00]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#ffcc00]">
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Android Only</span>
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Download Salarm
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
            Get the latest Android APK release, review changelogs, and browse
            previous versions.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-4xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Play Store Link */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#ffcc00]/50 bg-[#ffcc00]/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-[#22002b]"
              aria-hidden="true"
            />
            <div className="text-sm leading-relaxed text-[#1b0a22]">
              <p className="font-bold text-[#22002b]">
                Google Play Store
              </p>
              <p className="mt-1 text-[#5a4663]">
                Install Salarm from Google Play, or download the latest APK
                directly below or follow development on{" "}
                <a
                  href={GITHUB_README_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#22002b] underline decoration-[#ffcc00] decoration-2 underline-offset-2 hover:text-[#430a52]"
                >
                  GitHub
                </a>
                .
              </p>
            </div>
          </div>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#22002b] px-5 py-2.5 text-sm font-bold text-[#ffcc00] shadow-xs transition-all hover:bg-[#3a0a47]"
          >
            <span>Get it on Google Play</span>
          </a>
        </div>

        {/* Live GitHub Releases */}
        <Suspense fallback={<ReleasesLoadingSkeleton />}>
          <ReleasesSection />
        </Suspense>
      </div>
    </div>
  );
}
