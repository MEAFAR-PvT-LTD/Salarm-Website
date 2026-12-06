import type { Metadata } from "next";
import { Suspense } from "react";
import { McClient } from "@/components/McClient";

export const metadata: Metadata = {
  title: "Masjid QR Configuration",
  description:
    "Open a mosque or location configuration in the Salarm Android app.",
};

function McFallback() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="animate-pulse overflow-hidden rounded-3xl border border-[#e7dce9] bg-white p-8 shadow-sm">
        <div className="h-6 w-48 rounded-full bg-[#f3edf6]" />
        <div className="mt-5 h-9 w-72 rounded-xl bg-[#f3edf6]" />
        <div className="mt-4 h-4 w-full rounded bg-[#f3edf6]" />
        <div className="mt-2 h-4 w-3/4 rounded bg-[#f3edf6]" />
        <div className="mt-8 h-12 w-full rounded-full bg-[#f3edf6]" />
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
