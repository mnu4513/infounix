// pages/course/ansible/conditionals.js
import React from "react";
import { FiFilter, FiCpu, FiGitBranch, FiCheckCircle } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Running tasks only when needed",
    paragraphs: [
      "Not every task should run on every host. A package name may differ between RHEL and Ubuntu, a tuning step may only make sense on servers with enough memory, and a restart may only be needed if a check failed. The `when:` keyword makes a task conditional.",
      "`when:` takes a **Jinja2 expression without the curly braces**. Ansible evaluates it separately for each host. If it is true the task runs; if it is false the host shows `skipping` for that task and the recap counts it under `skipped`.",
    ],
  },
  {
    type: "features",
    heading: "What you can test",
    items: [
      { icon: FiCpu, title: "Facts", text: "OS family, distribution version, memory, CPU count, IP addresses: anything in `ansible_facts`." },
      { icon: FiGitBranch, title: "Variables", text: "Your own variables, for example `when: enable_firewall | bool` or `when: env == 'production'`." },
      { icon: FiCheckCircle, title: "Results of earlier tasks", text: "Values saved with `register`, such as `rc`, `stdout`, or tests like `is failed` and `is changed`." },
      { icon: FiFilter, title: "Group membership", text: "`when: \"'dbservers' in group_names\"` runs a task only on hosts in a given group." },
    ],
  },
  {
    type: "table",
    heading: "Operators and tests",
    columns: ["Expression", "True when"],
    rows: [
      ["x == 'value' / x != 'value'", "Equal / not equal. Quote string literals."],
      ["x > 5, x >= 5, x < 5", "Numeric comparisons. Use `| int` if the value may be a string."],
      ["a and b / a or b / not a", "Logical combinations. Use brackets to group."],
      ["'item' in list", "The item is in the list or the substring is in the string."],
      ["x is defined / x is undefined", "The variable exists / does not exist."],
      ["result is failed / is succeeded", "A registered task failed / succeeded."],
      ["result is changed / is skipped", "A registered task changed something / was skipped."],
      ["flag | bool", "Converts `\"yes\"`, `\"true\"`, `1` and similar strings to a real boolean."],
      ["[cond1, cond2] (YAML list)", "A list under `when:` means **all** conditions must be true (AND)."],
    ],
  },
  {
    type: "terminal",
    heading: "Conditionals in practice",
    snippets: [
      {
        title: "Choose the package by OS family",
        description: "Each task checks the OS family fact. In our all-RHEL lab, the Debian task is skipped on every host. The same playbook would also work on Ubuntu servers.",
        label: "web-by-os.yml",
        content: `---
- name: Install a web server on any distribution
  hosts: webservers
  become: true
  tasks:
    - name: Install Apache on RHEL family
      ansible.builtin.dnf:
        name: httpd
        state: present
      when: ansible_facts['os_family'] == "RedHat"

    - name: Install Apache on Debian family
      ansible.builtin.apt:
        name: apache2
        state: present
        update_cache: true
      when: ansible_facts['os_family'] == "Debian"`,
      },
      {
        title: "Run it and see skipping",
        description: "The skipped task does not connect to run a module at all; it only reports `skipping`.",
        content: `[ansible@control ~]$ ansible-playbook web-by-os.yml

PLAY [Install a web server on any distribution] ********************************

TASK [Gathering Facts] *********************************************************
ok: [node1]
ok: [node2]

TASK [Install Apache on RHEL family] *******************************************
ok: [node1]
ok: [node2]

TASK [Install Apache on Debian family] *****************************************
skipping: [node1]
skipping: [node2]

PLAY RECAP *********************************************************************
node1                      : ok=2    changed=0    unreachable=0    failed=0    skipped=1    rescued=0    ignored=0
node2                      : ok=2    changed=0    unreachable=0    failed=0    skipped=1    rescued=0    ignored=0`,
      },
      {
        title: "Several conditions",
        description: "A list under `when:` is an AND. Use `or` inside one expression when either condition is enough. Version facts are strings, so compare them as numbers with `| int`. The `sysctl` module is in the `ansible.posix` collection (`ansible-galaxy collection install ansible.posix`).",
        label: "tuning.yml",
        content: `---
- name: Tuning based on hardware and OS
  hosts: all
  become: true
  tasks:
    - name: Lower vm.swappiness on large RHEL 9 servers
      ansible.posix.sysctl:
        name: vm.swappiness
        value: "10"
        state: present
      when:
        - ansible_facts['distribution_major_version'] | int == 9
        - ansible_facts['memtotal_mb'] >= 3000

    - name: Warn about small hosts
      ansible.builtin.debug:
        msg: "{{ inventory_hostname }} has only {{ ansible_facts['memtotal_mb'] }} MB RAM"
      when: ansible_facts['memtotal_mb'] < 2048 or ansible_facts['processor_vcpus'] < 2

# TASK [Lower vm.swappiness on large RHEL 9 servers] ***********************
# skipping: [node1]
# skipping: [node2]
# changed: [db1]
#
# TASK [Warn about small hosts] *************************************************
# ok: [node1] => {
#     "msg": "node1 has only 1774 MB RAM"
# }
# ok: [node2] => {
#     "msg": "node2 has only 1774 MB RAM"
# }
# skipping: [db1]`,
      },
      {
        title: "React to the result of an earlier task",
        description: "Check whether `httpd` is running and start it only where it is not. `failed_when: false` stops the check itself from failing the host when the service is down.",
        label: "ensure-httpd.yml",
        content: `---
- name: Start httpd only where it is down
  hosts: webservers
  become: true
  gather_facts: false
  tasks:
    - name: Check httpd status
      ansible.builtin.command: systemctl is-active httpd
      register: httpd_state
      changed_when: false
      failed_when: false

    - name: Start httpd if it is not active
      ansible.builtin.service:
        name: httpd
        state: started
      when: httpd_state.rc != 0

[ansible@control ~]$ ansible-playbook ensure-httpd.yml

PLAY [Start httpd only where it is down] ***************************************

TASK [Check httpd status] ******************************************************
ok: [node1]
ok: [node2]

TASK [Start httpd if it is not active] *****************************************
skipping: [node1]
changed: [node2]

PLAY RECAP *********************************************************************
node1                      : ok=1    changed=0    unreachable=0    failed=0    skipped=1    rescued=0    ignored=0
node2                      : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Group membership, defined variables and boolean flags",
        description: "`group_names` lists the groups the current host belongs to. `| bool` makes sure `\"false\"` from `-e` is treated as false, not as a non-empty string.",
        label: "flags.yml",
        content: `---
- name: Flags and groups
  hosts: all
  become: true
  vars:
    enable_backup: true
  tasks:
    - name: Create backup directory only on database servers
      ansible.builtin.file:
        path: /var/backup/db
        state: directory
        mode: "0700"
      when:
        - "'dbservers' in group_names"
        - enable_backup | bool

    - name: Show the maintenance message if one was given
      ansible.builtin.debug:
        msg: "Maintenance note: {{ maint_msg }}"
      when: maint_msg is defined

[ansible@control ~]$ ansible-playbook flags.yml -e "enable_backup=false"
...
TASK [Create backup directory only on database servers] ************************
skipping: [node1]
skipping: [node2]
skipping: [db1]

TASK [Show the maintenance message if one was given] ***************************
skipping: [node1]
skipping: [node2]
skipping: [db1]
...`,
      },
      {
        title: "Check if a file exists first",
        description: "`stat` returns information about a path without changing it. Its `stat.exists` value is a common condition.",
        label: "stat-check.yml",
        content: `    - name: Check for a custom sshd drop-in
      ansible.builtin.stat:
        path: /etc/ssh/sshd_config.d/50-hardening.conf
      register: hardening

    - name: Tell us which hosts are not hardened yet
      ansible.builtin.debug:
        msg: "{{ inventory_hostname }} is missing the SSH hardening file"
      when: not hardening.stat.exists`,
      },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "No curly braces in when",
    text: "Write `when: ansible_facts['os_family'] == \"RedHat\"`, not `when: \"{{ ansible_facts['os_family'] }}\" == \"RedHat\"`. The value of `when:` is already a Jinja2 expression; adding `{{ }}` triggers a warning and can give wrong results. If the expression starts with a quote, wrap the whole thing in quotes for YAML, as in `when: \"'dbservers' in group_names\"`.",
  },
  {
    type: "callout",
    tone: "tip",
    title: "Make conditions real booleans",
    text: "Write conditions that evaluate to true or false: `my_list | length > 0` rather than just `my_list`, and `flag | bool` rather than `flag`. Recent ansible-core releases are stricter about non-boolean conditionals, so explicit tests keep playbooks working after upgrades.",
  },
  {
    type: "cards",
    heading: "Real admin scenarios",
    items: [
      { heading: "Mixed environments", points: ["Use `dnf` on RHEL and `apt` on Ubuntu in the same play.", "Apply RHEL 8 and RHEL 9 specific settings with `distribution_major_version`.", "Skip virtual-machine-only tasks on physical hosts with `ansible_facts['virtualization_role']`."] },
      { heading: "Safe operations", points: ["Restart a service only if a health check failed.", "Run a migration only if a marker file is missing.", "Only touch production when `env == 'production'` and a confirmation flag is set."] },
    ],
  },
  {
    type: "practice",
    items: [
      "Write a task that prints the distribution and version, but only on hosts where `os_family` is `RedHat`.",
      "Stop `httpd` on `node2`, then run `ensure-httpd.yml` and confirm only `node2` is changed.",
      "Create `/var/backup/db` only on hosts in `dbservers`, using `group_names`.",
      "Add a task that runs only when `-e \"debug_mode=true\"` is given, using `| bool`.",
      "Use `stat` to find which hosts do not have `/etc/motd` and print their names.",
    ],
    footer: "Next, repeat tasks efficiently with Loops in Ansible.",
  },
];

export default function AnsibleConditionalsPage() {
  return <LessonTemplate course="ansible" slug="conditionals" blocks={blocks} />;
}
