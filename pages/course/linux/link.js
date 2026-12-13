// pages/course/linux/link.js
import React from "react";
import { FiHardDrive, FiLink, FiAlertTriangle } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Inodes: what a file really is",
    paragraphs: [
      "On a Linux filesystem such as XFS or ext4, a file's data and metadata are stored in an **inode**. The inode holds the owner, permissions, size, timestamps and pointers to the data blocks. It does **not** hold the file name.",
      "A file name is just a directory entry that points to an inode number. That separation is what makes links possible: a **hard link** is a second name for the same inode, and a **soft (symbolic) link** is a small separate file that contains a path to another file.",
    ],
  },
  {
    type: "features",
    heading: "Key concepts",
    items: [
      { icon: FiHardDrive, title: "Inode number", text: "Every file has a unique inode number within its filesystem. See it with `ls -i` or `stat`." },
      { icon: FiLink, title: "Link count", text: "The second column of `ls -l` counts the names pointing to an inode. The data is freed only when it drops to 0 and no process has the file open." },
      { icon: FiAlertTriangle, title: "Broken links", text: "A symlink that points to a deleted or moved file is left dangling. It still exists but any access fails." },
    ],
  },
  {
    type: "terminal",
    heading: "Practical examples",
    text: "Work in a scratch directory such as `/root/linklab` on `localhost`.",
    snippets: [
      {
        title: "View inode numbers with ls -i and stat",
        description: "`ls -i` prints the inode number before each name. `stat` shows the full inode details, including the link count.",
        content: `[root@localhost linklab]# echo "server=10.0.0.5" > app.conf
[root@localhost linklab]# ls -li app.conf
33575021 -rw-r--r--. 1 root root 16 Dec 13 11:02 app.conf
[root@localhost linklab]# stat app.conf
  File: app.conf
  Size: 16        	Blocks: 8          IO Block: 4096   regular file
Device: fd00h/64768d	Inode: 33575021    Links: 1
Access: (0644/-rw-r--r--)  Uid: (    0/    root)   Gid: (    0/    root)
Context: unconfined_u:object_r:admin_home_t:s0
Access: 2026-12-13 11:02:14.218774512 +0530
Modify: 2026-12-13 11:02:14.218774512 +0530
Change: 2026-12-13 11:02:14.218774512 +0530
 Birth: 2026-12-13 11:02:14.218774512 +0530`,
      },
      {
        title: "Create a hard link with ln",
        description: "Both names show the same inode number and the link count rises to 2. Editing either name changes the same data.",
        content: `[root@localhost linklab]# ln app.conf app.conf.hard
[root@localhost linklab]# ls -li
total 8
33575021 -rw-r--r--. 2 root root 16 Dec 13 11:02 app.conf
33575021 -rw-r--r--. 2 root root 16 Dec 13 11:02 app.conf.hard
[root@localhost linklab]# echo "port=8080" >> app.conf.hard
[root@localhost linklab]# cat app.conf
server=10.0.0.5
port=8080`,
      },
      {
        title: "Delete the original: a hard link keeps the data",
        description: "Removing one name only decrements the link count. The data survives under the other name.",
        content: `[root@localhost linklab]# rm -f app.conf
[root@localhost linklab]# ls -li
total 4
33575021 -rw-r--r--. 1 root root 26 Dec 13 11:04 app.conf.hard
[root@localhost linklab]# cat app.conf.hard
server=10.0.0.5
port=8080
[root@localhost linklab]# mv app.conf.hard app.conf`,
      },
      {
        title: "Create a soft link with ln -s",
        description: "The symlink gets its own inode, file type `l` and permissions `lrwxrwxrwx`. Its size is the length of the path it stores.",
        content: `[root@localhost linklab]# ln -s /root/linklab/app.conf current.conf
[root@localhost linklab]# ls -li
total 4
33575021 -rw-r--r--. 1 root root 26 Dec 13 11:04 app.conf
33575030 lrwxrwxrwx. 1 root root 22 Dec 13 11:06 current.conf -> /root/linklab/app.conf
[root@localhost linklab]# readlink -f current.conf
/root/linklab/app.conf
[root@localhost linklab]# cat current.conf
server=10.0.0.5
port=8080`,
      },
      {
        title: "Link a directory and cross filesystems",
        description: "Hard links to directories and across filesystems are refused. Symlinks work for both.",
        content: `[root@localhost ~]# ln /etc /root/etc-hard
ln: /etc: hard link not allowed for directory
[root@localhost ~]# ln /boot/grub2/grub.cfg /root/grub.hard
ln: failed to create hard link '/root/grub.hard' => '/boot/grub2/grub.cfg': Invalid cross-device link
[root@localhost ~]# ln -s /var/log/httpd /root/weblogs
[root@localhost ~]# ls -l /root/weblogs
lrwxrwxrwx. 1 root root 14 Dec 13 11:09 /root/weblogs -> /var/log/httpd`,
      },
      {
        title: "Break a symlink and find broken links",
        description: "When the target goes away, `ls` still shows the link but access fails. `find -xtype l` lists every dangling symlink.",
        content: `[root@localhost linklab]# mv app.conf app.conf.old
[root@localhost linklab]# cat current.conf
cat: current.conf: No such file or directory
[root@localhost linklab]# find /root/linklab -xtype l
/root/linklab/current.conf
[root@localhost linklab]# ln -sfn /root/linklab/app.conf.old current.conf
[root@localhost linklab]# ls -l current.conf
lrwxrwxrwx. 1 root root 26 Dec 13 11:12 current.conf -> /root/linklab/app.conf.old`,
      },
      {
        title: "Find all hard links to a file",
        description: "Search by inode number, or use `-samefile`. Stay on one filesystem with `-xdev`, because inode numbers are only unique within a filesystem.",
        content: `[root@localhost ~]# ls -i /root/linklab/app.conf.old
33575021 /root/linklab/app.conf.old
[root@localhost ~]# ln /root/linklab/app.conf.old /root/app-backup.conf
[root@localhost ~]# find / -xdev -inum 33575021 2>/dev/null
/root/linklab/app.conf.old
/root/app-backup.conf
[root@localhost ~]# find / -xdev -samefile /root/app-backup.conf 2>/dev/null
/root/linklab/app.conf.old
/root/app-backup.conf`,
      },
    ],
  },
  {
    type: "table",
    heading: "Hard link versus soft link",
    columns: ["Property", "Hard link", "Soft (symbolic) link"],
    rows: [
      ["Command", "`ln target linkname`", "`ln -s target linkname`"],
      ["Inode", "Same inode as the target", "Its own new inode"],
      ["Link count", "Increases the target's link count", "Does not change the target's link count"],
      ["Directories", "Not allowed", "Allowed"],
      ["Across filesystems", "Not allowed (same filesystem only)", "Allowed"],
      ["If target is deleted", "Data still accessible through the link", "Link breaks (dangling)"],
      ["Permissions shown", "Same as the target", "Always `lrwxrwxrwx`; the target's permissions apply"],
      ["Size", "Size of the data", "Length of the stored path"],
      ["Typical use", "Backup snapshots, keeping data safe from a single rm", "Version switching (`current -> app-2.4`), shortcuts, `/etc/alternatives`"],
    ],
  },
  {
    type: "cards",
    heading: "Where you will see links on RHEL",
    items: [
      {
        heading: "Symbolic links",
        points: [
          "`/bin -> usr/bin` and `/sbin -> usr/sbin` (the merged /usr layout).",
          "`/etc/systemd/system/default.target` points to the default boot target.",
          "`systemctl enable` creates symlinks under `/etc/systemd/system/*.wants/`.",
          "`/etc/alternatives/` chooses between versions of tools like `python` or `java`.",
        ],
      },
      {
        heading: "Hard links",
        points: [
          "Every directory has a link count of at least 2: its name and its own `.` entry.",
          "Each subdirectory adds 1 to its parent's count through `..`.",
          "Backup tools such as `rsync --link-dest` use hard links to store unchanged files once.",
          "`ls -l` on a directory shows these counts in column 2.",
        ],
      },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Relative or absolute symlink targets",
    text: "`ln -s ../shared/app.conf app.conf` stores a **relative** path, resolved from the link's own directory. That survives moving the whole tree, but breaks if you move only the link. Absolute targets are clearer for system paths. Use `-n` with `-f` (`ln -sfn`) to replace a symlink that points to a directory instead of creating a link inside it.",
  },
  {
    type: "callout",
    tone: "warning",
    title: "rm -rf on a symlinked directory",
    text: "`rm weblogs` removes only the link. But `rm -rf weblogs/` with a trailing slash follows the link and deletes the **contents of the target**. Never add a trailing slash when removing a symlink.",
  },
  {
    type: "practice",
    items: [
      "Create a file, check its inode with `ls -i`, then create a hard link and confirm both share the inode and the link count is 2.",
      "Delete the original file and show that the hard link still holds the data.",
      "Create a symlink to `/var/log/messages` in your home directory and inspect it with `ls -l` and `readlink -f`.",
      "Try to hard link a directory and a file on `/boot`, and read the error messages.",
      "Break a symlink on purpose, find it with `find ~ -xtype l`, then repair it with `ln -sfn`.",
      "Run `ls -ld /etc` and explain the link count.",
    ],
    footer: "Next, learn how to bundle and compress files with tar in Archive and Compression.",
  },
];

export default function LinuxLinkPage() {
  return <LessonTemplate course="linux" slug="link" blocks={blocks} />;
}
