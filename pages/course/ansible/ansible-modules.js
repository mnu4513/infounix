// pages/course/ansible/ansible-modules.js
import React from "react";
import { FiPackage, FiRefreshCw, FiFileText, FiBox } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is a module?",
    paragraphs: [
      "A **module** is a small program that does one job on a managed node: install a package, copy a file, create a user, start a service. Every ad-hoc command and every playbook task calls exactly one module. Ansible sends the module to the node, runs it, and reads back a JSON result.",
      "Modules are shipped in **collections**. The ones built into `ansible-core` live in `ansible.builtin`. Others come from collections such as `ansible.posix` (`firewalld`, `mount`) or `community.general`. Always write the **fully qualified collection name (FQCN)**, for example `ansible.builtin.copy` rather than just `copy`, so it is clear which module runs.",
    ],
  },
  {
    type: "features",
    heading: "Key ideas",
    items: [
      { icon: FiRefreshCw, title: "Idempotency", text: "A good module first checks the current state and only acts if it differs from what you asked for. Running it again gives `ok` / `changed: false`." },
      { icon: FiBox, title: "Desired state", text: "Most modules take a `state` argument: `present`, `absent`, `started`, `stopped`, `latest` and so on. You say what you want, not how." },
      { icon: FiFileText, title: "Built-in docs", text: "`ansible-doc <module>` shows every option, its default and working examples, offline on the control node." },
      { icon: FiPackage, title: "Collections", text: "`ansible-galaxy collection install ansible.posix` adds more modules. `ansible-galaxy collection list` shows what you have." },
    ],
  },
  {
    type: "table",
    heading: "Modules every admin uses",
    columns: ["Module", "What it does", "Example arguments"],
    rows: [
      ["ansible.builtin.dnf", "Install, update or remove packages on RHEL 8/9 (`yum` is an alias for the same backend).", "`name=httpd state=present`"],
      ["ansible.builtin.package", "Generic package module that picks dnf, apt, etc. for you.", "`name=chrony state=latest`"],
      ["ansible.builtin.service", "Start, stop, restart, enable services.", "`name=httpd state=started enabled=true`"],
      ["ansible.builtin.systemd_service", "Like `service` but with systemd extras such as `daemon_reload`.", "`name=app daemon_reload=true state=restarted`"],
      ["ansible.builtin.copy", "Copy a file from the control node, or write inline `content`.", "`src=motd dest=/etc/motd mode=0644`"],
      ["ansible.builtin.file", "Create directories, symlinks, set owner and mode, or delete paths.", "`path=/data state=directory mode=0755`"],
      ["ansible.builtin.user", "Create, modify or remove local users.", "`name=deploy groups=wheel append=true`"],
      ["ansible.builtin.lineinfile", "Make sure a single line is present in (or absent from) a file.", "`path=/etc/ssh/sshd_config regexp=^PermitRootLogin line='PermitRootLogin no'`"],
      ["ansible.builtin.command", "Run a command without a shell (no pipes, redirects or variables).", "`uptime`"],
      ["ansible.builtin.shell", "Run a command through `/bin/sh`, so pipes and redirects work.", "`ps -ef | grep httpd`"],
      ["ansible.builtin.setup", "Gather facts (OS, IPs, memory, disks) about a host.", "`filter=ansible_distribution*`"],
      ["ansible.posix.firewalld", "Open services or ports in firewalld.", "`service=http permanent=true immediate=true state=enabled`"],
    ],
  },
  {
    type: "terminal",
    heading: "Modules in action",
    text: "These are ad-hoc commands from the lab control node. `-m` picks the module, `-a` passes its arguments and `-b` runs it with sudo.",
    snippets: [
      {
        title: "Install a package with dnf",
        description: "The first run installs `httpd` and reports `CHANGED`.",
        content: `[ansible@control ~]$ ansible node1 -b -m ansible.builtin.dnf -a "name=httpd state=present"
node1 | CHANGED => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/bin/python3"
    },
    "changed": true,
    "msg": "",
    "rc": 0,
    "results": [
        "Installed: apr-1.7.0-12.el9_3.x86_64",
        "Installed: apr-util-1.6.1-23.el9.x86_64",
        "Installed: httpd-2.4.57-8.el9.x86_64",
        "Installed: httpd-core-2.4.57-8.el9.x86_64",
        "Installed: httpd-tools-2.4.57-8.el9.x86_64",
        "Installed: mod_lua-2.4.57-8.el9.x86_64"
    ]
}`,
      },
      {
        title: "Run it again: idempotency",
        description: "The package is already there, so nothing is done and the result is `SUCCESS` with `changed: false`.",
        content: `[ansible@control ~]$ ansible node1 -b -m ansible.builtin.dnf -a "name=httpd state=present"
node1 | SUCCESS => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/bin/python3"
    },
    "changed": false,
    "msg": "Nothing to do",
    "rc": 0,
    "results": []
}`,
      },
      {
        title: "Start and enable a service",
        description: "`state=started` starts it now; `enabled=true` makes it start at boot. The real output also includes a long `status` dictionary, trimmed here.",
        content: `[ansible@control ~]$ ansible node1 -b -m ansible.builtin.service -a "name=httpd state=started enabled=true"
node1 | CHANGED => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/bin/python3"
    },
    "changed": true,
    "enabled": true,
    "name": "httpd",
    "state": "started",
    "status": {
        "ActiveState": "inactive",
        ...
    }
}`,
      },
      {
        title: "Copy content to a file and create a directory",
        description: "`copy` with `content=` writes text directly; `file` with `state=directory` creates the path if it is missing.",
        content: `[ansible@control ~]$ ansible webservers -b -m ansible.builtin.copy -a "content='Managed by Ansible\\n' dest=/etc/motd mode=0644"
node1 | CHANGED => {
    "changed": true,
    "checksum": "4b3e5a9c1f7c2c6a0e8f1b2d9a7c3e6f5d4b2a10",
    "dest": "/etc/motd",
    "gid": 0,
    "group": "root",
    "mode": "0644",
    "owner": "root",
    "size": 19,
    "state": "file",
    "uid": 0
}
node2 | CHANGED => { ... }
[ansible@control ~]$ ansible webservers -b -m ansible.builtin.file -a "path=/opt/app state=directory owner=ansible mode=0755"
node1 | CHANGED => {
    "changed": true,
    "gid": 1000,
    "group": "ansible",
    "mode": "0755",
    "owner": "ansible",
    "path": "/opt/app",
    "state": "directory",
    "uid": 1000
}
node2 | CHANGED => { ... }`,
      },
      {
        title: "Find modules and read their documentation",
        description: "`ansible-doc -l` lists modules; `ansible-doc -s` prints a short option summary you can paste into a playbook.",
        content: `[ansible@control ~]$ ansible-doc -l ansible.builtin | grep -E "^ansible.builtin.(copy|file|user) "
ansible.builtin.copy        Copy files to remote locations
ansible.builtin.file        Manage files and file properties
ansible.builtin.user        Manage user accounts
[ansible@control ~]$ ansible-doc -s ansible.builtin.service
- name: Manage services
  service:
      arguments:             # Additional arguments provided on the command line.
      enabled:               # Whether the service should start on boot.
      name:                  # (required) Name of the service.
      pattern:               # If the service does not respond to the status command...
      runlevel:              # For OpenRC init scripts (e.g. Gentoo) only.
      sleep:                 # If the service is being restarted then sleep this many seconds...
      state:                 # started/stopped are idempotent actions...
      use:                   # The service module actually uses system specific modules...`,
      },
      {
        title: "command vs shell",
        description: "`command` does not use a shell, so `|`, `grep` and `Rocky` are passed to `cat` as file names and it fails. `shell` handles it correctly.",
        content: `[ansible@control ~]$ ansible node1 -m ansible.builtin.command -a "cat /etc/redhat-release | grep Rocky"
node1 | FAILED | rc=1 >>
Rocky Linux release 9.3 (Blue Onyx)
cat: '|': No such file or directory
cat: grep: No such file or directory
cat: Rocky: No such file or directory
non-zero return code
[ansible@control ~]$ ansible node1 -m ansible.builtin.shell -a "cat /etc/redhat-release | grep Rocky"
node1 | CHANGED | rc=0 >>
Rocky Linux release 9.3 (Blue Onyx)`,
      },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "command and shell are not idempotent",
    text: "Ansible cannot know what an arbitrary command does, so `command` and `shell` always report `changed`. Use a dedicated module (`dnf`, `user`, `lineinfile`) whenever one exists, and keep `command` / `shell` for read-only checks or tasks no module covers.",
  },
  {
    type: "cards",
    heading: "Reading module results",
    items: [
      { heading: "Status words", points: ["`SUCCESS` / `ok`: state already correct, nothing changed.", "`CHANGED`: the module modified the system.", "`FAILED`: the module ran but returned an error.", "`UNREACHABLE`: Ansible could not connect over SSH."] },
      { heading: "Common return keys", points: ["`changed`: true or false.", "`rc`, `stdout`, `stderr`: from command-style modules.", "`msg`: a human readable message, often on failure.", "Module-specific keys such as `dest`, `mode`, `results`."] },
    ],
  },
  {
    type: "practice",
    items: [
      "Install `chrony` on all nodes with `ansible.builtin.dnf`, then run the same command again and note the difference.",
      "Make sure `chronyd` is started and enabled on all nodes.",
      "Create `/opt/backup` owned by `root` with mode `0700` on `db1`.",
      "Use `ansible-doc ansible.builtin.user` to find how to add a user to a supplementary group without removing existing groups.",
      "Run `cat /etc/passwd | wc -l` with `command` and with `shell` and explain why only one of them works.",
    ],
    footer: "Next, look at the ansible command itself in Ad-hoc Command.",
  },
];

export default function AnsibleModulesPage() {
  return <LessonTemplate course="ansible" slug="ansible-modules" blocks={blocks} />;
}
