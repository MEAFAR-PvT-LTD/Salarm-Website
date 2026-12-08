import Image from "next/image";
import Link from "next/link";
import { Smartphone } from "lucide-react";
import { GITHUB_README_URL } from "@/lib/releases";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#14001a] text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-full ring-2 ring-[#ffcc00]/30">
                <Image
                  src="/ic_logo_circle.svg"
                  alt="Salarm logo"
                  fill
                  className="object-cover"
                />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Salarm
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              Set your Salah Alarms and never miss a salah! Combining all the
              needs of a prayer app with all the functionalities of an alarm
              app.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#ffcc00]/25 bg-[#ffcc00]/10 px-3 py-1 text-xs font-medium text-[#ffcc00]">
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Currently available on Android only</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#ffcc00]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-[#ffcc00]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/features"
                  className="transition-colors hover:text-[#ffcc00]"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  href="/download"
                  className="transition-colors hover:text-[#ffcc00]"
                >
                  Download &amp; Releases
                </Link>
              </li>
              <li>
                <Link
                  href="/mc"
                  className="transition-colors hover:text-[#ffcc00]"
                >
                  Masjid Card
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#ffcc00]">
              Resources
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link
                  href="https://play.google.com/store/apps/details?id=com.qwibbler.salarm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#ffcc00]"
                >
                  Get the Android App
                </Link>
              </li>
              <li>
                <a
                  href={GITHUB_README_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#ffcc00]"
                >
                  GitHub Repository
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center">
          <p>
            &copy; 2026 Salarm. Based on{" "}
            <a href="https://github.com/BlackyHawky/Clock">Clock</a>. Licensed
            under <a href="https://gnu.org">GNU GPLv3</a>.
          </p>
          <p>For all your Salah alarm needs.</p>
        </div>
      </div>
    </footer>
  );
}
