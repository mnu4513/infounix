// pages/course/linux/linux-symbols.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiTerminal,
  FiArrowRight,
  FiFileText,
  FiLink,
  FiEdit,
  FiCode,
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

const symbolSnippets = [
  {
    id: "semicolon",
    title: "Semicolon ';'",
    description:
      "The semicolon allows multiple commands to run sequentially on a single line.",
    content: `[root@localhost usr]# cd
[root@localhost ~]# echo Hello; date; pwd; echo Done
Hello
Thu Dec 19 06:44:56 PM IST 2024
/root
Done
[root@localhost ~]#`,
  },

  {
    id: "pipe",
    title: "Pipe '|'",
    description:
      "The pipe symbol sends the output of one command as input to another command.",
    content: `[root@localhost ~]# ps aux | grep bash | wc -l
3
[root@localhost ~]#`,
  },

  {
    id: "greater-than",
    title: "Single greater than '>'",
    description:
      "Redirect command output into a file and overwrite existing content.",
    content: `[root@localhost ~]# echo "Hello World!" > output.txt
[root@localhost ~]# cat output.txt
Hello World!
[root@localhost ~]#`,
  },

  {
    id: "double-greater-than",
    title: "Double greater than '>>'",
    description:
      "Append command output to a file without removing existing content.",
    content: `[root@localhost ~]# echo "Hello Again" >> output.txt
[root@localhost ~]# cat output.txt
Hello World!
Hello Again
[root@localhost ~]#`,
  },

  {
    id: "tee",
    title: "tee command",
    description:
      "Display output on the terminal and simultaneously write it into a file.",
    content: `[root@localhost ~]# echo "Hello with tee command" | tee output.txt
Hello with tee command
[root@localhost ~]# cat output.txt
Hello with tee command
[root@localhost ~]#`,
  },

  {
    id: "tee-append",
    title: "tee -a command",
    description:
      "Append output into a file while also displaying it on the terminal.",
    content: `[root@localhost ~]# echo "Appending this message" | tee -a output.txt
Appending this message
[root@localhost ~]# cat output.txt
Hello with tee command
Hello with tee -a command
Appending this message
[root@localhost ~]#`,
  },
];

export default function LinuxSymbolsPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "linux-symbols") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Linux Symbols"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn important Linux command-line symbols such as semicolon, pipe, redirection operators and tee command with practical examples."
          }
        />
      </Head>

      <LinuxLayout activeSlug="linux-symbols">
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
            {lesson.title || "Linux Symbols and Redirection Operators"}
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
                title={lesson.title || "Linux Symbols"}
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
              Understanding Linux symbols
            </h2>

            <p>
              Linux shells provide special symbols and operators that help users
              combine commands, redirect output and manage command execution
              efficiently.
            </p>

            <p>
              These symbols are extremely important in shell scripting,
              automation and day-to-day Linux administration tasks.
            </p>

            <p>
              By mastering these operators, users can build powerful command
              combinations and process command outputs more effectively.
            </p>
          </section>

          {/* Core concepts */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Core Linux symbol concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiTerminal className="text-lg" />}
                title="Command chaining"
                text="Symbols like semicolon allow multiple commands to execute sequentially."
              />

              <FeatureCard
                icon={<FiLink className="text-lg" />}
                title="Command piping"
                text="Pipes connect commands together by passing output from one command into another."
              />

              <FeatureCard
                icon={<FiFileText className="text-lg" />}
                title="Output redirection"
                text="Redirection operators store command output into files for logging and processing."
              />
            </div>
          </section>

          {/* Symbols overview */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Common Linux symbols
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Execution symbols"
                points={[
                  "Semicolon ';' executes multiple commands one after another.",
                  "Pipe '|' passes output from one command into another command.",
                  "These symbols help combine commands efficiently.",
                ]}
              />

              <BulletCard
                heading="Redirection symbols"
                points={[
                  "'>' overwrites content inside a file.",
                  "'>>' appends new content into a file.",
                  "tee and tee -a display output and save it into files simultaneously.",
                ]}
              />
            </div>
          </section>

          {/* Symbol explanations */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Important Linux symbols explained
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <FeatureCard
                icon={<FiCode className="text-lg" />}
                title="Semicolon ';'"
                text="Runs multiple commands sequentially even if previous commands succeed or fail."
              />

              <FeatureCard
                icon={<FiLink className="text-lg" />}
                title="Pipe '|'"
                text="Sends command output as input to another command for advanced processing."
              />

              <FeatureCard
                icon={<FiEdit className="text-lg" />}
                title="'>' and '>>'"
                text="Used for redirecting output into files by overwriting or appending data."
              />

              <FeatureCard
                icon={<FiTerminal className="text-lg" />}
                title="tee and tee -a"
                text="Display output on screen while simultaneously saving it into files."
              />
            </div>
          </section>

          {/* Practical examples */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practical Linux examples
            </h2>

            <p>
              The following examples demonstrate commonly used Linux shell
              symbols and redirection operators.
            </p>

            {symbolSnippets.map((snippet, index) => (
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
                  contextLabel="linux-shell"
                  maxHeight="16rem"
                />
              </div>
            ))}
          </section>

          {/* Best practices */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Best practices while using symbols
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Command handling"
                points={[
                  "Verify commands before chaining multiple operations together.",
                  "Use pipes carefully to avoid unexpected command results.",
                  "Test commands individually before combining them.",
                ]}
              />

              <BulletCard
                heading="File redirection safety"
                points={[
                  "Use '>' carefully because it overwrites file contents.",
                  "Prefer '>>' when preserving existing data is important.",
                  "Use tee when output must be displayed and stored simultaneously.",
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
                Run multiple commands together using the{" "}
                <code>;</code> symbol.
              </li>

              <li>
                Use the pipe operator <code>|</code> to combine commands such as{" "}
                <code>ps</code>, <code>grep</code> and <code>wc</code>.
              </li>

              <li>
                Create a file using output redirection with <code>&gt;</code>.
              </li>

              <li>
                Append additional text into the same file using{" "}
                <code>&gt;&gt;</code>.
              </li>

              <li>
                Practice using <code>tee</code> and <code>tee -a</code> to save
                command output while viewing it on the terminal.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              In upcoming lessons, you will continue learning advanced Linux
              shell operations, scripting and automation techniques.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}