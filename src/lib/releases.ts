export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.qwibbler.salarm";

export const GITHUB_OWNER = "qwibbler";
export const GITHUB_REPO = "Salarm";
export const GITHUB_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`;
export const GITHUB_RELEASES_URL = `${GITHUB_URL}/releases`;
export const GITHUB_README_URL = `${GITHUB_URL}/blob/main/README.md`;

export const GITHUB_LATEST_RELEASE_API = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;
export const GITHUB_RELEASES_API = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;

export interface GitHubReleaseAsset {
  id: number;
  name: string;
  size: number;
  browser_download_url: string;
  content_type?: string;
}

export interface GitHubRelease {
  id: number;
  tag_name: string;
  name: string | null;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  created_at: string;
  html_url: string;
  assets: GitHubReleaseAsset[];
}

export interface ParsedApkAsset {
  name: string;
  sizeBytes: number;
  formattedSize: string;
  downloadUrl: string;
}

export interface NormalizedRelease {
  id: number;
  tagName: string;
  name: string;
  publishedAt: string | null;
  formattedDate: string;
  body: string;
  htmlUrl: string;
  isPrerelease: boolean;
  apk: ParsedApkAsset | null;
}

export type ReleasesErrorCode = "rate_limit" | "network" | "api_error";

export type ReleasesFetchResult =
  | {
      ok: true;
      latest: NormalizedRelease | null;
      previous: NormalizedRelease[];
      fetchedAt: string;
    }
  | {
      ok: false;
      errorCode: ReleasesErrorCode;
      message: string;
    };

/**
 * Finds the first asset in a GitHub release whose filename ends with `.apk`.
 */
export function findApkAsset(
  assets: readonly GitHubReleaseAsset[] | null | undefined
): ParsedApkAsset | null {
  if (!assets || assets.length === 0) {
    return null;
  }

  const apkAsset = assets.find((asset) =>
    asset.name.trim().toLowerCase().endsWith(".apk")
  );

  if (!apkAsset || !apkAsset.browser_download_url) {
    return null;
  }

  return {
    name: apkAsset.name,
    sizeBytes: apkAsset.size,
    formattedSize: formatFileSize(apkAsset.size),
    downloadUrl: apkAsset.browser_download_url,
  };
}

/**
 * Formats a byte count into a human-readable megabyte string (e.g. "9.71 MB").
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "Unknown size";
  }

  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(2)} MB`;
}

/**
 * Formats an ISO 8601 publication timestamp into a human-readable UTC date.
 */
export function formatReleaseDate(isoDate: string | null | undefined): string {
  if (!isoDate) {
    return "Date unavailable";
  }

  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

/**
 * Converts a raw GitHub release object into a normalized display model.
 */
export function normalizeGitHubRelease(
  release: GitHubRelease
): NormalizedRelease {
  const effectiveDate = release.published_at ?? release.created_at;
  const trimmedName = release.name?.trim();

  return {
    id: release.id,
    tagName: release.tag_name,
    name: trimmedName && trimmedName.length > 0 ? trimmedName : release.tag_name,
    publishedAt: effectiveDate,
    formattedDate: formatReleaseDate(effectiveDate),
    body: release.body?.trim() ?? "",
    htmlUrl: release.html_url,
    isPrerelease: Boolean(release.prerelease),
    apk: findApkAsset(release.assets),
  };
}

/**
 * Selects the latest release and downloadable previous releases from GitHub API payloads.
 * - Draft releases are always excluded.
 * - If `/releases/latest` returned null (e.g. 404 when only pre-releases exist),
 *   falls back to the newest non-draft release (preferring one with an APK asset).
 * - Previous releases exclude the selected latest release and any release without an APK asset.
 */
export function selectLatestAndPreviousReleases(
  latestCandidate: GitHubRelease | null,
  allReleases: readonly GitHubRelease[]
): {
  latest: NormalizedRelease | null;
  previous: NormalizedRelease[];
} {
  const publishedReleases = allReleases
    .filter((release) => !release.draft)
    .map(normalizeGitHubRelease);

  let latest: NormalizedRelease | null = null;

  if (latestCandidate && !latestCandidate.draft) {
    latest = normalizeGitHubRelease(latestCandidate);
  } else if (publishedReleases.length > 0) {
    latest =
      publishedReleases.find((release) => release.apk !== null) ??
      publishedReleases[0];
  }

  if (!latest) {
    return { latest: null, previous: [] };
  }

  const previous = publishedReleases.filter(
    (release) =>
      release.id !== latest.id &&
      release.tagName !== latest.tagName &&
      release.apk !== null
  );

  return { latest, previous };
}
