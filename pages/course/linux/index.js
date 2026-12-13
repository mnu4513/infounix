import React from "react";
import Head from "next/head";
import LinuxLayout from "../../../components/linux/LinuxLayout";
import CourseCurriculum from "../../../components/common/CourseCurriculum";
import { linuxLessons } from "../../../components/linux/LinuxLessons";
import { motion } from "framer-motion";

const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay, duration: 0.5, ease: "easeOut" },
  },
});

export default function LinuxOverviewPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "linux-installation-and-setup") || {};

  return (
    <>
      <Head>
        <title>Linux System Administration Course | InfoUnix</title>

        <meta
          name="description"
          content="Learn Linux System Administration from beginner to advanced with practical hands-on labs, command-line training, shell scripting, networking, and server management."
        />
      </Head>

      <LinuxLayout>
        <header className="mb-6">
          <h1 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-2xl font-semibold text-transparent md:text-3xl">
            Linux System Administration Course
          </h1>

          <p className="mt-1 text-sm text-slate-950 dark:text-slate-300">
            (Linux Administration Course for Beginners)
          </p>

          <hr className="mt-3 border-slate-800" />
        </header>

        <div className="space-y-6 text-sm leading-relaxed text-slate-950 dark:text-slate-200">
          {/* INTRO */}
          <section>
            <p>
              Learn essential Linux administration skills and gain practical
              experience managing real Linux servers with this comprehensive
              Linux System Administration course.
            </p>

            <p className="mt-3">
              Whether you&apos;re a beginner starting your Linux journey or an
              experienced IT professional looking to strengthen your server
              administration skills, this course will help you master Linux
              fundamentals, system management, networking, shell scripting, and
              troubleshooting.
            </p>
          </section>

          {/* VIDEO */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp(0.1)}
            className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-950/80"
          >
            {lesson.videoUrl && !lesson.videoUrl.includes("YOUR_VIDEO_ID") ? (
              <div className="aspect-video w-full">
                <iframe
                  src={lesson.videoUrl}
                  title={lesson.title || "Linux Installation and Setup"}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
              <span aria-hidden="true">🎬</span> The video for this lesson is coming soon. The written guide below covers everything step by step.
            </div>
            )}
          </motion.div>

          {/* PREREQUISITES */}
          <section>
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-lg font-semibold text-transparent">
              Prerequisites
            </h2>

            <p className="mt-2">
              To get the most out of this course, you should have:
            </p>

            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Basic computer knowledge and operating system concepts.</li>

              <li>
                Familiarity with command-line interfaces is helpful but not
                mandatory.
              </li>

              <li>
                Interest in Linux servers, system administration, and
                troubleshooting.
              </li>
            </ul>
          </section>

          <hr className="border-slate-800" />

          {/* WHO SHOULD ENROLL */}
          <section>
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-lg font-semibold text-transparent">
              Who Should Enroll?
            </h2>

            <p className="mt-2">This course is ideal for:</p>

            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                Students interested in Linux and Unix system administration
                careers.
              </li>

              <li>
                Beginners who want to learn Linux from scratch with practical
                examples.
              </li>

              <li>
                System administrators managing Linux-based environments and
                servers.
              </li>

              <li>
                DevOps engineers and IT professionals looking to improve Linux
                administration skills.
              </li>
            </ul>
          </section>

          <hr className="border-slate-800" />

          {/* COURSE FORMAT */}
          <section>
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-lg font-semibold text-transparent">
              Course Format
            </h2>

            <p className="mt-2">This course includes:</p>

            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                Beginner-friendly explanations in simple Hindi with practical
                real-world examples.
              </li>

              <li>
                Hands-on Linux terminal demonstrations and live server
                administration labs.
              </li>

              <li>
                Step-by-step tutorials covering file systems, users, services,
                networking, permissions, and security.
              </li>

              <li>
                Shell scripting practice for automation and Linux productivity.
              </li>

              <li>
                Troubleshooting exercises and real Linux administration
                scenarios.
              </li>
            </ul>
          </section>

          <hr className="border-slate-800" />

          {/* WHAT YOU WILL LEARN */}
          <section>
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-lg font-semibold text-transparent">
              What You Will Learn
            </h2>

            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>Linux installation and system setup.</li>

              <li>Linux command-line fundamentals.</li>

              <li>User and group management.</li>

              <li>File permissions and ownership.</li>

              <li>Package management and software installation.</li>

              <li>Disk management and file systems.</li>

              <li>System services and process management.</li>

              <li>Networking and SSH configuration.</li>

              <li>Shell scripting and task automation.</li>

              <li>Linux server troubleshooting techniques.</li>
            </ul>
          </section>
        </div>
        <CourseCurriculum course="linux" />
      </LinuxLayout>
    </>
  );
}