// pages/course/linux/date-time-commands.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiClock,
  FiCalendar,
  FiGlobe,
  FiSettings,
  FiArrowRight,
  FiMonitor,
} from "react-icons/fi";

import LinuxLayout from "../../../components/linux/LinuxLayout";
import { linuxLessons } from "../../../components/linux/LinuxLessons";
import FeatureCard from "../../../components/linux/FeatureCard";
import BulletCard from "../../../components/linux/BulletCard";
import TerminalOutput from "../../../components/TerminalOutput";

const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay, duration: 0.5, ease: "easeOut" },
  },
});

/* ---------- Command snippets ---------- */

const dateTimeSnippets = [
  {
    id: "date",
    title: "Check current date and time",
    description:
      "The date command displays the current system date, time and timezone.",
    content: `[root@localhost ~]# date
Thu Dec 19 04:51:11 PM IST 2024
[root@localhost ~]#`,
  },

  {
    id: "cal",
    title: "Print current month's calendar",
    description:
      "The cal command shows the calendar for the current month.",
    content: `[root@localhost ~]# cal
    December 2024
Su Mo Tu We Th Fr Sa
 1  2  3  4  5  6  7
 8  9 10 11 12 13 14
15 16 17 18 19 20 21
22 23 24 25 26 27 28
29 30 31

[root@localhost ~]#`,
  },

  {
    id: "cal-year",
    title: "Display calendar for a specific year",
    description:
      "You can print the full calendar for any year using cal <year>.",
    content: `[root@localhost ~]# cal 2026

                            2026

      January               February               March
Su Mo Tu We Th Fr Sa  Su Mo Tu We Th Fr Sa  Su Mo Tu We Th Fr Sa
             1  2  3   1  2  3  4  5  6  7   1  2  3  4  5  6  7

[root@localhost ~]#`,
  },

  {
    id: "cal-month",
    title: "Display calendar for a specific month",
    description:
      "Use cal with a month name to display that month’s calendar.",
    content: `[root@localhost ~]# cal March

     March 2024
Su Mo Tu We Th Fr Sa
                1  2
 3  4  5  6  7  8  9
10 11 12 13 14 15 16

[root@localhost ~]#`,
  },

  {
    id: "time-only",
    title: "Display current time only",
    description:
      "Use formatting options with date to print only the time.",
    content: `[root@localhost ~]# date +%H:%M:%S
16:58:30
[root@localhost ~]#`,
  },

  {
    id: "month-name",
    title: "Display current month name",
    description:
      "The +%B format option prints the full month name.",
    content: `[root@localhost ~]# date +%B
December
[root@localhost ~]#`,
  },

  {
    id: "day-name",
    title: "Display current day name",
    description:
      "The +%A format option prints the current weekday name.",
    content: `[root@localhost ~]# date +%A
Thursday
[root@localhost ~]#`,
  },

  {
    id: "timezone",
    title: "Display timezone offset",
    description:
      "The +%z option shows the current timezone offset from UTC.",
    content: `[root@localhost ~]# date +%z
+0530
[root@localhost ~]#`,
  },

  {
    id: "set-date",
    title: "Set system date and time",
    description:
      "Root users can manually update the system date and time.",
    content: `[root@localhost ~]# date -s "2024-12-19 17:20:00"
Thu Dec 19 05:20:00 PM IST 2024
[root@localhost ~]#`,
  },

  {
    id: "timedatectl",
    title: "Check detailed time configuration",
    description:
      "timedatectl provides detailed information about system time and timezone settings.",
    content: `[root@localhost ~]# timedatectl

               Local time: Thu 2024-12-19 17:20:59 IST
           Universal time: Thu 2024-12-19 11:50:59 UTC
                 RTC time: Thu 2024-12-19 11:51:04
                Time zone: Asia/Kolkata (IST, +0530)
System clock synchronized: no
              NTP service: active
          RTC in local TZ: no

[root@localhost ~]#`,
  },

  {
    id: "timezone-change",
    title: "Set a new timezone",
    description:
      "Use timedatectl set-timezone to configure a different system timezone.",
    content: `[root@localhost ~]# timedatectl set-timezone Asia/Kolkata

[root@localhost ~]# timedatectl

               Local time: Thu 2024-12-19 17:35:45 IST
                Time zone: Asia/Kolkata (IST, +0530)

[root@localhost ~]#`,
  },
];

export default function DateTimeCommandsPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "date-time-commands") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Date and Time Commands"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn Linux date, cal and timedatectl commands for managing system date, time, calendars and timezones."
          }
        />
      </Head>

      <LinuxLayout activeSlug="date-time-commands">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Linux · Lesson
          </p>

          <h1 className="mt-1 text-2xl font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent md:text-3xl">
            {lesson.title || "Date and Time Commands in Linux"}
          </h1>

          {lesson.short && (
            <p className="mt-1 max-w-2xl text-sm dark:text-slate-300">
              {lesson.short}
            </p>
          )}

          <div className="mt-3 h-px w-full bg-gradient-to-r from-[#ff5b5b] via-slate-700 to-transparent" />
        </motion.header>

        {/* VIDEO */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp(0.1)}
          className="mb-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80 shadow-lg shadow-slate-950/80"
        >
          {lesson.videoUrl ? (
            <div className="aspect-video w-full">
              <iframe
                src={lesson.videoUrl}
                title={lesson.title || "Date and Time Commands"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : (
            <div className="flex aspect-video w-full items-center justify-center text-xs text-slate-400">
              Add the YouTube embed URL for this lesson in{" "}
              <code className="mx-1 rounded bg-slate-900 px-1">
                components/linux/linuxLessons.js
              </code>
              .
            </div>
          )}
        </motion.div>

        {/* MAIN CONTENT */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp(0.15)}
          className="space-y-8 text-sm leading-relaxed dark:text-slate-200"
        >
          {/* Introduction */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Why date and time management matters
            </h2>

            <p>
              Correct system date and time settings are extremely important in
              Linux environments. Logs, scheduled jobs, authentication and
              distributed applications all depend on accurate time settings.
            </p>

            <p>
              Linux provides several utilities such as{" "}
              <span className="font-semibold">date</span>,{" "}
              <span className="font-semibold">cal</span> and{" "}
              <span className="font-semibold">timedatectl</span> for managing
              system time and timezone configuration.
            </p>
          </section>

          {/* Concepts */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Core date and time concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiClock className="text-lg" />}
                title="System time"
                text="Linux maintains system time used by applications, logs, scheduled tasks and services."
              />

              <FeatureCard
                icon={<FiCalendar className="text-lg" />}
                title="Calendar utilities"
                text="Commands like cal help administrators quickly view monthly and yearly calendars."
              />

              <FeatureCard
                icon={<FiGlobe className="text-lg" />}
                title="Timezones"
                text="Linux supports multiple global timezones and allows administrators to switch between them."
              />
            </div>
          </section>

          {/* Commands */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Step-by-step Linux date and time commands
            </h2>

            <p>
              Practice the following commands in your Linux lab to understand
              how date, time and timezone management works.
            </p>

            {dateTimeSnippets.map((snippet, index) => (
              <div key={snippet.id} className="space-y-2">
                <h3 className="text-sm font-semibold dark:text-slate-100">
                  {index + 1}. {snippet.title}
                </h3>

                <p className="text-xs dark:text-slate-300">
                  {snippet.description}
                </p>

                <TerminalOutput
                  content={snippet.content}
                  title="terminal — bash"
                  contextLabel="linux-lab"
                  maxHeight="18rem"
                />
              </div>
            ))}
          </section>

          {/* Categories */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Important command categories
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Date and calendar commands"
                points={[
                  "date → display or modify system date and time",
                  "cal → display monthly calendar",
                  "cal <year> → display yearly calendar",
                  "date +FORMAT → customize output formatting",
                ]}
              />

              <BulletCard
                heading="Timezone management"
                points={[
                  "timedatectl → display detailed time settings",
                  "timedatectl list-timezones → list all available timezones",
                  "timedatectl set-timezone → configure timezone",
                  "timedatectl status → verify synchronization status",
                ]}
              />
            </div>
          </section>

          {/* Best practices */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Good administration practices
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Time synchronization"
                points={[
                  "Enable NTP synchronization on production systems.",
                  "Verify timezone settings after installing Linux.",
                  "Keep system clocks synchronized across servers.",
                ]}
              />

              <BulletCard
                heading="Operational safety"
                points={[
                  "Avoid changing system time unnecessarily on active servers.",
                  "Incorrect time settings can break logs and authentication.",
                  "Use timedatectl instead of manually editing configuration files.",
                ]}
              />
            </div>
          </section>

          {/* Practice */}
          <section className="space-y-3 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-4 shadow-lg shadow-emerald-900/40">
            <h2 className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practice tasks for your Linux lab
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-emerald-50">
              <li>
                Run <code>date</code> and verify your current timezone.
              </li>

              <li>
                Display the calendar for your birth year using{" "}
                <code>cal YEAR</code>.
              </li>

              <li>
                Print only the current month name using{" "}
                <code>date +%B</code>.
              </li>

              <li>
                List all available timezones using{" "}
                <code>timedatectl list-timezones</code>.
              </li>

              <li>
                Change the timezone temporarily and verify the update using{" "}
                <code>timedatectl</code>.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              In upcoming lessons, you will continue learning important Linux
              administration commands and system-management tools.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}