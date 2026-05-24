import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import { FiCopy, FiMove, FiRefreshCw } from "react-icons/fi";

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

const copySnippets = [
  {
    id: "cp-file",
    title: "Copy a file to another location",
    description: "Use cp to duplicate files into another directory safely.",
    content: `[root@localhost ~]# cp anaconda-ks.cfg /mnt
[root@localhost ~]# ls /mnt
anaconda-ks.cfg  hgfs`,
  },
  {
    id: "cp-dir",
    title: "Copy a directory recursively",
    description: "Use -r option to copy directories and their contents.",
    content: `[root@localhost ~]# cp -r /etc /mnt
[root@localhost ~]# ls /mnt
etc`,
  },
  {
    id: "cp-multiple",
    title: "Copy multiple files",
    description: "Copy multiple files or directories in a single command.",
    content: `[root@localhost ~]# cp -r anaconda-ks.cfg /etc /mnt
[root@localhost ~]# ls /mnt
anaconda-ks.cfg  etc`,
  },
];

const moveSnippets = [
  {
    id: "mv-move",
    title: "Move a file or directory",
    description: "mv relocates files or directories to another path.",
    content: `[root@localhost ~]# mv /mnt/etc /mnt/tmp
[root@localhost ~]# ls /mnt/tmp
etc`,
  },
  {
    id: "mv-rename",
    title: "Rename a file or directory",
    description: "mv is also used to rename files and folders.",
    content: `[root@localhost ~]# mv file1 new_file
[root@localhost ~]# mv dir1 new_dir
[root@localhost ~]# ls
new_file  new_dir`,
  },
];

const rsyncSnippets = [
  {
    id: "rsync-basic",
    title: "Copy files using rsync",
    description: "rsync efficiently synchronizes files between locations.",
    content: `[root@localhost ~]# rsync -v file-1 file-2 /mnt
file-1
file-2

sent 131 bytes  received 54 bytes  370.00 bytes/sec`,
  },
  {
    id: "rsync-dir",
    title: "Synchronize a directory",
    description: "Use rsync to sync directory contents efficiently.",
    content: `[root@localhost ~]# rsync -iv /root/* /mnt
>f..T...... file-1
>f..T...... file-2
>f+++++++++ file-3`,
  },
];

export default function CopyMovePage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "copy-move") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Copy & Move Files"} | Linux Course | InfoUnix
        </title>
        <meta
          name="description"
          content={
            lesson.short ||
            "Learn cp, mv and rsync commands for copying, moving and synchronizing files in Linux and Solaris systems."
          }
        />
      </Head>

      <LinuxLayout activeSlug="copy-move">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Linux · File Operations
          </p>

          <h1 className="mt-1 text-2xl font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent md:text-3xl">
            {lesson.title || "Copy, Move & Sync Files"}
          </h1>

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

        {/* OVERVIEW */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp(0.1)}
          className="space-y-6 text-sm leading-relaxed dark:text-slate-200"
        >
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              File copy and movement in Linux
            </h2>
            <p>
              Linux provides multiple tools to copy, move and synchronize files.
              The most commonly used commands are <b>cp</b>, <b>mv</b> and{" "}
              <b>rsync</b>.
            </p>
          </section>

          {/* FEATURE CARDS */}
          <section className="grid gap-4 md:grid-cols-3">
            <FeatureCard
              icon={<FiCopy className="text-lg" />}
              title="Copy (cp)"
              text="Used to duplicate files and directories."
            />
            <FeatureCard
              icon={<FiMove className="text-lg" />}
              title="Move (mv)"
              text="Used to move or rename files and directories."
            />
            <FeatureCard
              icon={<FiRefreshCw className="text-lg" />}
              title="Sync (rsync)"
              text="Efficient tool for backup and synchronization."
            />
          </section>

          {/* CP SECTION */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold">Copy files (cp)</h2>

            {copySnippets.map((s, i) => (
              <div key={s.id} className="space-y-2">
                <h3 className="text-sm font-semibold">
                  {i + 1}. {s.title}
                </h3>
                <p className="text-xs dark:text-slate-300">{s.description}</p>
                <TerminalOutput
                  content={s.content}
                  title="terminal — bash"
                  contextLabel="linux-lab"
                  maxHeight="14rem"
                />
              </div>
            ))}

            <BulletCard
              heading="Common cp options"
              points={[
                "-i → prompt before overwrite",
                "-r → copy directories recursively",
                "-v → verbose output",
                "-f → force overwrite",
                "-p → preserve permissions and timestamps",
              ]}
            />
          </section>

          {/* MV SECTION */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold">Move and rename (mv)</h2>

            {moveSnippets.map((s, i) => (
              <div key={s.id} className="space-y-2">
                <h3 className="text-sm font-semibold">
                  {i + 1}. {s.title}
                </h3>
                <p className="text-xs dark:text-slate-300">{s.description}</p>
                <TerminalOutput
                  content={s.content}
                  title="terminal — bash"
                  contextLabel="linux-lab"
                  maxHeight="14rem"
                />
              </div>
            ))}

            <BulletCard
              heading="Common mv behavior"
              points={[
                "mv is used for both moving and renaming",
                "If destination exists, files may be overwritten",
                "-i prevents accidental overwrite",
              ]}
            />
          </section>

          {/* RSYNC SECTION */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold">Synchronization (rsync)</h2>

            {rsyncSnippets.map((s, i) => (
              <div key={s.id} className="space-y-2">
                <h3 className="text-sm font-semibold">
                  {i + 1}. {s.title}
                </h3>
                <p className="text-xs dark:text-slate-300">{s.description}</p>
                <TerminalOutput
                  content={s.content}
                  title="terminal — bash"
                  contextLabel="linux-lab"
                  maxHeight="14rem"
                />
              </div>
            ))}

            <BulletCard
              heading="rsync advantages"
              points={[
                "Transfers only changed data",
                "Efficient for backups",
                "Supports remote transfers over SSH",
                "Can be scheduled using cron",
              ]}
            />
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}