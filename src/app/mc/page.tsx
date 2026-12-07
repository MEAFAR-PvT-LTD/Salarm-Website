import type { Metadata } from "next";
import { Suspense } from "react";
import { McClient } from "@/components/McClient";

export const metadata: Metadata = {
  title: "Masjid Prayer Timetable Card",
  description:
    "View a masjid's Salarm prayer timetable card directly in your browser or open it in the Salarm Android app.",
};

function McFallback() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-[440px] animate-pulse rounded-sm border border-[#e7dce9] bg-white p-6 shadow-sm" style={{ aspectRatio: "630.6 / 1000" }}>
        <div className="flex items-center justify-between">
          <div className="h-12 w-12 rounded-lg bg-[#f3edf6]" />
          <div className="h-8 w-40 rounded-lg bg-[#f3edf6]" />
          <div className="h-12 w-12 rounded-lg bg-[#f3edf6]" />
        </div>
        <div className="mt-10 space-y-4">
          <div className="h-5 w-full rounded bg-[#f3edf6]" />
          <div className="h-5 w-full rounded bg-[#f3edf6]" />
          <div className="h-5 w-full rounded bg-[#f3edf6]" />
          <div className="h-5 w-full rounded bg-[#f3edf6]" />
          <div className="h-5 w-full rounded bg-[#f3edf6]" />
        </div>
      </div>
    </div>
  );
}

export default function McPage() {
  return (
    <Suspense fallback={<McFallback />}>
      <McClient />
    </Suspense>
  );
}
