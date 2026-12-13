// pages/course/ansible/adhoc-examples.js
import React from "react";
import { FiRefreshCw, FiCpu, FiDatabase, FiSearch, FiUsers, FiDownload } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Ad-hoc commands in daily work",
    paragraphs: [
      "This lesson is a collection of real scenarios an admin meets every week, solved with one Ansible command each. All of them run from the `ansible` user on the `control` node against the lab inventory (`webservers`: `node1`, `node2`; `dbservers`: `db1`).",
      "Read the output carefully in each example. Knowing what `CHANGED`, `SUCCESS`, `FAILED` and `UNREACHABLE` mean for each host is what makes ad-hoc commands useful for troubleshooting.",
    ],
  },
  {
    type: "features",
    heading: "Scenario categories",
    items: [
      { icon: FiRefreshCw, title: "Service control", text: "Restart, reload or check services across a group, all at once or one host at a time." },
      { icon: FiCpu, title: "System information", text: "Use the `setup` module to read facts such as OS version, memory and IP addresses." },
      { icon: FiSearch, title: "Troubleshooting", text: "Find failed units, full disks and listening ports on every server in one go." },
      { icon: FiUsers, title: "User management", text: "Create, lock or remove accounts consistently on all hosts." },
      { icon: FiDownload, title: "Collect files", text: "Pull logs or config files back to the control node with `fetch`." },
      { icon: FiDatabase, title: "Package checks", text: "Confirm which version of a package each server is running." },
    ],
  },
  {
    type: "terminal",
    heading: "Service and package scenarios",
    snippets: [
      {
        title: "Restart httpd on all web servers, one at a time",
        description: "`-f 1` (one fork) makes Ansible finish one host before starting the next, so both web servers are never down together.",
        content: `[ansible@control ~]$ ansible webservers -b -f 1 -m ansible.builtin.service -a "name=httpd state=restarted" -o
node1 | CHANGED => {"changed": true,"name": "httpd","state": "started","status": {...}}
node2 | CHANGED => {"changed": true,"name": "httpd","state": "started","status": {...}}`,
      },
      {
        title: "Check whether a service is active everywhere",
        description: "`systemctl is-active` returns a non-zero code when the unit is not running, so that host shows as `FAILED`. That makes the odd one out easy to spot.",
        content: `[ansible@control ~]$ ansible all -a "systemctl is-active chronyd" -o
node1 | CHANGED | rc=0 | (stdout) active
node2 | CHANGED | rc=0 | (stdout) active
db1 | FAILED | rc=3 | (stdout) inactive`,
      },
      {
        title: "Fix it and confirm",
        description: "Start and enable the service only where needed. Hosts already correct report `SUCCESS`.",
        content: `[ansible@control ~]$ ansible all -b -m ansible.builtin.service -a "name=chronyd state=started enabled=true" -o
node1 | SUCCESS => {"changed": false,"enabled": true,"name": "chronyd","state": "started","status": {...}}
node2 | SUCCESS => {"changed": false,"enabled": true,"name": "chronyd","state": "started","status": {...}}
db1 | CHANGED => {"changed": true,"enabled": true,"name": "chronyd","state": "started","status": {...}}`,
      },
      {
        title: "Compare package versions",
        description: "Quick way to see if servers drifted apart after updates.",
        content: `[ansible@control ~]$ ansible all -a "rpm -q openssl" -o
node1 | CHANGED | rc=0 | (stdout) openssl-3.0.7-25.el9_3.x86_64
node2 | CHANGED | rc=0 | (stdout) openssl-3.0.7-25.el9_3.x86_64
db1 | CHANGED | rc=0 | (stdout) openssl-3.0.7-24.el9.x86_64
[ansible@control ~]$ ansible db1 -b -m ansible.builtin.dnf -a "name=openssl state=latest" -o
db1 | CHANGED => {"changed": true,"msg": "","rc": 0,"results": ["Installed: openssl-1:3.0.7-25.el9_3.x86_64","Installed: openssl-libs-1:3.0.7-25.el9_3.x86_64","Removed: openssl-1:3.0.7-24.el9.x86_64","Removed: openssl-libs-1:3.0.7-24.el9.x86_64"]}`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Information and troubleshooting scenarios",
    snippets: [
      {
        title: "Collect OS details with facts",
        description: "`setup` gathers hundreds of facts; `filter` returns only those matching a pattern.",
        content: `[ansible@control ~]$ ansible node1 -m ansible.builtin.setup -a "filter=ansible_distribution*"
node1 | SUCCESS => {
    "ansible_facts": {
        "ansible_distribution": "Rocky",
        "ansible_distribution_file_parsed": true,
        "ansible_distribution_file_path": "/etc/redhat-release",
        "ansible_distribution_file_variety": "RedHat",
        "ansible_distribution_major_version": "9",
        "ansible_distribution_release": "Blue Onyx",
        "ansible_distribution_version": "9.3",
        "discovered_interpreter_python": "/usr/bin/python3"
    },
    "changed": false
}`,
      },
      {
        title: "Memory and IP address of every host",
        description: "`filter` accepts a list, so several facts can be collected in one run.",
        content: `[ansible@control ~]$ ansible all -m ansible.builtin.setup -a "filter=ansible_memtotal_mb,ansible_default_ipv4" | grep -E '\\| SUCCESS|memtotal|"address"'
node1 | SUCCESS => {
            "address": "192.168.1.21",
        "ansible_memtotal_mb": 1774,
node2 | SUCCESS => {
            "address": "192.168.1.22",
        "ansible_memtotal_mb": 1774,
db1 | SUCCESS => {
            "address": "192.168.1.31",
        "ansible_memtotal_mb": 3653,`,
      },
      {
        title: "Find full file systems and failed units",
        description: "`shell` is needed here because of the pipe. These are read-only checks, so `CHANGED` can be ignored.",
        content: `[ansible@control ~]$ ansible all -m ansible.builtin.shell -a "df -h / /var | tail -n +2"
node1 | CHANGED | rc=0 >>
/dev/mapper/rl-root   17G  3.2G   14G  19% /
/dev/mapper/rl-root   17G  3.2G   14G  19% /
node2 | CHANGED | rc=0 >>
/dev/mapper/rl-root   17G  3.1G   14G  19% /
/dev/mapper/rl-root   17G  3.1G   14G  19% /
db1 | CHANGED | rc=0 >>
/dev/mapper/rl-root   17G  4.0G   13G  24% /
/dev/mapper/rl-var    10G  9.1G  0.9G  92% /var
[ansible@control ~]$ ansible all -a "systemctl --failed --no-legend"
node1 | CHANGED | rc=0 >>

node2 | CHANGED | rc=0 >>

db1 | CHANGED | rc=0 >>
● kdump.service loaded failed failed Crash recovery kernel arming`,
      },
      {
        title: "Check which ports are listening",
        description: "Useful when a web check fails: is the service listening, and on which address?",
        content: `[ansible@control ~]$ ansible webservers -b -m ansible.builtin.shell -a "ss -tlnp | grep -E ':(80|443) '"
node1 | CHANGED | rc=0 >>
LISTEN 0      511                *:80              *:*    users:(("httpd",pid=4122,fd=4),("httpd",pid=4121,fd=4),("httpd",pid=4120,fd=4))
node2 | FAILED | rc=1 >>
non-zero return code`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Users, files and reboots",
    snippets: [
      {
        title: "Create an admin user on all hosts",
        description: "`append=true` adds `wheel` without removing other groups. Run again and every host reports `SUCCESS`.",
        content: `[ansible@control ~]$ ansible all -b -m ansible.builtin.user -a "name=opsadmin groups=wheel append=true shell=/bin/bash" -o
node1 | CHANGED => {"append": true,"changed": true,"comment": "","create_home": true,"group": 1001,"groups": "wheel","home": "/home/opsadmin","name": "opsadmin","shell": "/bin/bash","state": "present","system": false,"uid": 1001}
node2 | CHANGED => {"append": true,"changed": true,"comment": "","create_home": true,"group": 1001,"groups": "wheel","home": "/home/opsadmin","name": "opsadmin","shell": "/bin/bash","state": "present","system": false,"uid": 1001}
db1 | CHANGED => {"append": true,"changed": true,"comment": "","create_home": true,"group": 1001,"groups": "wheel","home": "/home/opsadmin","name": "opsadmin","shell": "/bin/bash","state": "present","system": false,"uid": 1001}`,
      },
      {
        title: "Fetch log files back to the control node",
        description: "`fetch` saves each file under a directory named after the host, so files from different servers do not overwrite each other.",
        content: `[ansible@control ~]$ ansible webservers -b -m ansible.builtin.fetch -a "src=/var/log/httpd/error_log dest=/tmp/logs" -o
node1 | CHANGED => {"changed": true,"checksum": "9a0f3c...","dest": "/tmp/logs/node1/var/log/httpd/error_log","md5sum": "51c2e8...","remote_checksum": "9a0f3c...","remote_md5sum": null}
node2 | CHANGED => {"changed": true,"checksum": "e71b44...","dest": "/tmp/logs/node2/var/log/httpd/error_log","md5sum": "0b9d17...","remote_checksum": "e71b44...","remote_md5sum": null}
[ansible@control ~]$ find /tmp/logs -type f
/tmp/logs/node1/var/log/httpd/error_log
/tmp/logs/node2/var/log/httpd/error_log`,
      },
      {
        title: "Reboot servers and wait for them to come back",
        description: "The `reboot` module reboots, waits for SSH to return and reports how long it took. Rebooting one host at a time keeps the service up.",
        content: `[ansible@control ~]$ ansible webservers -b -f 1 -m ansible.builtin.reboot
node1 | CHANGED => {
    "changed": true,
    "elapsed": 41,
    "rebooted": true
}
node2 | CHANGED => {
    "changed": true,
    "elapsed": 39,
    "rebooted": true
}`,
      },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Double-check the target before destructive commands",
    text: "A typo in the pattern can hit every server. Before running `reboot`, `user state=absent` or a `dnf` removal, run the same command with `--list-hosts` (or `--check`) first, and prefer a group name over `all`.",
  },
  {
    type: "table",
    heading: "Quick reference",
    columns: ["Task", "Command"],
    rows: [
      ["Ping all hosts", "`ansible all -m ansible.builtin.ping`"],
      ["Uptime", "`ansible all -a \"uptime\" -o`"],
      ["OS version", "`ansible all -m ansible.builtin.setup -a \"filter=ansible_distribution_version\"`"],
      ["Restart a service", "`ansible webservers -b -m ansible.builtin.service -a \"name=httpd state=restarted\"`"],
      ["Install a package", "`ansible all -b -m ansible.builtin.dnf -a \"name=tmux state=present\"`"],
      ["Copy a file", "`ansible all -b -m ansible.builtin.copy -a \"src=hosts dest=/etc/hosts\"`"],
      ["Fetch a file", "`ansible db1 -b -m ansible.builtin.fetch -a \"src=/etc/fstab dest=./backup\"`"],
      ["Reboot", "`ansible webservers -b -f 1 -m ansible.builtin.reboot`"],
    ],
  },
  {
    type: "practice",
    items: [
      "Find which hosts have less than 20% free space on `/` using `shell` and `df`.",
      "Stop `chronyd` on `db1`, detect it with `systemctl is-active`, then fix it with the `service` module.",
      "Collect `ansible_kernel` and `ansible_processor_vcpus` from all hosts with `setup`.",
      "Create a user `testuser` on the web servers, then remove it with `state=absent remove=true`.",
      "Fetch `/etc/os-release` from every host into `./collected/` and look at the directory tree.",
    ],
    footer: "Next, move from one-liners to YAML automation in Ansible Playbook.",
  },
];

export default function AnsibleAdhocExamplesPage() {
  return <LessonTemplate course="ansible" slug="adhoc-examples" blocks={blocks} />;
}
