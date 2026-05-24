// pages/course/linux/vi-editor.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiEdit,
  FiSave,
  FiSearch,
  FiShield,
  FiArrowRight,
  FiCopy,
  FiNavigation,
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

const viSnippets = [
  {
    id: "quit-without-saving",
    title: "Open a file and quit without saving",
    description:
      "Use :q! to exit without saving changes when you make a mistake.",
    content: `[root@solaris ~]# vi notes.txt

# (inside vi)
# Press ESC to ensure you are in command mode, then type:

:q!

# and press ENTER

[root@solaris ~]#
# Back to shell, file unchanged.`,
  },

  {
    id: "insert-save",
    title: "Insert text and save the file",
    description:
      "Enter insert mode, type text, then save and quit safely.",
    content: `[root@solaris ~]# vi motd

# (inside vi, command mode)
# Press:
i

# You are now in INSERT mode, type your text:

Welcome to the Solaris training lab.
Please do not change system settings without permission.

# Press ESC to return to command mode
# Then type:

:wq

# and press ENTER

[root@solaris ~]# cat motd
Welcome to the Solaris training lab.
Please do not change system settings without permission.`,
  },

  {
    id: "navigation-search",
    title: "Move around and search inside a file",
    description:
      "Use navigation shortcuts and pattern searching to edit configuration files quickly.",
    content: `[root@solaris ~]# vi /etc/ssh/sshd_config

# (inside vi, command mode)

G         # jump to last line
gg        # jump to first line
10G       # jump directly to line 10

/PermitRootLogin
           # search forward for the text 'PermitRootLogin'

n          # go to next match
N          # go to previous match

:q`,
  },

  {
    id: "safe-config-edit",
    title: "Edit a configuration file safely",
    description:
      "Always create a backup before modifying important system configuration files.",
    content: `[root@solaris ~]# cd /etc
[root@solaris /etc]# cp sshd_config sshd_config.bak

[root@solaris /etc]# vi sshd_config

# Search for:
# PermitRootLogin

/PermitRootLogin

# Change:
# PermitRootLogin yes

# To:
# PermitRootLogin no

# Place cursor on 'yes'
# Press:
cw

# Type:
no

# Press ESC

:wq

[root@solaris /etc]# diff sshd_config.bak sshd_config
< PermitRootLogin yes
> PermitRootLogin no`,
  },

  {
    id: "undo-copy-paste",
    title: "Undo, copy and paste lines",
    description:
      "Use undo, yank and paste commands while editing files.",
    content: `[root@solaris ~]# vi todo.txt

# (inside vi, command mode)

dd       # delete current line

u        # undo last change

yy       # yank (copy) current line

p        # paste below current line

3yy      # yank 3 lines

p        # paste copied lines below

:wq`,
  },
];

export default function ViEditorPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "vi-editor") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "VI Editor"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn the vi editor in Linux and Unix with navigation, search, replace, save, undo and configuration editing examples."
          }
        />
      </Head>

      <LinuxLayout activeSlug="vi-editor">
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
            {lesson.title || "VI Editor in Linux and Unix"}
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
                title={lesson.title || "VI Editor"}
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
              Why vi editor is still important
            </h2>

            <p>
              On almost every Unix, Linux and Solaris system, the{" "}
              <span className="font-semibold">vi editor</span> is guaranteed to
              be available.
            </p>

            <p>
              Even if administrators prefer other editors, vi remains essential
              because it is commonly used on remote servers, rescue systems and
              minimal installations.
            </p>

            <p>
              This lesson focuses on the most commonly used vi operations for
              system administrators including navigation, editing, searching and
              safe configuration file management.
            </p>
          </section>

          {/* Core concepts */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Core vi editor concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiEdit className="text-lg" />}
                title="Modes"
                text="vi uses command mode for operations and insert mode for typing text."
              />

              <FeatureCard
                icon={<FiSave className="text-lg" />}
                title="Buffers and files"
                text="Changes are stored in memory until you save them using :w or :wq."
              />

              <FeatureCard
                icon={<FiSearch className="text-lg" />}
                title="Search and change"
                text="Quickly search and modify configuration files without using a mouse."
              />
            </div>
          </section>

          {/* Essential commands */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Essential vi commands
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Modes and saving"
                points={[
                  "ESC → return to command mode",
                  "i → insert before cursor",
                  "a → append after cursor",
                  "o → open new line below",
                  ":w → save file",
                  ":wq → save and quit",
                  ":q! → quit without saving",
                ]}
              />

              <BulletCard
                heading="Navigation and editing"
                points={[
                  "h j k l → move cursor",
                  "gg / G → first or last line",
                  "0 / $ → start or end of line",
                  "yy / p → copy and paste",
                  "dd → delete line",
                  "u → undo changes",
                  "/pattern → search text",
                ]}
              />
            </div>
          </section>

          {/* Safe editing */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Safe editing practices for administrators
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <FeatureCard
                icon={<FiShield className="text-lg" />}
                title="Backup important files"
                text="Always create backup copies before editing critical system configuration files."
              />

              <FeatureCard
                icon={<FiCopy className="text-lg" />}
                title="Verify modifications"
                text="Use tools like diff to confirm exactly what changed after editing."
              />
            </div>
          </section>

          {/* Practical examples */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practical vi workflows
            </h2>

            <p>
              The following examples demonstrate common vi editor workflows used
              by Linux and Solaris administrators.
            </p>

            {viSnippets.map((snippet, index) => (
              <div key={snippet.id} className="space-y-2">
                <h3 className="text-sm font-semibold dark:text-slate-100">
                  {index + 1}. {snippet.title}
                </h3>

                <p className="text-xs dark:text-slate-300">
                  {snippet.description}
                </p>

                <TerminalOutput
                  content={snippet.content}
                  title="terminal — vi"
                  contextLabel="solaris-lab"
                  maxHeight="18rem"
                />
              </div>
            ))}
          </section>

          {/* Quick cheat sheet */}
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              <FiNavigation className="text-base" />
              Small vi cheat sheet
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="File operations"
                points={[
                  ":w → save file",
                  ":q → quit",
                  ":wq → save and quit",
                  ":q! → quit without saving",
                ]}
              />

              <BulletCard
                heading="Editing shortcuts"
                points={[
                  "cw → change current word",
                  "yy → copy line",
                  "p → paste line",
                  "dd → delete line",
                  "u → undo change",
                ]}
              />
            </div>
          </section>

          {/* Best practices */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Best practices while using vi
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Configuration management"
                points={[
                  "Always edit carefully as root.",
                  "Take backups before modifying configs.",
                  "Make small and controlled changes.",
                  "Verify services after configuration edits.",
                ]}
              />

              <BulletCard
                heading="Learning approach"
                points={[
                  "Practice common commands repeatedly.",
                  "Learn navigation before advanced features.",
                  "Use search shortcuts for large config files.",
                  "Exit without saving if unsure about changes.",
                ]}
              />
            </div>
          </section>

          {/* Practice section */}
          <section className="space-y-3 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-4 shadow-lg shadow-emerald-900/40">
            <h2 className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practice tasks for your Linux or Solaris lab
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-emerald-50">
              <li>
                Open a file using <code>vi filename</code>.
              </li>

              <li>
                Practice switching between command mode and insert mode.
              </li>

              <li>
                Save files using <code>:wq</code> and exit without saving using{" "}
                <code>:q!</code>.
              </li>

              <li>
                Search for patterns using <code>/pattern</code>.
              </li>

              <li>
                Practice deleting, copying and pasting lines.
              </li>

              <li>
                Create a backup before editing a configuration file.
              </li>

              <li>
                Use <code>diff</code> to compare original and modified files.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              Once you become comfortable with vi, editing ZFS, SMF, SSH and
              network configuration files becomes much easier for system
              administration tasks.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}