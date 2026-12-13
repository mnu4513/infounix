// pages/course/linux/boot-phase.js
import React from "react";
import { FiCpu, FiHardDrive, FiPackage, FiLayers, FiClock, FiKey } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "How a Linux server boots",
    paragraphs: [
      "Every boot passes through the same chain: **firmware → boot loader → kernel → initramfs → systemd → targets and services**. Each stage hands control to the next. When a server fails to boot, the first job is to work out **which stage** stopped, because each one has its own tools and fixes.",
      "This lesson follows the RHEL 9 boot path with GRUB2 and systemd, then covers the tools to inspect it and the classic recovery task every admin must know: resetting a lost root password.",
    ],
  },
  {
    type: "steps",
    heading: "The boot sequence step by step",
    items: [
      { title: "Firmware: BIOS or UEFI", text: "Power-on self test (POST), hardware initialisation and selection of the boot device. **BIOS** reads the first 512-byte sector (MBR) of the disk. **UEFI** reads a `.efi` boot loader from the EFI System Partition, mounted on RHEL at `/boot/efi`." },
      { title: "Boot loader: GRUB2", text: "GRUB2 shows the menu, reads its configuration (`/boot/grub2/grub.cfg` plus the per-kernel entries in `/boot/loader/entries/`) and loads the selected kernel `vmlinuz-*` and its `initramfs-*.img` into memory." },
      { title: "Kernel", text: "The kernel decompresses itself, detects CPUs and memory, initialises drivers that are built in, and mounts the initramfs as a temporary root filesystem. Kernel parameters come from the GRUB `linux` line and can be read in `/proc/cmdline`." },
      { title: "initramfs", text: "A small filesystem built by `dracut`. It contains the drivers and tools needed to reach the real root: storage drivers, LVM, RAID, LUKS decryption. It runs its own systemd, finds the root device named by `root=`, mounts it read-only on `/sysroot` and switches root to it." },
      { title: "systemd (PID 1)", text: "systemd from the real root takes over, reads `default.target` and starts all units it requires in parallel: mounting filesystems from `/etc/fstab`, starting udev, networking, sshd and other services." },
      { title: "Login", text: "When `multi-user.target` (or `graphical.target`) is reached, `getty` presents a text login on the console, or GDM shows a graphical one. sshd accepts remote logins." },
    ],
  },
  {
    type: "features",
    heading: "Key files and tools by stage",
    items: [
      { icon: FiCpu, title: "Firmware", text: "Check the mode with `[ -d /sys/firmware/efi ] && echo UEFI || echo BIOS`. Manage UEFI boot entries with `efibootmgr`." },
      { icon: FiHardDrive, title: "GRUB2", text: "Defaults in `/etc/default/grub`. Kernel arguments managed with `grubby`. Regenerate with `grub2-mkconfig`." },
      { icon: FiPackage, title: "Kernel and initramfs", text: "Files in `/boot`. Rebuild the initramfs with `dracut -f`. Kernel messages with `dmesg` or `journalctl -k`." },
      { icon: FiLayers, title: "systemd", text: "Default target with `systemctl get-default`. Failed units with `systemctl --failed`." },
      { icon: FiClock, title: "Boot timing", text: "`systemd-analyze`, `systemd-analyze blame` and `critical-chain` show what slowed the boot." },
      { icon: FiKey, title: "Recovery", text: "`rd.break`, `systemd.unit=rescue.target` or booting from the install ISO in rescue mode." },
    ],
  },
  {
    type: "terminal",
    heading: "Inspecting the boot",
    snippets: [
      {
        title: "What is in /boot",
        description: "Each installed kernel has a `vmlinuz`, an `initramfs` and a `System.map`. The rescue entry is a generic kernel kept for emergencies.",
        content: `[root@localhost ~]# uname -r
5.14.0-503.14.1.el9_5.x86_64
[root@localhost ~]# ls /boot
config-5.14.0-503.14.1.el9_5.x86_64
efi
grub2
initramfs-0-rescue-3f1e9c2a8b7d4c6e9a0b1c2d3e4f5a6b.img
initramfs-5.14.0-503.14.1.el9_5.x86_64.img
loader
symvers-5.14.0-503.14.1.el9_5.x86_64.gz
System.map-5.14.0-503.14.1.el9_5.x86_64
vmlinuz-0-rescue-3f1e9c2a8b7d4c6e9a0b1c2d3e4f5a6b
vmlinuz-5.14.0-503.14.1.el9_5.x86_64
[root@localhost ~]# cat /proc/cmdline
BOOT_IMAGE=(hd0,msdos1)/vmlinuz-5.14.0-503.14.1.el9_5.x86_64 root=/dev/mapper/rhel-root ro crashkernel=1G-4G:192M,4G-64G:256M,64G-:512M resume=/dev/mapper/rhel-swap rd.lvm.lv=rhel/root rd.lvm.lv=rhel/swap rhgb quiet`,
      },
      {
        title: "Manage kernel arguments with grubby",
        description: "On RHEL 9, `grubby` is the supported way to change boot entries. It edits the BLS entries in `/boot/loader/entries/` directly.",
        content: `[root@localhost ~]# grubby --default-kernel
/boot/vmlinuz-5.14.0-503.14.1.el9_5.x86_64
[root@localhost ~]# grubby --info=DEFAULT | grep args
args="ro crashkernel=1G-4G:192M,4G-64G:256M,64G-:512M resume=/dev/mapper/rhel-swap rd.lvm.lv=rhel/root rd.lvm.lv=rhel/swap rhgb quiet"
[root@localhost ~]# grubby --update-kernel=ALL --remove-args="rhgb quiet"
[root@localhost ~]# grubby --update-kernel=ALL --args="net.ifnames=0"
[root@localhost ~]# grubby --info=ALL | grep -E '^(index|kernel)'
index=0
kernel="/boot/vmlinuz-5.14.0-503.14.1.el9_5.x86_64"
index=1
kernel="/boot/vmlinuz-0-rescue-3f1e9c2a8b7d4c6e9a0b1c2d3e4f5a6b"
[root@localhost ~]# grubby --set-default-index=0
The default is /boot/loader/entries/3f1e9c2a8b7d4c6e9a0b1c2d3e4f5a6b-5.14.0-503.14.1.el9_5.x86_64.conf with index 0 and kernel /boot/vmlinuz-5.14.0-503.14.1.el9_5.x86_64`,
      },
      {
        title: "Change GRUB settings and regenerate grub.cfg",
        description: "Edit `/etc/default/grub` for menu settings such as the timeout, then rebuild. On RHEL 9 the same path works for both BIOS and UEFI, because `/boot/efi/EFI/redhat/grub.cfg` is a small stub that loads `/boot/grub2/grub.cfg`.",
        content: `[root@localhost ~]# grep -E 'TIMEOUT|CMDLINE' /etc/default/grub
GRUB_TIMEOUT=5
GRUB_CMDLINE_LINUX="crashkernel=1G-4G:192M,4G-64G:256M,64G-:512M resume=/dev/mapper/rhel-swap rd.lvm.lv=rhel/root rd.lvm.lv=rhel/swap"
[root@localhost ~]# sed -i 's/^GRUB_TIMEOUT=.*/GRUB_TIMEOUT=10/' /etc/default/grub
[root@localhost ~]# grub2-mkconfig -o /boot/grub2/grub.cfg
Generating grub configuration file ...
done`,
      },
      {
        title: "Rebuild the initramfs with dracut",
        description: "Needed after adding storage drivers, changing LVM or LUKS setup for root, or when the initramfs is corrupted. Keep a backup first.",
        content: `[root@localhost ~]# cp /boot/initramfs-$(uname -r).img /root/initramfs-$(uname -r).img.bak
[root@localhost ~]# dracut -f -v /boot/initramfs-$(uname -r).img $(uname -r) 2>&1 | tail -3
dracut: *** Creating image file '/boot/initramfs-5.14.0-503.14.1.el9_5.x86_64.img' ***
dracut: *** Creating initramfs image file '/boot/initramfs-5.14.0-503.14.1.el9_5.x86_64.img' done ***
[root@localhost ~]# lsinitrd | grep -E 'xfs.ko|lvm' | head -3
-rwxr-xr-x   1 root     root      2154496 Nov 12 18:22 usr/sbin/lvm
-rw-r--r--   1 root     root       612344 Nov 12 18:22 usr/lib/modules/5.14.0-503.14.1.el9_5.x86_64/kernel/fs/xfs/xfs.ko.xz`,
      },
      {
        title: "Find what slowed the boot with systemd-analyze",
        description: "`blame` lists units by start time. `critical-chain` shows the chain of units that actually delayed reaching the target.",
        content: `[root@localhost ~]# systemd-analyze
Startup finished in 1.912s (kernel) + 3.104s (initrd) + 14.880s (userspace) = 19.897s
multi-user.target reached after 14.802s in userspace.
[root@localhost ~]# systemd-analyze blame | head -5
6.210s NetworkManager-wait-online.service
2.415s mysqld.service
1.104s kdump.service
  822ms firewalld.service
  611ms dnf-makecache.service
[root@localhost ~]# systemd-analyze critical-chain
multi-user.target @14.802s
└─httpd.service @8.411s +390ms
  └─network-online.target @8.402s
    └─NetworkManager-wait-online.service @2.190s +6.210s
      └─NetworkManager.service @2.050s +130ms
        └─basic.target @2.031s`,
      },
      {
        title: "Read messages from the boot",
        description: "Remove `rhgb quiet` from the kernel line to see messages on screen. After boot, read them from the journal.",
        content: `[root@localhost ~]# journalctl -b -k --no-pager | head -3
Dec 13 09:12:28 localhost kernel: Linux version 5.14.0-503.14.1.el9_5.x86_64 (mockbuild@x86-64-01.build.eng.rdu2.redhat.com) (gcc (GCC) 11.5.0 20240719 (Red Hat 11.5.0-2)) #1 SMP PREEMPT_DYNAMIC
Dec 13 09:12:28 localhost kernel: The list of reserved memory regions...
Dec 13 09:12:28 localhost kernel: Command line: BOOT_IMAGE=(hd0,msdos1)/vmlinuz-5.14.0-503.14.1.el9_5.x86_64 root=/dev/mapper/rhel-root ro
[root@localhost ~]# journalctl -b -1 -p err --no-pager
Dec 12 22:14:50 localhost systemd[1]: Failed to mount /data.
Dec 12 22:14:50 localhost systemd[1]: Dependency failed for Local File Systems.`,
      },
    ],
  },
  {
    type: "table",
    heading: "Where did the boot stop?",
    columns: ["Symptom", "Stage", "What to do"],
    rows: [
      ["No boot device / no GRUB menu", "Firmware or boot loader", "Check boot order and disk in firmware. Boot the ISO in rescue mode and reinstall GRUB (`grub2-install /dev/sda` on BIOS, `dnf reinstall grub2-efi-x64 shim-x64` on UEFI)."],
      ["grub> or grub rescue> prompt", "Boot loader", "grub.cfg or `/boot` is missing or damaged. Boot rescue media and run `grub2-mkconfig -o /boot/grub2/grub.cfg`."],
      ["Kernel panic: VFS unable to mount root fs", "Kernel / initramfs", "Wrong `root=` or missing driver in initramfs. Boot an older kernel or the rescue entry and run `dracut -f`."],
      ["Dropped to dracut:/# shell", "initramfs", "Root device not found. Check `root=` and `rd.lvm.lv=` with `blkid` and `lvs`. Read `/run/initramfs/rdsosreport.txt`."],
      ["Emergency mode after a fstab change", "systemd", "Log in as root, `mount -o remount,rw /`, fix `/etc/fstab` (use `nofail` for non-critical mounts), `systemctl daemon-reload`, reboot."],
      ["Boots but a service is missing", "systemd", "`systemctl --failed` and `journalctl -b -u <unit>`."],
    ],
  },
  {
    type: "text",
    heading: "Reset a lost root password with rd.break",
    paragraphs: [
      "`rd.break` stops the boot inside the initramfs, just before control passes to the real root filesystem. At that point the real root is mounted read-only on `/sysroot` and no password is asked for, so you can remount it, `chroot` into it and run `passwd`. You need console access (physical, VM console, iLO, iDRAC).",
    ],
  },
  {
    type: "terminal",
    heading: "Root password reset procedure",
    snippets: [
      {
        title: "Interrupt the boot and append rd.break",
        description: "At the GRUB menu press `e` on the normal kernel, go to the end of the `linux` line, add `rd.break` (removing `rhgb quiet` helps you see what happens) and press `Ctrl+X`.",
        content: `linux ($root)/vmlinuz-5.14.0-503.14.1.el9_5.x86_64 root=/dev/mapper/rhel-root ro crashkernel=1G-4G:192M,4G-64G:256M,64G-:512M resume=/dev/mapper/rhel-swap rd.lvm.lv=rhel/root rd.lvm.lv=rhel/swap rd.break
initrd ($root)/initramfs-5.14.0-503.14.1.el9_5.x86_64.img $tuned_initrd`,
        label: "GRUB edit screen",
      },
      {
        title: "Remount, chroot, change the password and relabel",
        description: "The `touch /.autorelabel` step is essential: `passwd` writes a new `/etc/shadow` without the correct SELinux label while SELinux is not loaded, and without a relabel nobody can log in after reboot.",
        content: `switch_root:/# mount -o remount,rw /sysroot
switch_root:/# chroot /sysroot
sh-5.1# passwd root
Changing password for user root.
New password:
Retype new password:
passwd: all authentication tokens updated successfully.
sh-5.1# touch /.autorelabel
sh-5.1# exit
exit
switch_root:/# exit
logout
[  112.508641] systemd[1]: Starting SELinux autorelabel...
*** Warning -- SELinux targeted policy relabel is required.
*** Relabeling could take a very long time, depending on file
*** system size and speed of hard drives.
...
localhost login: root
Password:
[root@localhost ~]#`,
        label: "console",
      },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Faster alternative to a full relabel",
    text: "Instead of `touch /.autorelabel` you can append `enforcing=0` to the kernel line along with `rd.break`. After the reset and reboot, log in and run `restorecon -v /etc/shadow` followed by `setenforce 1`. This avoids relabelling the whole filesystem on large servers.",
  },
  {
    type: "callout",
    tone: "warning",
    title: "Console access is root access",
    text: "Anyone with console access can use `rd.break`. Protect physical and out-of-band consoles, and set a GRUB password with `grub2-setpassword` so that boot entries cannot be edited without it.",
  },
  {
    type: "practice",
    items: [
      "Check whether your VM booted with BIOS or UEFI, and list the files in `/boot`.",
      "Show the current kernel arguments with `cat /proc/cmdline` and `grubby --info=DEFAULT`.",
      "Remove `rhgb quiet` from all kernels with grubby, reboot and watch the boot messages.",
      "Run `systemd-analyze blame` and `critical-chain` and name the slowest unit.",
      "Back up and rebuild the initramfs for the running kernel with `dracut -f`.",
      "Reset the root password on a lab VM using `rd.break`, `chroot` and `touch /.autorelabel`.",
    ],
    footer: "Next, learn to log in and manage servers remotely in SSH.",
  },
];

export default function LinuxBootPhasePage() {
  return <LessonTemplate course="linux" slug="boot-phase" blocks={blocks} />;
}
