// pages/course/linux/run-level.js
import React from "react";
import { FiLayers, FiPower, FiAlertTriangle, FiTerminal } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "From run levels to targets",
    paragraphs: [
      "Older Linux systems using **SysV init** (RHEL 6 and earlier) booted into a numbered **run level**. Each level started a fixed set of scripts from `/etc/rc.d/rcN.d/`, and the default was set in `/etc/inittab`.",
      "systemd replaces run levels with **targets**. A target is a unit that groups other units, for example `multi-user.target` pulls in networking, sshd and other services. Targets can depend on each other, so `graphical.target` is simply `multi-user.target` plus a display manager. For compatibility, systemd still provides `runlevel0.target` to `runlevel6.target` as aliases, and the `runlevel` and `init` commands still work.",
    ],
  },
  {
    type: "table",
    heading: "Run level to target mapping",
    columns: ["Run level", "systemd target", "Purpose"],
    rows: [
      ["0", "poweroff.target", "Shut down and power off."],
      ["1, s, single", "rescue.target", "Single-user maintenance. Local filesystems mounted, no network, root password required."],
      ["2", "multi-user.target", "On RHEL, the same as 3 (historically multi-user without NFS)."],
      ["3", "multi-user.target", "Multi-user text mode with networking. The normal state for servers."],
      ["4", "multi-user.target", "Unused / user-defined. Maps to multi-user."],
      ["5", "graphical.target", "Multi-user with a graphical login (GDM). Default on workstation installs."],
      ["6", "reboot.target", "Reboot."],
      ["(none)", "emergency.target", "Bare minimum: root filesystem mounted read-only, no services. Lower than rescue."],
    ],
  },
  {
    type: "features",
    heading: "Key concepts",
    cols: 2,
    items: [
      { icon: FiLayers, title: "default.target", text: "A symlink in `/etc/systemd/system/` that points to the target used at boot. `systemctl set-default` changes it." },
      { icon: FiPower, title: "isolate", text: "`systemctl isolate <target>` switches the running system to a target now, stopping units the new target does not need." },
      { icon: FiTerminal, title: "rescue.target", text: "Single-user mode. Mounts all local filesystems and asks for the root password. Use it to fix services or fstab issues." },
      { icon: FiAlertTriangle, title: "emergency.target", text: "Only the root filesystem, mounted read-only. Use it when rescue mode itself fails, for example a broken `/etc/fstab` entry." },
    ],
  },
  {
    type: "terminal",
    heading: "Practical examples",
    snippets: [
      {
        title: "Check the current and default target",
        description: "`runlevel` prints the previous and current level (`N` means none). `get-default` shows where the system boots.",
        content: `[root@localhost ~]# runlevel
N 5
[root@localhost ~]# systemctl get-default
graphical.target
[root@localhost ~]# ls -l /etc/systemd/system/default.target
lrwxrwxrwx. 1 root root 40 Oct  2 18:42 /etc/systemd/system/default.target -> /usr/lib/systemd/system/graphical.target
[root@localhost ~]# systemctl list-units --type=target --state=active | head -6
  UNIT                   LOAD   ACTIVE SUB    DESCRIPTION
  basic.target           loaded active active Basic System
  cryptsetup.target      loaded active active Local Encrypted Volumes
  getty.target           loaded active active Login Prompts
  graphical.target       loaded active active Graphical Interface
  local-fs.target        loaded active active Local File Systems`,
      },
      {
        title: "Change the default target",
        description: "Servers should normally boot to `multi-user.target`. This only changes the next boot; the running system stays as it is.",
        content: `[root@localhost ~]# systemctl set-default multi-user.target
Removed "/etc/systemd/system/default.target".
Created symlink /etc/systemd/system/default.target → /usr/lib/systemd/system/multi-user.target.
[root@localhost ~]# systemctl get-default
multi-user.target`,
      },
      {
        title: "Switch the running system with isolate",
        description: "Only targets with `AllowIsolate=yes` can be isolated. Going to `multi-user.target` from a desktop session stops GDM and logs out graphical users.",
        content: `[root@localhost ~]# systemctl isolate multi-user.target
[root@localhost ~]# runlevel
5 3
[root@localhost ~]# systemctl isolate graphical.target
[root@localhost ~]# systemctl cat multi-user.target | grep -i isolate
AllowIsolate=yes`,
      },
      {
        title: "What does a target pull in?",
        description: "`list-dependencies` shows the tree of units a target starts. Enabled services appear under the target named in their `WantedBy=`.",
        content: `[root@localhost ~]# systemctl list-dependencies multi-user.target | head -10
multi-user.target
● ├─atd.service
● ├─auditd.service
● ├─chronyd.service
● ├─crond.service
● ├─firewalld.service
● ├─httpd.service
● ├─NetworkManager.service
● ├─sshd.service
● ├─basic.target`,
      },
      {
        title: "Enter rescue or emergency mode from a running system",
        description: "Both stop most services and drop you to a root shell on the console. Never run these over SSH: your session will be cut.",
        content: `[root@localhost ~]# systemctl rescue
Broadcast message from root@localhost on pts/0 (Sun 2026-12-13 12:30:05 IST):
The system is going down to rescue mode NOW!

# On the console:
You are in rescue mode. After logging in, type "journalctl -xb" to view
system logs, "systemctl reboot" to reboot, "systemctl default" or "exit"
to boot into default mode.
Give root password for maintenance
(or press Control-D to continue):
[root@localhost ~]# systemctl default`,
      },
      {
        title: "Power targets",
        description: "These are the modern equivalents of `init 0` and `init 6`. The old commands still work.",
        content: `[root@localhost ~]# systemctl poweroff      # same as init 0 / shutdown -h now
[root@localhost ~]# systemctl reboot        # same as init 6 / shutdown -r now
[root@localhost ~]# shutdown -r +10 "Kernel patching, back in 5 minutes"
Reboot scheduled for Sun 2026-12-13 12:45:00 IST, use 'shutdown -c' to cancel.
[root@localhost ~]# shutdown -c`,
      },
    ],
  },
  {
    type: "steps",
    heading: "Boot into a specific target from GRUB",
    text: "Use this when the system will not boot normally, or to boot once into a different target without changing the default.",
    items: [
      { title: "Interrupt the boot menu", text: "Reboot and press any arrow key at the GRUB menu to stop the countdown." },
      { title: "Edit the kernel entry", text: "Highlight the kernel you want and press `e`." },
      { title: "Find the linux line", text: "Move to the line starting with `linux` (it contains `root=` and `ro`). Press `End` to go to the end of it." },
      { title: "Append the target", text: "Add a space and `systemd.unit=rescue.target`, `systemd.unit=emergency.target` or `systemd.unit=multi-user.target`. The shortcuts `rescue`, `emergency` or `1` also work." },
      { title: "Boot", text: "Press `Ctrl+X`. The change applies to this boot only and is not saved." },
      { title: "In emergency mode, remount to fix files", text: "Root is read-only. Run `mount -o remount,rw /`, fix the problem (for example `/etc/fstab`), run `systemctl daemon-reload`, then `mount -a` to test and `reboot`." },
    ],
  },
  {
    type: "cards",
    heading: "Rescue versus emergency",
    items: [
      { heading: "rescue.target", points: ["Root password required.", "All local filesystems from `/etc/fstab` mounted read-write.", "No network, no normal services.", "Good for: fixing a service that hangs boot, resetting configs."] },
      { heading: "emergency.target", points: ["Root password required.", "Only `/` mounted, read-only.", "Nothing else started.", "Good for: a bad `/etc/fstab` entry or a filesystem that will not mount."] },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Rescue and emergency need the root password",
    text: "If root is locked or the password is unknown, these modes will not give you a shell (\"Cannot open access to console, the root account is locked\"). For a lost root password, use the `rd.break` method covered in the next lesson.",
  },
  {
    type: "practice",
    items: [
      "Run `runlevel` and `systemctl get-default` and note the results.",
      "Set the default to `multi-user.target`, reboot and confirm you get a text login.",
      "Use `systemctl isolate graphical.target` to start the desktop without rebooting (on a GUI install), then set it back.",
      "List what `multi-user.target` depends on and find `sshd.service` in the tree.",
      "From the GRUB menu, append `systemd.unit=rescue.target`, log in and run `systemctl default`.",
      "Boot into `emergency.target`, check that `/` is read-only with `findmnt /`, then remount it read-write.",
    ],
    footer: "Next, follow the full boot sequence from firmware to login in Linux Boot Process.",
  },
];

export default function LinuxRunLevelPage() {
  return <LessonTemplate course="linux" slug="run-level" blocks={blocks} />;
}
