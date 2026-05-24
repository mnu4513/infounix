// pages/course/linux/head-tail-sed.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiFileText,
  FiArrowRight,
  FiEdit,
  FiTerminal,
  FiList,
  FiRefreshCw,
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

const commandSnippets = [
  {
    id: "head-command",
    title: "Head command",
    description:
      "Display lines from the top of a file. By default, head shows the first 10 lines.",
    content: `[root@localhost ~]# head -n 5 /etc/passwd
root:x:0:0:root:/root:/bin/bash
bin:x:1:1:bin:/bin:/sbin/nologin
daemon:x:2:2:daemon:/sbin:/sbin/nologin
adm:x:3:4:adm:/var/adm:/sbin/nologin
lp:x:4:7:lp:/var/spool/lpd:/sbin/nologin
[root@localhost ~]#

[root@localhost ~]# cat /etc/passwd | head -6
root:x:0:0:root:/root:/bin/bash
bin:x:1:1:bin:/bin:/sbin/nologin
daemon:x:2:2:daemon:/sbin:/sbin/nologin
adm:x:3:4:adm:/var/adm:/sbin/nologin
lp:x:4:7:lp:/var/spool/lpd:/sbin/nologin
sync:x:5:0:sync:/sbin:/bin/sync
[root@localhost ~]#`,
  },

  {
    id: "tail-command",
    title: "Tail command",
    description:
      "Display lines from the bottom of a file or command output.",
    content: `[root@localhost ~]# tail /etc/passwd
ok:x:1000:1000::/home/ok:/bin/bash
doc:x:1001:1001::/home/doc:/bin/bash
rpc:x:32:32:Rpcbind Daemon:/var/lib/rpcbind:/sbin/nologin
rpcuser:x:29:29:RPC Service User:/var/lib/nfs:/sbin/nologin
dom:x:1002:1002::/home/dom:/bin/bash
john:x:1003:1004::/home/john:/bin/bash
[root@localhost ~]#

[root@localhost ~]# cat /etc/passwd | tail -n 6
ok:x:1000:1000::/home/ok:/bin/bash
doc:x:1001:1001::/home/doc:/bin/bash
rpc:x:32:32:Rpcbind Daemon:/var/lib/rpcbind:/sbin/nologin
rpcuser:x:29:29:RPC Service User:/var/lib/nfs:/sbin/nologin
dom:x:1002:1002::/home/dom:/bin/bash
john:x:1003:1004::/home/john:/bin/bash
[root@localhost ~]#`,
  },

  {
    id: "tail-follow",
    title: "Tail -f command",
    description:
      "Monitor files in real-time and display updates continuously.",
    content: `[root@localhost ~]# tail -f /etc/passwd
sshd:x:74:74:Privilege-separated SSH:/usr/share/empty.sshd:/sbin/nologin
chrony:x:991:987::/var/lib/chrony:/sbin/nologin
tcpdump:x:72:72::/:/sbin/nologin
systemd-oom:x:985:985:systemd Userspace OOM Killer:/:/usr/sbin/nologin
ok:x:1000:1000::/home/ok:/bin/bash
doc:x:1001:1001::/home/doc:/bin/bash
rpc:x:32:32:Rpcbind Daemon:/var/lib/rpcbind:/sbin/nologin
rpcuser:x:29:29:RPC Service User:/var/lib/nfs:/sbin/nologin
dom:x:1002:1002::/home/dom:/bin/bash
john:x:1003:1004::/home/john:/bin/bash`,
  },

  {
    id: "sed-print",
    title: "sed print operation",
    description:
      "Use sed to print specific lines, ranges or multiple line numbers.",
    content: `[root@localhost ~]# sed -n '5p' /etc/passwd
lp:x:4:7:lp:/var/spool/lpd:/sbin/nologin
[root@localhost ~]#

[root@localhost ~]# sed -n '1,4p' /etc/passwd
root:x:0:0:root:/root:/bin/bash
bin:x:1:1:bin:/bin:/sbin/nologin
daemon:x:2:2:daemon:/sbin:/sbin/nologin
adm:x:3:4:adm:/var/adm:/sbin/nologin
[root@localhost ~]#

[root@localhost ~]# sed -n '1p;5p' /etc/passwd
root:x:0:0:root:/root:/bin/bash
lp:x:4:7:lp:/var/spool/lpd:/sbin/nologin
[root@localhost ~]#`,
  },

  {
    id: "sed-replace",
    title: "sed find and replace",
    description:
      "Replace text patterns using sed substitution operations.",
    content: `[root@localhost ~]# sed 's/root/super/' /etc/passwd
super:x:0:0:root:/root:/bin/bash

[root@localhost ~]# sed 's/root/super/g' /etc/passwd
super:x:0:0:super:/super:/bin/bash

[root@localhost ~]# sed 's/RooT/super/gi' /etc/passwd
super:x:0:0:super:/super:/bin/bash`,
  },

  {
    id: "sed-delete",
    title: "sed delete operation",
    description:
      "Delete specific lines or line ranges using sed.",
    content: `[root@localhost ~]# sed '2d' /mnt/passwd
ROOT:x:0:0:ROOT:/ROOT:/bin/bash
daemon:x:2:2:daemon:/sbin:/sbin/nologin

[root@localhost ~]# sed '2,6d' /mnt/passwd
ROOT:x:0:0:ROOT:/ROOT:/bin/bash
lp:x:4:7:lp:/var/spool/lpd:/sbin/nologin
sync:x:5:0:sync:/sbin:/bin/sync
[root@localhost ~]#`,
  },

  {
    id: "sed-insert",
    title: "sed insert operation",
    description:
      "Insert text before a specific line using sed.",
    content: `[root@localhost ~]# sed '3iHello' /mnt/passwd
ROOT:x:0:0:ROOT:/ROOT:/bin/bash
bin:x:1:1:bin:/bin:/sbin/nologin
Hello
daemon:x:2:2:daemon:/sbin:/sbin/nologin

[root@localhost ~]# sed -i '3iHello' /mnt/passwd
[root@localhost ~]#`,
  },

  {
    id: "sed-append",
    title: "sed append operation",
    description:
      "Append text after a specific line using sed.",
    content: `[root@localhost ~]# sed '1aSampleText' /mnt/passwd
ROOT:x:0:0:ROOT:/ROOT:/bin/bash
SampleText

[root@localhost ~]# sed -i '1aSampleText' /mnt/passwd
[root@localhost ~]# cat /mnt/passwd
ROOT:x:0:0:ROOT:/ROOT:/bin/bash
SampleText`,
  },
];

export default function HeadTailSedPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "head-tail-sed") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Head Tail Sed Commands"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn head, tail and sed commands in Linux with practical examples including print, replace, delete, insert and append operations."
          }
        />
      </Head>

      <LinuxLayout activeSlug="head-tail-sed">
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
            {lesson.title || "Head, Tail and Sed Commands in Linux"}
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
                title={lesson.title || "Head Tail Sed Commands"}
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
              Understanding head, tail and sed commands
            </h2>

            <p>
              Linux provides powerful text-processing utilities for reading,
              filtering and modifying file contents directly from the terminal.
            </p>

            <p>
              The <span className="font-semibold">head</span> command displays
              lines from the beginning of files, while the{" "}
              <span className="font-semibold">tail</span> command displays lines
              from the end.
            </p>

            <p>
              The <span className="font-semibold">sed</span> command is a stream
              editor used for advanced text manipulation operations such as
              printing, replacing, deleting, inserting and appending text.
            </p>
          </section>

          {/* Core concepts */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Core command concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiList className="text-lg" />}
                title="head command"
                text="Display lines from the top of files or command outputs."
              />

              <FeatureCard
                icon={<FiRefreshCw className="text-lg" />}
                title="tail command"
                text="Display or monitor lines from the bottom of files."
              />

              <FeatureCard
                icon={<FiEdit className="text-lg" />}
                title="sed command"
                text="Perform advanced stream editing and text-processing operations."
              />
            </div>
          </section>

          {/* Head and tail */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Head and tail command usage
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="head command"
                points={[
                  "Displays the first 10 lines by default.",
                  "Use -n to specify the number of lines.",
                  "Useful for previewing files quickly.",
                ]}
              />

              <BulletCard
                heading="tail command"
                points={[
                  "Displays the last 10 lines by default.",
                  "Use tail -f for real-time monitoring.",
                  "Commonly used for log file analysis.",
                ]}
              />
            </div>
          </section>

          {/* Sed operations */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Important sed operations
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Text processing"
                points={[
                  "p → print lines",
                  "s → substitute or replace text",
                  "d → delete lines",
                  "Supports line numbers and ranges",
                ]}
              />

              <BulletCard
                heading="File modification"
                points={[
                  "i → insert text before a line",
                  "a → append text after a line",
                  "Use -i to modify original files",
                  "Supports global and case-insensitive replacement",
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
              The following examples demonstrate how to use head, tail and sed
              commands for text processing and file management in Linux.
            </p>

            {commandSnippets.map((snippet, index) => (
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
                  contextLabel="linux-text-processing"
                  maxHeight="18rem"
                />
              </div>
            ))}
          </section>

          {/* Best practices */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Best practices while using these commands
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Safe file handling"
                points={[
                  "Use sed without -i first to preview changes.",
                  "Keep backups before modifying important files.",
                  "Verify line ranges carefully before deletion.",
                ]}
              />

              <BulletCard
                heading="Efficient text processing"
                points={[
                  "Use head and tail for quick file previews.",
                  "Use tail -f for real-time log monitoring.",
                  "Combine sed with pipes for advanced automation.",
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
                Display the first 5 lines of <code>/etc/passwd</code> using{" "}
                <code>head</code>.
              </li>

              <li>
                Display the last 6 lines using <code>tail -n 6</code>.
              </li>

              <li>
                Practice real-time monitoring using <code>tail -f</code>.
              </li>

              <li>
                Print specific lines using <code>sed -n</code>.
              </li>

              <li>
                Replace text patterns using <code>sed 's/old/new/'</code>.
              </li>

              <li>
                Practice delete, insert and append operations using sed.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              In upcoming lessons, you will continue learning advanced Linux
              text processing, regular expressions and shell scripting concepts.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}