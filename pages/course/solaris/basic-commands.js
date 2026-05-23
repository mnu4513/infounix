import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiFolder,
  FiFileText,
  FiHelpCircle,
  FiInfo,
  FiMonitor,
  FiTerminal,
  FiArrowRight,
} from "react-icons/fi";

import SolarisLayout from "../../../components/solaris/SolarisLayout";
import { solarisLessons } from "../../../components/solaris/SolarisLessons";
import FeatureCard from "../../../components/solaris/FeatureCard";
import BulletCard from "../../../components/solaris/BulletCard";
import TerminalOutput from "../../../components/TerminalOutput";

const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay, duration: 0.5, ease: "easeOut" },
  },
});

/* ---------- Command snippets shown in individual terminals ---------- */

const basicCommandSnippets = [
  {
    id: "uname",
    title: "Check Solaris system information",
    description:
      "Use uname to identify the Solaris version, hostname, kernel and hardware platform.",
    content: `[root@solaris ~]# uname -a
SunOS solaris 5.11 11.4 i86pc i386 i86pc

[root@solaris ~]# uname -r
5.11`,
  },

  {
    id: "pwd",
    title: "Display the current working directory",
    description:
      "pwd shows the exact directory your current terminal session is using.",
    content: `[root@solaris ~]# pwd
/root

[root@solaris ~]# cd /var/log

[root@solaris /var/log]# pwd
/var/log`,
  },

  {
    id: "date",
    title: "Check system date and time",
    description:
      "Use the date command to verify current server time and timezone settings.",
    content: `[root@solaris ~]# date
Wed Jan 10 14:23:45 IST 2024`,
  },

  {
    id: "ls",
    title: "List files and directories",
    description:
      "The ls command displays files and folders inside the current directory.",
    content: `[root@solaris ~]# ls
contact.cvf  scripts  backup.sh

[root@solaris ~]# ls -lh
total 24K
-rw-r--r--   1 root  root   12K Jan 10 11:10 contact.cvf
-rwxr-xr-x   1 root  root   2.1K Jan 10 11:15 backup.sh
drwxr-xr-x   2 root  root     2 Jan 10 11:18 scripts`,
  },

  {
    id: "cd",
    title: "Navigate between directories",
    description:
      "Use cd to move through the Solaris filesystem hierarchy safely.",
    content: `[root@solaris ~]# cd /var/log

[root@solaris /var/log]# pwd
/var/log

[root@solaris /var/log]# cd ..

[root@solaris /var]#`,
  },

  {
    id: "cat",
    title: "Display file contents",
    description:
      "The cat command quickly displays text files directly inside the terminal.",
    content: `[root@solaris ~]# cat /etc/release
                             Oracle Solaris 11.4
        Assembled xx Month 20xx`,
  },

  {
    id: "df",
    title: "Check filesystem disk usage",
    description:
      "df -h displays mounted filesystems and available disk space in human-readable format.",
    content: `[root@solaris ~]# df -h
Filesystem             Size   Used  Available Capacity  Mounted on
rpool/ROOT/solaris      49G   2.8G        43G     7%    /
swap                   3.7G   1.7M       3.7G     1%    /system/volatile`,
  },

  {
    id: "bc",
    title: "Use the command-line calculator",
    description:
      "bc provides simple arithmetic operations directly from the terminal.",
    content: `[root@solaris ~]# bc
5*10
50
quit`,
  },

  {
    id: "which",
    title: "Locate executable command paths",
    description:
      "which identifies the binary that will execute when a command is entered.",
    content: `[root@solaris ~]# which ls
/bin/ls

[root@solaris ~]# which bash
/usr/bin/bash`,
  },

  {
    id: "tty",
    title: "Identify the current terminal session",
    description:
      "tty displays the pseudo-terminal device attached to the active session.",
    content: `[root@solaris ~]# tty
/dev/pts/0`,
  },

  {
    id: "hostname",
    title: "Display or change the hostname",
    description:
      "The hostname command identifies the server on a network.",
    content: `[root@solaris ~]# hostname
solaris

[root@solaris ~]# hostname host1

[root@solaris ~]# bash

[root@host1 ~]# hostname
host1`,
  },
];

export default function BasicCommandsPage() {
  const lesson =
    solarisLessons.find((l) => l.slug === "basic-commands") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Basic Commands"} | Solaris Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn essential Solaris commands like uname, pwd, ls, cd, cat, df and hostname with practical terminal examples and administrator-focused explanations."
          }
        />
      </Head>

      <SolarisLayout activeSlug="basic-commands">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Solaris · Lesson 3
          </p>

          <h1 className="mt-1 text-2xl font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent md:text-3xl">
            {lesson.title || "Basic Commands in Solaris"}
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
                title={lesson.title || "Basic Commands in Solaris"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : (
            <div className="flex aspect-video w-full items-center justify-center text-xs text-slate-400">
              Add the YouTube embed URL for this lesson in{" "}
              <code className="mx-1 rounded bg-slate-900 px-1">
                components/solaris/solarisLessons.js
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
          {/* Overview */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Goal of this lesson
            </h2>

            <p>
              Before managing users, services, storage or networking in
              Solaris, you must first become comfortable with the command line
              environment and basic administrative commands.
            </p>

            <p>
              In this lesson you will learn how to inspect system information,
              move through directories, read files and check storage usage
              using safe and beginner-friendly Solaris commands.
            </p>

            <p>
              These commands form the foundation for almost every advanced
              Solaris administration task you will perform later in the course.
            </p>
          </section>

          {/* Concept cards */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Core command-line concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiMonitor className="text-lg" />}
                title="System inspection"
                text="Commands like uname, hostname and date help administrators identify Solaris versions, server names and environment details."
              />

              <FeatureCard
                icon={<FiFolder className="text-lg" />}
                title="Filesystem navigation"
                text="Commands such as pwd, ls and cd allow you to move safely through directories and inspect stored files."
              />

              <FeatureCard
                icon={<FiTerminal className="text-lg" />}
                title="Terminal productivity"
                text="Utilities like which, tty and bc improve command-line troubleshooting, scripting and session management."
              />
            </div>
          </section>

          {/* Step-by-step commands */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Step-by-step Solaris command practice
            </h2>

            <p>
              The following examples demonstrate a realistic Solaris terminal
              workflow. Practice each command carefully and observe how the
              shell prompt and command output change.
            </p>

            {basicCommandSnippets.map((snippet, index) => (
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
                  contextLabel="solaris-lab"
                  maxHeight="16rem"
                />
              </div>
            ))}
          </section>

          {/* Categories */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Important command categories
            </h2>

            <p>
              Instead of memorizing commands randomly, it is better to group
              them by purpose. Most Solaris commands fit into one of the
              following categories.
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              <FeatureCard
                icon={<FiInfo className="text-lg" />}
                title="System information"
                text="Commands such as uname, date and hostname help identify operating system details, time settings and server identity."
              />

              <FeatureCard
                icon={<FiFolder className="text-lg" />}
                title="Navigation and file listing"
                text="Commands like pwd, ls and cd are used for navigating directories and viewing filesystem contents."
              />

              <FeatureCard
                icon={<FiFileText className="text-lg" />}
                title="Viewing file contents"
                text="Commands such as cat, more, less and tail help administrators inspect configuration files and logs safely."
              />

              <FeatureCard
                icon={<FiHelpCircle className="text-lg" />}
                title="Getting help"
                text="The man command provides built-in documentation and usage information for almost every Solaris command."
              />
            </div>
          </section>

          {/* Good habits */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Good command-line habits
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Safe administration practices"
                points={[
                  "Verify your current directory before modifying files or running scripts.",
                  "Use commands like pwd and ls frequently to avoid accidental changes.",
                  "Read command outputs carefully instead of rushing through terminal sessions.",
                ]}
              />

              <BulletCard
                heading="Learning and troubleshooting"
                points={[
                  "Use man pages regularly to understand command options and syntax.",
                  "Practice commands repeatedly inside a safe Solaris lab environment.",
                  "Focus on understanding command behavior instead of memorizing outputs.",
                ]}
              />
            </div>
          </section>

          {/* Important commands summary */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Important commands covered in this lesson
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="System and session information"
                points={[
                  "uname -a → display complete operating system information",
                  "uname -r → display Solaris release version only",
                  "whoami → display currently logged-in user",
                  "date → display current date and system time",
                ]}
              />

              <BulletCard
                heading="Navigation commands"
                points={[
                  "pwd → show current working directory",
                  "ls → list files and directories",
                  "cd /path → move to another directory",
                  "cd .. → move one level upward",
                ]}
              />

              <BulletCard
                heading="Viewing file contents"
                points={[
                  "cat /etc/release → display Solaris version information",
                  "more /var/log/messages → read logs page by page",
                  "less /var/log/messages → navigate large files easily",
                  "tail -f /var/log/messages → monitor logs in real time",
                ]}
              />

              <BulletCard
                heading="Processes and storage"
                points={[
                  "df -h → display filesystem disk usage",
                  "du -sh * → display folder sizes",
                  "ps -ef → display complete process list",
                  "ps -ef | head → display only top process entries",
                ]}
              />
            </div>
          </section>

          {/* Practice box */}
          <section className="space-y-3 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-4 shadow-lg shadow-emerald-900/40">
            <h2 className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practice tasks for your Solaris lab
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-emerald-50">
              <li>
                Log in to your Solaris virtual machine and execute every
                command shown in this lesson.
              </li>

              <li>
                Record the outputs of <code>uname -a</code>,
                <code>df -h</code> and <code>ps -ef | head</code> to better
                understand your server environment.
              </li>

              <li>
                Use the <code>man</code> command for at least three commands,
                such as <code>man ls</code>, <code>man df</code> and
                <code>man ps</code>.
              </li>

              <li>
                Practice moving between directories and reading files until
                terminal navigation feels comfortable and natural.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              In the next lesson, you will build on these commands while
              learning user and group management in Solaris.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </SolarisLayout>
    </>
  );
}