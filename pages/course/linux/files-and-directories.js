// pages/course/linux/files-and-directories.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiFolder,
  FiFile,
  FiTrash2,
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

/* ---------- Command snippets ---------- */

const fileDirSnippets = [
  {
    id: "mkdir",
    title: "Create a new directory",
    description:
      "Use mkdir to create a single directory in Linux.",
    content: `[root@localhost ~]# mkdir dir-1
[root@localhost ~]# ls -l
drwxr-xr-x. 2 root root 6 Dec 19 16:25 dir-1
[root@localhost ~]#`,
  },

  {
    id: "mkdir-multiple",
    title: "Create multiple directories",
    description:
      "You can create more than one directory in a single command.",
    content: `[root@localhost ~]# mkdir dir2 dir3 dir4
[root@localhost ~]# ls
dir2  dir3  dir4
[root@localhost ~]#`,
  },

  {
    id: "mkdir-p",
    title: "Create nested directories",
    description:
      "The -p option creates parent directories if they do not exist.",
    content: `[root@localhost ~]# mkdir -p outer/inner
[root@localhost ~]# ls outer
inner
[root@localhost ~]#`,
  },

  {
    id: "touch",
    title: "Create a new file",
    description:
      "The touch command creates an empty file.",
    content: `[root@localhost ~]# touch file
[root@localhost ~]# ls -l
-rw-r--r--. 1 root root 0 Dec 19 16:33 file
[root@localhost ~]#`,
  },

  {
    id: "touch-multiple",
    title: "Create multiple files",
    description:
      "Multiple files can be created at once using touch.",
    content: `[root@localhost ~]# touch file-1 file-2 file-3
[root@localhost ~]# ls
file file-1 file-2 file-3
[root@localhost ~]#`,
  },

  {
    id: "rmdir",
    title: "Remove empty directory",
    description:
      "rmdir deletes only empty directories.",
    content: `[root@localhost ~]# rmdir dir-1
[root@localhost ~]# ls
[root@localhost ~]#`,
  },

  {
    id: "rm-files",
    title: "Remove files",
    description:
      "rm is used to delete files in Linux.",
    content: `[root@station1 ~]# rm file-1 file-2 file-3
[root@station1 ~]# ls
[root@station1 ~]#`,
  },

  {
    id: "rm-options",
    title: "Remove files and directories (options)",
    description:
      "rm supports multiple options for safe and force deletion.",
    content: `-i → interactive (ask before delete)
-r → recursive (delete directories)
-v → verbose (show output)
-f → force (no prompts)`,
  },

  {
    id: "rm-rf",
    title: "Forcefully remove files/directories",
    description:
      "rm -rf deletes files and directories without confirmation.",
    content: `[root@station1 ~]# rm -rf dir-1 file-1
[root@station1 ~]# ls
[root@station1 ~]#`,
  },
];

export default function FilesAndDirectoriesPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "files-and-directories") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Files and Directories"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn Linux file and directory creation and deletion commands like mkdir, touch, rm and rmdir with practical examples."
          }
        />
      </Head>

      <LinuxLayout activeSlug="files-and-directories">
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
            {lesson.title || "Files and Directories in Linux"}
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
          {/* INTRO */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              File and directory operations
            </h2>

            <p>
              Linux organizes data in files and directories. Understanding how
              to create and remove them is essential for system navigation and
              administration.
            </p>
          </section>

          {/* FEATURES */}
          <section className="space-y-3">
            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiFolder className="text-lg" />}
                title="Directories"
                text="Used to organize files in a hierarchical structure using mkdir and rmdir."
              />

              <FeatureCard
                icon={<FiFile className="text-lg" />}
                title="Files"
                text="Created using touch and managed using rm and other utilities."
              />

              <FeatureCard
                icon={<FiTrash2 className="text-lg" />}
                title="Deletion safety"
                text="Linux provides powerful deletion tools like rm -rf which must be used carefully."
              />
            </div>
          </section>

          {/* COMMANDS */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Step-by-step file and directory commands
            </h2>

            {fileDirSnippets.map((snippet, index) => (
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

          {/* BEST PRACTICES */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Best practices
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Safe usage"
                points={[
                  "Always verify files before using rm -rf.",
                  "Prefer interactive mode (-i) in production systems.",
                  "Avoid recursive deletion unless necessary.",
                ]}
              />

              <BulletCard
                heading="Good habits"
                points={[
                  "Organize files using meaningful directory structures.",
                  "Use touch for file creation instead of editors when testing.",
                  "Double-check directory paths before deletion.",
                ]}
              />
            </div>
          </section>

          {/* PRACTICE */}
          <section className="space-y-3 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-4 shadow-lg shadow-emerald-900/40">
            <h2 className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practice tasks
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-emerald-50">
              <li>Create a directory structure using mkdir and mkdir -p.</li>
              <li>Create multiple files using touch.</li>
              <li>Delete empty directories using rmdir.</li>
              <li>Practice rm and rm -rf carefully in a test environment.</li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              Next, you will learn how to navigate and inspect files in Linux.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}