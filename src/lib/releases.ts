export interface ReleaseItem {
  version: string;
  releaseDate: string;
  title: string;
  isLatest?: boolean;
  isPlaceholder?: boolean;
  apkUrl: string;
  sha256?: string;
  androidMinSdk: string;
  changelog: string[];
}

export const GITHUB_URL = "https://github.com/qwibbler/Salarm";
export const GITHUB_README_URL =
  "https://github.com/qwibbler/Salarm/blob/main/README.md";

/**
 * Release metadata for the /download page.
 * Replace placeholder values with actual release details when publishing an APK.
 */
export const RELEASES: ReleaseItem[] = [
  {
    version: "v0.1.0-beta (Placeholder)",
    releaseDate: "Release date TBD",
    title: "Initial Public Preview",
    isLatest: true,
    isPlaceholder: true,
    apkUrl: "#apk-placeholder",
    androidMinSdk: "Android (exact minimum version TBD)",
    changelog: [
      "Placeholder: Salah-relative alarms that adjust automatically with daily prayer times.",
      "Placeholder: Safety cap and auto-stop/dismiss rules (e.g., before Sunrise).",
      "Placeholder: Location-aware prayer times, Qibla compass, and Masjid Jamaat / QR code support.",
      "Placeholder: Standard alarm, clock, timer, and stopwatch tools.",
    ],
  },
  {
    version: "v0.0.x (Placeholder)",
    releaseDate: "Earlier test build",
    title: "Internal Testing Build",
    isLatest: false,
    isPlaceholder: true,
    apkUrl: "#apk-placeholder-prev",
    androidMinSdk: "Android (exact minimum version TBD)",
    changelog: [
      "Placeholder: Early testing release on Google Play closed testing track.",
      "Placeholder: Core prayer time calculation and alarm scheduling engine.",
    ],
  },
];
