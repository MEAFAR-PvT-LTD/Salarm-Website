import type { Metadata } from "next";
import {
  AlertCircle,
  Calendar,
  Download,
  ExternalLink,
  History,
  Info,
  Package,
  Smartphone,
} from "lucide-react";
import { GITHUB_README_URL, GITHUB_URL, RELEASES } from "@/lib/releases";

export const metadata: Metadata = {
  title: "Download & Releases",
  description:
    "Download Salarm for Android, view release notes, changelogs, and check Android compatibility.",
};

export default function DownloadPage() {
  const latestRelease = RELEASES.find((r) => r.isLatest) ?? RELEASES[0];
  const previousReleases = RELEASES.filter((r) => r !== latestRelease);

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
            Get the latest Android APK release, review changelogs, and track
            upcoming updates.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-4xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Play Store Status Notice */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#ffcc00]/50 bg-[#ffcc00]/10 p-5 sm:flex-row sm:items-start">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-[#22002b]"
            aria-hidden="true"
          />
          <div className="text-sm leading-relaxed text-[#1b0a22]">
            <p className="font-bold text-[#22002b]">
              Google Play Store Status: In Testing
            </p>
            <p className="mt-1 text-[#5a4663]">
              The Play Store release is currently in testing. In the meantime,
              you can check release updates here or follow development on{" "}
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

        {/* Latest Release Card */}
        <section
          aria-labelledby="latest-release-heading"
          className="overflow-hidden rounded-3xl border border-[#e7dce9] bg-white shadow-sm"
        >
          <div className="border-b border-[#e7dce9] bg-[#22002b] px-6 py-6 text-white sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-[#ffcc00] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#22002b]">
                  Latest Release
                </span>
                {latestRelease.isPlaceholder && (
                  <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                    Placeholder Data
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-white/75">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{latestRelease.releaseDate}</span>
              </div>
            </div>

            <h2
              id="latest-release-heading"
              className="mt-4 text-2xl font-bold text-white sm:text-3xl"
            >
              {latestRelease.version}
            </h2>
            <p className="mt-1 text-sm text-white/75">{latestRelease.title}</p>
          </div>

          <div className="p-6 sm:p-8">
            {/* Actions & Compatibility */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                {latestRelease.isPlaceholder ? (
                  <span
                    aria-disabled="true"
                    className="inline-flex cursor-not-allowed items-center gap-2.5 rounded-full bg-[#22002b]/15 px-6 py-3 text-sm font-bold text-[#22002b]/65"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download APK (Link Pending)</span>
                  </span>
                ) : (
                  <a
                    href={latestRelease.apkUrl}
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#ffcc00] px-6 py-3 text-sm font-bold text-[#22002b] shadow-sm transition-all hover:bg-[#ffd633]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download APK</span>
                  </a>
                )}

                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#e7dce9] bg-[#faf8fb] px-5 py-3 text-sm font-semibold text-[#22002b] transition-colors hover:border-[#22002b]/30 hover:bg-[#f3edf6]"
                >
                  <span>GitHub Releases</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="inline-flex items-center gap-2 rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3.5 py-2 text-xs font-medium text-[#5a4663]">
                <Package className="h-4 w-4 text-[#430a52]" aria-hidden="true" />
                <span>{latestRelease.androidMinSdk}</span>
              </div>
            </div>

            {latestRelease.isPlaceholder && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#e7dce9] bg-[#faf8fb] p-4 text-xs text-[#5a4663]">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#430a52]"
                  aria-hidden="true"
                />
                <p>
                  Version number, release date, APK link, and minimum Android
                  SDK details are placeholders and will be updated once the
                  public APK is published.
                </p>
              </div>
            )}

            {/* Changelog */}
            <div className="mt-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#22002b]">
                Changelog
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#5a4663]">
                {latestRelease.changelog.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22002b]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Previous Releases */}
        {previousReleases.length > 0 && (
          <section aria-labelledby="previous-releases-heading">
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 text-[#22002b]" aria-hidden="true" />
              <h2
                id="previous-releases-heading"
                className="text-xl font-bold text-[#22002b]"
              >
                Previous Releases
              </h2>
            </div>

            <div className="mt-4 space-y-4">
              {previousReleases.map((release) => (
                <article
                  key={release.version}
                  className="rounded-2xl border border-[#e7dce9] bg-white p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-[#22002b]">
                        {release.version}
                      </h3>
                      <p className="text-sm text-[#5a4663]">{release.title}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#5a4663]">
                      <span>{release.releaseDate}</span>
                      <span className="rounded-full bg-[#faf8fb] px-2.5 py-1 font-medium text-[#22002b]">
                        {release.androidMinSdk}
                      </span>
                    </div>
                  </div>
                  <ul className="mt-4 space-y-1.5 text-sm text-[#5a4663]">
                    {release.changelog.map((entry) => (
                      <li key={entry} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#430a52]/50"
                        />
                        <span>{entry}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
