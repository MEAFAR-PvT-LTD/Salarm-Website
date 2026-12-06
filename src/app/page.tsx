import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AlarmClock,
  ArrowRight,
  Building2,
  Compass,
  Download,
  MapPin,
  ShieldCheck,
  Smartphone,
  SunMoon,
} from "lucide-react";
import { PhoneFrame } from "@/components/PhoneFrame";
import { GITHUB_README_URL } from "@/lib/releases";

export const metadata: Metadata = {
  title: "Salarm – Never Miss a Salah",
  description:
    "Set your Salah Alarms and never miss a salah. Salarm combines prayer times with powerful alarm functionality to help you wake up at the right time, wherever you are.",
};

const KEY_FEATURES = [
  {
    icon: AlarmClock,
    title: "Salah-Relative Alarms",
    description:
      "Set an alarm relative to any prayer—like 5 minutes after Fajr—instead of constantly updating fixed clock times.",
  },
  {
    icon: SunMoon,
    title: "Summer & Winter Ready",
    description:
      "Set your Fajr alarm once and let it shift automatically with sunrise and sunset throughout the entire year.",
  },
  {
    icon: ShieldCheck,
    title: "Safety Cap & Auto-Dismiss",
    description:
      "Add a safety cap or auto-stop rule (such as 0 minutes before Sunrise) so alarms stay within valid prayer windows.",
  },
  {
    icon: MapPin,
    title: "Location-Aware Timings",
    description:
      "GPS-based prayer calculations and a live countdown to the next Salah, wherever you travel in the world.",
  },
  {
    icon: Building2,
    title: "Masjid Jamaat & Auto-DND",
    description:
      "Follow your local mosque's Jamaat schedule, scan Masjid QR codes, and silence your phone automatically during prayer.",
  },
  {
    icon: Compass,
    title: "Qibla & Everyday Tools",
    description:
      "Includes a built-in Qibla compass alongside standard alarms, world clock, timer, and stopwatch.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Pick Your Salah or Masjid",
    description:
      "Choose a daily prayer like Fajr, Dhuhr, Asr, Maghrib, Isha, or a Masjid Jamaat schedule as your alarm anchor.",
    image: "/Screenshots/salah_times_page.jpeg",
    alt: "Salarm Salah Times screen showing daily prayer schedule and countdown",
  },
  {
    step: "02",
    title: "Customize Offsets & Rules",
    description:
      "Set minutes before or after the prayer, add an optional cap, and enable auto-stop before Sunrise.",
    image: "/Screenshots/new_salarm.jpeg",
    alt: "Salarm Salah Alarm setup dialog with offset and auto-stop before Sunrise",
  },
  {
    step: "03",
    title: "Wake Up Right, All Year",
    description:
      "Manage all your #Salah, #Masjid, and #Work alarms in one place while Salarm adjusts every day automatically.",
    image: "/Screenshots/alarms_page.jpeg",
    alt: "Salarm Alarm list showing Fajr, Work, Juma, and Asr alarms",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#22002b] text-white">
        <div
          aria-hidden="true"
          className="bg-subtle-lattice pointer-events-none absolute inset-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-[480px] w-[480px] rounded-full bg-[#ffcc00]/12 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Hero Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#ffcc00]/30 bg-[#ffcc00]/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#ffcc00]">
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Available on Android Only</span>
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Never Miss a <span className="text-[#ffcc00]">Salah.</span>
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl">
                Set your Salah Alarms and never miss a salah! Salarm combines
                all the needs of a prayer app with all the functionalities of an
                alarm app.
              </p>

              <p className="mt-3 max-w-xl text-base leading-relaxed text-white/65">
                Set your Fajr alarm once, and wake up at the right time, summer
                or winter, wherever you are in the world.
              </p>

              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  href="/download"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#ffcc00] px-7 py-3.5 text-base font-bold text-[#22002b] shadow-lg shadow-[#ffcc00]/15 transition-all hover:bg-[#ffd633] hover:shadow-xl active:scale-[0.98]"
                >
                  <Download className="h-5 w-5" aria-hidden="true" />
                  <span>Download for Android</span>
                </Link>

                <Link
                  href="/features"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-base font-semibold text-white transition-colors hover:border-[#ffcc00]/50 hover:bg-white/10"
                >
                  <span>Explore Features</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {/* Supplied Brand Banner */}
              <div className="mt-10 overflow-hidden rounded-2xl border border-white/10 bg-[#14001a] shadow-xl">
                <Image
                  src="/Salarm Banner.png"
                  alt="Salarm — For All Your Salah Alarm Needs"
                  width={1200}
                  height={600}
                  preload
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>

            {/* Hero App Visual */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto flex max-w-sm flex-col items-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-6 rounded-full bg-[#ffcc00]/15 blur-2xl"
                />
                <div className="animate-float-slow relative w-full">
                  <PhoneFrame
                    src="/Screenshots/alarms_page.jpeg"
                    alt="Salarm Android app showing Fajr, Juma, Asr, and Work alarms"
                    preload
                    className="max-w-[280px]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Introduction Section */}
      <section className="border-b border-[#e7dce9] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#430a52]">
              Why Salarm
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#22002b] sm:text-4xl">
              Prayer Times Meet a Real Alarm App
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-[#5a4663]">
              Most prayer apps only send quiet notifications that are easy to
              sleep through. Traditional alarm apps force you to manually change
              your Fajr alarm every few weeks as the seasons shift. Salarm
              unites both worlds—giving you dependable, customizable alarms
              anchored directly to daily Salah times.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-6">
              <p className="text-sm font-bold text-[#22002b]">
                Set Once, Adjusts Daily
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#5a4663]">
                Your alarm tracks the shifting dawn and prayer schedule
                automatically across summer and winter.
              </p>
            </div>
            <div className="rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-6">
              <p className="text-sm font-bold text-[#22002b]">
                Built for Real Mornings
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#5a4663]">
                Keep your work alarms and Salah alarms side by side with tag
                filters like <span className="font-mono text-xs">#Salah</span>{" "}
                and <span className="font-mono text-xs">#Masjid</span>.
              </p>
            </div>
            <div className="rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-6">
              <p className="text-sm font-bold text-[#22002b]">
                Masjid &amp; Travel Friendly
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#5a4663]">
                Updates prayer timings using your location and supports mosque
                Jamaat configurations via QR codes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Key Features Section */}
      <section className="bg-[#faf8fb] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#430a52]">
                Key Features
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#22002b] sm:text-4xl">
                Designed Around Every Prayer
              </h2>
            </div>
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22002b] underline decoration-[#ffcc00] decoration-2 underline-offset-4 transition-colors hover:text-[#430a52]"
            >
              <span>See all features</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {KEY_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-[#e7dce9] bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#22002b]/25 hover:shadow-md"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#22002b] text-[#ffcc00] transition-transform group-hover:scale-105">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#22002b]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5a4663]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. How It Works Section */}
      <section className="border-t border-[#e7dce9] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#430a52]">
              How It Works
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#22002b] sm:text-4xl">
              Configure Once in Seconds
            </h2>
            <p className="mt-3 text-base text-[#5a4663]">
              A straightforward workflow built directly into your Android alarm
              experience.
            </p>
          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col items-center text-center"
              >
                <PhoneFrame src={item.image} alt={item.alt} />
                <div className="mt-6 inline-flex items-center rounded-full bg-[#22002b] px-3 py-1 font-mono text-xs font-bold text-[#ffcc00]">
                  Step {item.step}
                </div>
                <h3 className="mt-3 text-lg font-bold text-[#22002b]">
                  {item.title}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#5a4663]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Download CTA Section */}
      <section className="relative overflow-hidden bg-[#22002b] py-16 text-white sm:py-24">
        <div
          aria-hidden="true"
          className="bg-subtle-lattice pointer-events-none absolute inset-0 opacity-45"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ffcc00]/30 bg-[#ffcc00]/10 px-3.5 py-1 text-xs font-semibold text-[#ffcc00]">
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Android Only • Play Store Testing In Progress</span>
          </div>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Ready to Set Your Salah Alarms?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
            Download Salarm for Android and keep your daily prayers and alarms
            effortlessly in sync—summer or winter, at home or traveling.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/download"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#ffcc00] px-8 py-3.5 text-base font-bold text-[#22002b] shadow-lg transition-all hover:bg-[#ffd633] active:scale-[0.98]"
            >
              <Download className="h-5 w-5" aria-hidden="true" />
              <span>Go to Download Page</span>
            </Link>
            <a
              href={GITHUB_README_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-base font-semibold text-white transition-colors hover:border-[#ffcc00]/50 hover:bg-white/10"
            >
              <span>View on GitHub</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
