// pages/course/linux/ssh.js
import React from "react";
import { FiLock, FiKey, FiServer } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is SSH?",
    paragraphs: [
      "**SSH (Secure Shell)** is the standard way to log in to and manage Linux servers remotely. Everything that travels between your machine and the server, including passwords and commands, is encrypted.",
      "On RHEL-family systems the server side is provided by the `sshd` service (package `openssh-server`) and listens on TCP port **22** by default. The client is the `ssh` command (package `openssh-clients`).",
    ],
  },
  {
    type: "features",
    heading: "Core SSH concepts",
    items: [
      { icon: FiLock, title: "Encrypted channel", text: "All traffic is encrypted, so credentials and data cannot be sniffed on the network the way they can with telnet or rsh." },
      { icon: FiKey, title: "Key-based login", text: "A private key stays on your machine and the matching public key goes in `~/.ssh/authorized_keys` on the server. No password is sent." },
      { icon: FiServer, title: "sshd daemon", text: "The server process reads `/etc/ssh/sshd_config`. Changes take effect after `systemctl reload sshd`." },
    ],
  },
  {
    type: "table",
    heading: "Important SSH files",
    columns: ["Path", "Purpose"],
    rows: [
      ["/etc/ssh/sshd_config", "Server configuration: port, root login, password authentication and more."],
      ["/etc/ssh/ssh_config", "System-wide client defaults."],
      ["~/.ssh/id_ed25519", "Your private key. Never share it; permissions must be `600`."],
      ["~/.ssh/id_ed25519.pub", "Your public key. Safe to copy to servers."],
      ["~/.ssh/authorized_keys", "Public keys allowed to log in as this user on the server."],
      ["~/.ssh/known_hosts", "Fingerprints of servers you have connected to before."],
    ],
  },
  {
    type: "terminal",
    heading: "Practical SSH examples",
    text: "Run these between two lab machines: `client` (192.168.1.10) and `server1` (192.168.1.20).",
    snippets: [
      {
        title: "Check that sshd is running",
        description: "Confirm the service is active and listening on port 22.",
        content: `[root@server1 ~]# systemctl status sshd
● sshd.service - OpenSSH server daemon
     Loaded: loaded (/usr/lib/systemd/system/sshd.service; enabled; preset: enabled)
     Active: active (running) since Mon 2026-12-07 09:12:44 IST; 2h 3min ago
[root@server1 ~]# ss -tlnp | grep :22
LISTEN 0  128  0.0.0.0:22  0.0.0.0:*  users:(("sshd",pid=1043,fd=3))`,
      },
      {
        title: "Log in to a remote server",
        description: "The first connection asks you to confirm the server's fingerprint, which is then saved in `~/.ssh/known_hosts`.",
        content: `[ok@client ~]$ ssh ok@192.168.1.20
The authenticity of host '192.168.1.20 (192.168.1.20)' can't be established.
ED25519 key fingerprint is SHA256:Xq3v8kH1yJmV0n5c2Lr7bQZp9wTfE4sKdA6uGh1oN2M.
Are you sure you want to continue connecting (yes/no/[fingerprint])? yes
ok@192.168.1.20's password:
[ok@server1 ~]$ hostname
server1`,
      },
      {
        title: "Run a single command remotely",
        description: "Pass the command after the host. SSH runs it and disconnects.",
        content: `[ok@client ~]$ ssh ok@192.168.1.20 "uptime; df -h /"
 11:20:03 up 2:07,  1 user,  load average: 0.02, 0.05, 0.01
Filesystem             Size  Used Avail Use% Mounted on
/dev/mapper/rhel-root   17G  4.1G   13G  25% /`,
      },
      {
        title: "Generate a key pair and copy it to the server",
        description: "`ssh-keygen` creates the keys and `ssh-copy-id` appends the public key to the server's `authorized_keys`.",
        content: `[ok@client ~]$ ssh-keygen -t ed25519 -C "ok@client"
Generating public/private ed25519 key pair.
Enter file in which to save the key (/home/ok/.ssh/id_ed25519):
Enter passphrase (empty for no passphrase):
Your identification has been saved in /home/ok/.ssh/id_ed25519
Your public key has been saved in /home/ok/.ssh/id_ed25519.pub
[ok@client ~]$ ssh-copy-id ok@192.168.1.20
Number of key(s) added: 1
[ok@client ~]$ ssh ok@192.168.1.20
Last login: Mon Dec  7 11:20:01 2026 from 192.168.1.10
[ok@server1 ~]$`,
      },
      {
        title: "Copy files with scp and rsync",
        description: "`scp` is quick for single files; `rsync` only sends what changed, which makes it better for directories.",
        content: `[ok@client ~]$ scp app.conf ok@192.168.1.20:/tmp/
app.conf                                  100%  512   410.2KB/s   00:00
[ok@client ~]$ rsync -avz ./scripts/ ok@192.168.1.20:/home/ok/scripts/
sending incremental file list
backup.sh
health_check.sh
sent 1,204 bytes  received 54 bytes  2,516.00 bytes/sec`,
      },
    ],
  },
  {
    type: "cards",
    heading: "Hardening sshd_config",
    text: "Edit `/etc/ssh/sshd_config` (or add a file in `/etc/ssh/sshd_config.d/`), validate with `sshd -t`, then reload.",
    items: [
      { heading: "Recommended settings", points: ["`PermitRootLogin no` and use sudo instead.", "`PasswordAuthentication no` once keys work.", "`MaxAuthTries 3` to slow brute force attempts.", "`AllowUsers ok admin` to whitelist accounts."] },
      { heading: "Apply safely", points: ["Run `sshd -t` to check syntax first.", "Keep your current session open while testing.", "Test a new login in a second terminal.", "Use `systemctl reload sshd` rather than a restart."] },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Don't lock yourself out",
    text: "Before disabling password login or changing the port, confirm key-based login works from a second terminal. If you change the port on a system with SELinux, also run `semanage port -a -t ssh_port_t -p tcp <port>` and open it in firewalld.",
  },
  {
    type: "table",
    heading: "Troubleshooting SSH connections",
    columns: ["Symptom", "Check"],
    rows: [
      ["Connection refused", "Is sshd running? `systemctl status sshd`. Is it on the expected port? `ss -tlnp`."],
      ["Connection timed out", "Firewall or routing. `firewall-cmd --list-services` should include `ssh`."],
      ["Permission denied (publickey)", "Check `~/.ssh` is `700` and `authorized_keys` is `600`, owned by the user."],
      ["Host key verification failed", "Server was rebuilt. Remove the old entry with `ssh-keygen -R <host>`."],
      ["Slow login", "Often reverse DNS. Set `UseDNS no` in sshd_config."],
      ["ssh -v", "Add `-v` (or `-vvv`) to any ssh command to see exactly where it fails."],
    ],
  },
  {
    type: "practice",
    items: [
      "Check the status of `sshd` and find which port it listens on.",
      "Generate an ed25519 key pair and copy it to a second VM with `ssh-copy-id`.",
      "Run `hostname; uptime` on the remote VM without opening an interactive shell.",
      "Disable root login, validate with `sshd -t` and reload the service.",
      "Copy a directory to the remote VM with `rsync -avz` and run it again to see that only changes are sent.",
    ],
    footer: "Next, learn how to configure IP addresses and DNS in Network Configuration.",
  },
];

export default function LinuxSshPage() {
  return <LessonTemplate course="linux" slug="ssh" blocks={blocks} />;
}
