import test from "node:test";
import assert from "node:assert/strict";
import {
  findApkAsset,
  formatFileSize,
  formatReleaseDate,
  selectLatestAndPreviousReleases,
  type GitHubRelease,
} from "../releases";

function makeRelease(overrides: Partial<GitHubRelease> = {}): GitHubRelease {
  return {
    id: 1,
    tag_name: "v1.0.0",
    name: "Release v1.0.0",
    body: "- Initial release",
    draft: false,
    prerelease: false,
    published_at: "2026-11-30T06:02:47Z",
    created_at: "2026-11-30T06:00:00Z",
    html_url: "https://github.com/qwibbler/Salarm/releases/tag/v1.0.0",
    assets: [
      {
        id: 100,
        name: "Salarm_v1.0.0-release.apk",
        size: 10485760,
        browser_download_url:
          "https://github.com/qwibbler/Salarm/releases/download/v1.0.0/Salarm_v1.0.0-release.apk",
      },
    ],
    ...overrides,
  };
}

test("formatFileSize formats bytes into MB", () => {
  assert.equal(formatFileSize(10 * 1024 * 1024), "10.00 MB");
  assert.equal(formatFileSize(10182698), "9.71 MB");
  assert.equal(formatFileSize(-1), "Unknown size");
});

test("formatReleaseDate formats ISO timestamps into readable UTC dates", () => {
  assert.equal(formatReleaseDate("2026-11-30T06:02:47Z"), "Nov 30, 2026");
  assert.equal(formatReleaseDate(null), "Date unavailable");
  assert.equal(formatReleaseDate("invalid-date"), "Date unavailable");
});

test("findApkAsset identifies .apk files case-insensitively", () => {
  const apk = findApkAsset([
    {
      id: 1,
      name: "checksums.txt",
      size: 128,
      browser_download_url: "https://example.com/checksums.txt",
    },
    {
      id: 2,
      name: "Salarm_v0.3.0.APK",
      size: 10182698,
      browser_download_url: "https://example.com/Salarm_v0.3.0.APK",
    },
  ]);

  assert.ok(apk);
  assert.equal(apk.name, "Salarm_v0.3.0.APK");
  assert.equal(apk.formattedSize, "9.71 MB");
  assert.equal(apk.downloadUrl, "https://example.com/Salarm_v0.3.0.APK");
  assert.equal(findApkAsset([]), null);
});

test("selectLatestAndPreviousReleases excludes drafts and non-APK previous releases", () => {
  const latest = makeRelease({ id: 10, tag_name: "v1.0.0" });
  const draft = makeRelease({ id: 9, tag_name: "v1.1.0-draft", draft: true });
  const noApk = makeRelease({
    id: 8,
    tag_name: "v0.9.0",
    assets: [
      {
        id: 200,
        name: "source.zip",
        size: 5000,
        browser_download_url: "https://example.com/source.zip",
      },
    ],
  });
  const olderValid = makeRelease({
    id: 7,
    tag_name: "v0.8.0",
    prerelease: true,
  });

  const result = selectLatestAndPreviousReleases(latest, [
    draft,
    latest,
    noApk,
    olderValid,
  ]);

  assert.ok(result.latest);
  assert.equal(result.latest.tagName, "v1.0.0");
  assert.equal(result.previous.length, 1);
  assert.equal(result.previous[0].tagName, "v0.8.0");
});

test("selectLatestAndPreviousReleases falls back to newest non-draft release when /releases/latest is null", () => {
  const prerelease = makeRelease({
    id: 20,
    tag_name: "v0.3.0-beta.5",
    prerelease: true,
  });
  const older = makeRelease({
    id: 19,
    tag_name: "v0.3.0-alpha.2",
    prerelease: true,
  });

  const result = selectLatestAndPreviousReleases(null, [prerelease, older]);

  assert.ok(result.latest);
  assert.equal(result.latest.tagName, "v0.3.0-beta.5");
  assert.equal(result.latest.isPrerelease, true);
  assert.equal(result.previous.length, 1);
  assert.equal(result.previous[0].tagName, "v0.3.0-alpha.2");
});
