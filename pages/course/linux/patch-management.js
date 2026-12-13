// pages/course/linux/patch-management.js
import React from "react";
import { FiPackage, FiRefreshCw, FiShield } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Packages on RHEL 9",
    paragraphs: [
      "Software on RHEL-family systems is shipped as **RPM packages**. `rpm` is the low-level tool that installs a single `.rpm` file and queries the local package database. `dnf` sits on top of it: it downloads packages from **repositories**, resolves dependencies automatically and keeps a history of every transaction.",
      "**Patch management** means applying updates in a controlled way: check what is available, apply security fixes on schedule, reboot when the kernel or core libraries change, and be able to roll back if an update breaks something.",
    ],
  },
  {
    type: "features",
    heading: "Key concepts",
    items: [
      { icon: FiPackage, title: "dnf and rpm", text: "Use `dnf` for installing and updating (handles dependencies). Use `rpm -q...` to query what is installed and which package owns a file." },
      { icon: FiRefreshCw, title: "Repositories", text: "Repos are defined in `/etc/yum.repos.d/*.repo`. On RHEL they come from subscription-manager; on Rocky the BaseOS, AppStream and extras repos are enabled by default." },
      { icon: FiShield, title: "Advisories", text: "Updates are tagged as **RHSA** (security), **RHBA** (bug fix) or **RHEA** (enhancement). Rocky uses the RLSA/RLBA/RLEA prefixes. `dnf updateinfo` reads them." },
    ],
  },
  {
    type: "table",
    heading: "dnf command reference",
    columns: ["Command", "What it does"],
    rows: [
      ["dnf install httpd", "Install a package and its dependencies."],
      ["dnf remove httpd", "Remove a package (and dependencies nothing else needs)."],
      ["dnf check-update", "List available updates. Exit code `100` means updates exist."],
      ["dnf update / dnf upgrade", "Update all packages (`dnf update` is an alias of `upgrade`)."],
      ["dnf update openssl", "Update only the named package."],
      ["dnf update --security", "Apply only updates that fix security advisories."],
      ["dnf search nginx", "Search package names and summaries."],
      ["dnf info httpd", "Version, repository, size and description."],
      ["dnf provides /usr/bin/dig", "Find which package provides a file (works for files not yet installed)."],
      ["dnf repolist", "List enabled repositories (`dnf repolist all` includes disabled ones)."],
      ["dnf history / history undo N", "Show past transactions and revert one."],
    ],
  },
  {
    type: "terminal",
    heading: "Installing and querying software",
    snippets: [
      {
        title: "Search, inspect and install a package",
        content: `[root@server1 ~]# dnf search httpd | head -4
======================== Name Exactly Matched: httpd ========================
httpd.x86_64 : Apache HTTP Server
======================= Name & Summary Matched: httpd =======================
httpd-devel.x86_64 : Development interfaces for the Apache HTTP Server
[root@server1 ~]# dnf info httpd
Available Packages
Name         : httpd
Version      : 2.4.62
Release      : 1.el9
Architecture : x86_64
Size         : 45 k
Repository   : appstream
Summary      : Apache HTTP Server
License      : Apache-2.0
[root@server1 ~]# dnf install -y httpd
Dependencies resolved.
================================================================================
 Package               Arch      Version               Repository         Size
================================================================================
Installing:
 httpd                 x86_64    2.4.62-1.el9          appstream          45 k
Installing dependencies:
 apr                   x86_64    1.7.0-12.el9_3        appstream         122 k
 httpd-core            x86_64    2.4.62-1.el9          appstream         1.4 M
 ...
Transaction Summary
================================================================================
Install  9 Packages
Complete!`,
      },
      {
        title: "Which package provides a command?",
        description: "Handy when a command is missing on a minimal install.",
        content: `[root@server1 ~]# dig
-bash: dig: command not found
[root@server1 ~]# dnf provides '*/bin/dig'
bind-utils-32:9.16.23-24.el9_5.x86_64 : Utilities for querying DNS name servers
Repo        : appstream
Matched from:
Filename    : /usr/bin/dig`,
      },
      {
        title: "Query installed packages with rpm",
        description: "`-qa` all installed, `-qi` info, `-ql` files in a package, `-qf` which package owns a file, `-qc` config files.",
        content: `[root@server1 ~]# rpm -qa | grep ^kernel
kernel-core-5.14.0-503.14.1.el9_5.x86_64
kernel-5.14.0-503.14.1.el9_5.x86_64
kernel-core-5.14.0-503.21.1.el9_5.x86_64
kernel-5.14.0-503.21.1.el9_5.x86_64
[root@server1 ~]# rpm -qf /etc/ssh/sshd_config
openssh-server-8.7p1-43.el9.x86_64
[root@server1 ~]# rpm -ql httpd | head -4
/etc/httpd/conf.modules.d/00-brotli.conf
/etc/httpd/conf.modules.d/00-systemd.conf
/usr/lib/.build-id
/usr/lib/systemd/system/httpd.service
[root@server1 ~]# rpm -qi openssh-server | grep -E 'Version|Install Date'
Version     : 8.7p1
Install Date: Mon 07 Dec 2026 09:02:11 AM IST`,
      },
      {
        title: "List and inspect repositories",
        content: `[root@server1 ~]# dnf repolist
repo id                        repo name
appstream                      Rocky Linux 9 - AppStream
baseos                         Rocky Linux 9 - BaseOS
extras                         Rocky Linux 9 - Extras
[root@server1 ~]# cat /etc/yum.repos.d/internal.repo
[internal]
name=Internal company packages
baseurl=http://repo.example.com/el9/internal/
enabled=1
gpgcheck=1
gpgkey=http://repo.example.com/RPM-GPG-KEY-internal
[root@server1 ~]# dnf config-manager --set-disabled internal
[root@server1 ~]# dnf repolist --disabled
repo id                        repo name
internal                       Internal company packages
...`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Applying patches",
    snippets: [
      {
        title: "Check for updates and advisories",
        description: "`dnf updateinfo` summarises pending advisories; `list --security` shows the packages behind them.",
        content: `[root@server1 ~]# dnf check-update -q | head -4
kernel.x86_64                  5.14.0-503.22.1.el9_5        baseos
openssl.x86_64                 1:3.2.2-6.el9_5.1            baseos
openssl-libs.x86_64            1:3.2.2-6.el9_5.1            baseos
[root@server1 ~]# echo $?
100
[root@server1 ~]# dnf updateinfo
Updates Information Summary: available
    5 Security notice(s)
        2 Important Security notice(s)
        3 Moderate Security notice(s)
    4 Bugfix notice(s)
[root@server1 ~]# dnf updateinfo list --security
RLSA-2026:0812 Important/Sec. kernel-5.14.0-503.22.1.el9_5.x86_64
RLSA-2026:0790 Moderate/Sec.  openssl-1:3.2.2-6.el9_5.1.x86_64
RLSA-2026:0790 Moderate/Sec.  openssl-libs-1:3.2.2-6.el9_5.1.x86_64`,
      },
      {
        title: "Apply security updates only, or everything",
        content: `[root@server1 ~]# dnf update --security -y
Dependencies resolved.
Installing:
 kernel             x86_64  5.14.0-503.22.1.el9_5   baseos   4.1 M
 kernel-core        x86_64  5.14.0-503.22.1.el9_5   baseos    18 M
 kernel-modules     x86_64  5.14.0-503.22.1.el9_5   baseos    36 M
Upgrading:
 openssl           x86_64  1:3.2.2-6.el9_5.1       baseos   1.4 M
 openssl-libs       x86_64  1:3.2.2-6.el9_5.1       baseos   2.2 M
Transaction Summary
Install  3 Packages
Upgrade  2 Packages
Complete!
[root@server1 ~]# dnf update -y          # full patching, all available updates`,
      },
      {
        title: "Is a reboot needed?",
        description: "`needs-restarting` comes from `dnf-utils` (`yum-utils`). `-r` exits with `1` when a reboot is required. A new kernel is only used after reboot.",
        content: `[root@server1 ~]# needs-restarting -r
Core libraries or services have been updated since boot-up:
  * kernel
  * openssl-libs

Reboot is required to fully utilize these updates.
More information: https://access.redhat.com/solutions/27943
[root@server1 ~]# uname -r
5.14.0-503.21.1.el9_5.x86_64
[root@server1 ~]# grubby --default-kernel
/boot/vmlinuz-5.14.0-503.22.1.el9_5.x86_64
[root@server1 ~]# systemctl reboot`,
      },
      {
        title: "Roll back with dnf history",
        description: "Every dnf transaction gets an ID. `history info` shows what changed and `history undo` reverts it (the old versions must still be available in a repo).",
        content: `[root@server1 ~]# dnf history
ID     | Command line              | Date and time    | Action(s)      | Altered
--------------------------------------------------------------------------------
    14 | update --security -y      | 2026-12-13 10:05 | I, U           |    6
    13 | install -y httpd          | 2026-12-12 16:20 | Install        |    9
    12 | update -y                 | 2026-11-30 22:01 | I, U           |   58
[root@server1 ~]# dnf history info 13 | head -8
Transaction ID : 13
Begin time     : Sat 12 Dec 2026 04:20:31 PM IST
User           : root <root>
Return-Code    : Success
Command Line   : install -y httpd
Packages Altered:
    Install apr-1.7.0-12.el9_3.x86_64      @appstream
    Install httpd-2.4.62-1.el9.x86_64      @appstream
[root@server1 ~]# dnf history undo 13 -y
Removing:
 httpd     x86_64   2.4.62-1.el9   @appstream   59 k
 ...
Complete!`,
      },
    ],
  },
  {
    type: "cards",
    heading: "A safe patching routine",
    items: [
      { heading: "Before patching", points: ["Read the advisories: `dnf updateinfo list --security`.", "Take a VM snapshot or backup.", "Patch dev/test first, then production.", "Note the current transaction ID in `dnf history`."] },
      { heading: "After patching", points: ["Check `needs-restarting -r` and reboot in the maintenance window.", "Confirm the new kernel with `uname -r`.", "Verify critical services with `systemctl --failed`.", "If something broke, use `dnf history undo` or boot the previous kernel from GRUB."] },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Kernels are installed, not upgraded",
    text: "dnf keeps several kernels side by side (`installonly_limit=3` in `/etc/dnf/dnf.conf`), so you can always pick the previous kernel in the GRUB menu if the new one fails. Do not remove the running kernel, and avoid `rpm -e --nodeps` or `rpm -ivh --force` on production systems: they bypass dependency checks.",
  },
  {
    type: "practice",
    items: [
      "List enabled repositories and look at one `.repo` file in `/etc/yum.repos.d/`.",
      "Find which package provides `/usr/bin/dig`, install it and confirm with `rpm -qf`.",
      "Run `dnf updateinfo` and list the pending security advisories.",
      "Apply security updates, then check `needs-restarting -r`.",
      "Install a small package, find its transaction in `dnf history` and undo it.",
    ],
    footer: "Next, automate recurring tasks in Cron Jobs and Scheduling.",
  },
];

export default function LinuxPatchManagementPage() {
  return <LessonTemplate course="linux" slug="patch-management" blocks={blocks} />;
}
