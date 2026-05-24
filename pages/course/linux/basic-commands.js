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

/* ---------- Command snippets shown in individual terminals ---------- */

const basicCommandSnippets = [
  {
    id: "uname",
    title: "Check Linux system information",
    description:
      "Use uname to identify the Linux kernel version, hostname and hardware platform.",
    content: `[root@linux ~]# uname -a
Linux linux 5.15.0-91-generic #101-Ubuntu SMP x86_64 GNU/Linux

[root@linux ~]# uname -r
5.15.0-91-generic`,
  },

  {
    id: "pwd",
    title: "Display the current working directory",
    description:
      "pwd shows the exact directory your current terminal session is using.",
    content: `[root@linux ~]# pwd
/root

[root@linux ~]# cd /var/log

[root@linux /var/log]# pwd
/var/log`,
  },

  {
    id: "date",
    title: "Check system date and time",
    description:
      "Use the date command to verify current server time and timezone settings.",
    content: `[root@linux ~]# date
Wed Jan 10 14:23:45 IST 2024`,
  },

  {
    id: "ls",
    title: "List files and directories",
    description:
      "The ls command displays files and folders inside the current directory.",
    content: `[root@linux ~]# ls
backup.sh  scripts  notes.txt

[root@linux ~]# ls -lh
total 24K
-rwxr-xr-x  1 root root 2.1K Jan 10 11:15 backup.sh
-rw-r--r--  1 root root 1.2K Jan 10 11:20 notes.txt
drwxr-xr-x  2 root root 4.0K Jan 10 11:18 scripts`,
  },

  {
    id: "cd",
    title: "Navigate between directories",
    description:
      "Use cd to move through the Linux filesystem hierarchy safely.",
    content: `[root@linux ~]# cd /etc

[root@linux /etc]# pwd
/etc

[root@linux /etc]# cd ..

[root@linux /]#`,
  },

  {
    id: "cat",
    title: "Display file contents",
    description:
      "The cat command quickly displays text files directly inside the terminal.",
    content: `[root@linux ~]# cat /etc/os-release
NAME="Ubuntu"
VERSION="22.04 LTS (Jammy Jellyfish)"`,
  },

  {
    id: "df",
    title: "Check filesystem disk usage",
    description:
      "df -h displays mounted filesystems and available disk space in human-readable format.",
    content: `[root@linux ~]# df -h
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda2        50G  6.2G   41G  14% /
tmpfs           1.9G     0  1.9G   0% /run/user/0`,
  },

  {
    id: "bc",
    title: "Use the command-line calculator",
    description:
      "bc provides simple arithmetic operations directly from the terminal.",
    content: `[root@linux ~]# bc
10+25
35
quit`,
  },

  {
    id: "which",
    title: "Locate executable command paths",
    description:
      "which identifies the binary that will execute when a command is entered.",
    content: `[root@linux ~]# which ls
/usr/bin/ls

[root@linux ~]# which bash
/usr/bin/bash`,
  },

  {
    id: "tty",
    title: "Identify the current terminal session",
    description:
      "tty displays the pseudo-terminal device attached to the active session.",
    content: `[root@linux ~]# tty
/dev/pts/0`,
  },

  {
    id: "hostname",
    title: "Display or change the hostname",
    description:
      "The hostname command identifies the Linux server on a network.",
    content: `[root@linux ~]# hostname
linux

[root@linux ~]# hostnamectl set-hostname server1

[root@linux ~]# hostname
server1`,
  },
];

export default function BasicCommandsPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "basic-commands") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Basic Commands"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn essential Linux commands like uname, pwd, ls, cd, cat, df and hostname with practical terminal examples and beginner-friendly explanations."
          }
        />
      </Head>

      <LinuxLayout activeSlug="basic-commands">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Linux · Lesson 3
          </p>

          <h1 className="mt-1 bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-2xl font-semibold text-transparent md:text-3xl">
            {lesson.title || "Basic Commands in Linux"}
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
                title={lesson.title || "Basic Commands in Linux"}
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
          {/* Overview */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Goal of this lesson
            </h2>

            <p>
              Before working with Linux users, services, networking or shell
              scripting, you must first become comfortable with the Linux
              terminal and essential command-line tools.
            </p>

            <p>
              In this lesson, you will learn how to inspect Linux system
              information, move between directories, read files and check
              storage usage using safe beginner-friendly commands.
            </p>

            <p>
              These commands are the foundation for almost every Linux
              administration and DevOps task you will perform later.
            </p>
          </section>

          {/* Concept cards */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Core command-line concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiMonitor className="text-lg" />}
                title="System inspection"
                text="Commands like uname, hostname and date help administrators identify Linux versions, server names and environment details."
              />

              <FeatureCard
                icon={<FiFolder className="text-lg" />}
                title="Filesystem navigation"
                text="Commands such as pwd, ls and cd allow you to safely move through Linux directories and inspect files."
              />

              <FeatureCard
                icon={<FiTerminal className="text-lg" />}
                title="Terminal productivity"
                text="Utilities like which, tty and bc improve command-line efficiency, troubleshooting and scripting workflows."
              />
            </div>
          </section>

          {/* Commands */}
          <section className="space-y-5">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Step-by-step Linux command practice
            </h2>

            <p>
              The following examples demonstrate a realistic Linux terminal
              workflow. Practice every command carefully and observe how the
              shell prompt and command outputs change.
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
                  contextLabel="linux-lab"
                  maxHeight="16rem"
                />
              </div>
            ))}
          </section>

          {/* Categories */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Important command categories
            </h2>

            <p>
              Instead of memorizing commands randomly, it is better to group
              them by purpose. Most Linux commands fit into one of the following
              categories.
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              <FeatureCard
                icon={<FiInfo className="text-lg" />}
                title="System information"
                text="Commands such as uname, date and hostname help identify kernel versions, time settings and server identity."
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
                text="The man command provides built-in Linux documentation and usage details for most commands."
              />
            </div>
          </section>

          {/* Good habits */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Good command-line habits
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Safe administration practices"
                points={[
                  "Verify your current directory before modifying files or running scripts.",
                  "Use pwd and ls frequently to avoid accidental changes.",
                  "Read command outputs carefully instead of blindly executing commands.",
                ]}
              />

              <BulletCard
                heading="Learning and troubleshooting"
                points={[
                  "Use man pages regularly to understand command syntax and options.",
                  "Practice commands repeatedly inside your Linux lab environment.",
                  "Focus on understanding command behavior instead of memorizing outputs.",
                ]}
              />
            </div>
          </section>

          {/* Summary */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Important commands covered in this lesson
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="System and session information"
                points={[
                  "uname -a → display complete Linux kernel information",
                  "uname -r → display Linux kernel release version",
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
                  "cat /etc/os-release → display Linux distribution information",
                  "more /var/log/syslog → read logs page by page",
                  "less /var/log/syslog → navigate large files easily",
                  "tail -f /var/log/syslog → monitor logs in real time",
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

          {/* Practice */}
          <section className="space-y-3 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-4 shadow-lg shadow-emerald-900/40">
            <h2 className="flex items-center gap-2 bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-sm font-semibold text-transparent">
              Practice tasks for your Linux lab
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-emerald-50">
              <li>
                Log in to your Linux virtual machine and execute every command
                shown in this lesson.
              </li>

              <li>
                Record the outputs of <code>uname -a</code>,
                <code>df -h</code> and <code>ps -ef | head</code> to better
                understand your Linux environment.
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
              learning Linux user and group management.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}