import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  ExternalLink,
  Sparkles,
  Volume2,
  Vibrate,
} from "lucide-react";
import { PhoneFrame } from "@/components/PhoneFrame";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore Salarm's dynamic relational Salah alarms, world clock, timer, stopwatch, Salah times, Qibla direction, Masjid community suite, and 6 customizable home screen widgets.",
};

const SECTION_NAV = [
  { id: "alarms", label: "Alarms" },
  { id: "clock-suite", label: "Clock, Timer & Stopwatch" },
  { id: "salah-times", label: "Salah Times" },
  { id: "qibla", label: "Qibla" },
  { id: "masjid", label: "Masjid Suite" },
  { id: "widgets", label: "Widgets" },
  { id: "customization", label: "Customization" },
];

const CLOCK_TOOLS = [
  {
    id: "world-clock",
    title: "World Clock",
    icon: "/imgs/tab_clock.svg",
    gif: "/gifs/world_clock.gif",
    alt: "Salarm World Clock showing multiple cities",
    description:
      "Keep track of global time zones and stay synchronized wherever you are.",
    bullets: [
      "Display home time automatically when traveling abroad.",
      "Add and monitor local times for multiple cities worldwide.",
    ],
  },
  {
    id: "timer",
    title: "Timer",
    icon: "/imgs/tab_timer.svg",
    gif: "/gifs/timer.gif",
    alt: "Salarm Timer with concurrent presets",
    description: "Full-featured countdown timer for daily activities.",
    bullets: [
      "Quick time adjustments and reusable presets.",
      "Concurrent timer support with custom labels.",
    ],
  },
  {
    id: "stopwatch",
    title: "Stopwatch",
    icon: "/imgs/tab_stopwatch.svg",
    gif: "/gifs/stopwatch.gif",
    alt: "Salarm Stopwatch recording lap times",
    description: "Precise time tracking for workouts, tasks, or events.",
    bullets: [
      "Lap time recording and history log.",
      "Share stopwatch and lap results directly with contacts.",
    ],
  },
];

const WIDGETS = [
  {
    name: "Digital Clock",
    subtitle: "Full Digital Suite",
    preview: "/imgs/appwidget_digital_clock_preview.png",
    bullets: [
      "Displays time, date, next alarm, and world clock cities.",
      "Toggle seconds display, 12/24-hour mode, and text shadows.",
      "Customize font sizes, background colors, corner radius, and side padding.",
    ],
  },
  {
    name: "Analog Clock",
    subtitle: "Classic Clock Dials",
    preview: "/imgs/appwidget_analog_clock_preview.png",
    bullets: [
      "Multiple dial styles: Default, Flower, Sun, With Numbers, Roman Numerals, Without Numbers.",
      "Optional second hand with distinct styles (Default, Circle, Lollipop, Vintage).",
      "Independent color customization for dial, hour hand, minute hand, and second hand.",
    ],
  },
  {
    name: "Vertical Clock",
    subtitle: "Modern Stacked Layout",
    preview: "/imgs/appwidget_vertical_preview.png",
    bullets: [
      "Vertical hour and minute text arrangement.",
      "Integrated date display and next alarm indicator.",
      "Customizable hour/minute colors, font sizes, corner radius, and text shadows.",
    ],
  },
  {
    name: "Next Alarm",
    subtitle: "Alarm Quick View",
    preview: "/imgs/appwidget_next_alarm_preview.png",
    bullets: [
      "Prominently displays the time and custom label of the next scheduled alarm.",
      "Configurable font size, text color, background transparency, and corner radius.",
      "Clear placeholder indicator when no alarm is set.",
    ],
  },
  {
    name: "Salah Times (Timeline)",
    subtitle: "Complete Prayer Schedule",
    preview: "/imgs/appwidget_salah_timeline_preview.png",
    bullets: [
      "Live timeline displaying all daily prayer times.",
      "Distinct highlight colors for current active and upcoming prayer events.",
      "Option to display prayer symbols instead of names, show/hide alarms, and customize background styling.",
    ],
  },
  {
    name: "Salah Countdown",
    subtitle: "Focused Countdown",
    preview: "/imgs/appwidget_salah_countdown_preview.png",
    bullets: [
      "Live countdown display to the next prayer event.",
      "Optional live seconds counter and symbol indicators.",
      "Custom text size, label colors, background opacity, and corner rounding.",
    ],
  },
];

function SectionBadge({
  iconSrc,
  label,
  exclusive = false,
}: {
  iconSrc: string;
  label: string;
  exclusive?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="inline-flex items-center gap-2 rounded-full bg-[#22002b]/8 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#22002b]">
        <Image
          src={iconSrc}
          alt=""
          width={18}
          height={18}
          className="h-4 w-4"
        />
        <span>{label}</span>
      </span>
      {exclusive && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#ffcc00] px-3 py-1 text-xs font-bold text-[#22002b]">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <span>Salarm Exclusive</span>
        </span>
      )}
    </div>
  );
}

export default function FeaturesPage() {
  return (
    <div className="flex flex-col">
      {/* Page Header */}
      <section className="relative overflow-hidden bg-[#22002b] py-16 text-white sm:py-20">
        <div
          aria-hidden="true"
          className="bg-subtle-lattice pointer-events-none absolute inset-0 opacity-50"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#ffcc00]/30 bg-[#ffcc00]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#ffcc00]">
            <span>Salarm Features</span>
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Full Clock Suite Meets Dynamic Salah Tools
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
            Salarm combines a full-featured clock suite with powerful, dynamic
            Islamic prayer calculations, community mosque management, and
            flexible home screen widgets.
          </p>

          {/* Quick Jump Pills */}
          <nav
            aria-label="Feature sections"
            className="mt-8 flex flex-wrap justify-center gap-2"
          >
            {SECTION_NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85 transition-colors hover:border-[#ffcc00]/60 hover:bg-white/10 hover:text-[#ffcc00]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* 1. ALARMS SECTION */}
      <section
        id="alarms"
        className="scroll-mt-20 border-b border-[#e7dce9] bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl space-y-20 px-4 sm:px-6 lg:px-8">
          {/* Overview + New Normal Alarm */}
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionBadge iconSrc="/imgs/tab_alarm.svg" label="Alarms" />
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#22002b] sm:text-4xl">
                A Complete Alarm Suite for Everyday &amp; Salah Schedules
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#5a4663] sm:text-lg">
                Salarm provides a complete alarm suite with features tailored
                for everyday events as well as dynamic prayer-based schedules.
              </p>

              {/* Relative & Quick Alarms */}
              <div className="mt-8 rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-6">
                <h3 className="text-lg font-bold text-[#22002b]">
                  Relative &amp; Quick Alarms
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5a4663]">
                  Set quick one-time alarms for X minutes from now without
                  manually calculating the target time.
                </p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 xl:grid-cols-2">
              <div className="text-center">
                <PhoneFrame
                  src="/gifs/new_normal_alarm.gif"
                  alt="Creating a new normal alarm in Salarm"
                />
                <p className="mt-2.5 text-xs font-medium text-[#5a4663]">
                  Standard Alarm
                </p>
              </div>
              <div className="text-center">
                <PhoneFrame
                  src="/gifs/new_alarm_after.gif"
                  alt="Creating a relative alarm for X minutes from now"
                />
                <p className="mt-2.5 text-xs font-medium text-[#5a4663]">
                  Quick Relative Alarm
                </p>
              </div>
            </div>
          </div>

          {/* Dynamic Relational Salah Alarms (Salarm Exclusive) */}
          <div className="grid items-center gap-12 rounded-3xl border border-[#e7dce9] bg-[#faf8fb] p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:order-2 lg:col-span-7">
              <SectionBadge
                iconSrc="/imgs/tab_alarm.svg"
                label="Relational Salah Alarms"
                exclusive
              />
              <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#22002b] sm:text-3xl">
                Dynamic Relational Salah Alarms
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[#5a4663]">
                Set alarms dynamically linked to Islamic prayer times (e.g., 15
                minutes before Fajr or 30 minutes after Dhuhr).
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#1b0a22] sm:text-base">
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong>Year-Round Single Rule:</strong> A single alarm rule
                    automatically adjusts as seasons change and daytime lengths
                    shift throughout the year.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong>Automatic Background Recalculation:</strong> Alarm
                    timings update dynamically when location or coordinates
                    change via GPS or city selection.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong>Window Caps:</strong> Configure &ldquo;no earlier
                    than&rdquo; or &ldquo;no later than&rdquo; time limits to
                    prevent dynamic alarms from shifting into unwanted hours.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong>Auto-Silence Cutoffs:</strong> Dynamic cutoff times
                    automatically dismiss missed alarms before the subsequent
                    prayer window begins.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong>School of Thought Support:</strong> Dynamic
                    calculation options for both Shafi&apos;i and Hanafi Asr
                    prayer times.
                  </span>
                </li>
              </ul>
            </div>

            <div className="lg:order-1 lg:col-span-5">
              <PhoneFrame
                src="/gifs/new_salah_alarm.gif"
                alt="Creating a dynamic relational Salah alarm"
              />
            </div>
          </div>

          {/* Advanced Alarm Customization */}
          <div>
            <div className="max-w-2xl">
              <h3 className="text-2xl font-bold tracking-tight text-[#22002b] sm:text-3xl">
                Advanced Alarm Customization
              </h3>
              <p className="mt-2 text-base text-[#5a4663]">
                Organize alarms with tags, flexible repeat schedules, timezone
                locks for travel, and physical gesture controls.
              </p>
            </div>

            <div className="mt-10 grid gap-8 lg:grid-cols-3">
              {/* Labels & Tagging */}
              <div className="flex flex-col rounded-2xl border border-[#e7dce9] bg-white p-6">
                <PhoneFrame
                  src="/gifs/edit_alarm_label_tags.gif"
                  alt="Editing alarm labels and tags"
                />
                <h4 className="mt-6 text-lg font-bold text-[#22002b]">
                  Labels &amp; Tagging
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#5a4663]">
                  Add custom labels and tags to filter and organize alarms
                  effortlessly.
                </p>
              </div>

              {/* Flexible Scheduling */}
              <div className="flex flex-col rounded-2xl border border-[#e7dce9] bg-white p-6">
                <PhoneFrame
                  src="/gifs/edit_alarm_schedule.gif"
                  alt="Editing alarm schedule and repeat days"
                />
                <h4 className="mt-6 text-lg font-bold text-[#22002b]">
                  Flexible Scheduling
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#5a4663]">
                  Set alarms to repeat on specific days or target a single
                  specific date in the future.
                </p>
              </div>

              {/* International Timezone Lock */}
              <div className="flex flex-col rounded-2xl border border-[#e7dce9] bg-white p-6">
                <PhoneFrame
                  src="/gifs/edit_alarm_international.gif"
                  alt="Editing international timezone-locked alarm"
                />
                <h4 className="mt-6 text-lg font-bold text-[#22002b]">
                  International Timezone Lock
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#5a4663]">
                  Lock alarms to specific timezones so you never miss an event
                  when traveling.
                </p>
              </div>
            </div>

            {/* Hardware & Audio Controls Strip */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-4 rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#22002b] text-[#ffcc00]">
                  <Vibrate className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#22002b]">
                    Gesture &amp; Hardware Controls
                  </h4>
                  <p className="mt-1 text-sm text-[#5a4663]">
                    Flip or shake device to dismiss or snooze; use power or
                    volume buttons to control alarms.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#22002b] text-[#ffcc00]">
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#22002b]">
                    Custom Ringtones &amp; Audio
                  </h4>
                  <p className="mt-1 text-sm text-[#5a4663]">
                    Supports custom titles, background artwork, custom audio
                    files, and random ringtone playback.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WORLD CLOCK, TIMER & STOPWATCH */}
      <section
        id="clock-suite"
        className="scroll-mt-20 border-b border-[#e7dce9] bg-[#faf8fb] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#430a52]">
              Everyday Time Tools
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#22002b] sm:text-4xl">
              World Clock, Timer &amp; Stopwatch
            </h2>
            <p className="mt-3 text-base text-[#5a4663]">
              Everything you expect from a modern Android clock app—built right
              in.
            </p>
          </div>

          <div className="mt-14 grid gap-8 lg:grid-cols-3">
            {CLOCK_TOOLS.map((tool) => (
              <div
                key={tool.id}
                id={tool.id}
                className="flex flex-col rounded-3xl border border-[#e7dce9] bg-white p-6 shadow-xs"
              >
                <SectionBadge iconSrc={tool.icon} label={tool.title} />
                <p className="mt-4 text-sm leading-relaxed text-[#5a4663]">
                  {tool.description}
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#1b0a22]">
                  {tool.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22002b]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-2">
                  <PhoneFrame src={tool.gif} alt={tool.alt} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SALAH TIMES */}
      <section
        id="salah-times"
        className="scroll-mt-20 border-b border-[#e7dce9] bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionBadge iconSrc="/imgs/tab_salah.svg" label="Salah Times" />
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#22002b] sm:text-4xl">
                Comprehensive Islamic Prayer Timings
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#5a4663] sm:text-lg">
                Comprehensive Islamic prayer timing tools for daily worship,
                whether at home or checking schedules for another city.
              </p>

              <div className="mt-8 space-y-5">
                <div className="rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-5">
                  <h3 className="text-base font-bold text-[#22002b]">
                    Live Countdown
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5a4663]">
                    Real-time countdown to the next prayer event alongside full
                    daily prayer schedules.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e7dce9] bg-[#faf8fb] p-5">
                  <h3 className="text-base font-bold text-[#22002b]">
                    Schedule Inspection
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5a4663]">
                    View past or future prayer schedules for any city or custom
                    coordinates worldwide.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-6">
              <div className="text-center">
                <PhoneFrame
                  src="/gifs/salah_times.gif"
                  alt="Salarm Salah Times live countdown"
                />
                <p className="mt-2.5 text-xs font-medium text-[#5a4663]">
                  Live Countdown &amp; Daily Schedule
                </p>
              </div>
              <div className="text-center">
                <PhoneFrame
                  src="/gifs/salah_times_city.gif"
                  alt="Inspecting Salah Times for different cities"
                />
                <p className="mt-2.5 text-xs font-medium text-[#5a4663]">
                  City &amp; Coordinate Lookup
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. QIBLA DIRECTION */}
      <section
        id="qibla"
        className="scroll-mt-20 border-b border-[#e7dce9] bg-[#faf8fb] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="grid gap-6 sm:grid-cols-2 lg:order-1 lg:col-span-6">
              <div className="text-center">
                <PhoneFrame
                  src="/Screenshots/qibla.jpeg"
                  alt="Salarm Qibla digital compass"
                />
                <p className="mt-2.5 text-xs font-medium text-[#5a4663]">
                  Compass Visualizer
                </p>
              </div>
              <div className="text-center">
                <PhoneFrame
                  src="/gifs/qibla_advanced.gif"
                  alt="Salarm Qibla interactive map alignment"
                />
                <p className="mt-2.5 text-xs font-medium text-[#5a4663]">
                  Interactive Map Alignment (Salarm Exclusive)
                </p>
              </div>
            </div>

            <div className="lg:order-2 lg:col-span-6">
              <SectionBadge
                iconSrc="/imgs/tab_qibla.svg"
                label="Qibla Direction"
              />
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#22002b] sm:text-4xl">
                Locate the Qibla with Compass or Map
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#5a4663] sm:text-lg">
                Directional visualizer to accurately locate the Qibla wherever
                you are.
              </p>

              <div className="mt-8 space-y-5">
                <div className="rounded-2xl border border-[#e7dce9] bg-white p-5">
                  <h3 className="text-base font-bold text-[#22002b]">
                    Compass Visualizer
                  </h3>
                  <p className="mt-1.5 text-sm text-[#5a4663]">
                    Real-time Qibla pointer overlay on a digital compass.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#ffcc00]/60 bg-white p-5 shadow-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[#22002b]">
                      Interactive Map Alignment
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ffcc00] px-2.5 py-0.5 text-[11px] font-bold text-[#22002b]">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>Advanced · Salarm Exclusive</span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#5a4663]">
                    View your location on an interactive map to visually align
                    the Qibla direction relative to real-world landmarks—without
                    relying solely on magnetometer calibration.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MASJID ALARMS & COMMUNITY SUITE */}
      <section
        id="masjid"
        className="scroll-mt-20 border-b border-[#e7dce9] bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl space-y-16 px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionBadge
                iconSrc="/imgs/tab_masjid.svg"
                label="Masjid Community Suite"
                exclusive
              />
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#22002b] sm:text-4xl">
                Masjid Alarms &amp; Community Suite
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#5a4663] sm:text-lg">
                Manage community mosques, congregational (<em>jama&apos;at</em>)
                timings, and automated quiet modes.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#1b0a22] sm:text-base">
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong>Custom Jama&apos;at Schedules:</strong> Configure 2
                    to 3 date intervals per month (e.g., 1st–15th and 16th–31st)
                    to accurately match changing congregational times.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong>Flexible Calculation Rules:</strong> Supports both
                    fixed jama&apos;at times (for Dhuhr/Juma) and relational
                    offsets (e.g., 10 minutes after latest prayer start time).
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong>Automated Device DND:</strong> Automatically enables
                    Do Not Disturb (DND) mode on device during jama&apos;at
                    times with customizable pre- and post-buffer minutes.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong>Masjid Alarm Synchronization:</strong> Select which
                    masjid events sync directly into active alarms—integrating
                    seamlessly like standard prayer events.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong>Printable Timesheets Export:</strong> Generate
                    downloadable yearly timesheets in PNG, PDF, or SVG formats,
                    supporting A4 Portrait, A4 Landscape, or Pocket Card
                    dimensions.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong>QR Code Sharing &amp; Multi-Masjid:</strong> Export
                    and import complete masjid configurations via compact QR
                    codes, and switch between multiple saved mosque profiles.
                  </span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-5">
              <PhoneFrame
                src="/gifs/add_masjid_full.gif"
                alt="Adding and configuring a Masjid in Salarm"
              />
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            <div className="flex flex-col items-center rounded-3xl border border-[#e7dce9] bg-[#faf8fb] p-6 text-center">
              <PhoneFrame
                src="/gifs/add_masjid_alarm.gif"
                alt="Syncing Masjid Jamaat events to active alarms"
              />
              <h3 className="mt-5 text-base font-bold text-[#22002b]">
                Masjid Alarm Synchronization
              </h3>
              <p className="mt-1.5 max-w-sm text-sm text-[#5a4663]">
                Sync any masjid prayer event directly into your alarm list.
              </p>
            </div>

            <div className="flex flex-col items-center rounded-3xl border border-[#e7dce9] bg-[#faf8fb] p-6 text-center">
              <PhoneFrame
                src="/gifs/masjid_card.gif"
                alt="Exporting printable Masjid timesheets and QR codes"
              />
              <h3 className="mt-5 text-base font-bold text-[#22002b]">
                Printable Timesheets &amp; QR Sharing
              </h3>
              <p className="mt-1.5 max-w-sm text-sm text-[#5a4663]">
                Export yearly timesheets in PNG, PDF, or SVG for A4 or Pocket
                Card printing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOME SCREEN WIDGETS */}
      <section
        id="widgets"
        className="scroll-mt-20 border-b border-[#e7dce9] bg-[#faf8fb] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex">
              <SectionBadge
                iconSrc="/imgs/widget.svg"
                label="6 Home Screen Widgets"
              />
            </div>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#22002b] sm:text-4xl">
              Home Screen Widgets
            </h2>
            <p className="mt-3 text-base text-[#5a4663]">
              Salarm includes 6 customizable Android home screen widgets,
              allowing you to access clock data, upcoming alarms, and prayer
              schedules directly from your launcher.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WIDGETS.map((widget) => (
              <div
                key={widget.name}
                className="flex flex-col rounded-3xl border border-[#e7dce9] bg-white p-6 shadow-xs"
              >
                <div className="flex h-44 items-center justify-center rounded-2xl bg-[#22002b]/4 p-4">
                  <Image
                    src={widget.preview}
                    alt={`${widget.name} widget preview`}
                    width={220}
                    height={160}
                    className="max-h-36 w-auto object-contain"
                  />
                </div>
                <div className="mt-5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#430a52]">
                    {widget.subtitle}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-[#22002b]">
                    {widget.name}
                  </h3>
                </div>
                <ul className="mt-3 space-y-2 text-sm text-[#5a4663]">
                  {widget.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22002b]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CUSTOMIZATION & EXTRA FEATURES */}
      <section
        id="customization"
        className="scroll-mt-20 bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#430a52]">
              Tailored to Your Device
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#22002b] sm:text-4xl">
              Customization &amp; Extra Features
            </h2>
            <p className="mt-3 text-base text-[#5a4663]">
              Salarm offers extensive user interface theme options and
              system-level integrations.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {/* Appearance & Themes */}
            <div className="rounded-3xl border border-[#e7dce9] bg-[#faf8fb] p-8">
              <h3 className="text-xl font-bold text-[#22002b]">
                Appearance &amp; Themes
              </h3>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#5a4663]">
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong className="text-[#22002b]">
                      Light, Dark &amp; AMOLED Themes:
                    </strong>{" "}
                    Includes a pure black AMOLED mode to optimize battery
                    consumption on OLED displays.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong className="text-[#22002b]">Dynamic Colors:</strong>{" "}
                    Material You dynamic color palette integration for Android
                    12+.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#ffcc00] ring-2 ring-[#22002b]/20" />
                  <span>
                    <strong className="text-[#22002b]">Clock Styles:</strong>{" "}
                    Switchable digital and analog clock visual styles across
                    screensavers and main tabs.
                  </span>
                </li>
              </ul>
            </div>

            {/* System & Power Features */}
            <div className="rounded-3xl border border-[#e7dce9] bg-[#faf8fb] p-8">
              <h3 className="text-xl font-bold text-[#22002b]">
                System &amp; Power Features
              </h3>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#5a4663]">
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#22002b]" />
                  <span>
                    <strong className="text-[#22002b]">
                      Quick Settings Tiles:
                    </strong>{" "}
                    Toggle app functions directly from the Android Quick
                    Settings shade (Android 7+).
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#22002b]" />
                  <span>
                    <strong className="text-[#22002b]">
                      Backup &amp; Restore:
                    </strong>{" "}
                    Full JSON backup and restore for alarms, locations, and
                    application preferences.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#22002b]" />
                  <span>
                    <strong className="text-[#22002b]">
                      Direct Boot Support:
                    </strong>{" "}
                    Operates seamlessly during system boot before device
                    unlocking (
                    <a
                      href="https://developer.android.com/privacy-and-security/direct-boot"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-semibold text-[#22002b] underline decoration-[#ffcc00] underline-offset-2"
                    >
                      Direct Boot
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                    ).
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#22002b]" />
                  <span>
                    <strong className="text-[#22002b]">
                      Snapdragon Power-Off Alarms:
                    </strong>{" "}
                    Compatibility with hardware power-off alarm triggers on
                    select Snapdragon devices.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#22002b]" />
                  <span>
                    <strong className="text-[#22002b]">
                      Reproducible Builds:
                    </strong>{" "}
                    Fully transparent open-source builds (
                    <a
                      href="https://reproducible-builds.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-semibold text-[#22002b] underline decoration-[#ffcc00] underline-offset-2"
                    >
                      Reproducible Builds
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                    ).
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#22002b] py-16 text-white">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Try Salarm on Android
            </h2>
            <p className="mt-2 text-sm text-white/75 sm:text-base">
              Currently available on Android only. Check the latest release
              status and download options.
            </p>
          </div>
          <Link
            href="/download"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#ffcc00] px-6 py-3 text-sm font-bold text-[#22002b] transition-all hover:bg-[#ffd633]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Page</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
