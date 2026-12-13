// pages/course/linux/archive.js
import React from "react";
import { FiArchive, FiPackage, FiClock } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Archiving versus compression",
    paragraphs: [
      "**Archiving** bundles many files and directories into a single file while keeping their paths, permissions, owners and timestamps. On Linux the standard archiver is `tar` (tape archive).",
      "**Compression** makes data smaller. `gzip`, `bzip2` and `xz` each compress a single file. In practice you combine the two: `tar` builds the archive and passes it through a compressor in one step, giving files such as `backup.tar.gz` or `backup.tar.xz`.",
    ],
  },
  {
    type: "features",
    heading: "Key concepts",
    items: [
      { icon: FiArchive, title: "tar keeps metadata", text: "Permissions, ownership, symlinks and timestamps are stored, so a restore puts files back exactly as they were." },
      { icon: FiPackage, title: "Pick a compressor", text: "gzip is fast, bzip2 is smaller, xz is smallest but slowest. All three are installed by default on RHEL 9." },
      { icon: FiClock, title: "Date-stamped backups", text: "Naming archives with `$(date +%F)` gives one file per day that is easy to sort, rotate and restore." },
    ],
  },
  {
    type: "table",
    heading: "tar options you will use daily",
    columns: ["Option", "Meaning"],
    rows: [
      ["-c", "**Create** a new archive."],
      ["-x", "**Extract** files from an archive."],
      ["-t", "List (**table of contents**) without extracting."],
      ["-v", "Verbose: print each file name as it is processed."],
      ["-f <file>", "Archive **file** name. Must be followed directly by the name, so keep `f` last in a group like `-czvf`."],
      ["-z", "Filter through gzip (`.tar.gz` / `.tgz`)."],
      ["-j", "Filter through bzip2 (`.tar.bz2`)."],
      ["-J", "Filter through xz (`.tar.xz`)."],
      ["-C <dir>", "Change to this directory before creating or extracting."],
      ["-p", "Preserve permissions on extract (default when run as root)."],
      ["--exclude=<pattern>", "Skip files matching a pattern."],
      ["--selinux / --acls / --xattrs", "Store SELinux contexts, ACLs and extended attributes as well."],
    ],
  },
  {
    type: "terminal",
    heading: "Practical examples",
    text: "These examples back up `/etc` and a web root on `localhost` into `/backup`.",
    snippets: [
      {
        title: "Create and list a plain tar archive",
        description: "tar strips the leading `/` so that an extract never overwrites system files by accident.",
        content: `[root@localhost ~]# mkdir -p /backup
[root@localhost ~]# tar -cvf /backup/etc.tar /etc
tar: Removing leading \`/' from member names
/etc/
/etc/mtab
/etc/fstab
/etc/crypttab
/etc/resolv.conf
...
[root@localhost ~]# tar -tvf /backup/etc.tar | head -4
drwxr-xr-x root/root         0 2026-12-13 09:15 etc/
lrwxrwxrwx root/root         0 2024-11-05 14:20 etc/mtab -> ../proc/self/mounts
-rw-r--r-- root/root       579 2026-10-02 18:44 etc/fstab
-rw------- root/root         0 2026-10-02 18:40 etc/crypttab`,
      },
      {
        title: "Compare gzip, bzip2 and xz",
        description: "The same data with three compressors. Notice the size versus time trade-off.",
        content: `[root@localhost ~]# time tar -czf /backup/etc.tar.gz /etc 2>/dev/null
real    0m1.214s
[root@localhost ~]# time tar -cjf /backup/etc.tar.bz2 /etc 2>/dev/null
real    0m3.087s
[root@localhost ~]# time tar -cJf /backup/etc.tar.xz /etc 2>/dev/null
real    0m9.452s
[root@localhost ~]# ls -lh /backup/
total 47M
-rw-r--r--. 1 root root  31M Dec 13 11:20 etc.tar
-rw-r--r--. 1 root root 5.8M Dec 13 11:21 etc.tar.bz2
-rw-r--r--. 1 root root 7.1M Dec 13 11:21 etc.tar.gz
-rw-r--r--. 1 root root 3.9M Dec 13 11:21 etc.tar.xz`,
      },
      {
        title: "Extract to a different directory with -C",
        description: "Always extract into a test location first, then copy back only what you need.",
        content: `[root@localhost ~]# mkdir -p /restore
[root@localhost ~]# tar -xzf /backup/etc.tar.gz -C /restore
[root@localhost ~]# ls /restore/etc | head -5
adjtime
aliases
alternatives
anacrontab
audit
[root@localhost ~]# tar -xzf /backup/etc.tar.gz -C /restore etc/ssh/sshd_config
[root@localhost ~]# ls -l /restore/etc/ssh/sshd_config
-rw-------. 1 root root 3667 Oct  2 18:44 /restore/etc/ssh/sshd_config`,
      },
      {
        title: "Exclude files and keep SELinux contexts",
        description: "Exclude patterns match paths as stored in the archive. Use `-C` to store relative paths cleanly.",
        content: `[root@localhost ~]# tar -czf /backup/web.tar.gz \\
    --selinux --acls --xattrs \\
    --exclude='*.log' --exclude='html/cache' \\
    -C /var/www html
[root@localhost ~]# tar -tzf /backup/web.tar.gz | head -5
html/
html/index.html
html/css/
html/css/site.css
html/images/`,
      },
      {
        title: "A date-stamped backup script",
        description: "One archive per day, and archives older than 7 days are removed. Schedule it later with cron.",
        content: `[root@localhost ~]# cat /usr/local/bin/backup-etc.sh
#!/bin/bash
DEST=/backup
STAMP=$(date +%F_%H%M)
tar -czf "$DEST/etc-$STAMP.tar.gz" -C / etc 2>>"$DEST/backup.err"
find "$DEST" -name 'etc-*.tar.gz' -mtime +7 -delete
[root@localhost ~]# chmod 700 /usr/local/bin/backup-etc.sh
[root@localhost ~]# /usr/local/bin/backup-etc.sh
[root@localhost ~]# ls /backup/etc-*
/backup/etc-2026-12-13_1130.tar.gz`,
      },
      {
        title: "Compress single files with gzip, bzip2, xz and zip",
        description: "These tools replace the original file by default. Use `-k` to keep it. `zip` is useful when the file is going to a Windows user.",
        content: `[root@localhost ~]# cp /var/log/messages /tmp/messages
[root@localhost ~]# gzip -k /tmp/messages
[root@localhost ~]# xz -k /tmp/messages
[root@localhost ~]# ls -lh /tmp/messages*
-rw-------. 1 root root 4.2M Dec 13 11:35 /tmp/messages
-rw-------. 1 root root 412K Dec 13 11:35 /tmp/messages.gz
-rw-------. 1 root root 268K Dec 13 11:35 /tmp/messages.xz
[root@localhost ~]# zcat /tmp/messages.gz | tail -1
Dec 13 11:35:02 localhost systemd[1]: Started Session 12 of User root.
[root@localhost ~]# gunzip -f /tmp/messages.gz
[root@localhost ~]# zip -r /tmp/scripts.zip /usr/local/bin
  adding: usr/local/bin/ (stored 0%)
  adding: usr/local/bin/backup-etc.sh (deflated 31%)
[root@localhost ~]# unzip -l /tmp/scripts.zip
Archive:  /tmp/scripts.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
        0  12-13-2026 11:30   usr/local/bin/
      196  12-13-2026 11:30   usr/local/bin/backup-etc.sh
---------                     -------
      196                     2 files`,
      },
    ],
  },
  {
    type: "table",
    heading: "Compression tools at a glance",
    columns: ["Tool", "Extension", "Decompress", "View without extracting", "Notes"],
    rows: [
      ["gzip", ".gz", "`gunzip` or `gzip -d`", "`zcat`, `zless`, `zgrep`", "Fastest, most common. Default for log rotation."],
      ["bzip2", ".bz2", "`bunzip2` or `bzip2 -d`", "`bzcat`, `bzless`", "Smaller than gzip, slower."],
      ["xz", ".xz", "`unxz` or `xz -d`", "`xzcat`, `xzless`", "Best ratio. Used for RHEL kernel modules and many source tarballs."],
      ["zip", ".zip", "`unzip`", "`unzip -l`", "Archive and compress in one; does not store Linux ownership. Install with `dnf install zip unzip`."],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Check before you extract over a live system",
    text: "`tar -xf` overwrites existing files without asking. Always run `tar -tvf` first to see the paths inside, and extract into a scratch directory with `-C`. Extracting a backup of `/etc` directly into `/` on a running server can break logins and services.",
  },
  {
    type: "callout",
    tone: "tip",
    title: "Test that the backup is usable",
    text: "A backup you have never restored is only a hope. After creating an archive, run `tar -tzf backup.tar.gz > /dev/null && echo OK` to check it reads cleanly, and copy it to another machine with `rsync` or `scp`.",
  },
  {
    type: "practice",
    items: [
      "Create `/backup/etc.tar.gz` of `/etc` and list its contents with `tar -tzvf`.",
      "Create the same archive with `-j` and `-J`, and compare sizes with `ls -lh`.",
      "Extract only `etc/hosts` from the archive into `/restore` using `-C`.",
      "Archive `/home` while excluding `*.iso` and `.cache` directories.",
      "Write a script that makes a date-stamped archive with `$(date +%F)` and deletes copies older than 7 days.",
      "Compress a copy of `/var/log/messages` with gzip and search it with `zgrep error`.",
    ],
    footer: "Next, learn to monitor and control running programs in Process Management.",
  },
];

export default function LinuxArchivePage() {
  return <LessonTemplate course="linux" slug="archive" blocks={blocks} />;
}
