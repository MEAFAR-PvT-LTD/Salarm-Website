import {
  AlertCircle,
  Calendar,
  Download,
  ExternalLink,
  HardDrive,
  History,
  Package,
} from "lucide-react";
import { getSalarmReleases } from "@/lib/github-releases";
import { GITHUB_RELEASES_URL } from "@/lib/releases";
import { ReleaseNotes } from "./ReleaseNotes";

export function ReleasesLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading GitHub releases"
      className="space-y-10"
    >
      {/* Latest Release Skeleton */}
      <div className="overflow-hidden rounded-3xl border border-[#e7dce9] bg-white shadow-sm">
        <div className="border-b border-[#e7dce9] bg-[#22002b] px-6 py-6 sm:px-8">
          <div className="flex items-center justify-between gap-3">
            <div className="h-6 w-32 animate-pulse rounded-full bg-white/20" />
            <div className="h-4 w-24 animate-pulse rounded bg-white/15" />
          </div>
          <div className="mt-4 h-8 w-44 animate-pulse rounded bg-white/20" />
          <div className="mt-2 h-4 w-56 animate-pulse rounded bg-white/15" />
        </div>
        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <div className="h-11 w-40 animate-pulse rounded-full bg-[#f3edf6]" />
            <div className="h-11 w-40 animate-pulse rounded-full bg-[#f3edf6]" />
            <div className="h-9 w-28 animate-pulse rounded-xl bg-[#f3edf6]" />
          </div>
          <div className="space-y-2.5">
            <div className="h-4 w-24 animate-pulse rounded bg-[#f3edf6]" />
            <div className="h-4 w-full animate-pulse rounded bg-[#f3edf6]" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-[#f3edf6]" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-[#f3edf6]" />
          </div>
        </div>
      </div>

      {/* Previous Releases Skeleton */}
      <div className="space-y-4">
        <div className="h-6 w-44 animate-pulse rounded bg-[#f3edf6]" />
        <div className="rounded-2xl border border-[#e7dce9] bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="h-6 w-36 animate-pulse rounded bg-[#f3edf6]" />
            <div className="h-5 w-24 animate-pulse rounded bg-[#f3edf6]" />
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-4 w-full animate-pulse rounded bg-[#f3edf6]" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-[#f3edf6]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export async function ReleasesSection() {
  const result = await getSalarmReleases();

  if (!result.ok) {
    return (
      <section
        aria-labelledby="releases-error-heading"
        className="rounded-3xl border border-[#e7dce9] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f3edf6] text-[#430a52]">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2
              id="releases-error-heading"
              className="text-lg font-bold text-[#22002b]"
            >
              {result.errorCode === "rate_limit"
                ? "GitHub API Rate Limit Reached"
                : "Unable to Load Releases"}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5a4663]">
              {result.message}
            </p>
            <div className="mt-5">
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#22002b] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#430a52]"
              >
                <span>View Releases on GitHub</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!result.latest) {
    return (
      <section
        aria-labelledby="no-releases-heading"
        className="rounded-3xl border border-[#e7dce9] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f3edf6] text-[#430a52]">
            <Package className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2
              id="no-releases-heading"
              className="text-lg font-bold text-[#22002b]"
            >
              No Published Releases Yet
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5a4663]">
              There are no published APK releases available on GitHub at the
              moment. Check back soon or follow progress on GitHub.
            </p>
            <div className="mt-5">
              <a
                href={GITHUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#e7dce9] bg-[#faf8fb] px-5 py-2.5 text-sm font-semibold text-[#22002b] transition-colors hover:border-[#22002b]/30 hover:bg-[#f3edf6]"
              >
                <span>GitHub Releases</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const { latest, previous } = result;
  const showSubtitle = latest.name !== latest.tagName;

  return (
    <div className="space-y-10">
      {/* Latest Release Card */}
      <section
        aria-labelledby="latest-release-heading"
        className="overflow-hidden rounded-3xl border border-[#e7dce9] bg-white shadow-sm"
      >
        <div className="border-b border-[#e7dce9] bg-[#22002b] px-6 py-6 text-white sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-[#ffcc00] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#22002b]">
                Latest Release
              </span>
              {latest.isPrerelease && (
                <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                  Pre-release
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-white/75">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <time dateTime={latest.publishedAt ?? undefined}>
                {latest.formattedDate}
              </time>
            </div>
          </div>

          <h2
            id="latest-release-heading"
            className="mt-4 text-2xl font-bold text-white sm:text-3xl"
          >
            {latest.tagName}
          </h2>
          {showSubtitle && (
            <p className="mt-1 text-sm text-white/75">{latest.name}</p>
          )}
        </div>

        <div className="p-6 sm:p-8">
          {/* Actions & APK Info */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              {latest.apk ? (
                <a
                  href={latest.apk.downloadUrl}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#ffcc00] px-6 py-3 text-sm font-bold text-[#22002b] shadow-sm transition-all hover:bg-[#ffd633]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download APK</span>
                </a>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex cursor-not-allowed items-center gap-2.5 rounded-full bg-[#22002b]/10 px-6 py-3 text-sm font-bold text-[#22002b]/60"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>No APK Available</span>
                </span>
              )}

              <a
                href={latest.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#e7dce9] bg-[#faf8fb] px-5 py-3 text-sm font-semibold text-[#22002b] transition-colors hover:border-[#22002b]/30 hover:bg-[#f3edf6]"
              >
                <span>GitHub Release</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            {latest.apk && (
              <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#e7dce9] bg-[#faf8fb] px-3.5 py-2 text-xs font-medium text-[#5a4663] sm:self-auto">
                <HardDrive
                  className="h-4 w-4 shrink-0 text-[#430a52]"
                  aria-hidden="true"
                />
                <span className="font-semibold text-[#22002b]">
                  {latest.apk.formattedSize}
                </span>
                <span aria-hidden="true" className="text-[#e7dce9]">
                  •
                </span>
                <span className="truncate max-w-[200px] sm:max-w-xs" title={latest.apk.name}>
                  {latest.apk.name}
                </span>
              </div>
            )}
          </div>

          {!latest.apk && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#e7dce9] bg-[#faf8fb] p-4 text-xs text-[#5a4663]">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#430a52]"
                aria-hidden="true"
              />
              <p>
                No APK file is attached to this release yet. You can check the
                GitHub release page or download a previous APK release below.
              </p>
            </div>
          )}

          {/* Release Notes / Changelog */}
          <div className="mt-8">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#22002b]">
              Release Notes
            </h3>
            <ReleaseNotes body={latest.body} />
          </div>
        </div>
      </section>

      {/* Release History (Previous Releases) */}
      {previous.length > 0 && (
        <section aria-labelledby="previous-releases-heading">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <History
                className="h-5 w-5 text-[#22002b]"
                aria-hidden="true"
              />
              <h2
                id="previous-releases-heading"
                className="text-xl font-bold text-[#22002b]"
              >
                Release History
              </h2>
            </div>
            <a
              href={GITHUB_RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#430a52] hover:text-[#22002b]"
            >
              <span>All on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-4 space-y-4">
            {previous.map((release) => {
              const showPrevSubtitle = release.name !== release.tagName;
              return (
                <article
                  key={release.id}
                  className="rounded-2xl border border-[#e7dce9] bg-white p-6 transition-colors hover:border-[#22002b]/25"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-[#22002b]">
                          {release.tagName}
                        </h3>
                        {release.isPrerelease && (
                          <span className="rounded-full bg-[#f3edf6] px-2.5 py-0.5 text-xs font-medium text-[#430a52]">
                            Pre-release
                          </span>
                        )}
                      </div>
                      {showPrevSubtitle && (
                        <p className="mt-0.5 text-sm text-[#5a4663]">
                          {release.name}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#5a4663]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <time dateTime={release.publishedAt ?? undefined}>
                          {release.formattedDate}
                        </time>
                      </span>
                      {release.apk && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#faf8fb] px-2.5 py-1 font-medium text-[#22002b] border border-[#e7dce9]">
                          <HardDrive className="h-3 w-3 text-[#430a52]" aria-hidden="true" />
                          <span>{release.apk.formattedSize}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <ReleaseNotes body={release.body} compact />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#e7dce9]/70 pt-4">
                    {release.apk && (
                      <a
                        href={release.apk.downloadUrl}
                        className="inline-flex items-center gap-2 rounded-full bg-[#22002b] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#430a52]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download APK</span>
                      </a>
                    )}
                    <a
                      href={release.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#e7dce9] bg-[#faf8fb] px-4 py-2 text-xs font-semibold text-[#22002b] transition-colors hover:border-[#22002b]/30 hover:bg-[#f3edf6]"
                    >
                      <span>GitHub Release</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
