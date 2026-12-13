// components/common/courses.js
// Single source of truth for the course catalogue (used by layouts, home page and /course).

import { linuxLessons } from "../linux/LinuxLessons";
import ShellLessons from "../shell/ShellLessons";
import { solarisLessons } from "../solaris/SolarisLessons";
import { AnsibleLessons } from "../ansible/AnsibleLessons";

export const COURSES = {
  linux: {
    key: "linux",
    name: "Linux Administration",
    shortName: "Linux",
    basePath: "/course/linux",
    lessons: linuxLessons,
    level: "Beginner → Admin",
    accent: "from-sky-500 to-cyan-400",
    description:
      "Everyday Linux administration: filesystem, users, permissions, services, networking, storage and troubleshooting on RHEL-family systems.",
    tags: ["Commands", "Users", "systemd", "Storage"],
  },
  shell: {
    key: "shell",
    name: "Shell Scripting",
    shortName: "Shell Scripting",
    basePath: "/course/shell-scripting",
    lessons: ShellLessons,
    level: "Beginner → Intermediate",
    accent: "from-emerald-500 to-lime-400",
    description:
      "Write Bash scripts for real admin work: variables, loops, functions, error handling, cron scheduling, backups and monitoring.",
    tags: ["Bash", "Loops", "Functions", "Cron"],
  },
  solaris: {
    key: "solaris",
    name: "Solaris 11 Administration",
    shortName: "Solaris",
    basePath: "/course/solaris",
    lessons: solarisLessons,
    level: "Admin → Enterprise",
    accent: "from-fuchsia-500 to-pink-400",
    description:
      "Enterprise Unix with Solaris 11: SMF, ZFS, zones, kernel zones, LDOMs, patching with IPS and production troubleshooting.",
    tags: ["ZFS", "Zones", "LDOMs", "SMF"],
  },
  ansible: {
    key: "ansible",
    name: "Ansible Automation",
    shortName: "Ansible",
    basePath: "/course/ansible",
    lessons: AnsibleLessons,
    level: "Admin → DevOps",
    accent: "from-amber-500 to-orange-400",
    description:
      "Automate servers with Ansible: inventory, ad-hoc commands, playbooks, variables, roles, Vault and real multi-server projects.",
    tags: ["Playbooks", "Roles", "Vault", "Jinja2"],
  },
};

export const COURSE_LIST = [COURSES.linux, COURSES.shell, COURSES.solaris, COURSES.ansible];

/** True when a lesson has a real (non-placeholder) video URL. */
export const hasVideo = (url) => Boolean(url) && !url.includes("YOUR_VIDEO_ID");
