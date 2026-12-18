import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AlarmClock,
  ArrowRight,
  Building2,
  Compass,
  Download,
  Globe,
  LayoutGrid,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { PhoneFrame } from "@/components/PhoneFrame";
import { SectionHeader } from "@/components/SectionHeader";
import { ActionLink } from "@/components/UiPrimitives";
import { GITHUB_README_URL, PLAY_STORE_URL } from "@/lib/releases";

export const metadata: Metadata = {
  title: "Salarm – Never Miss a Salah",
  description:
    "Set your Salah Alarms and never miss a salah. Salarm brings together smart prayer alarms, and a complete clock suite — everything you need to stay on time and connected to your prayers.",
};

const KEY_FEATURES = [
  {
    icon: AlarmClock,
    title: "Dynamic Relational Salah Alarms",
    description:
      "Set alarms relative to any prayer — like 15 minutes before Fajr — with a single year-round rule.",
    href: "/features#alarms",
  },
  {
    icon: ShieldCheck,
    title: "Safety Cap & Auto-Dismiss",
    description:
      "Add 'no earlier than' or 'no later than' caps and automatic cutoff times so missed alarms dismiss before the next prayer window begins.",
    href: "/features#alarms",
  },
  {
    icon: Globe,
    title: "International Timezone Lock",
    description:
      "Lock alarms to specific target timezones with automatic DST handling, live UTC offsets, and GPS-aware prayer recalculation when traveling.",
    href: "/features#alarms",
  },
  {
    icon: Building2,
    title: "Masjid Alarms & Community Suite",
    description:
      "Configure custom Jama'at date intervals, enable automated device DND during prayer, sync masjid events to alarms, and export PNG/PDF/SVG timesheets with QR codes.",
    href: "/features#masjid",
  },
  {
    icon: Compass,
    title: "Qibla & Full Clock Suite",
    description:
      "Includes World Clock, concurrent Timers, Stopwatch with lap sharing, live Salah countdowns, and a Qibla compass with interactive map alignment.",
    href: "/features#qibla",
  },
  {
    icon: LayoutGrid,
    title: "6 Home Screen Widgets",
    description:
      "Customize Digital, Analog, Vertical, Next Alarm, Salah Timeline, and Salah Countdown widgets with colors, dials, and layout controls.",
    href: "/features#widgets",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Pick Your Salah or Masjid",
    description:
      "Check live Salah countdowns for your GPS location or any city worldwide, or import a local mosque schedule via QR code.",
    image: "/gifs/salah_times.gif",
    alt: "Salarm Salah Times live countdown and daily prayer schedule",
  },
  {
    step: "02",
    title: "Set Relational Rules Once",
    description:
      "Link an alarm before or after any prayer, add optional window caps and auto-silence cutoffs, and tag it for effortless filtering.",
    image: "/gifs/new_salah_alarm.gif",
    alt: "Creating a dynamic relational Salah alarm in Salarm",
  },
  {
    step: "03",
    title: "Stay Synced All Year",
    description:
      "Keep #Salah, #Masjid, #Work, and #International alarms in one place while Salarm adapts automatically across seasons and timezones.",
    image: "/Screenshots/alarms_page.jpeg",
    alt: "Salarm Alarm list showing Fajr, Work, Juma, and Asr alarms",
  },
];

const WIDGET_PREVIEWS = [
  {
    name: "Salah Timeline",
    src: "/imgs/appwidget_salah_timeline_preview.png",
    hover: "/imgs/appwidget_salah_timeline_preview night.png",
  },
  {
    name: "Salah Countdown",
    src: "/imgs/appwidget_salah_countdown_preview.png",
    hover: "/imgs/appwidget_salah_countdown_preview night.png",
  },
  {
    name: "Digital Clock",
    src: "/imgs/appwidget_digital_clock_preview.png",
    hover: "/imgs/appwidget_digital_clock_preview night.png",
  },
  {
    name: "Analog Clock",
    src: "/imgs/appwidget_analog_clock_preview.png",
    hover: "/imgs/appwidget_analog_clock_preview night.png",
  },
];

const WHY_SALARM_HIGHLIGHTS = [
  {
    title: "Life Around Salah, Salah Around Life",
    description:
      "Build your daily routine around Salah without putting life on pause. Smart, adaptive scheduling keeps your prayers and plans in sync, all year round.",
  },
  {
    title: "Innovation That Just Makes Sense",
    description:
      "Solve everyday problems with simple, thoughtfully designed features you didn't know you needed, but will wonder how you lived without.",
  },
  {
    title: "Fully Customizable",
    description:
      "Personalize every detail of your alarms, from schedules and labels to themes, colors, and notification behavior.",
  },
];

function SectionExploreLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#22002b] underline decoration-[#ffcc00] decoration-2 underline-offset-4 transition-colors hover:text-[#430a52]"
    >
      <span>{label}</span>
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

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
                Salarm brings together smart prayer alarms, and a complete clock
                suite — everything you need to stay on time and connected to
                your prayers.
              </p>

              <p className="mt-3 max-w-xl text-base leading-relaxed text-white/65">
                Set your Salarm once, and wake up at the right time, summer or
                winter, wherever you are in the world.
              </p>

              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <ActionLink
                  href="/download"
                  variant="primary"
                  className="gap-2.5 px-7 py-3.5 text-base shadow-lg shadow-[#ffcc00]/15 hover:shadow-xl active:scale-[0.98]"
                >
                  <Download className="h-5 w-5" aria-hidden="true" />
                  <span>Download for Android</span>
                </ActionLink>

                <ActionLink
                  href="/features"
                  variant="darkOutline"
                  className="gap-2"
                >
                  <span>Explore Features</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ActionLink>
              </div>

              <p className="mt-4 text-sm font-medium text-white/70">
                100% free &bull; No ads ever
              </p>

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
            <SectionHeader
              eyebrow="Why Salarm"
              title="Prayer Times Meet a Full-Featured Clock Suite"
              description="Most prayer apps only send quiet notifications that are easy to sleep through. Traditional alarm apps force you to manually update your Fajr alarm every few weeks as seasons shift. Salarm unites both worlds—giving you dependable alarms, world clock, timer, stopwatch, Qibla, and Masjid tools in one open-source Android app."
              descriptionClassName="mt-5 text-lg leading-relaxed text-[#5a4663]"
            />
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {WHY_SALARM_HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-6"
              >
                <p className="text-sm font-bold text-[#22002b]">{item.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#5a4663]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Key Features Section */}
      <section className="bg-[#faf8fb] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Key Features"
            title="Designed Around Every Prayer"
            align="left"
            action={
              <SectionExploreLink href="/features" label="See all features" />
            }
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {KEY_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.title}
                  href={feature.href}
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
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. How It Works Section */}
      <section className="border-t border-[#e7dce9] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="How It Works"
            title="Configure Once in Seconds"
            description="A straightforward workflow built directly into your Android alarm experience."
          />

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

      {/* 5. Home Screen Widgets Strip */}
      <section className="border-t border-[#e7dce9] bg-[#faf8fb] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Launcher Integration"
            title="6 Customizable Home Screen Widgets"
            description="Keep Salah timelines, live prayer countdowns, next alarms, and digital or analog clocks right on your Android home screen."
            align="left"
            titleClassName="text-2xl font-bold tracking-tight text-[#22002b] sm:text-3xl"
            descriptionClassName="mt-2 max-w-2xl text-sm text-[#5a4663] sm:text-base"
            action={
              <SectionExploreLink
                href="/features#widgets"
                label="Explore all 6 widgets"
              />
            }
          />

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {WIDGET_PREVIEWS.map((widget) => (
              <div
                key={widget.name}
                className="group flex flex-col items-center rounded-2xl border border-[#e7dce9] bg-white p-4 text-center shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                {/* Image preview */}
                <div className="relative flex h-28 w-full items-center justify-center">
                  {/* Day mode */}
                  <Image
                    src={widget.src}
                    alt={`${widget.name} day mode preview`}
                    width={160}
                    height={112}
                    className="absolute max-h-24 w-auto object-contain opacity-100 transition-opacity duration-700 ease-in-out group-hover:opacity-0"
                  />

                  {/* Night mode */}
                  <Image
                    src={widget.hover}
                    alt={`${widget.name} night mode preview`}
                    width={160}
                    height={112}
                    className="absolute max-h-24 w-auto object-contain opacity-0 transition-opacity duration-700 ease-in-out group-hover:opacity-100"
                  />
                </div>

                <p className="mt-3 text-xs font-bold text-[#22002b] transition-colors duration-500 group-hover:text-[#735080] sm:text-sm">
                  {widget.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Download CTA Section */}
      <section className="relative overflow-hidden bg-[#22002b] py-16 text-white sm:py-24">
        <div
          aria-hidden="true"
          className="bg-subtle-lattice pointer-events-none absolute inset-0 opacity-45"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#ffcc00]/30 bg-[#ffcc00]/10 px-3.5 py-1 text-xs font-semibold text-[#ffcc00] transition-colors hover:bg-[#ffcc00]/20"
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Android Only • Available on Google Play</span>
          </a>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Ready to Set Your Salah Alarms?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
            Download Salarm for Android and keep your daily prayers, masjid
            schedules, and alarms effortlessly in sync—summer or winter, at home
            or traveling.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <ActionLink
              href="/download"
              variant="primary"
              className="gap-2.5 py-3.5 text-base shadow-lg active:scale-[0.98]"
            >
              <Download className="h-5 w-5" aria-hidden="true" />
              <span>Go to Download Page</span>
            </ActionLink>
            <ActionLink
              href={GITHUB_README_URL}
              external
              variant="darkOutline"
              className="gap-2"
            >
              <span>View on GitHub</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ActionLink>
          </div>

          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#ffcc00]/25 bg-[#ffcc00]/10 px-4 py-1 text-xs font-semibold tracking-wide text-[#ffcc00]">
            100% Free &bull; No Ads
          </p>
        </div>
      </section>
    </div>
  );
}
