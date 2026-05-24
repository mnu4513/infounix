// pages/course/linux/introduction-to-linux.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";

import LinuxLayout from "../../../components/linux/LinuxLayout";
import FeatureCard from "../../../components/linux/FeatureCard";
import BulletCard from "../../../components/linux/BulletCard";
import { linuxLessons } from "../../../components/linux/LinuxLessons";

import {
  FiTerminal,
  FiServer,
  FiShield,
  FiCode,
  FiArrowRight,
} from "react-icons/fi";

const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay, duration: 0.5, ease: "easeOut" },
  },
});

export default function IntroductionToLinuxPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "introduction-to-linux") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Introduction to Linux"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn what Linux is, why it powers modern servers and cloud platforms, and how Linux system administration works in real-world environments."
          }
        />
      </Head>

      <LinuxLayout activeSlug="introduction-to-linux">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Linux · Lesson 1
          </p>

          <h1 className="mt-1 bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-2xl font-semibold text-transparent md:text-3xl">
            {lesson.title || "Introduction to Linux"}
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
                title={lesson.title || "Introduction to Linux"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : (
            <div className="flex aspect-video w-full items-center justify-center text-xs text-slate-400">
              Add the YouTube embed URL for this lesson in{" "}
              <code className="mx-1 rounded bg-slate-900 px-1">
                components/linux/LinuxLessons.js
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
          {/* What is Linux */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              What is Linux?
            </h2>

            <p>
              Linux is a powerful open-source operating system used across
              servers, cloud platforms, supercomputers, enterprise systems and
              even Android smartphones.
            </p>

            <p>
              It is known for{" "}
              <span className="text-sky-300">
                stability, security, flexibility and performance
              </span>
              , making it the preferred operating system for modern
              infrastructure and server environments.
            </p>

            <p>
              Today, Linux powers a huge portion of the internet including web
              servers, cloud services, DevOps platforms, Kubernetes clusters and
              enterprise applications.
            </p>
          </section>

          {/* Features */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Why is Linux so popular?
            </h2>

            <p>
              Linux became the backbone of modern IT because it is lightweight,
              customizable and extremely reliable for production workloads.
            </p>

            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <FeatureCard
                icon={<FiTerminal className="text-lg" />}
                title="Command-Line Power"
                text="Linux gives administrators complete control through the terminal, making automation and troubleshooting fast and efficient."
              />

              <FeatureCard
                icon={<FiServer className="text-lg" />}
                title="Server Dominance"
                text="Most modern servers, cloud systems and hosting platforms run Linux because of its performance and reliability."
              />

              <FeatureCard
                icon={<FiShield className="text-lg" />}
                title="Security & Stability"
                text="Linux is widely trusted for secure and stable long-running environments with minimal downtime."
              />

              <FeatureCard
                icon={<FiCode className="text-lg" />}
                title="Open Source Ecosystem"
                text="Thousands of tools, packages and distributions are freely available, supported by a massive global community."
              />
            </div>
          </section>

          {/* Where Linux is used */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Where is Linux used?
            </h2>

            <p>
              As a Linux administrator, you can work across many industries and
              technologies because Linux is everywhere.
            </p>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Cloud & DevOps"
                points={[
                  "AWS, Azure & Google Cloud servers",
                  "Docker & Kubernetes environments",
                  "CI/CD and automation systems",
                ]}
              />

              <BulletCard
                heading="Web Hosting"
                points={[
                  "Apache & Nginx web servers",
                  "Shared hosting and VPS platforms",
                  "Database and backend servers",
                ]}
              />

              <BulletCard
                heading="Enterprise Infrastructure"
                points={[
                  "Internal company servers",
                  "Virtualization and storage systems",
                  "Monitoring and logging platforms",
                ]}
              />

              <BulletCard
                heading="Cybersecurity & Networking"
                points={[
                  "Security appliances and firewalls",
                  "Penetration testing environments",
                  "Network automation systems",
                ]}
              />
            </div>
          </section>

          {/* Linux distributions */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Popular Linux Distributions
            </h2>

            <p>
              Linux comes in different distributions (distros). Each distro is
              built for specific use cases but shares the same Linux foundation.
            </p>

            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70">
              <div className="grid grid-cols-2 text-xs font-semibold text-slate-300">
                <div className="border-b border-slate-800 px-3 py-2">
                  Distribution
                </div>

                <div className="border-b border-slate-800 px-3 py-2">
                  Common Usage
                </div>
              </div>

              <div className="grid grid-cols-2 text-[11px] text-slate-200">
                <div className="border-r border-slate-800 px-3 py-2">
                  <span className="font-semibold">Ubuntu</span>
                </div>

                <div className="px-3 py-2">
                  Beginner-friendly servers and desktops.
                </div>

                <div className="border-r border-t border-slate-800 px-3 py-2">
                  <span className="font-semibold">RHEL / Rocky Linux</span>
                </div>

                <div className="border-t border-slate-800 px-3 py-2">
                  Enterprise server environments.
                </div>

                <div className="border-r border-t border-slate-800 px-3 py-2">
                  <span className="font-semibold">Debian</span>
                </div>

                <div className="border-t border-slate-800 px-3 py-2">
                  Stable servers and infrastructure systems.
                </div>

                <div className="border-r border-t border-slate-800 px-3 py-2">
                  <span className="font-semibold">Arch Linux</span>
                </div>

                <div className="border-t border-slate-800 px-3 py-2">
                  Advanced users and custom setups.
                </div>
              </div>
            </div>

            <p>
              In this course, you&apos;ll learn concepts that work across most
              Linux distributions so you can confidently adapt to different
              environments.
            </p>
          </section>

          {/* Linux vs Windows */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Linux vs Windows – quick comparison
            </h2>

            <p>
              Linux administration is very different from Windows system
              management because Linux relies heavily on the command line,
              scripting and configuration files.
            </p>

            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70">
              <div className="grid grid-cols-2 text-xs font-semibold text-slate-300">
                <div className="border-b border-slate-800 px-3 py-2">
                  Windows
                </div>

                <div className="border-b border-slate-800 px-3 py-2">
                  Linux
                </div>
              </div>

              <div className="grid grid-cols-2 text-[11px] text-slate-200">
                <div className="border-r border-slate-800 px-3 py-2">
                  GUI-focused administration.
                </div>

                <div className="px-3 py-2">
                  Command-line focused administration.
                </div>

                <div className="border-r border-t border-slate-800 px-3 py-2">
                  Proprietary operating system.
                </div>

                <div className="border-t border-slate-800 px-3 py-2">
                  Open-source and highly customizable.
                </div>

                <div className="border-r border-t border-slate-800 px-3 py-2">
                  Common in desktops and office systems.
                </div>

                <div className="border-t border-slate-800 px-3 py-2">
                  Dominates servers, cloud and DevOps.
                </div>
              </div>
            </div>
          </section>

          {/* Final */}
          <section className="space-y-3 rounded-2xl border border-sky-600/50 bg-sky-500/10 p-4 shadow-lg shadow-sky-900/40">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-sm font-semibold text-transparent">
              After this course, you should be able to…
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-sky-50">
              <li>
                Navigate Linux systems confidently using the command line.
              </li>

              <li>
                Manage users, permissions, services and packages.
              </li>

              <li>
                Understand Linux server administration fundamentals.
              </li>

              <li>
                Perform networking, troubleshooting and automation tasks.
              </li>

              <li>
                Work comfortably with real-world Linux environments.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-sky-200">
              Next up: we will install Linux and explore the first boot process,
              terminal basics and filesystem structure.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}