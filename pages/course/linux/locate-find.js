// pages/course/linux/locate-find-command.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiFolder,
  FiClock,
  FiDatabase,
  FiArrowRight,
  FiFilter,
  FiFileText,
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

const locateFindSnippets = [
  {
    id: "locate-basic",
    title: "Locate command basic usage",
    description:
      "The locate command quickly searches files and directories using a prebuilt database.",
    content: `[root@localhost ~]# locate chrony.conf
/etc/chrony.conf
/usr/share/man/man5/chrony.conf.5.gz
[root@localhost ~]#

[root@localhost ~]# locate useradd
/etc/default/useradd
/usr/sbin/luseradd
/usr/sbin/useradd
/usr/share/bash-completion/completions/luseradd
/usr/share/bash-completion/completions/useradd`,
  },

  {
    id: "locate-case-insensitive",
    title: "Case-insensitive locate search",
    description:
      "Use the -i option to perform a case-insensitive search.",
    content: `[root@localhost ~]# locate -i UserAdd
/etc/default/useradd
/usr/sbin/luseradd
/usr/sbin/useradd
/usr/share/bash-completion/completions/luseradd
/usr/share/bash-completion/completions/useradd
[root@localhost ~]#`,
  },

  {
    id: "updatedb-command",
    title: "Update locate database",
    description:
      "Use updatedb when newly created files are not found by locate.",
    content: `[root@localhost ~]# locate newfile.html
[root@localhost ~]#

[root@localhost ~]# updatedb && locate newfile.html
/root/newfile.html
[root@localhost ~]#`,
  },

  {
    id: "find-name-search",
    title: "Find command using file name",
    description:
      "Search files and directories by name using find.",
    content: `[root@localhost ~]# find /etc -name chrony
/etc/logrotate.d/chrony
[root@localhost ~]#

[root@localhost ~]# find /etc -iname cHroNy
/etc/logrotate.d/chrony
[root@localhost ~]#`,
  },

  {
    id: "find-inode",
    title: "Find using inode number",
    description:
      "Search files using inode numbers.",
    content: `[root@localhost ~]# find / -inum 17232604
/etc/passwd
[root@localhost ~]#`,
  },

  {
    id: "find-file-type",
    title: "Find by file type",
    description:
      "Search files based on type such as regular files, directories or symbolic links.",
    content: `[root@localhost ~]# find /usr/libexec -type l
/usr/libexec/gawk
/usr/libexec/arptables-helper
/usr/libexec/sudo/libsudo_util.so
/usr/libexec/platform-python
/usr/libexec/platform-python3.9
[root@localhost ~]#`,
  },

  {
    id: "find-size-empty",
    title: "Find by file size and empty files",
    description:
      "Search files using file size or empty status.",
    content: `[root@localhost ~]# find /etc -size +2M
/etc/selinux/targeted/policy/policy.33
/etc/udev/hwdb.bin
[root@localhost ~]#

[root@localhost ~]# find /etc/firewalld -empty
/etc/firewalld/helpers
/etc/firewalld/icmptypes
/etc/firewalld/ipsets
/etc/firewalld/services
[root@localhost ~]#`,
  },

  {
    id: "find-permissions-user",
    title: "Find by permissions and ownership",
    description:
      "Search files based on permissions, user ownership or group ownership.",
    content: `[root@localhost ~]# find /home -perm 644
/home/john/.bash_logout
/home/john/.bash_profile
/home/john/.bashrc
[root@localhost ~]#

[root@localhost ~]# find / -user john
/var/spool/mail/john
/home/john
/home/john/.bash_logout
/home/john/.bash_profile
/home/john/.bashrc
[root@localhost ~]#`,
  },

  {
    id: "find-exec",
    title: "Execute commands using find",
    description:
      "Run commands on files found using the -exec option.",
    content: `[root@localhost ~]# find / -group john -exec cp -rf {} /tmp '\\;'
find: ‘/proc/1921/task/1921/fd/6’: No such file or directory
find: ‘/proc/1921/task/1921/fdinfo/6’: No such file or directory
[root@localhost ~]#`,
  },

  {
    id: "find-time-search",
    title: "Find using time attributes",
    description:
      "Search files based on access, modification or change time.",
    content: `[root@localhost ~]# find /usr/sbin -atime 1
/usr/sbin/alternatives
/usr/sbin/groupadd
/usr/sbin/ping
[root@localhost ~]#

[root@localhost ~]# find /usr/include -mtime 1
/usr/include
/usr/include/openssl
/usr/include/mysql
[root@localhost ~]#

[root@localhost ~]# find /etc/cockpit -ctime 1
/etc/cockpit/ws-certs.d
/etc/cockpit/ws-certs.d/0-self-signed-ca.pem
[root@localhost ~]#`,
  },
];

export default function LocateFindCommandPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "locate-find-command") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Locate and Find Command"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn locate and find commands in Linux with practical examples including file search, permissions, ownership, size and time-based searches."
          }
        />
      </Head>

      <LinuxLayout activeSlug="locate-find-command">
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
            {lesson.title || "Locate and Find Command in Linux"}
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
                title={lesson.title || "Locate and Find Command"}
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
              Understanding locate and find commands
            </h2>

            <p>
              Linux provides multiple commands for searching files and
              directories across the filesystem.
            </p>

            <p>
              The <span className="font-semibold">locate</span> command performs
              very fast searches using a prebuilt database, while the{" "}
              <span className="font-semibold">find</span> command performs
              real-time searches directly on the filesystem.
            </p>

            <p>
              These commands are extremely useful for system administration,
              troubleshooting, file management and automation tasks.
            </p>
          </section>

          {/* Core concepts */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Core search concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiDatabase className="text-lg" />}
                title="locate command"
                text="Search files quickly using a prebuilt database."
              />

              <FeatureCard
                icon={<FiSearch className="text-lg" />}
                title="find command"
                text="Perform real-time searches with advanced filtering options."
              />

              <FeatureCard
                icon={<FiFilter className="text-lg" />}
                title="Flexible filtering"
                text="Search using names, permissions, size, ownership and timestamps."
              />
            </div>
          </section>

          {/* Locate command */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Locate command overview
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Features of locate"
                points={[
                  "Very fast file searching.",
                  "Uses a prebuilt database.",
                  "Supports case-insensitive searches using -i.",
                  "Searches the entire filesystem.",
                ]}
              />

              <BulletCard
                heading="Limitations of locate"
                points={[
                  "Database may not include newly created files.",
                  "Requires updatedb to refresh the database.",
                  "Cannot target a specific search directory.",
                  "Some directories like /tmp may be excluded.",
                ]}
              />
            </div>
          </section>

          {/* Find command */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Find command capabilities
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Search options"
                points={[
                  "Search by name or inode number.",
                  "Filter by file type or permissions.",
                  "Search by size, user or group.",
                  "Find empty files and directories.",
                ]}
              />

              <BulletCard
                heading="Advanced usage"
                points={[
                  "Execute commands using -exec.",
                  "Search using access or modification times.",
                  "Supports real-time filesystem searches.",
                  "Allows searching inside specific directories.",
                ]}
              />
            </div>
          </section>

          {/* Differences */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Key differences between locate and find
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <FeatureCard
                icon={<FiClock className="text-lg" />}
                title="locate"
                text="Faster searches using a database, but may show outdated results if the database is not updated."
              />

              <FeatureCard
                icon={<FiFolder className="text-lg" />}
                title="find"
                text="Slower but more powerful because it performs live filesystem searches with advanced filters."
              />
            </div>
          </section>

          {/* Practical examples */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practical Linux examples
            </h2>

            <p>
              The following examples demonstrate different ways to search files
              and directories using locate and find commands.
            </p>

            {locateFindSnippets.map((snippet, index) => (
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
                  contextLabel="linux-search-commands"
                  maxHeight="18rem"
                />
              </div>
            ))}
          </section>

          {/* Best practices */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Best practices for file searching
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Efficient searching"
                points={[
                  "Use locate for quick searches.",
                  "Run updatedb regularly for accurate results.",
                  "Use find when advanced filtering is required.",
                ]}
              />

              <BulletCard
                heading="System administration"
                points={[
                  "Use find carefully on large filesystems.",
                  "Combine find with -exec for automation tasks.",
                  "Redirect errors when searching under /proc or /sys.",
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
                Search for configuration files using <code>locate</code>.
              </li>

              <li>
                Practice case-insensitive searches using{" "}
                <code>locate -i</code>.
              </li>

              <li>
                Create a file and test it using <code>updatedb</code>.
              </li>

              <li>
                Search files by type, size and permissions using{" "}
                <code>find</code>.
              </li>

              <li>
                Use <code>find -exec</code> to copy or manage files.
              </li>

              <li>
                Practice time-based searches using{" "}
                <code>-atime</code>, <code>-mtime</code> and{" "}
                <code>-ctime</code>.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              In upcoming lessons, you will continue learning Linux filesystem
              management, permissions and shell automation concepts.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}