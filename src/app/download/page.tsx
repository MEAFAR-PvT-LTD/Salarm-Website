import type { Metadata } from "next";
import { Suspense } from "react";
import { Info, Smartphone } from "lucide-react";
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
        {/* Play Store Link */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#ffcc00]/50 bg-[#ffcc00]/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-[#22002b]"
              aria-hidden="true"
            />
            <div className="text-sm leading-relaxed text-[#1b0a22]">
              <p className="font-bold text-[#22002b]">Google Play Store</p>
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
