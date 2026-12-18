import type { Metadata } from "next";
import { Suspense } from "react";
import { ExternalLink, Smartphone } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import {
  ReleasesLoadingSkeleton,
  ReleasesSection,
} from "@/components/ReleasesSection";
import { GITHUB_README_URL, PLAY_STORE_URL } from "@/lib/releases";

export const metadata: Metadata = {
  title: "Download & Releases",
  description:
    "Download Salarm for Android, view release notes, changelogs, and check release history.",
};

export default function DownloadPage() {
  return (
    <div className="flex flex-col">
      <PageHero
        badgeIcon={<Smartphone className="h-3.5 w-3.5" aria-hidden="true" />}
        badgeLabel="Android Only"
        title="Download Salarm"
        description="Get the latest Android APK release, review changelogs, and browse previous versions."
      />

      <div className="mx-auto w-full max-w-4xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Primary Play Store CTA */}
        <section
          aria-labelledby="play-store-heading"
          className="relative overflow-hidden rounded-3xl border-2 border-[#ffcc00]/70 bg-gradient-to-br from-[#22002b] via-[#2d0538] to-[#3a0a47] p-6 text-white shadow-lg sm:p-8"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffcc00]/40 bg-[#ffcc00]/15 px-3 py-1 text-xs font-semibold tracking-wide text-[#ffcc00] uppercase">
                Official Release
              </span>
              <h2
                id="play-store-heading"
                className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                Get Salarm on Google Play
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                The easiest way to install Salarm and receive automatic updates.
                You can also download the APK directly below or follow
                development on{" "}
                <a
                  href={GITHUB_README_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#ffcc00] underline decoration-[#ffcc00]/60 decoration-2 underline-offset-2 transition-colors hover:text-[#ffe066]"
                >
                  GitHub
                </a>
                .
              </p>
            </div>

            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full bg-[#ffcc00] px-6 py-3.5 text-base font-bold text-[#22002b] shadow-md transition-all hover:bg-[#ffd633] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffcc00]"
            >
              <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z" />
              </svg>
              <span>Download on Google Play</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Live GitHub Releases */}
        <Suspense fallback={<ReleasesLoadingSkeleton />}>
          <ReleasesSection />
        </Suspense>
      </div>
    </div>
  );
}
