// pages/course/linux/storage-basics.js
import React from "react";
import { FiHardDrive, FiLayers, FiDatabase } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "How Linux sees storage",
    paragraphs: [
      "Every disk attached to a Linux server shows up as a **block device** under `/dev`. SATA, SAS and SCSI disks appear as `/dev/sda`, `/dev/sdb`; virtio disks in KVM guests as `/dev/vda`; NVMe drives as `/dev/nvme0n1`. Partitions get a number suffix such as `/dev/sdb1` or `/dev/nvme0n1p1`.",
      "To store files on a disk you go through four steps: **partition** it (optional with LVM, but standard practice), create a **filesystem** on it, **mount** it on a directory, and add it to `/etc/fstab` so it mounts again after a reboot. RHEL 9 uses **XFS** as the default filesystem and **LVM** for the root volume group.",
    ],
  },
  {
    type: "features",
    heading: "Core storage concepts",
    items: [
      { icon: FiHardDrive, title: "Partitions", text: "A disk is split into partitions using a partition table. **GPT** is the modern standard (up to 128 partitions, disks over 2 TiB). **MBR** (msdos) is the legacy format limited to 4 primary partitions and 2 TiB." },
      { icon: FiDatabase, title: "Filesystems", text: "A filesystem organises data on a partition. `xfs` is the RHEL default and can grow but **cannot shrink**. `ext4` can grow and shrink (shrink only while unmounted)." },
      { icon: FiLayers, title: "LVM", text: "Logical Volume Manager pools disks (**PVs**) into a **volume group** and carves flexible **logical volumes** out of it. LVs can be resized online and span several disks." },
    ],
  },
  {
    type: "table",
    heading: "Storage commands at a glance",
    columns: ["Command", "Purpose"],
    rows: [
      ["lsblk", "Tree view of disks, partitions, LVs and their mount points."],
      ["blkid", "Show UUID, filesystem type and label of each device."],
      ["fdisk -l / parted -l", "Print partition tables of all disks."],
      ["fdisk /dev/sdb", "Interactive partitioning (MBR and GPT)."],
      ["parted /dev/sdb", "Partitioning tool that can also be scripted with `-s`."],
      ["mkfs.xfs / mkfs.ext4", "Create a filesystem on a partition or LV."],
      ["mount / umount", "Attach or detach a filesystem from a directory."],
      ["df -hT", "Mounted filesystems with type, size and usage."],
      ["pvs, vgs, lvs", "Short summaries of LVM physical volumes, volume groups and logical volumes."],
    ],
  },
  {
    type: "terminal",
    heading: "Disks and partitions in practice",
    text: "The lab server `server1` has a system disk `/dev/sda` and two new empty 10 GiB disks, `/dev/sdb` and `/dev/sdc`.",
    snippets: [
      {
        title: "Identify disks with lsblk and blkid",
        description: "`lsblk` shows what is attached and where it is mounted. `blkid` shows UUIDs and filesystem types.",
        content: `[root@server1 ~]# lsblk
NAME          MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
sda             8:0    0   20G  0 disk
├─sda1          8:1    0    1G  0 part /boot
└─sda2          8:2    0   19G  0 part
  ├─rhel-root 253:0    0   17G  0 lvm  /
  └─rhel-swap 253:1    0    2G  0 lvm  [SWAP]
sdb             8:16   0   10G  0 disk
sdc             8:32   0   10G  0 disk
sr0            11:0    1 1024M  0 rom
[root@server1 ~]# blkid
/dev/sda1: UUID="6b1e2d7a-4c1f-4b0e-9f3a-2d8c5e7a1b90" TYPE="xfs" PARTUUID="a1c3e5f7-01"
/dev/sda2: UUID="Qm3k2L-8fJd-Xc7P-Vb1n-Tz4R-Hy6W-Ks9QeA" TYPE="LVM2_member" PARTUUID="a1c3e5f7-02"
/dev/mapper/rhel-root: UUID="0f4c9b2e-7d3a-4e1b-8c6f-5a2d9e1b3c7f" TYPE="xfs"
/dev/mapper/rhel-swap: UUID="d2e8a6c4-1b3f-4a5e-9d7c-8f0b2a4c6e1d" TYPE="swap"`,
      },
      {
        title: "Create a GPT partition with parted",
        description: "Label the disk GPT and create one partition using the whole disk. `-s` runs parted non-interactively.",
        content: `[root@server1 ~]# parted -s /dev/sdb mklabel gpt
[root@server1 ~]# parted -s /dev/sdb mkpart data xfs 1MiB 100%
[root@server1 ~]# parted /dev/sdb print
Model: VMware Virtual disk (scsi)
Disk /dev/sdb: 10.7GB
Sector size (logical/physical): 512B/512B
Partition Table: gpt
Disk Flags:

Number  Start   End     Size    File system  Name  Flags
 1      1049kB  10.7GB  10.7GB               data

[root@server1 ~]# udevadm settle; lsblk /dev/sdb
NAME   MAJ:MIN RM SIZE RO TYPE MOUNTPOINTS
sdb      8:16   0  10G  0 disk
└─sdb1   8:17   0  10G  0 part`,
      },
      {
        title: "Or partition interactively with fdisk",
        description: "Same result with fdisk: `g` creates a GPT label, `n` a new partition, `w` writes and exits. Nothing is changed on disk until you press `w`.",
        content: `[root@server1 ~]# fdisk /dev/sdc
Command (m for help): g
Created a new GPT disklabel (GUID: 3B7A1C2D-9E4F-4A6B-8C1D-2E3F4A5B6C7D).
Command (m for help): n
Partition number (1-128, default 1):
First sector (2048-20971486, default 2048):
Last sector, +/-sectors or +/-size{K,M,G,T,P} (2048-20971486, default 20969471):

Created a new partition 1 of type 'Linux filesystem' and of size 10 GiB.
Command (m for help): t
Selected partition 1
Partition type or alias (type L to list all): lvm
Changed type of partition 'Linux filesystem' to 'Linux LVM'.
Command (m for help): w
The partition table has been altered.
Calling ioctl() to re-read partition table.
Syncing disks.`,
      },
      {
        title: "Create a filesystem and mount it",
        description: "Format the partition with XFS, create a mount point and mount it.",
        content: `[root@server1 ~]# mkfs.xfs /dev/sdb1
meta-data=/dev/sdb1              isize=512    agcount=4, agsize=655232 blks
         =                       sectsz=512   attr=2, projid32bit=1
data     =                       bsize=4096   blocks=2620928, imaxpct=25
log      =internal log           bsize=4096   blocks=16384, version=2
realtime =none                   extsz=4096   blocks=0, rtextents=0
[root@server1 ~]# mkdir /data
[root@server1 ~]# mount /dev/sdb1 /data
[root@server1 ~]# df -hT /data
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/sdb1      xfs    10G  104M  9.9G   2% /data`,
      },
      {
        title: "Make the mount persistent with /etc/fstab",
        description: "Use the UUID rather than `/dev/sdb1`, because device names can change between boots. Then test the entry with `mount -a` before you ever reboot.",
        content: `[root@server1 ~]# blkid /dev/sdb1
/dev/sdb1: UUID="9c2f6a1e-3b7d-4e8a-a5c1-7d2e9f4b6a83" TYPE="xfs" PARTLABEL="data" PARTUUID="5e1a..."
[root@server1 ~]# vi /etc/fstab
# <device>                                 <mount>  <type>  <options>  <dump> <fsck>
UUID=9c2f6a1e-3b7d-4e8a-a5c1-7d2e9f4b6a83  /data    xfs     defaults   0      0
[root@server1 ~]# umount /data
[root@server1 ~]# systemctl daemon-reload
[root@server1 ~]# mount -a
[root@server1 ~]# findmnt /data
TARGET SOURCE    FSTYPE OPTIONS
/data  /dev/sdb1 xfs    rw,relatime,seclabel,attr2,inode64,logbufs=8,logbsize=32k,noquota`,
      },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "A bad fstab line can stop the boot",
    text: "If a device in `/etc/fstab` is missing or mistyped, the server can drop into emergency mode at boot. Always run `mount -a` (and `findmnt --verify`) after editing fstab. For non-critical disks you can add the `nofail` option so boot continues if the disk is absent.",
  },
  {
    type: "cards",
    heading: "LVM building blocks",
    text: "LVM adds a layer between disks and filesystems so you can resize storage without repartitioning.",
    cols: 3,
    items: [
      { heading: "Physical Volume (PV)", points: ["A disk or partition initialised for LVM.", "Create with `pvcreate /dev/sdc1`.", "Inspect with `pvs` or `pvdisplay`."] },
      { heading: "Volume Group (VG)", points: ["A pool built from one or more PVs.", "Create with `vgcreate datavg /dev/sdc1`.", "Grow with `vgextend datavg /dev/sdd1`."] },
      { heading: "Logical Volume (LV)", points: ["A slice of a VG that holds a filesystem.", "Appears as `/dev/datavg/applv` or `/dev/mapper/datavg-applv`.", "Grow online with `lvextend -r`."] },
    ],
  },
  {
    type: "terminal",
    heading: "LVM in practice",
    snippets: [
      {
        title: "Create PV, VG and LV",
        description: "Turn `/dev/sdc1` into a PV, build a volume group from it, and create a 4 GiB logical volume.",
        content: `[root@server1 ~]# pvcreate /dev/sdc1
  Physical volume "/dev/sdc1" successfully created.
[root@server1 ~]# vgcreate datavg /dev/sdc1
  Volume group "datavg" successfully created
[root@server1 ~]# lvcreate -n applv -L 4G datavg
  Logical volume "applv" created.
[root@server1 ~]# pvs; vgs; lvs
  PV         VG     Fmt  Attr PSize   PFree
  /dev/sda2  rhel   lvm2 a--  <19.00g      0
  /dev/sdc1  datavg lvm2 a--  <10.00g  <6.00g
  VG     #PV #LV #SN Attr   VSize   VFree
  datavg   1   1   0 wz--n- <10.00g <6.00g
  rhel     1   2   0 wz--n- <19.00g     0
  LV    VG     Attr       LSize  Pool Origin Data%  Meta%  Move Log Cpy%Sync Convert
  applv datavg -wi-a-----  4.00g
  root  rhel   -wi-ao---- 17.00g
  swap  rhel   -wi-ao----  2.00g`,
      },
      {
        title: "Format, mount and persist the LV",
        description: "LV paths under `/dev/mapper` are stable, so they are safe to use in fstab (UUID also works).",
        content: `[root@server1 ~]# mkfs.xfs /dev/datavg/applv
[root@server1 ~]# mkdir /app
[root@server1 ~]# echo "/dev/mapper/datavg-applv  /app  xfs  defaults  0 0" >> /etc/fstab
[root@server1 ~]# systemctl daemon-reload; mount -a
[root@server1 ~]# df -h /app
Filesystem                Size  Used Avail Use% Mounted on
/dev/mapper/datavg-applv  4.0G   61M  3.9G   2% /app`,
      },
      {
        title: "Extend the LV and filesystem online",
        description: "`-r` (`--resizefs`) grows the filesystem in the same step, so no separate `xfs_growfs` or `resize2fs` is needed. The filesystem stays mounted.",
        content: `[root@server1 ~]# lvextend -r -L +2G /dev/datavg/applv
  Size of logical volume datavg/applv changed from 4.00 GiB (1024 extents) to 6.00 GiB (1536 extents).
  Logical volume datavg/applv successfully resized.
meta-data=/dev/mapper/datavg-applv isize=512    agcount=4, agsize=262144 blks
data     =                         bsize=4096   blocks=1048576, imaxpct=25
data blocks changed from 1048576 to 1572864
[root@server1 ~]# df -h /app
Filesystem                Size  Used Avail Use% Mounted on
/dev/mapper/datavg-applv  6.0G   76M  5.9G   2% /app
[root@server1 ~]# lvextend -r -l +100%FREE /dev/datavg/applv   # use all remaining space`,
      },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Out of space in the volume group?",
    text: "Add a new disk, run `pvcreate /dev/sdd`, then `vgextend datavg /dev/sdd`. The new free extents are immediately available to `lvextend`. This is how most production filesystems are grown without downtime.",
  },
  {
    type: "practice",
    items: [
      "Attach a new disk to your VM and find its name with `lsblk`.",
      "Create a GPT partition, format it with XFS and mount it on `/data`.",
      "Add the partition to `/etc/fstab` using its UUID, unmount it and verify with `mount -a`.",
      "Build a volume group `datavg` from a second disk and create a 2 GiB LV formatted with ext4.",
      "Extend that LV by 1 GiB with `lvextend -r` and confirm the new size with `df -h`.",
    ],
    footer: "Next, learn how to add and tune swap in Swap Space.",
  },
];

export default function LinuxStorageBasicsPage() {
  return <LessonTemplate course="linux" slug="storage-basics" blocks={blocks} />;
}
