// pages/course/linux/swap.js
import React from "react";
import { FiLayers, FiHardDrive, FiSliders } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is swap?",
    paragraphs: [
      "**Swap** is disk space the kernel uses as an overflow for RAM. When memory runs short, the kernel moves inactive memory pages to swap so that active processes keep running. Disk is far slower than RAM, so swap is a safety net, not a replacement for memory.",
      "Without swap, a system that runs out of memory goes straight to the **OOM killer**, which terminates processes. With some swap, the system slows down first, which gives you time to react. A RHEL 9 installation creates a swap logical volume such as `/dev/mapper/rhel-swap` by default.",
    ],
  },
  {
    type: "features",
    heading: "Key ideas",
    items: [
      { icon: FiHardDrive, title: "Swap partition or LV", text: "A dedicated partition or logical volume formatted with `mkswap`. The traditional choice and slightly simpler for the kernel to manage." },
      { icon: FiLayers, title: "Swap file", text: "A regular file used as swap. Quick to add on a running server when you have no free disk or VG space. Works on XFS and ext4." },
      { icon: FiSliders, title: "Swappiness", text: "`vm.swappiness` (0 to 200, default 60 on RHEL 9) tells the kernel how readily to swap anonymous memory instead of dropping page cache." },
    ],
  },
  {
    type: "table",
    heading: "Swap sizing guide (Red Hat recommendation)",
    text: "These are starting points. Databases and in-memory workloads often have their own vendor guidance.",
    columns: ["RAM", "Recommended swap", "If hibernation is needed"],
    rows: [
      ["2 GB or less", "2 x RAM", "3 x RAM"],
      ["2 GB to 8 GB", "Equal to RAM", "2 x RAM"],
      ["8 GB to 64 GB", "At least 4 GB", "1.5 x RAM"],
      ["More than 64 GB", "At least 4 GB", "Hibernation not recommended"],
    ],
  },
  {
    type: "terminal",
    heading: "Working with swap",
    snippets: [
      {
        title: "Check current swap",
        description: "`swapon --show` lists active swap areas; `free -h` shows how much is used.",
        content: `[root@server1 ~]# swapon --show
NAME      TYPE      SIZE USED PRIO
/dev/dm-1 partition   2G   0B   -2
[root@server1 ~]# free -h
               total        used        free      shared  buff/cache   available
Mem:           3.6Gi       1.1Gi       1.8Gi        16Mi       940Mi       2.5Gi
Swap:          2.0Gi          0B       2.0Gi
[root@server1 ~]# cat /proc/swaps
Filename                Type        Size     Used    Priority
/dev/dm-1               partition   2097148  0       -2`,
      },
      {
        title: "Add a swap partition",
        description: "Create a partition of type `swap` (or an LV), initialise it with `mkswap` and enable it.",
        content: `[root@server1 ~]# parted -s /dev/sdb mklabel gpt mkpart swap2 linux-swap 1MiB 2GiB
[root@server1 ~]# mkswap /dev/sdb1
Setting up swapspace version 1, size = 2 GiB (2146430976 bytes)
no label, UUID=4f7d2c9a-8e1b-4a3c-b6d5-1e9f7a2c4b80
[root@server1 ~]# swapon /dev/sdb1
[root@server1 ~]# swapon --show
NAME      TYPE      SIZE USED PRIO
/dev/dm-1 partition   2G   0B   -2
/dev/sdb1 partition   2G   0B   -3`,
      },
      {
        title: "Add a swap file",
        description: "`dd` writes real zeros and always works. `fallocate` is instant and is supported for swap files on XFS and ext4 in RHEL 9. Permissions must be `600`, or swapon warns that the file is insecure.",
        content: `[root@server1 ~]# dd if=/dev/zero of=/swapfile bs=1M count=1024 status=progress
1073741824 bytes (1.1 GB, 1.0 GiB) copied, 2.1 s, 511 MB/s
1024+0 records in
1024+0 records out
[root@server1 ~]# # or: fallocate -l 1G /swapfile
[root@server1 ~]# chmod 600 /swapfile
[root@server1 ~]# mkswap /swapfile
Setting up swapspace version 1, size = 1024 MiB (1073737728 bytes)
no label, UUID=b81e3f6a-2d4c-4e9b-a7f1-6c3d8e2a5b94
[root@server1 ~]# swapon /swapfile
[root@server1 ~]# swapon --show
NAME      TYPE      SIZE USED PRIO
/dev/dm-1 partition   2G   0B   -2
/dev/sdb1 partition   2G   0B   -3
/swapfile file        1G   0B   -4`,
      },
      {
        title: "Make swap persistent in /etc/fstab",
        description: "Swap entries use `swap` as both mount point and type. Test with `swapon -a`, which enables everything listed in fstab.",
        content: `[root@server1 ~]# cat >> /etc/fstab <<'EOF'
UUID=4f7d2c9a-8e1b-4a3c-b6d5-1e9f7a2c4b80  none  swap  defaults  0 0
/swapfile                                  none  swap  defaults  0 0
EOF
[root@server1 ~]# swapoff /dev/sdb1 /swapfile
[root@server1 ~]# systemctl daemon-reload
[root@server1 ~]# swapon -a
[root@server1 ~]# swapon --show
NAME      TYPE      SIZE USED PRIO
/dev/dm-1 partition   2G   0B   -2
/dev/sdb1 partition   2G   0B   -3
/swapfile file        1G   0B   -4`,
      },
      {
        title: "Remove swap",
        description: "Disable it with `swapoff`, delete the fstab line, then remove the file or partition. `swapoff` needs enough free RAM to pull the swapped pages back in.",
        content: `[root@server1 ~]# swapoff /swapfile
[root@server1 ~]# sed -i '\\|^/swapfile|d' /etc/fstab
[root@server1 ~]# rm -f /swapfile
[root@server1 ~]# swapon --show
NAME      TYPE      SIZE USED PRIO
/dev/dm-1 partition   2G   0B   -2
/dev/sdb1 partition   2G   0B   -3`,
      },
      {
        title: "Tune swappiness",
        description: "Change the value at runtime with `sysctl -w`, and make it permanent with a file in `/etc/sysctl.d/`.",
        content: `[root@server1 ~]# sysctl vm.swappiness
vm.swappiness = 60
[root@server1 ~]# sysctl -w vm.swappiness=10
vm.swappiness = 10
[root@server1 ~]# echo "vm.swappiness = 10" > /etc/sysctl.d/90-swappiness.conf
[root@server1 ~]# sysctl --system | grep swappiness
* Applying /etc/sysctl.d/90-swappiness.conf ...
vm.swappiness = 10`,
      },
    ],
  },
  {
    type: "cards",
    heading: "Choosing a swappiness value",
    items: [
      { heading: "Lower (1 to 10)", points: ["Kernel prefers dropping file cache over swapping.", "Common for database servers and latency-sensitive apps.", "`0` does not disable swap, it only makes it a last resort."] },
      { heading: "Default (60) or higher", points: ["Balanced for general-purpose servers and desktops.", "Idle memory gets pushed out to make room for cache.", "Higher values help when much memory is idle for long periods."] },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Constant swapping means you need RAM",
    text: "Some swap used is normal. What matters is activity: run `vmstat 1 5` and watch the `si` and `so` columns. Values that stay above zero mean the system is actively swapping and needs more memory or a smaller workload.",
  },
  {
    type: "practice",
    items: [
      "Check current swap with `swapon --show` and `free -h`.",
      "Create a 512 MiB swap file, secure it with `chmod 600` and enable it.",
      "Add the swap file to `/etc/fstab` and verify with `swapoff` then `swapon -a`.",
      "Set `vm.swappiness` to 10 permanently using `/etc/sysctl.d/`.",
      "Remove the swap file cleanly and confirm it is gone from `/proc/swaps`.",
    ],
    footer: "Next, share directories across servers in NFS Server and Client.",
  },
];

export default function LinuxSwapPage() {
  return <LessonTemplate course="linux" slug="swap" blocks={blocks} />;
}
