// pages/course/linux/grep-command.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiFilter,
  FiFileText,
  FiArrowRight,
  FiCode,
  FiTerminal,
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

const grepSnippets = [
  {
    id: "basic-grep",
    title: "Search pattern using grep",
    description:
      "Search for matching patterns inside files using the grep command.",
    content: `[root@localhost ~]# grep root /etc/passwd
root:x:0:0:root:/root:/bin/bash
operator:x:11:0:operator:/root:/sbin/nologin
[root@localhost ~]#`,
  },

  {
    id: "count-matches",
    title: "Count matching lines",
    description:
      "Use the -c option to count the number of matching lines.",
    content: `[root@localhost ~]# grep -c root /etc/passwd
2
[root@localhost ~]#`,
  },

  {
    id: "ignore-case",
    title: "Ignore case while searching",
    description:
      "Use the -i option to ignore uppercase and lowercase differences.",
    content: `[root@localhost ~]# grep -i RooT /etc/passwd
root:x:0:0:root:/root:/bin/bash
operator:x:11:0:operator:/root:/sbin/nologin
[root@localhost ~]#`,
  },

  {
    id: "line-number",
    title: "Display line numbers",
    description:
      "Use the -n option to show line numbers with matching results.",
    content: `[root@localhost ~]# grep -n root /etc/passwd
1:root:x:0:0:root:/root:/bin/bash
10:operator:x:11:0:operator:/root:/sbin/nologin
[root@localhost ~]#`,
  },

  {
    id: "matched-only",
    title: "Show only matched text",
    description:
      "Use the -o option to display only the matched part of the line.",
    content: `[root@localhost ~]# grep -o root /etc/passwd
root
root
root
root
[root@localhost ~]#`,
  },

  {
    id: "invert-match",
    title: "Invert match",
    description:
      "Use the -v option to display lines that do not contain the pattern.",
    content: `[root@localhost ~]# grep -v root /etc/passwd
bin:x:1:1:bin:/bin:/sbin/nologin
daemon:x:2:2:daemon:/sbin:/sbin/nologin
adm:x:3:4:adm:/var/adm:/sbin/nologin
ok:x:1000:1000::/home/ok:/bin/bash
doc:x:1001:1001::/home/doc:/bin/bash
dom:x:1002:1002::/home/dom:/bin/bash
[root@localhost ~]#`,
  },

  {
    id: "whole-word",
    title: "Search whole words only",
    description:
      "Use the -w option to match complete words only.",
    content: `[root@localhost ~]# grep -w ro /etc/passwd

[root@localhost ~]# grep ro /etc/passwd
root:x:0:0:root:/root:/bin/bash
operator:x:11:0:operator:/root:/sbin/nologin
[root@localhost ~]#`,
  },

  {
    id: "start-line",
    title: "Match start of line",
    description:
      "Use the ^ symbol to search for lines starting with a pattern.",
    content: `[root@localhost ~]# grep ^r /etc/passwd
root:x:0:0:root:/root:/bin/bash
rpc:x:32:32:Rpcbind Daemon:/var/lib/rpcbind:/sbin/nologin
rpcuser:x:29:29:RPC Service User:/var/lib/nfs:/sbin/nologin
[root@localhost ~]#`,
  },

  {
    id: "end-line",
    title: "Match end of line",
    description:
      "Use the $ symbol to search for lines ending with a pattern.",
    content: `[root@localhost ~]# grep bash$ /etc/passwd
root:x:0:0:root:/root:/bin/bash
ok:x:1000:1000::/home/ok:/bin/bash
doc:x:1001:1001::/home/doc:/bin/bash
dom:x:1002:1002::/home/dom:/bin/bash
[root@localhost ~]#`,
  },

  {
    id: "egrep",
    title: "Search using egrep or grep -E",
    description:
      "Use extended regular expressions to search multiple patterns.",
    content: `[root@localhost ~]# egrep -i "root|bash" /etc/passwd
root:x:0:0:root:/root:/bin/bash
operator:x:11:0:operator:/root:/sbin/nologin
ok:x:1000:1000::/home/ok:/bin/bash
doc:x:1001:1001::/home/doc:/bin/bash
dom:x:1002:1002::/home/dom:/bin/bash
[root@localhost ~]#

[root@localhost ~]# grep -E -i "Root|Bash" /etc/passwd
root:x:0:0:root:/root:/bin/bash
operator:x:11:0:operator:/root:/sbin/nologin
ok:x:1000:1000::/home/ok:/bin/bash
doc:x:1001:1001::/home/doc:/bin/bash
dom:x:1002:1002::/home/dom:/bin/bash
[root@localhost ~]#`,
  },

  {
    id: "fgrep",
    title: "Search using fgrep or grep -F",
    description:
      "Search fixed strings without treating special characters as regular expressions.",
    content: `[root@localhost ~]# fgrep roo /etc/passwd
root:x:0:0:root:/root:/bin/bash
operator:x:11:0:operator:/root:/sbin/nologin
[root@localhost ~]#

[root@localhost ~]# grep -F root /etc/passwd
root:x:0:0:root:/root:/bin/bash
operator:x:11:0:operator:/root:/sbin/nologin
[root@localhost ~]#`,
  },
];

export default function GrepCommandPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "grep-command") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "grep Command"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn how to filter and search data using grep, egrep and fgrep commands in Linux with practical examples."
          }
        />
      </Head>

      <LinuxLayout activeSlug="grep-command">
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
            {lesson.title || "Filter Data Using grep Command"}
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
                title={lesson.title || "grep Command"}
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
              Understanding grep command
            </h2>

            <p>
              The <span className="font-semibold">grep</span> command is one of
              the most powerful Linux utilities used for searching and filtering
              text data.
            </p>

            <p>
              It scans files or command outputs and displays lines that match a
              specified pattern.
            </p>

            <p>
              Linux administrators frequently use grep for log analysis,
              troubleshooting, searching configuration files and processing
              command outputs.
            </p>
          </section>

          {/* Core concepts */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Core grep concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiSearch className="text-lg" />}
                title="Pattern searching"
                text="grep searches files and command outputs for matching patterns."
              />

              <FeatureCard
                icon={<FiFilter className="text-lg" />}
                title="Data filtering"
                text="It helps filter useful information from large amounts of text data."
              />

              <FeatureCard
                icon={<FiTerminal className="text-lg" />}
                title="Regular expressions"
                text="grep supports regular expressions for advanced pattern matching."
              />
            </div>
          </section>

          {/* Types */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Types of grep commands
            </h2>

            <div className="grid gap-3 md:grid-cols-3">
              <BulletCard
                heading="grep"
                points={[
                  "Standard Linux text searching command.",
                  "Supports basic regular expressions.",
                  "Most commonly used filtering utility.",
                ]}
              />

              <BulletCard
                heading="egrep / grep -E"
                points={[
                  "Supports extended regular expressions.",
                  "Useful for multiple pattern searches.",
                  "Recommended modern usage is grep -E.",
                ]}
              />

              <BulletCard
                heading="fgrep / grep -F"
                points={[
                  "Searches fixed strings literally.",
                  "Does not interpret regex symbols.",
                  "Recommended modern usage is grep -F.",
                ]}
              />
            </div>
          </section>

          {/* Common options */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Common grep options
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Search modifiers"
                points={[
                  "-i ignores uppercase and lowercase differences.",
                  "-v displays lines that do not match.",
                  "-w searches complete words only.",
                  "-n shows line numbers.",
                ]}
              />

              <BulletCard
                heading="Output controls"
                points={[
                  "-c counts matching lines.",
                  "-o displays only matched text.",
                  "^ matches start of line.",
                  "$ matches end of line.",
                ]}
              />
            </div>
          </section>

          {/* Practical examples */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practical Linux examples
            </h2>

            <p>
              The following examples demonstrate how to search and filter data
              using grep, egrep and fgrep commands.
            </p>

            {grepSnippets.map((snippet, index) => (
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
                  contextLabel="linux-grep"
                  maxHeight="18rem"
                />
              </div>
            ))}
          </section>

          {/* Best practices */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Best practices while using grep
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Efficient searching"
                points={[
                  "Use specific patterns to reduce unnecessary output.",
                  "Combine grep with pipes for advanced filtering.",
                  "Use grep -i when case sensitivity is not important.",
                ]}
              />

              <BulletCard
                heading="Regex handling"
                points={[
                  "Use grep -E for extended regular expressions.",
                  "Use grep -F for fixed-string searches.",
                  "Test regular expressions carefully before using them in scripts.",
                ]}
              />
            </div>
          </section>

          {/* Practice section */}
          <section className="space-y-3 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-4 shadow-lg shadow-emerald-900/40">
            <h2 className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practice tasks for your Linux lab
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-emerald-50">
              <li>
                Search for the word <code>root</code> inside{" "}
                <code>/etc/passwd</code>.
              </li>

              <li>
                Count matching lines using <code>grep -c</code>.
              </li>

              <li>
                Display matching lines with line numbers using{" "}
                <code>grep -n</code>.
              </li>

              <li>
                Practice inverse matching using <code>grep -v</code>.
              </li>

              <li>
                Search multiple patterns using <code>grep -E</code>.
              </li>

              <li>
                Practice fixed-string searching using{" "}
                <code>grep -F</code>.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              In upcoming lessons, you will continue learning Linux text
              processing, regular expressions and shell scripting techniques.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}