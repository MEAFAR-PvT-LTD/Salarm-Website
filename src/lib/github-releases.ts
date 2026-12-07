import { cacheLife } from "next/cache";
import {
  GITHUB_LATEST_RELEASE_API,
  GITHUB_RELEASES_API,
  type GitHubRelease,
  type ReleasesErrorCode,
  type ReleasesFetchResult,
  selectLatestAndPreviousReleases,
} from "./releases";

class GitHubApiError extends Error {
  readonly code: ReleasesErrorCode;

  constructor(code: ReleasesErrorCode, message: string) {
    super(message);
    this.name = "GitHubApiError";
    this.code = code;
  }
}

const GITHUB_HEADERS: HeadersInit = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "Salarm-Website",
};

function classifyHttpError(response: Response): GitHubApiError {
  const remaining = response.headers.get("x-ratelimit-remaining");
  if (
    response.status === 429 ||
    (response.status === 403 && remaining === "0")
  ) {
    return new GitHubApiError(
      "rate_limit",
      "GitHub API rate limit exceeded. Please try again in a few minutes or view releases directly on GitHub."
    );
  }

  return new GitHubApiError(
    "api_error",
    `GitHub API returned an unexpected status (${response.status}).`
  );
}

async function fetchLatestReleaseRaw(): Promise<GitHubRelease | null> {
  const response = await fetch(GITHUB_LATEST_RELEASE_API, {
    headers: GITHUB_HEADERS,
  });

  // GitHub returns 404 when no non-prerelease release has been published yet.
  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw classifyHttpError(response);
  }

  return (await response.json()) as GitHubRelease;
}

async function fetchAllReleasesRaw(): Promise<GitHubRelease[]> {
  const response = await fetch(GITHUB_RELEASES_API, {
    headers: GITHUB_HEADERS,
  });

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw classifyHttpError(response);
  }

  const data = await response.json();
  return Array.isArray(data) ? (data as GitHubRelease[]) : [];
}

/**
 * Cached server-side fetch of Salarm GitHub releases.
 * Revalidates periodically in the background (10 min) so new releases appear automatically
 * without hitting GitHub on every page load.
 */
async function fetchGitHubReleasesCached(): Promise<{
  latest: ReturnType<typeof selectLatestAndPreviousReleases>["latest"];
  previous: ReturnType<typeof selectLatestAndPreviousReleases>["previous"];
  fetchedAt: string;
}> {
  "use cache";
  cacheLife({
    stale: 300,
    revalidate: 600,
    expire: 3600,
  });

  const [latestCandidate, allReleases] = await Promise.all([
    fetchLatestReleaseRaw(),
    fetchAllReleasesRaw(),
  ]);

  const { latest, previous } = selectLatestAndPreviousReleases(
    latestCandidate,
    allReleases
  );

  return {
    latest,
    previous,
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * Fetches Salarm releases from GitHub with caching and graceful error handling.
 * Errors are not cached so transient network/rate-limit issues recover on the next request.
 */
export async function getSalarmReleases(): Promise<ReleasesFetchResult> {
  try {
    const data = await fetchGitHubReleasesCached();
    return {
      ok: true,
      latest: data.latest,
      previous: data.previous,
      fetchedAt: data.fetchedAt,
    };
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return {
        ok: false,
        errorCode: error.code,
        message: error.message,
      };
    }

    return {
      ok: false,
      errorCode: "network",
      message:
        "Unable to reach GitHub right now. Please check your connection or view releases directly on GitHub.",
    };
  }
}
