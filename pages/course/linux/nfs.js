// pages/course/linux/nfs.js
import React from "react";
import { FiShare2, FiServer, FiShield } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is NFS?",
    paragraphs: [
      "**NFS (Network File System)** lets a server share directories over the network so that clients can mount them and use them like local disks. It is widely used for shared home directories, application data shared by several web servers, and central software or ISO repositories.",
      "On RHEL 9 both server and client come from the `nfs-utils` package. The server is the `nfs-server` service, shares are defined in `/etc/exports`, and the default protocol is **NFSv4.2** on TCP port **2049**. NFSv3 clients additionally need `rpcbind` (port 111) and `mountd`.",
    ],
  },
  {
    type: "features",
    heading: "How NFS fits together",
    items: [
      { icon: FiServer, title: "NFS server", text: "Exports directories listed in `/etc/exports`. Run `exportfs -rav` after editing to apply changes without restarting the service." },
      { icon: FiShare2, title: "NFS client", text: "Mounts an export with `mount -t nfs server:/path /mnt`. Add it to `/etc/fstab` with `_netdev` so it mounts only after the network is up." },
      { icon: FiShield, title: "Access control", text: "Permissions are checked by **UID/GID numbers**, not names. Root on the client is mapped to `nobody` by default (`root_squash`)." },
    ],
  },
  {
    type: "table",
    heading: "Common /etc/exports options",
    text: "Format: `/path  client(options)  client2(options)`. There must be **no space** between the client and the opening bracket.",
    columns: ["Option", "Meaning"],
    rows: [
      ["rw / ro", "Allow read-write or read-only access. Default is `ro`."],
      ["sync", "Reply to requests only after data is written to disk. Safe and the default."],
      ["async", "Reply before data hits disk. Faster, but data can be lost if the server crashes."],
      ["root_squash", "Map client root (UID 0) to `nobody`. Default and recommended."],
      ["no_root_squash", "Client root stays root on the share. Needed for some backups or diskless clients; use with care."],
      ["all_squash", "Map every client user to `nobody` (or `anonuid`/`anongid`). Useful for public shares."],
      ["no_subtree_check", "Disable subtree checking. Default in current nfs-utils and improves reliability."],
    ],
  },
  {
    type: "terminal",
    heading: "Configure the NFS server",
    text: "Lab setup: `server1` (192.168.1.20) exports directories to clients on `192.168.1.0/24`. `client` is 192.168.1.10.",
    snippets: [
      {
        title: "Install and start the NFS server",
        content: `[root@server1 ~]# dnf install -y nfs-utils
Package nfs-utils-1:2.5.4-25.el9.x86_64 is already installed.
Dependencies resolved.
Nothing to do.
Complete!
[root@server1 ~]# systemctl enable --now nfs-server
Created symlink /etc/systemd/system/multi-user.target.wants/nfs-server.service → /usr/lib/systemd/system/nfs-server.service.
[root@server1 ~]# systemctl is-active nfs-server
active`,
      },
      {
        title: "Create directories and define exports",
        description: "The `/srv/nfs/share` directory is writable by clients; `/srv/nfs/iso` is read-only for everyone on the subnet.",
        content: `[root@server1 ~]# mkdir -p /srv/nfs/share /srv/nfs/iso
[root@server1 ~]# chown nobody:nobody /srv/nfs/share
[root@server1 ~]# chmod 2775 /srv/nfs/share
[root@server1 ~]# vi /etc/exports
/srv/nfs/share  192.168.1.0/24(rw,sync,root_squash)
/srv/nfs/iso    192.168.1.0/24(ro,sync)
/srv/nfs/share  192.168.1.50(rw,sync,no_root_squash)
[root@server1 ~]# exportfs -rav
exporting 192.168.1.50:/srv/nfs/share
exporting 192.168.1.0/24:/srv/nfs/share
exporting 192.168.1.0/24:/srv/nfs/iso`,
      },
      {
        title: "Verify the active exports",
        description: "`exportfs -v` shows the exports with every effective option, including defaults.",
        content: `[root@server1 ~]# exportfs -v
/srv/nfs/share  192.168.1.50(sync,wdelay,hide,no_subtree_check,sec=sys,rw,secure,no_root_squash,no_all_squash)
/srv/nfs/share  192.168.1.0/24(sync,wdelay,hide,no_subtree_check,sec=sys,rw,secure,root_squash,no_all_squash)
/srv/nfs/iso    192.168.1.0/24(sync,wdelay,hide,no_subtree_check,sec=sys,ro,secure,root_squash,no_all_squash)`,
      },
      {
        title: "Open the firewall",
        description: "`nfs` is enough for NFSv4. Add `rpc-bind` and `mountd` so NFSv3 clients and `showmount -e` work too.",
        content: `[root@server1 ~]# firewall-cmd --permanent --add-service={nfs,rpc-bind,mountd}
success
[root@server1 ~]# firewall-cmd --reload
success
[root@server1 ~]# firewall-cmd --list-services
cockpit dhcpv6-client mountd nfs rpc-bind ssh`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Mount the share on a client",
    snippets: [
      {
        title: "Discover exports with showmount",
        description: "`showmount` uses the NFSv3 mount protocol, so it needs `rpc-bind` and `mountd` open on the server.",
        content: `[root@client ~]# dnf install -y nfs-utils
[root@client ~]# showmount -e 192.168.1.20
Export list for 192.168.1.20:
/srv/nfs/iso   192.168.1.0/24
/srv/nfs/share 192.168.1.50,192.168.1.0/24`,
      },
      {
        title: "Mount manually and test",
        content: `[root@client ~]# mkdir -p /mnt/share
[root@client ~]# mount -t nfs 192.168.1.20:/srv/nfs/share /mnt/share
[root@client ~]# df -hT /mnt/share
Filesystem                  Type  Size  Used Avail Use% Mounted on
192.168.1.20:/srv/nfs/share nfs4   17G  4.2G   13G  25% /mnt/share
[root@client ~]# touch /mnt/share/test-from-root
[root@client ~]# ls -l /mnt/share
-rw-r--r--. 1 nobody nobody 0 Dec 13 10:42 test-from-root
[root@client ~]# nfsstat -m
/mnt/share from 192.168.1.20:/srv/nfs/share
 Flags: rw,relatime,vers=4.2,rsize=262144,wsize=262144,namlen=255,hard,proto=tcp,timeo=600,retrans=2,sec=sys,clientaddr=192.168.1.10,local_lock=none,addr=192.168.1.20`,
      },
      {
        title: "Persistent mount in /etc/fstab",
        description: "`_netdev` marks it as a network filesystem so systemd waits for the network before mounting. `nofail` keeps the boot going if the server is down.",
        content: `[root@client ~]# echo "192.168.1.20:/srv/nfs/share  /mnt/share  nfs  defaults,_netdev,nofail  0 0" >> /etc/fstab
[root@client ~]# umount /mnt/share
[root@client ~]# systemctl daemon-reload
[root@client ~]# mount -a
[root@client ~]# findmnt /mnt/share
TARGET     SOURCE                      FSTYPE OPTIONS
/mnt/share 192.168.1.20:/srv/nfs/share nfs4   rw,relatime,vers=4.2,rsize=262144,wsize=262144,hard,proto=tcp`,
      },
    ],
  },
  {
    type: "callout",
    tone: "info",
    title: "Why files show up as nobody",
    text: "With `root_squash`, files created by root on the client are owned by `nobody` on the server. For normal users, ownership is mapped by UID number, so user `ok` should have the **same UID** on server and clients (use central identity such as IdM/LDAP in production). On NFSv4, also make sure the `Domain` in `/etc/idmapd.conf` matches on both sides.",
  },
  {
    type: "table",
    heading: "Troubleshooting NFS",
    columns: ["Symptom", "Likely cause and fix"],
    rows: [
      ["mount.nfs: Connection timed out", "Firewall or network. Check `firewall-cmd --list-services` on the server and `ping` the server."],
      ["clnt_create: RPC: Unable to receive (showmount)", "`rpc-bind` or `mountd` not open in the firewall. NFSv4 mounts may still work."],
      ["mount.nfs: access denied by server", "Client IP not in `/etc/exports`, or you forgot `exportfs -rav`. Check `exportfs -v`."],
      ["Permission denied when writing", "Export is `ro`, root is squashed, or directory permissions/UID mismatch on the server."],
      ["Files owned by nobody (NFSv4)", "UID mismatch or idmapd domain mismatch. Compare `id ok` on both sides."],
      ["df or ls hangs", "Server unreachable on a `hard` mount. Fix the server, or `umount -f -l /mnt/share` to detach."],
      ["Boot waits on NFS mount", "Missing `_netdev`/`nofail` in fstab. Consider an automount with `x-systemd.automount`."],
    ],
  },
  {
    type: "practice",
    items: [
      "Install `nfs-utils` on two VMs and start `nfs-server` on one of them.",
      "Export `/srv/nfs/share` read-write to your lab subnet and apply it with `exportfs -rav`.",
      "Open the `nfs`, `rpc-bind` and `mountd` firewall services and run `showmount -e` from the client.",
      "Mount the share on the client, create a file as root and check its owner on the server.",
      "Add the share to the client's `/etc/fstab` with `_netdev` and test it with `mount -a`.",
    ],
    footer: "Next, keep systems up to date in Package and Patch Management.",
  },
];

export default function LinuxNfsPage() {
  return <LessonTemplate course="linux" slug="nfs" blocks={blocks} />;
}
