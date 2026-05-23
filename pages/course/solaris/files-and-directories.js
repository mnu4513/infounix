// pages/course/solaris/files-and-directories.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiFolder,
  FiFileText,
  FiTrash2,
  FiNavigation,
  FiHardDrive,
  FiSearch,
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

/* ---------- Terminal snippets ---------- */

const fileDirSnippets = [
  {
    id: "pwd-ls",
    title: "Check your current location and list files",
    description:
      "Use pwd to print the current directory and ls to view files and folders.",
    content: `[root@solaris ~]# pwd
/root

[root@solaris ~]# ls
Desktop  Documents  scripts  backup.sh

[root@solaris ~]# ls -l
total 12
drwxr-xr-x   2 root  root        3 Jan 10 09:10 Desktop
drwxr-xr-x   3 root  root        4 Jan 10 09:20 Documents
drwxr-xr-x   4 root  root        5 Jan 10 09:30 scripts
-rwxr-xr-x   1 root  root     2048 Jan 10 09:35 backup.sh`,
  },

  {
    id: "absolute-relative-cd",
    title: "Navigate using absolute and relative paths",
    description:
      "Absolute paths begin from / while relative paths begin from the current directory.",
    content: `[root@solaris ~]# cd /var/log
[root@solaris /var/log]# pwd
/var/log

[root@solaris /var/log]# cd ..
[root@solaris /var]# pwd
/var

[root@solaris /var]# cd log
[root@solaris /var/log]# pwd
/var/log`,
  },

  {
    id: "mkdir-touch-tree",
    title: "Create directories and empty files",
    description:
      "mkdir creates directories while touch creates empty files or updates timestamps.",
    content: `[root@solaris ~]# mkdir lab
[root@solaris ~]# cd lab

[root@solaris ~/lab]# mkdir -p project/docs project/scripts

[root@solaris ~/lab]# cd project

[root@solaris ~/lab/project]# touch README.txt notes.txt script.sh

[root@solaris ~/lab/project]# ls -R
.:
docs  notes.txt  README.txt  script.sh  scripts

./docs:

./scripts:`,
  },

  {
    id: "mkfile",
    title: "Create files with predefined size using mkfile",
    description:
      "mkfile is commonly used for testing storage, creating swap files or simulating application data.",
    content: `[root@solaris ~/lab]# mkfile 100m sample.img

[root@solaris ~/lab]# ls -lh sample.img
-rw-r--r--   1 root  root   100M Jan 10 10:15 sample.img

[root@solaris ~/lab]# mkfile 1g database-test.img

[root@solaris ~/lab]# ls -lh
total 1.1G
-rw-r--r--   1 root  root   1.0G Jan 10 10:16 database-test.img
-rw-r--r--   1 root  root   100M Jan 10 10:15 sample.img`,
  },

  {
    id: "mkfile-limitations",
    title: "Understand mkfile use cases and limitations",
    description:
      "mkfile allocates real disk space immediately, so large files can consume storage quickly.",
    content: `[root@solaris ~/lab]# df -h .
Filesystem             Size   Used  Available Capacity  Mounted on
rpool/ROOT/solaris      49G   3.9G        42G     9%    /

# Remove test files when finished
[root@solaris ~/lab]# rm sample.img database-test.img`,
  },

  {
    id: "cp-mv",
    title: "Copy and move files and directories",
    description:
      "cp copies files and directories while mv moves or renames them.",
    content: `[root@solaris ~/lab/project]# ls
docs  notes.txt  README.txt  script.sh  scripts

[root@solaris ~/lab/project]# cp README.txt docs/

[root@solaris ~/lab/project]# cp -r scripts docs/

[root@solaris ~/lab/project]# mv notes.txt notes-old.txt

[root@solaris ~/lab/project]# mv docs /tmp/project-docs

[root@solaris ~/lab/project]# ls
README.txt  script.sh  scripts  notes-old.txt`,
  },

  {
    id: "rmdir",
    title: "Remove empty directories using rmdir",
    description:
      "rmdir removes directories only if they are completely empty.",
    content: `[root@solaris ~/lab]# mkdir tempdir

[root@solaris ~/lab]# rmdir tempdir

[root@solaris ~/lab]# mkdir project

[root@solaris ~/lab]# touch project/file1.txt

[root@solaris ~/lab]# rmdir project
rmdir: failed to remove 'project': Directory not empty`,
  },

  {
    id: "rm-rmdir",
    title: "Remove files and directories safely",
    description:
      "Use rm for files, rm -r for directory trees and always verify paths carefully.",
    content: `[root@solaris ~/lab/project]# ls
README.txt  script.sh  scripts  notes-old.txt

[root@solaris ~/lab/project]# rm notes-old.txt

[root@solaris ~/lab/project]# rm -r scripts

[root@solaris ~/lab/project]# ls
README.txt  script.sh

# Dangerous example — avoid:
[root@solaris ~/lab/project]# rm -rf /
rm: dangerous to operate recursively on '/'`,
  },

  {
    id: "find-files",
    title: "Search for files using find",
    description:
      "find helps administrators quickly locate files and directories inside large filesystems.",
    content: `[root@solaris ~/lab]# find . -name "*.txt"
./project/README.txt
./project/notes.txt

[root@solaris ~/lab]# find . -type d
.
./project
./project/docs
./project/scripts`,
  },

  {
    id: "hidden-files",
    title: "Display hidden files and directories",
    description:
      "Files beginning with a dot (.) are hidden by default in Unix-like systems.",
    content: `[root@solaris ~]# ls
backup.sh  scripts

[root@solaris ~]# ls -a
.  ..  .bashrc  .profile  backup.sh  scripts`,
  },
];

export default function FilesAndDirectoriesPage() {
  const lesson =
    solarisLessons.find((l) => l.slug === "files-and-directories") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Files and Directories"} | Solaris Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn Solaris filesystem navigation, directory management, mkfile usage, copying, moving and removing files safely with practical command-line examples."
          }
        />
      </Head>

      <SolarisLayout activeSlug="files-and-directories">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Solaris · Lesson 6
          </p>

          <h1 className="mt-1 text-2xl font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent md:text-3xl">
            {lesson.title || "Files and Directories in Solaris"}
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
                title={lesson.title || "Files and Directories in Solaris"}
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
              Almost everything in Solaris is represented as a file or
              directory. Understanding filesystem navigation and file
              operations is essential for every administrator.
            </p>

            <p>
              In this lesson you will learn how to navigate directories,
              create files, organize project structures, copy data and safely
              remove files using standard Solaris commands.
            </p>

            <p>
              These commands are heavily used while managing logs,
              configuration files, scripts, backups and application data.
            </p>
          </section>

          {/* Concept cards */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Core filesystem concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-4">
              <FeatureCard
                icon={<FiNavigation className="text-lg" />}
                title="Paths and navigation"
                text="Absolute paths begin from / while relative paths begin from your current directory location."
              />

              <FeatureCard
                icon={<FiFolder className="text-lg" />}
                title="Directories"
                text="Directories organize files and applications into structured locations inside the filesystem."
              />

              <FeatureCard
                icon={<FiFileText className="text-lg" />}
                title="Files"
                text="Files may contain logs, scripts, binaries, configuration data or application information."
              />

              <FeatureCard
                icon={<FiTrash2 className="text-lg" />}
                title="Safe cleanup"
                text="Commands like rm and rmdir are powerful administrative tools and should be used carefully."
              />
            </div>
          </section>

          {/* Commands */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Step-by-step filesystem command practice
            </h2>

            <p>
              The following examples demonstrate realistic Solaris filesystem
              administration workflows. Practice each command inside your lab VM.
            </p>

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
                  contextLabel="solaris-lab"
                  maxHeight="16rem"
                />
              </div>
            ))}
          </section>

          {/* Additional notes */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Important filesystem administration notes
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="mkfile best practices"
                points={[
                  "mkfile allocates real disk space immediately.",
                  "Large test files can consume storage quickly.",
                  "Remove temporary files after storage testing.",
                ]}
              />

              <BulletCard
                heading="rmdir limitations"
                points={[
                  "rmdir works only with completely empty directories.",
                  "Use rm -r carefully for non-empty directories.",
                  "Always verify contents before recursive deletion.",
                ]}
              />
            </div>
          </section>

          {/* Safety */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Safety tips when managing files
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Deletion safety"
                points={[
                  "Double-check paths before running rm -r.",
                  "Use rm -ri in important directories.",
                  "Avoid recursive deletion in system locations.",
                ]}
              />

              <BulletCard
                heading="Storage awareness"
                points={[
                  "Monitor free disk space using df -h.",
                  "Use mkfile carefully on production systems.",
                  "Keep backups before major cleanup operations.",
                ]}
              />
            </div>
          </section>

          {/* Practice */}
          <section className="space-y-3 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-4 shadow-lg shadow-emerald-900/40">
            <h2 className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practice task – build your own Solaris project structure
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-emerald-50">
              <li>
                Create a directory named <code>solaris-lab</code> with
                subdirectories <code>configs</code>, <code>logs</code> and
                <code>scripts</code>.
              </li>

              <li>
                Create test files using <code>touch</code> and
                <code>mkfile</code>.
              </li>

              <li>
                Practice copying, moving and renaming files between
                directories.
              </li>

              <li>
                Search for files using <code>find</code> and display hidden
                files using <code>ls -a</code>.
              </li>

              <li>
                Finally, clean up using <code>rm</code>, <code>rm -r</code>
                and <code>rmdir</code> while carefully verifying paths.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              In upcoming lessons, these filesystem skills will be used while
              managing configuration files, user home directories and Solaris
              services.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </SolarisLayout>
    </>
  );
}