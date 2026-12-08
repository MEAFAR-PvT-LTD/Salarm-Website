import type { Metadata } from "next";
import { Suspense } from "react";
import { MasjidEditorClient } from "@/components/masjid/MasjidEditorClient";

export const metadata: Metadata = {
  title: "Create & Edit Masjid",
  description:
    "Configure masjid details, calculation settings, and namaz timings to generate a Salarm Masjid Card.",
};

function MasjidEditorFallback() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-[#e7dce9]/60" />
        <div className="h-96 w-full rounded-3xl border border-[#e7dce9] bg-white p-8" />
        <div className="h-80 w-full rounded-3xl border border-[#e7dce9] bg-white p-8" />
      </div>
    </div>
  );
}

export default function MasjidPage() {
  return (
    <Suspense fallback={<MasjidEditorFallback />}>
      <MasjidEditorClient />
    </Suspense>
  );
}
