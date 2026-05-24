// pages/course/linux/file-hierarchy-system.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiFolder,
  FiHardDrive,
  FiSettings,
  FiServer,
  FiTerminal,
  FiArrowRight,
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

/* ---------- Terminal snippets ---------- */

const fhsSnippets = [
  {
    id: "root-listing",
    title: "View top-level directories",
    description:
      "Use ls on the root filesystem to explore the Linux File Hierarchy Structure (FHS).",
    content: `[root@localhost /]# ls
afs  boot  etc   lib    media  opt   root  sbin  sys  usr
bin  dev   home  lib64  mnt    proc  run   srv   tmp  var`,
  },

  {
    id: "check-home",
    title: "Inspect user home directories",
    description:
      "The /home directory stores personal directories for normal users.",
    content: `[root@localhost /]# ls /home
devuser  opsuser  student

[root@localhost /]# ls -ld /home/devuser
drwx------ 2 devuser devuser 4096 Jan 12 10:20 /home/devuser`,
  },

  {
    id: "view-etc",
    title: "Inspect configuration files",
    description:
      "The /etc directory contains important system-wide configuration files.",
    content: `[root@localhost /]# ls /etc | head
adjtime
aliases
bashrc
crontab
fstab
group
hostname
hosts`,
  },

  {
    id: "proc-filesystem",
    title: "Explore the /proc virtual filesystem",
    description:
      "The /proc filesystem provides live kernel and process information.",
    content: `[root@localhost /]# ls /proc | head
1
10
100
101
acpi
buddyinfo
cmdline
cpuinfo

[root@localhost /]# cat /proc/cpuinfo | head`,
  },

  {
    id: "var-logs",
    title: "Check variable data in /var",
    description:
      "The /var directory stores logs, caches and runtime application data.",
    content: `[root@localhost /]# ls /var
account  cache  crash  lib  local  lock  log  mail  opt  run  spool  tmp

[root@localhost /]# ls /var/log
boot.log  cron  dmesg  messages  secure`,
  },

  {
    id: "tmp-directory",
    title: "Use temporary storage",
    description:
      "The /tmp directory is used for temporary files created by users and applications.",
    content: `[root@localhost /]# cd /tmp

[root@localhost /tmp]# touch testfile

[root@localhost /tmp]# ls
testfile`,
  },
];

export default function FileHierarchySystemPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "file-hierarchy-system") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "File Hierarchy Structure"} | Linux Course |
          InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn the Linux File Hierarchy Structure (FHS), important system directories and their purposes with practical examples."
          }
        />
      </Head>

      <LinuxLayout activeSlug="file-hierarchy-system">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Linux · Lesson 6
          </p>

          <h1 className="mt-1 text-2xl font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent md:text-3xl">
            {lesson.title || "Linux File Hierarchy Structure (FHS)"}
          </h1>

          {lesson.short && (
            <p className="mt-1 max-w-2xl text-sm dark:text-slate-300">
              {lesson.short}
            </p>
          )}

          <div className="mt-3 h-px w-full bg-gradient-to-r from-cyan-500 via-slate-700 to-transparent" />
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
                title={lesson.title || "Linux File Hierarchy Structure"}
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
          {/* Intro */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Understanding the Linux File Hierarchy Structure
            </h2>

            <p>
              In Linux, the root directory <code>/</code> is the top-level
              directory of the operating system. Every file, directory,
              partition and mounted filesystem exists somewhere under this root
              directory.
            </p>

            <p>
              Linux follows a standard structure called the{" "}
              <span className="font-semibold">
                File Hierarchy Structure (FHS)
              </span>
              , which organizes files into predictable locations so
              administrators and applications can easily locate system
              resources.
            </p>
          </section>

          {/* Core concepts */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Core filesystem concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiFolder className="text-lg" />}
                title="Root filesystem"
                text="Everything in Linux starts from the root directory /. All filesystems and directories branch from this location."
              />

              <FeatureCard
                icon={<FiSettings className="text-lg" />}
                title="Configuration & services"
                text="Directories like /etc, /var and /run contain important system configuration and runtime service data."
              />

              <FeatureCard
                icon={<FiHardDrive className="text-lg" />}
                title="System resources"
                text="Directories such as /proc, /sys and /dev expose hardware, kernel and process-related information."
              />
            </div>
          </section>

          {/* Root listing */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Exploring important Linux directories
            </h2>

            <p>
              The following examples show the most important directories you
              will work with as a Linux administrator.
            </p>

            {fhsSnippets.map((snippet, index) => (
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
                  maxHeight="16rem"
                />
              </div>
            ))}
          </section>

          {/* Important directories */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Important Linux directories and their purpose
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="/ (Root Directory)"
                points={[
                  "Top-level directory of Linux.",
                  "All filesystems and directories exist under root (/).",
                  "Acts as the parent of the entire Linux filesystem.",
                ]}
              />

              <BulletCard
                heading="/root and /home"
                points={[
                  "/root is the home directory for the root user.",
                  "/home stores home directories for normal users.",
                  "Each user normally has a dedicated subdirectory under /home.",
                ]}
              />

              <BulletCard
                heading="/boot and /etc"
                points={[
                  "/boot stores kernel and bootloader files.",
                  "/etc contains system-wide configuration files.",
                  "Administrators frequently work with files inside /etc.",
                ]}
              />

              <BulletCard
                heading="/bin and /sbin"
                points={[
                  "/bin stores essential user commands.",
                  "/sbin contains system administration binaries.",
                  "These commands are required for boot and recovery operations.",
                ]}
              />

              <BulletCard
                heading="/usr"
                points={[
                  "/usr contains user applications and libraries.",
                  "/usr/bin stores user binaries.",
                  "/usr/sbin stores administrative binaries.",
                ]}
              />

              <BulletCard
                heading="/lib and /lib64"
                points={[
                  "Contain shared libraries required by system binaries.",
                  "/lib64 stores libraries for 64-bit systems.",
                  "Critical for application execution.",
                ]}
              />

              <BulletCard
                heading="/var and /tmp"
                points={[
                  "/var stores changing data like logs and mail.",
                  "/tmp stores temporary files.",
                  "Log analysis often involves /var/log.",
                ]}
              />

              <BulletCard
                heading="/proc and /sys"
                points={[
                  "Virtual filesystems managed by the kernel.",
                  "/proc provides process and CPU information.",
                  "/sys exposes hardware and kernel data.",
                ]}
              />

              <BulletCard
                heading="/dev"
                points={[
                  "Contains device files for hardware components.",
                  "Represents disks, terminals and other devices.",
                  "Linux treats devices as files.",
                ]}
              />

              <BulletCard
                heading="/opt, /srv, /mnt and /media"
                points={[
                  "/opt is used for optional third-party software.",
                  "/srv stores service-related data.",
                  "/mnt and /media are used for mounted filesystems and removable media.",
                ]}
              />
            </div>
          </section>

          {/* Important notes */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Important administrator notes
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <FeatureCard
                icon={<FiServer className="text-lg" />}
                title="systemd and PID 1"
                text="In modern Linux distributions like RHEL 7+, systemd runs as PID 1 and manages system services and boot operations."
              />

              <FeatureCard
                icon={<FiTerminal className="text-lg" />}
                title="Virtual filesystems"
                text="Directories like /proc and /sys are generated dynamically by the kernel and do not physically exist on disk."
              />
            </div>
          </section>

          {/* Practice */}
          <section className="space-y-3 rounded-2xl border border-cyan-500/50 bg-cyan-500/10 p-4 shadow-lg shadow-cyan-900/40">
            <h2 className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Practice tasks for your Linux lab
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-cyan-50">
              <li>
                Run <code>ls /</code> and identify every top-level directory.
              </li>

              <li>
                Explore <code>/etc</code>, <code>/var/log</code> and{" "}
                <code>/home</code> to understand their contents.
              </li>

              <li>
                Use <code>cat /proc/cpuinfo</code> and{" "}
                <code>cat /proc/meminfo</code> to inspect live system
                information.
              </li>

              <li>
                Create temporary files inside <code>/tmp</code> and remove them
                safely.
              </li>

              <li>
                Practice navigating between directories using{" "}
                <code>cd</code>, <code>pwd</code> and <code>ls</code>.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-cyan-200">
              In the next lesson, you will learn Linux file permissions,
              ownership and access control mechanisms in detail.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}