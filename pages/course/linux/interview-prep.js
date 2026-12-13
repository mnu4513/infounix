// pages/course/linux/interview-prep.js
import React from "react";
import { FiCheckCircle, FiTerminal, FiAlertTriangle } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "How Linux admin interviews work",
    paragraphs: [
      "Most Linux system administrator interviews move through three levels. **L1** questions check that you know the basic commands and files. **L2** questions ask how things work and how you would configure them. **L3** questions are troubleshooting scenarios where the interviewer wants to hear your **approach**, step by step.",
      "For every answer, name the command, explain what it shows, and say what you would do next. Interviewers value a clear method more than a memorised list of options.",
    ],
  },
  {
    type: "features",
    heading: "How to answer well",
    items: [
      { icon: FiTerminal, title: "Show the command", text: "Say the exact command you would type, for example `df -h` then `du -xh --max-depth=1 /var`, not just \"check the disk\"." },
      { icon: FiCheckCircle, title: "Explain the why", text: "Briefly say what the output tells you and how it leads to the next step. That is what separates L2 from L1." },
      { icon: FiAlertTriangle, title: "Think about safety", text: "Mention backups, testing in non-production, keeping a session open and change windows. It shows production experience." },
    ],
  },
  {
    type: "qa",
    heading: "L1: fundamentals",
    items: [
      { q: "What is the difference between a hard link and a soft link?", a: "A hard link is another directory entry pointing to the same inode, so it keeps working if the original name is deleted, but it cannot cross filesystems or point to directories. A soft (symbolic) link is a separate file that stores a path; it can cross filesystems and point to directories, but it breaks if the target is removed. Create them with `ln` and `ln -s`." },
      { q: "How do you check disk usage and find what is using space?", a: "`df -h` shows usage per mounted filesystem and `df -i` shows inode usage. To find what is large, use `du -xh --max-depth=1 /path | sort -rh` and drill down into the biggest directory." },
      { q: "What do the permissions -rwxr-x--- mean, and what is 750?", a: "Owner can read, write and execute; group can read and execute; others have no access. In octal that is 7 (4+2+1), 5 (4+1), 0, so `chmod 750 file` sets it." },
      { q: "What are SUID, SGID and the sticky bit?", a: "SUID on an executable runs it with the owner's privileges (for example `/usr/bin/passwd`). SGID on a directory makes new files inherit the directory's group. The sticky bit on a directory such as `/tmp` lets only a file's owner delete it." },
      { q: "How do you find which process is listening on a port?", a: "Run `ss -tlnp | grep :80` (or `ss -tulnp` for TCP and UDP). The `-p` option shows the process name and PID; it needs root to show other users' processes. `lsof -i :80` gives the same information." },
      { q: "What is the difference between kill and kill -9?", a: "`kill PID` sends SIGTERM (15), which asks the process to shut down cleanly and lets it run cleanup handlers. `kill -9` sends SIGKILL, which the process cannot catch, so it stops immediately without cleanup. Always try SIGTERM first." },
      { q: "Where are user accounts and passwords stored?", a: "Account details are in `/etc/passwd`, password hashes and ageing in `/etc/shadow` (readable only by root), groups in `/etc/group`. Default settings for new users come from `/etc/login.defs` and `/etc/skel`." },
      { q: "How do you check and change the hostname on RHEL 9?", a: "`hostnamectl` shows it and `hostnamectl set-hostname server1.example.com` changes it permanently. The value is stored in `/etc/hostname`." },
    ],
  },
  {
    type: "qa",
    heading: "L2: configuration and how things work",
    items: [
      { q: "Explain the RHEL 9 boot process.", a: "Firmware (BIOS or UEFI) runs POST and loads the boot loader GRUB2 from disk. GRUB2 loads the kernel and the initramfs, which contains the drivers needed to mount the real root filesystem. The kernel then starts `systemd` as PID 1, which brings the system to the default target (usually `multi-user.target` or `graphical.target`)." },
      { q: "What is load average and when is it high?", a: "It is the average number of processes running or waiting for CPU or uninterruptible I/O over 1, 5 and 15 minutes. Compare it with the CPU count from `nproc`: a load of 4 on a 4-CPU server means full utilisation, and consistently above that means work is queuing. High load with idle CPU usually means processes are stuck waiting on disk or NFS." },
      { q: "How do you add a new disk and mount it permanently?", a: "Identify it with `lsblk`, partition it with `parted` or `fdisk`, create a filesystem with `mkfs.xfs`, and mount it. Get the UUID from `blkid`, add a `UUID=... /data xfs defaults 0 0` line to `/etc/fstab`, and test with `mount -a` before rebooting." },
      { q: "How do you extend a logical volume online?", a: "Make sure the volume group has free space with `vgs` (if not, add a disk with `pvcreate` and `vgextend`). Then run `lvextend -r -L +5G /dev/vg/lv`; `-r` grows the filesystem at the same time. XFS can only grow, while ext4 can also shrink when unmounted." },
      { q: "What is the difference between systemctl restart and reload?", a: "`restart` stops and starts the service, which drops connections. `reload` asks the running service to re-read its configuration without stopping, if the service supports it (for example sshd, httpd, nginx). Use `systemctl enable` to start at boot and `--now` to also start it immediately." },
      { q: "What do root_squash and no_root_squash mean in NFS?", a: "With `root_squash` (the default), root on the client is mapped to the unprivileged user `nobody` on the share, so a client root cannot own the server's files. `no_root_squash` lets client root act as root on the export, which is needed for some backup or provisioning tasks but is a security risk." },
      { q: "How do you apply only security patches and roll back a bad update?", a: "Check with `dnf updateinfo list --security` and apply with `dnf update --security`. Every transaction is recorded, so `dnf history` shows the ID and `dnf history undo <ID>` reverts it. For a bad kernel, boot the previous kernel from GRUB, which dnf keeps installed." },
      { q: "Why does a script work in the terminal but fail from cron?", a: "cron runs with a minimal environment: a short `PATH`, no `.bashrc`, `/bin/sh` as the shell and no terminal. Use absolute paths or set `PATH` in the crontab, escape `%` signs, and redirect output with `>> log 2>&1` to see the actual error." },
      { q: "What is SELinux and how do you check if it is blocking something?", a: "SELinux is mandatory access control that labels processes and files and only allows defined interactions. Check the mode with `getenforce`, look for denials with `ausearch -m AVC -ts recent` or in `/var/log/audit/audit.log`, and fix labels with `restorecon -Rv` or `semanage fcontext`. Switching to permissive with `setenforce 0` is only for testing." },
    ],
  },
  {
    type: "qa",
    heading: "L3: troubleshooting and deep dives",
    items: [
      { q: "df shows the filesystem is 100% full but du shows much less. Why?", a: "A process still has a deleted file open, so the space is not freed until the file is closed. Find it with `lsof +L1` (or `lsof | grep deleted`), then restart the process or truncate the file via `/proc/<pid>/fd/<fd>`. The other common cause is files hidden under a mount point." },
      { q: "You cannot create files, but df -h shows free space. What do you check?", a: "Check inodes with `df -i`; millions of small files can exhaust them. Also check whether the filesystem was remounted read-only after an error (`mount | grep ro,` and `dmesg`), quotas, and permissions or SELinux context on the directory." },
      { q: "A server does not boot after an fstab change. How do you recover?", a: "The system usually drops to emergency mode; enter the root password, run `mount -o remount,rw /`, fix or comment the bad line in `/etc/fstab`, and reboot. If you cannot get a shell, edit the kernel line in GRUB and add `systemd.unit=emergency.target` or `rd.break`, or boot from rescue media." },
      { q: "How do you reset a forgotten root password on RHEL 9?", a: "At the GRUB menu press `e`, add `rd.break` to the end of the `linux` line and boot with Ctrl+X. Then `mount -o remount,rw /sysroot`, `chroot /sysroot`, run `passwd root`, `touch /.autorelabel` so SELinux relabels the files, then `exit` twice to continue booting." },
      { q: "The server is slow and load average is 30. How do you investigate?", a: "Compare with `nproc`, then run `top` to see whether CPU time is in `us`/`sy` (CPU bound) or `wa` (I/O wait). Use `vmstat 1` for the `r` (run queue), `b` (blocked) and `si`/`so` (swapping) columns, and `iostat -xz 1` for disk saturation. Many processes in state `D` point to storage or a hung NFS mount; then check `journalctl -p err` and `sar` to see when it started." },
      { q: "A process was killed unexpectedly. How do you confirm it was the OOM killer?", a: "Search the kernel log: `journalctl -k | grep -i 'out of memory'` or `dmesg -T | grep -i oom` shows the victim and its memory usage. Then check memory trends with `sar -r` and fix it by limiting the service (for example `MemoryMax=` in a systemd drop-in), fixing the leak or adding RAM or swap." },
      { q: "Users cannot SSH to a server but ping works. What do you check?", a: "From the client, `ssh -v` shows where it fails. On the server check `systemctl status sshd`, `ss -tlnp | grep :22`, `firewall-cmd --list-all` and `journalctl -u sshd`. Also check `/etc/ssh/sshd_config` for `AllowUsers` or a changed port, account status with `chage -l` or `passwd -S`, and `/var/log/secure`." },
      { q: "What is a zombie process and how do you get rid of it?", a: "A zombie (state `Z`) has finished but its parent has not read its exit status with wait(). It uses no CPU or memory, only a process table entry, and cannot be killed directly. Find the parent with `ps -o ppid= -p <pid>` and restart or kill the parent; init (systemd) then reaps the zombie." },
    ],
  },
  {
    type: "steps",
    heading: "Troubleshooting scenarios: a method to follow",
    text: "When you get a scenario question, walk through it in this order and say each step out loud.",
    items: [
      { title: "Disk full on /", text: "`df -h` to confirm which filesystem, `df -i` for inodes, `du -xh --max-depth=1 / | sort -rh` to find the directory, `lsof +L1` for deleted-but-open files. Clean old logs (`journalctl --vacuum-size=500M`, logrotate), or extend the LV with `lvextend -r`." },
      { title: "High load or slow server", text: "`uptime` and `nproc`, then `top` (CPU vs I/O wait), `vmstat 1 5` (run queue, swapping), `iostat -xz 1` (disk saturation), `ps` sorted by CPU and memory, and `sar` for history. Identify the process before changing anything." },
      { title: "Server not booting", text: "Watch the console to see where it stops: GRUB, kernel panic, emergency mode or a failed service. Use the previous kernel in GRUB, `rd.break` or `systemd.unit=emergency.target`, then check `/etc/fstab`, `journalctl -xb` and recently changed configuration." },
      { title: "Service fails to start", text: "`systemctl status app` and `journalctl -u app -xe` for the error, validate the configuration (`httpd -t`, `sshd -t`, `nginx -t`), check the port with `ss -tlnp`, permissions, SELinux denials with `ausearch -m AVC`, and firewall rules." },
      { title: "Network or NFS mount unreachable", text: "`ip a` and `ip r` for address and route, `ping` the gateway and server, `ss` or `nc -zv host port` for the port, `firewall-cmd --list-all` on the server, then DNS with `dig`. For NFS add `showmount -e` and `exportfs -v`." },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "If you do not know the answer",
    text: "Say how you would find out: the man page (`man 5 fstab`), `--help`, the logs, or testing in a lab VM. Interviewers prefer an honest, structured answer over a confident guess.",
  },
  {
    type: "practice",
    items: [
      "Answer each L1 question aloud in under 30 seconds without looking at the answer.",
      "In a lab VM, break `/etc/fstab` on purpose, reboot and recover from emergency mode.",
      "Reset the root password of a test VM using `rd.break`.",
      "Fill a filesystem with `fallocate`, then find and clean the file using `df` and `du`.",
      "Create CPU load with `yes > /dev/null &` and identify and stop it using `top` and `kill`.",
    ],
    footer: "You have finished the Linux course. Continue with Shell Scripting to automate everything you learned.",
  },
];

export default function LinuxInterviewPrepPage() {
  return <LessonTemplate course="linux" slug="interview-prep" blocks={blocks} />;
}
