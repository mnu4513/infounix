// pages/course/linux/group-management.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiUsers,
  FiShield,
  FiFolder,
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

/* ---------- Command snippets for individual terminals ---------- */

const groupMgmtSnippets = [
  {
    id: "view-groups",
    title: "View existing groups",
    description:
      "Start by inspecting /etc/group to understand existing Linux groups and memberships.",
    content: `[root@linux ~]# tail -7 /etc/group
adm:x:4:syslog,admin
sudo:x:27:ubuntu
docker:x:999:devuser
developers:x:1001:
webteam:x:1010:appuser
dbteam:x:1011:oracle
projectx:x:1012:devuser,opsuser`,
  },

  {
    id: "create-group",
    title: "Create a new group",
    description:
      "Use groupadd to create a new application or team group with a custom GID if needed.",
    content: `[root@linux ~]# groupadd -g 1015 analytics

[root@linux ~]# getent group analytics
analytics:x:1015:`,
  },

  {
    id: "add-user-to-group",
    title: "Add a user to a supplementary group",
    description:
      "Use usermod -aG to safely append a user to additional groups without removing existing memberships.",
    content: `[root@linux ~]# id appuser
uid=1002(appuser) gid=1002(appuser) groups=1002(appuser)

[root@linux ~]# usermod -aG analytics appuser

[root@linux ~]# id appuser
uid=1002(appuser) gid=1002(appuser) groups=1002(appuser),1015(analytics)`,
  },

  {
    id: "verify-membership",
    title: "Verify group membership",
    description:
      "Switch to the user account and verify group membership from the user’s perspective.",
    content: `[root@linux ~]# su - appuser

[appuser@linux ~]$ groups
appuser analytics

[appuser@linux ~]$ id
uid=1002(appuser) gid=1002(appuser) groups=1002(appuser),1015(analytics)`,
  },

  {
    id: "directory-permissions",
    title: "Use groups for shared directory access",
    description:
      "Assign group ownership and permissions so multiple users can collaborate safely.",
    content: `[root@linux ~]# mkdir -p /projects/webapp
[root@linux ~]# chown root:analytics /projects/webapp
[root@linux ~]# chmod 2775 /projects/webapp

[root@linux ~]# ls -ld /projects/webapp
drwxrwsr-x 2 root analytics 4096 Jan 11 11:30 /projects/webapp

[appuser@linux ~]$ cd /projects/webapp
[appuser@linux /projects/webapp]$ touch testfile
[appuser@linux /projects/webapp]$ ls -l
-rw-r--r-- 1 appuser analytics 0 Jan 11 11:31 testfile`,
  },

  {
    id: "modify-delete-group",
    title: "Rename or remove a group",
    description:
      "Use groupmod to rename groups and groupdel to remove unused ones.",
    content: `[root@linux ~]# groupmod -n analytics_legacy analytics

[root@linux ~]# getent group analytics_legacy
analytics_legacy:x:1015:appuser

# Remove group after cleanup
[root@linux ~]# groupdel analytics_legacy`,
  },
];

export default function GroupManagementPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "group-management") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Group Management"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn Linux group management using groupadd, usermod, groupdel and shared directory permissions with practical terminal examples."
          }
        />
      </Head>

      <LinuxLayout activeSlug="group-management">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Linux · Lesson 5
          </p>

          <h1 className="mt-1 text-2xl font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent md:text-3xl">
            {lesson.title || "Group Management in Linux"}
          </h1>

          {lesson.short && (
            <p className="mt-1 max-w-2xl text-sm dark:text-slate-300">
              {lesson.short}
            </p>
          )}

          <div className="mt-3 h-px w-full bg-gradient-to-r from-cyan-500 via-slate-700 to-transparent" />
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
                title={lesson.title || "Group Management in Linux"}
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
            <h2 className="text-base font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Why group management matters
            </h2>

            <p>
              Groups allow Linux administrators to manage permissions for{" "}
              <span className="font-semibold">
                multiple users at the same time
              </span>
              . Instead of assigning permissions individually, you assign access
              to a group and add users into that group.
            </p>

            <p>
              This approach simplifies administration, improves security and
              makes large Linux environments easier to manage.
            </p>
          </section>

          {/* Concept cards */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Core group-management concepts
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiUsers className="text-lg" />}
                title="Primary & secondary groups"
                text="Every Linux user has one primary group and may belong to multiple supplementary groups for shared access."
              />

              <FeatureCard
                icon={<FiShield className="text-lg" />}
                title="Permission management"
                text="Linux file and directory permissions often rely on groups to control read, write and execute access."
              />

              <FeatureCard
                icon={<FiFolder className="text-lg" />}
                title="Shared collaboration"
                text="Groups make it easy for teams to collaborate safely inside shared directories and application environments."
              />
            </div>
          </section>

          {/* Step-by-step terminals */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Step-by-step Linux group-management commands
            </h2>

            <p>
              Practice the following commands inside your Linux VM or lab server
              to understand how groups affect permissions and access control.
            </p>

            {groupMgmtSnippets.map((snippet, index) => (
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
            <h2 className="text-base font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Good practices for Linux groups
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Designing groups"
                points={[
                  "Create groups around applications, departments or project teams.",
                  "Use clear and meaningful names like developers, analytics or webteam.",
                  "Avoid granting broad write permissions to unnecessary users.",
                ]}
              />

              <BulletCard
                heading="Managing shared directories"
                points={[
                  "Use chmod 2775 so new files inherit the directory group automatically.",
                  "Review group membership regularly and remove inactive users.",
                  "Keep sensitive directories restricted to only required groups.",
                ]}
              />
            </div>
          </section>

          {/* Practice box */}
          <section className="space-y-3 rounded-2xl border border-cyan-500/50 bg-cyan-500/10 p-4 shadow-lg shadow-cyan-900/40">
            <h2 className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Practice task – build a shared Linux project workspace
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-cyan-50">
              <li>
                Create a new group called <code>projectx</code>.
              </li>

              <li>
                Add two users such as <code>devuser</code> and{" "}
                <code>opsuser</code> to the group.
              </li>

              <li>
                Create <code>/projects/projectx</code> and configure proper
                ownership and permissions.
              </li>

              <li>
                Log in as both users and confirm they can create and edit files
                inside the shared directory.
              </li>

              <li>
                Remove one user from the group and verify access changes
                immediately.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-cyan-200">
              In the next lesson, you will learn Linux file permissions and how
              ownership, chmod and special permissions work together.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}