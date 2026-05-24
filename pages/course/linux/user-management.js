// pages/course/linux/user-management.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiUser,
  FiUsers,
  FiLock,
  FiKey,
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

const userMgmtSnippets = [
  {
    id: "check-current-user",
    title: "Check the currently logged-in user",
    description:
      "Always confirm which account you are using before performing administration tasks.",
    content: `[root@linux ~]# whoami
root

[root@linux ~]# id
uid=0(root) gid=0(root) groups=0(root)`,
  },

  {
    id: "view-passwd",
    title: "View user entries in /etc/passwd",
    description:
      "The /etc/passwd file stores basic user account information and login details.",
    content: `[root@linux ~]# tail -5 /etc/passwd
daemon:x:2:2:daemon:/sbin:/sbin/nologin
bin:x:1:1:bin:/bin:/sbin/nologin
apache:x:48:48:Apache:/usr/share/httpd:/sbin/nologin
oracle:x:1001:1001:Oracle User:/home/oracle:/bin/bash
devuser:x:1100:1100:Development User:/home/devuser:/bin/bash`,
  },

  {
    id: "create-user",
    title: "Create a new user account",
    description:
      "Use useradd to create a user along with a home directory and default shell.",
    content: `[root@linux ~]# useradd -m appuser

[root@linux ~]# passwd appuser
Changing password for user appuser.
New password:
Retype new password:
passwd: all authentication tokens updated successfully.`,
  },

  {
    id: "create-user-custom",
    title: "Create a user with custom UID, group & shell",
    description:
      "Administrators often assign custom IDs or shells for application users.",
    content: `[root@linux ~]# useradd -u 1101 -g developers -m -s /bin/bash appuser

[root@linux ~]# passwd appuser
Changing password for user appuser.
New password:
Retype new password:
passwd: all authentication tokens updated successfully.`,
  },

  {
    id: "verify-user",
    title: "Verify the new account",
    description:
      "Check the user identity, passwd entry and home directory permissions.",
    content: `[root@linux ~]# id appuser
uid=1101(appuser) gid=1002(developers) groups=1002(developers)

[root@linux ~]# getent passwd appuser
appuser:x:1101:1002::/home/appuser:/bin/bash

[root@linux ~]# ls -ld /home/appuser
drwx------. 2 appuser developers 62 Jan 11 10:15 /home/appuser`,
  },

  {
    id: "switch-user",
    title: "Switch to another user",
    description:
      "Use su - to test login access and verify the user environment.",
    content: `[root@linux ~]# su - appuser

[appuser@linux ~]$ pwd
/home/appuser

[appuser@linux ~]$ echo "Linux user-management lab is ready"
Linux user-management lab is ready`,
  },

  {
    id: "lock-delete-user",
    title: "Lock or delete user accounts",
    description:
      "Linux allows administrators to lock accounts temporarily or remove them permanently.",
    content: `[root@linux ~]# passwd -l appuser
Locking password for user appuser.
passwd: Success

[root@linux ~]# userdel -r olduser

# -r removes the user's home directory and mail spool`,
  },
];

export default function UserManagementPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "user-management") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "User Management"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn Linux user management including user creation, password management, groups, account locking and deletion with practical command-line examples."
          }
        />
      </Head>

      <LinuxLayout activeSlug="user-management">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Linux · Lesson 4
          </p>

          <h1 className="mt-1 text-2xl font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent md:text-3xl">
            {lesson.title || "User Management in Linux"}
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
                title={lesson.title || "User Management in Linux"}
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
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Goal of this lesson
            </h2>

            <p>
              User management is one of the most important responsibilities of a
              Linux administrator. In this lesson you will learn how to create,
              manage, verify and secure user accounts directly from the command
              line.
            </p>

            <p>
              Every process, file and service in Linux runs under a user or
              group identity. Understanding users and permissions is therefore
              essential before moving to advanced administration topics.
            </p>
          </section>

          {/* Concept cards */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Core Linux user-management concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiUser className="text-lg" />}
                title="Users & identities"
                text="Each Linux account has a UID, primary group, home directory and login shell that define ownership and access."
              />

              <FeatureCard
                icon={<FiLock className="text-lg" />}
                title="/etc/passwd & /etc/shadow"
                text="Linux stores public account information in passwd and encrypted passwords inside the protected shadow file."
              />

              <FeatureCard
                icon={<FiUsers className="text-lg" />}
                title="Groups & permissions"
                text="Groups simplify access control by allowing multiple users to share permissions for files and directories."
              />
            </div>
          </section>

          {/* Command practice */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Step-by-step Linux user-management commands
            </h2>

            <p>
              Practice the following commands carefully in your Linux lab VM.
              These examples demonstrate real administrative workflows used in
              enterprise Linux servers.
            </p>

            {userMgmtSnippets.map((snippet, index) => (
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
              Best practices for Linux administrators
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Security practices"
                points={[
                  "Avoid direct root login whenever possible.",
                  "Use sudo for administrative access instead of sharing the root password.",
                  "Assign strong passwords and enforce password policies.",
                ]}
              />

              <BulletCard
                heading="Account lifecycle management"
                points={[
                  "Disable unused accounts regularly.",
                  "Lock accounts temporarily instead of deleting them immediately.",
                  "Archive important user data before removing accounts permanently.",
                ]}
              />
            </div>
          </section>

          {/* Important commands */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Important commands covered
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="User inspection commands"
                points={[
                  "whoami → display current user",
                  "id username → display UID, GID and groups",
                  "getent passwd username → verify user entry",
                  "tail /etc/passwd → inspect local accounts",
                ]}
              />

              <BulletCard
                heading="User creation & management"
                points={[
                  "useradd -m username → create user with home directory",
                  "passwd username → assign or change password",
                  "usermod -aG group username → add user to supplementary group",
                  "userdel -r username → remove user and home directory",
                ]}
              />

              <BulletCard
                heading="Account security"
                points={[
                  "passwd -l username → lock account",
                  "passwd -u username → unlock account",
                  "chage -l username → check password aging policy",
                  "sudo -l → verify sudo privileges",
                ]}
              />

              <BulletCard
                heading="Switching users"
                points={[
                  "su - username → switch to another user",
                  "exit → return to previous session",
                  "groups username → display group memberships",
                  "lastlog → check login history",
                ]}
              />
            </div>
          </section>

          {/* Practice box */}
          <section className="space-y-3 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-4 shadow-lg shadow-emerald-900/40">
            <h2 className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practice task – build your own Linux users
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-emerald-50">
              <li>
                Create two users named <code>devuser</code> and{" "}
                <code>opsuser</code>.
              </li>

              <li>
                Create a group called <code>developers</code> and add both users
                to it.
              </li>

              <li>
                Log in as each user using <code>su -</code> and create test
                files inside their home directories.
              </li>

              <li>
                Lock one account and verify that login access is denied.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              In the next lesson, you will learn Linux group management and file
              permissions in greater detail.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}