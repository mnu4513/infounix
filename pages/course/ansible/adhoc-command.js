// pages/course/ansible/adhoc-command.js
import React from "react";
import { FiTerminal, FiZap, FiTarget, FiShield } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is an ad-hoc command?",
    paragraphs: [
      "An **ad-hoc command** runs a single module against one or more hosts straight from the command line, without writing a playbook. It is the Ansible equivalent of a quick shell one-liner, except it runs on many servers in parallel and reports each result separately.",
      "Use ad-hoc commands for one-time jobs: check uptime everywhere, restart a service, install an urgent package, copy a file. If you find yourself running the same ad-hoc command regularly, that is the signal to turn it into a playbook.",
    ],
  },
  {
    type: "features",
    heading: "Why admins use them",
    items: [
      { icon: FiZap, title: "Fast", text: "No file to write. Type the command and get results from every host in seconds." },
      { icon: FiTarget, title: "Targeted", text: "Any inventory host, group or pattern can be the target: `node1`, `webservers`, `all`, `'production:!db1'`." },
      { icon: FiTerminal, title: "Same modules", text: "Ad-hoc commands use the same modules as playbooks, so they are idempotent too (except `command` and `shell`)." },
      { icon: FiShield, title: "Safe testing", text: "`--check` and `--diff` show what would change without changing it." },
    ],
  },
  {
    type: "text",
    heading: "Command structure",
    paragraphs: [
      "The general form is `ansible <pattern> -m <module> -a \"<arguments>\" [options]`.",
      "**pattern** chooses the hosts. **-m** chooses the module; if you leave it out, Ansible uses `ansible.builtin.command`. **-a** passes module arguments as `key=value` pairs (or a plain command line for `command` and `shell`). Options such as `-b` (sudo) and `-i` (inventory) adjust how Ansible connects.",
    ],
  },
  {
    type: "table",
    heading: "Most used options",
    columns: ["Option", "Meaning"],
    rows: [
      ["-i <file>", "Inventory to use. Overrides `inventory` in `ansible.cfg`."],
      ["-m <module>", "Module to run. Default is `ansible.builtin.command`."],
      ["-a \"<args>\"", "Arguments for the module."],
      ["-b, --become", "Run as root using sudo."],
      ["-K, --ask-become-pass", "Prompt for the sudo password (when sudo is not passwordless)."],
      ["-u <user>", "Remote user to log in as."],
      ["-k, --ask-pass", "Prompt for the SSH password (needs `sshpass` on the control node)."],
      ["-f <n>, --forks", "Number of hosts handled in parallel. Default is 5."],
      ["-o, --one-line", "Condensed one-line output per host."],
      ["-C, --check", "Dry run. Report what would change, change nothing."],
      ["-D, --diff", "Show differences in files that are (or would be) changed."],
      ["-l <pattern>, --limit", "Further restrict the selected hosts."],
      ["--list-hosts", "Show matching hosts and exit without running anything."],
      ["-v / -vvv", "More verbose output, useful for SSH and module debugging."],
    ],
  },
  {
    type: "terminal",
    heading: "Ad-hoc commands step by step",
    snippets: [
      {
        title: "Check which hosts a pattern selects",
        description: "Always worth doing before a command that changes something.",
        content: `[ansible@control ~]$ ansible webservers --list-hosts
  hosts (2):
    node1
    node2`,
      },
      {
        title: "Use the default command module",
        description: "No `-m` given, so `ansible.builtin.command` runs. `CHANGED` here only means a command ran; it did not modify the host.",
        content: `[ansible@control ~]$ ansible all -a "cat /etc/redhat-release"
node1 | CHANGED | rc=0 >>
Rocky Linux release 9.3 (Blue Onyx)
node2 | CHANGED | rc=0 >>
Rocky Linux release 9.3 (Blue Onyx)
db1 | CHANGED | rc=0 >>
Rocky Linux release 9.3 (Blue Onyx)`,
      },
      {
        title: "Install a package with sudo",
        description: "`-b` is needed because installing packages requires root. Without it, dnf fails with a permissions error.",
        content: `[ansible@control ~]$ ansible dbservers -b -m ansible.builtin.dnf -a "name=postgresql-server state=present"
db1 | CHANGED => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/bin/python3"
    },
    "changed": true,
    "msg": "",
    "rc": 0,
    "results": [
        "Installed: postgresql-13.14-1.el9_3.x86_64",
        "Installed: postgresql-private-libs-13.14-1.el9_3.x86_64",
        "Installed: postgresql-server-13.14-1.el9_3.x86_64"
    ]
}`,
      },
      {
        title: "Manage a service",
        description: "Restart `httpd` on both web servers. `-o` keeps the output short.",
        content: `[ansible@control ~]$ ansible webservers -b -m ansible.builtin.service -a "name=httpd state=restarted" -o
node1 | CHANGED => {"changed": true,"name": "httpd","state": "started","status": {...}}
node2 | CHANGED => {"changed": true,"name": "httpd","state": "started","status": {...}}`,
      },
      {
        title: "Dry run with --check and --diff",
        description: "See what `lineinfile` would change in `sshd_config` before doing it for real.",
        content: `[ansible@control ~]$ ansible node1 -b -m ansible.builtin.lineinfile \\
  -a "path=/etc/ssh/sshd_config regexp='^#?PermitRootLogin' line='PermitRootLogin no'" --check --diff
--- before: /etc/ssh/sshd_config (content)
+++ after: /etc/ssh/sshd_config (content)
@@ -37,7 +37,7 @@
 # Authentication:

 #LoginGraceTime 2m
-#PermitRootLogin prohibit-password
+PermitRootLogin no
 #StrictModes yes
 #MaxAuthTries 6
 #MaxSessions 10

node1 | CHANGED => {
    "backup": "",
    "changed": true,
    "msg": "line replaced"
}`,
      },
      {
        title: "Limit, forks and verbosity",
        description: "`--limit` narrows a group to one host, `-f` controls parallelism and `-v` adds detail when something fails.",
        content: `[ansible@control ~]$ ansible webservers --limit node2 -m ansible.builtin.ping -o
node2 | SUCCESS => {"ansible_facts": {"discovered_interpreter_python": "/usr/bin/python3"},"changed": false,"ping": "pong"}
[ansible@control ~]$ ansible all -f 10 -a "uptime -p" -o
node1 | CHANGED | rc=0 | (stdout) up 3 days, 4 hours, 2 minutes
node2 | CHANGED | rc=0 | (stdout) up 3 days, 4 hours
db1 | CHANGED | rc=0 | (stdout) up 1 day, 6 hours, 41 minutes
[ansible@control ~]$ ansible db1 -m ansible.builtin.ping -vvv | grep -i "ssh:"
<db1> ESTABLISH SSH CONNECTION FOR USER: ansible
<db1> SSH: EXEC ssh -C -o ControlMaster=auto -o ControlPersist=60s -o 'User="ansible"' -o ConnectTimeout=10 ...`,
      },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Quote your arguments",
    text: "Wrap the `-a` value in double quotes, and use single quotes inside it for values containing spaces, as in `line='PermitRootLogin no'`. Without quotes the local shell splits the arguments before Ansible sees them.",
  },
  {
    type: "table",
    heading: "Ad-hoc command or playbook?",
    columns: ["Situation", "Use"],
    rows: [
      ["One-time check or fix", "Ad-hoc command."],
      ["Several steps that depend on each other", "Playbook."],
      ["Something you will repeat or hand to a colleague", "Playbook, kept in Git."],
      ["Gathering information quickly from many hosts", "Ad-hoc with `setup`, `command` or `shell`."],
      ["Change that needs review or approval", "Playbook, run with `--check` first."],
    ],
  },
  {
    type: "practice",
    items: [
      "Show the kernel version on all hosts with the default module (`uname -r`).",
      "Install `vim-enhanced` on the web servers and run it twice to see `CHANGED` then `SUCCESS`.",
      "Use `--check --diff` with `lineinfile` to preview a change to `/etc/ssh/sshd_config`, without applying it.",
      "Run `ansible all -a \"id\"` with and without `-b` and compare the output.",
      "Use `--limit` to run a ping against only `db1` from the `all` group.",
    ],
    footer: "Next, apply this to real situations in Ad-hoc Command Examples.",
  },
];

export default function AnsibleAdhocCommandPage() {
  return <LessonTemplate course="ansible" slug="adhoc-command" blocks={blocks} />;
}
