// pages/course/linux/data-creation-rules.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiHome,
  FiFolder,
  FiLock,
  FiDatabase,
  FiArrowRight,
  FiUsers,
  FiShield,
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

const dataCreationSnippets = [
  {
    id: "root-home",
    title: "Check the root user's home directory",
    description:
      "The root user has a dedicated private home directory outside /home.",
    content: `[root@server ~]# pwd
/root

[root@server ~]# ls
anaconda-ks.cfg  scripts  backups`,
  },

  {
    id: "normal-user-home",
    title: "Check a normal user's home directory",
    description:
      "Normal users store personal files inside their own directory under /home.",
    content: `[student@server ~]$ pwd
/home/student

[student@server ~]$ touch notes.txt

[student@server ~]$ ls
notes.txt`,
  },

  {
    id: "public-location",
    title: "Try creating data in a public location",
    description:
      "Normal users cannot create files in system locations unless permissions allow it.",
    content: `[student@server ~]$ cd /etc

[student@server /etc]$ touch testfile
touch: cannot touch 'testfile': Permission denied`,
  },

  {
    id: "root-public-access",
    title: "Root user creating data in a public location",
    description:
      "The root user has full access to create and manage files anywhere in the system.",
    content: `[root@server ~]# cd /etc

[root@server /etc]# touch testfile

[root@server /etc]# ls testfile
testfile`,
  },

  {
    id: "custom-directory",
    title: "Create customized user data",
    description:
      "Users commonly create their own folders and files inside their private home directory.",
    content: `[student@server ~]$ mkdir projects

[student@server ~]$ cd projects

[student@server projects]$ touch app.txt

[student@server projects]$ ls
app.txt`,
  },
];

export default function DataCreationRulesPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "data-creation-rules") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Data Creation Rules"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn how data is created and managed in Linux, including private home directories, public locations, default data and customized user data."
          }
        />
      </Head>

      <LinuxLayout activeSlug="data-creation-rules">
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
            {lesson.title || "Data Creation Rules in Linux"}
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
                title={lesson.title || "Data Creation Rules in Linux"}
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
              Understanding data creation in Linux
            </h2>

            <p>
              Linux uses a hierarchical filesystem where the{" "}
              <span className="font-semibold">root directory (/)</span> acts as
              the top-level directory for the entire operating system.
            </p>

            <p>
              During Linux installation, multiple default directories are
              automatically created under the root filesystem. These directories
              store operating system files, services, applications and user
              data.
            </p>

            <p>
              Linux separates system-defined data from user-created data to
              improve security, organization and administration.
            </p>
          </section>

          {/* Core concepts */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Core data-creation concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiHome className="text-lg" />}
                title="Private home directories"
                text="Every Linux user has a personal home directory where they can safely create and manage their own files."
              />

              <FeatureCard
                icon={<FiDatabase className="text-lg" />}
                title="Default OS data"
                text="Linux automatically creates important system directories and service-related data during OS installation."
              />

              <FeatureCard
                icon={<FiLock className="text-lg" />}
                title="Permission-based access"
                text="Data creation and modification depend on filesystem permissions assigned to users and groups."
              />
            </div>
          </section>

          {/* Types of data */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Types of data in Linux
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="1. Default data"
                points={[
                  "Also called OS-defined or service-defined data.",
                  "Created automatically during Linux installation.",
                  "Includes system files, configuration files, logs and package data.",
                  "Examples include /etc, /var, /boot and service configuration files.",
                ]}
              />

              <BulletCard
                heading="2. Customized data"
                points={[
                  "Also called user-defined data.",
                  "Created manually by users after OS installation.",
                  "Includes personal files, scripts, projects and application data.",
                  "Usually stored inside user home directories.",
                ]}
              />
            </div>
          </section>

          {/* Home directories */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Home directories in Linux
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <FeatureCard
                icon={<FiUsers className="text-lg" />}
                title="/home"
                text="Stores home directories for normal users. Each user receives a private directory such as /home/student."
              />

              <FeatureCard
                icon={<FiShield className="text-lg" />}
                title="/root"
                text="Dedicated private home directory for the root user, separated from normal user accounts."
              />
            </div>
          </section>

          {/* Rules */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Linux data-creation rules
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Private locations"
                points={[
                  "Users have full access inside their own home directory.",
                  "Normal users can create files and directories in their private space.",
                  "Other users cannot modify private files unless permissions are changed.",
                ]}
              />

              <BulletCard
                heading="Public locations"
                points={[
                  "Public locations include most directories under /.",
                  "Normal users usually have read-only access in system directories.",
                  "The root user has full permissions throughout the entire filesystem.",
                ]}
              />
            </div>
          </section>

          {/* Terminal practice */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practical Linux examples
            </h2>

            <p>
              The following examples demonstrate how Linux handles file creation
              in private and public locations.
            </p>

            {dataCreationSnippets.map((snippet, index) => (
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

          {/* Best practices */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Good practices for data management
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="User data management"
                points={[
                  "Store personal files inside your home directory whenever possible.",
                  "Avoid creating unnecessary files directly under root-level system directories.",
                  "Organize projects using meaningful folder structures.",
                ]}
              />

              <BulletCard
                heading="Security and administration"
                points={[
                  "Use root privileges carefully when modifying system locations.",
                  "Verify permissions before sharing files with other users.",
                  "Regularly clean temporary or unused data to save disk space.",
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
                Verify your current home directory using{" "}
                <code>pwd</code>.
              </li>

              <li>
                Create a directory called <code>projects</code> inside your
                home directory.
              </li>

              <li>
                Try creating a file inside <code>/etc</code> as a normal user
                and observe the permission error.
              </li>

              <li>
                Use the root account to create and remove a test file in a
                public directory.
              </li>

              <li>
                Explore directories such as <code>/home</code>,{" "}
                <code>/root</code> and <code>/tmp</code> to understand their
                purpose.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              In upcoming lessons, you will build on these concepts while
              learning permissions, ownership and filesystem security in Linux.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}