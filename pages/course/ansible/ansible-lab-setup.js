// pages/course/ansible/ansible-lab-setup.js
import React from "react";
import { FiServer, FiKey, FiSettings, FiTerminal } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "The lab we will use",
    paragraphs: [
      "Every Ansible lesson on this site uses the same small lab: one **control node** where Ansible is installed, and three **managed nodes** that Ansible configures. Four small VMs (1 vCPU, 1 to 2 GB RAM each) running RHEL 9 or Rocky Linux 9 are enough.",
      "Only the control node needs Ansible. The managed nodes need just `sshd` and `python3`, which a minimal RHEL 9 install already has. We will create a dedicated user called `ansible` on every machine, give it passwordless `sudo`, and set up SSH key login from the control node.",
    ],
  },
  {
    type: "table",
    heading: "Lab machines",
    columns: ["Hostname", "IP address", "Role", "Inventory group"],
    rows: [
      ["control", "192.168.1.10", "Control node. Ansible is installed here.", "-"],
      ["node1", "192.168.1.21", "Managed node, web server", "`webservers`"],
      ["node2", "192.168.1.22", "Managed node, web server", "`webservers`"],
      ["db1", "192.168.1.31", "Managed node, database server", "`dbservers`"],
    ],
  },
  {
    type: "features",
    heading: "What we need to set up",
    items: [
      { icon: FiServer, title: "Name resolution", text: "Every machine must reach the others by name. In a lab, entries in `/etc/hosts` are the simplest way." },
      { icon: FiKey, title: "SSH keys", text: "The `ansible` user on `control` logs in to the managed nodes with a key, so no password prompts interrupt automation." },
      { icon: FiSettings, title: "sudo rights", text: "Most tasks need root. The `ansible` user gets passwordless sudo, and playbooks use `become: true`." },
      { icon: FiTerminal, title: "Project directory", text: "An `ansible.cfg` and an `inventory` file in the user's home directory tell Ansible where hosts are and how to connect." },
    ],
  },
  {
    type: "terminal",
    heading: "Step by step setup",
    snippets: [
      {
        title: "Add host entries on all four machines",
        description: "Run this as root on `control`, `node1`, `node2` and `db1`. Skip it if you already have working DNS.",
        content: `[root@control ~]# cat >> /etc/hosts <<'EOF'
192.168.1.10  control
192.168.1.21  node1
192.168.1.22  node2
192.168.1.31  db1
EOF
[root@control ~]# ping -c1 node1
PING node1 (192.168.1.21) 56(84) bytes of data.
64 bytes from node1 (192.168.1.21): icmp_seq=1 ttl=64 time=0.412 ms`,
      },
      {
        title: "Create the ansible user with passwordless sudo",
        description: "Run as root on **every** machine, including the control node. A file in `/etc/sudoers.d/` is safer than editing `/etc/sudoers` directly; `visudo -cf` checks its syntax.",
        content: `[root@node1 ~]# useradd ansible
[root@node1 ~]# passwd ansible
Changing password for user ansible.
New password:
Retype new password:
passwd: all authentication tokens updated successfully.
[root@node1 ~]# echo 'ansible ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/ansible
[root@node1 ~]# chmod 440 /etc/sudoers.d/ansible
[root@node1 ~]# visudo -cf /etc/sudoers.d/ansible
/etc/sudoers.d/ansible: parsed OK`,
      },
      {
        title: "Install Ansible on the control node",
        description: "On RHEL 9 and Rocky 9, `ansible-core` comes from the AppStream repository. No extra repo is needed.",
        content: `[root@control ~]# dnf install -y ansible-core
Updating Subscription Management repositories.
Last metadata expiration check: 0:12:40 ago on Sun 13 Dec 2026 09:02:11 AM IST.
Dependencies resolved.
================================================================================
 Package                 Arch     Version                Repository        Size
================================================================================
Installing:
 ansible-core            x86_64   1:2.16.3-1.el9         appstream        2.6 M
Installing dependencies:
 python3.12              x86_64   3.12.1-4.el9           appstream         25 k
 python3.12-cryptography x86_64   41.0.7-1.el9           appstream        1.2 M
 python3.12-jinja2       noarch   3.1.2-3.el9            appstream        330 k
 ...
Complete!
[root@control ~]# ansible --version | head -1
ansible [core 2.16.3]`,
      },
      {
        title: "Generate a key and copy it to the managed nodes",
        description: "Switch to the `ansible` user on `control`. `ssh-copy-id` asks for the `ansible` password on each node once.",
        content: `[root@control ~]# su - ansible
[ansible@control ~]$ ssh-keygen -t ed25519 -N "" -f ~/.ssh/id_ed25519
Generating public/private ed25519 key pair.
Your identification has been saved in /home/ansible/.ssh/id_ed25519
Your public key has been saved in /home/ansible/.ssh/id_ed25519.pub
[ansible@control ~]$ for h in node1 node2 db1; do ssh-copy-id ansible@$h; done
/usr/bin/ssh-copy-id: INFO: attempting to log in with the new key(s), to filter out any that are already installed
ansible@node1's password:
Number of key(s) added: 1
...
[ansible@control ~]$ ssh node1 'sudo whoami'
root`,
      },
      {
        title: "Create ansible.cfg and the inventory",
        description: "Ansible reads `ansible.cfg` from the current directory first, so keep both files together and run commands from that directory.",
        label: "~/ansible.cfg and ~/inventory",
        content: `[ansible@control ~]$ cat ansible.cfg
[defaults]
inventory = ./inventory
remote_user = ansible
host_key_checking = False

[privilege_escalation]
become = False
become_method = sudo
become_user = root

[ansible@control ~]$ cat inventory
[webservers]
node1
node2

[dbservers]
db1`,
      },
      {
        title: "Test the lab",
        description: "Every node should answer `pong`. Then confirm privilege escalation works with `-b` (become).",
        content: `[ansible@control ~]$ ansible all -m ansible.builtin.ping -o
node1 | SUCCESS => {"ansible_facts": {"discovered_interpreter_python": "/usr/bin/python3"},"changed": false,"ping": "pong"}
node2 | SUCCESS => {"ansible_facts": {"discovered_interpreter_python": "/usr/bin/python3"},"changed": false,"ping": "pong"}
db1 | SUCCESS => {"ansible_facts": {"discovered_interpreter_python": "/usr/bin/python3"},"changed": false,"ping": "pong"}
[ansible@control ~]$ ansible all -b -m ansible.builtin.command -a "id -un" -o
node1 | CHANGED | rc=0 | (stdout) root
node2 | CHANGED | rc=0 | (stdout) root
db1 | CHANGED | rc=0 | (stdout) root`,
      },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "host_key_checking = False is for labs only",
    text: "It saves you typing `yes` for each new host, but it also means Ansible will not warn you if a host key changes. In production, collect host keys properly (for example with `ssh-keyscan` into `known_hosts`) and leave host key checking on.",
  },
  {
    type: "table",
    heading: "Common setup problems",
    columns: ["Error", "Fix"],
    rows: [
      ["UNREACHABLE! ... Permission denied (publickey,gssapi-keyex,gssapi-with-mic,password)", "The key was not copied for this user. Run `ssh-copy-id ansible@<host>` again and test with `ssh <host>`."],
      ["UNREACHABLE! ... Could not resolve hostname", "Add the host to `/etc/hosts` or DNS, or set `ansible_host=<ip>` in the inventory."],
      ["Missing sudo password", "The sudoers file is missing or wrong on that node. Check `/etc/sudoers.d/ansible` with `visudo -cf`."],
      ["[WARNING]: No inventory was parsed", "You are not in the directory with `ansible.cfg`, or the `inventory` path is wrong. Check with `ansible --version`."],
      ["/usr/bin/python3: not found", "Install Python on the node: `dnf install -y python3` (only needed on very minimal images)."],
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Take snapshots",
    text: "Once all four VMs can be pinged, take a VM snapshot of each. You can then experiment freely in later lessons and roll back to a clean lab in seconds.",
  },
  {
    type: "practice",
    items: [
      "Build the four VMs and add the `/etc/hosts` entries on each.",
      "Create the `ansible` user with passwordless sudo on every machine.",
      "Install `ansible-core` on `control` and check the version.",
      "Set up SSH keys and confirm `ssh node1 'sudo whoami'` prints `root` without any prompt.",
      "Create `ansible.cfg` and `inventory`, then run `ansible all -m ansible.builtin.ping`.",
    ],
    footer: "Next, learn how to organise hosts and groups in Ansible Static Inventory.",
  },
];

export default function AnsibleLabSetupPage() {
  return <LessonTemplate course="ansible" slug="ansible-lab-setup" blocks={blocks} />;
}
