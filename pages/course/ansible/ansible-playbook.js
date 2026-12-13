// pages/course/ansible/ansible-playbook.js
import React from "react";
import { FiFileText, FiPlay, FiList, FiCheckCircle, FiGitBranch } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is a playbook?",
    paragraphs: [
      "A **playbook** is a YAML file that describes the state you want your servers to be in. Where an ad-hoc command runs one module once, a playbook runs a whole sequence of tasks, in order, against the hosts you choose, and can be saved, reviewed and run again any time.",
      "A playbook contains one or more **plays**. Each play maps a group of hosts to a list of **tasks**, and each task calls one module. You run playbooks with the `ansible-playbook` command.",
    ],
  },
  {
    type: "features",
    heading: "Playbook building blocks",
    items: [
      { icon: FiFileText, title: "Playbook", text: "A `.yml` file that starts with `---` and contains a list of plays." },
      { icon: FiPlay, title: "Play", text: "Has a `name`, a `hosts` pattern, optional settings such as `become: true`, and a `tasks` list." },
      { icon: FiList, title: "Task", text: "A `name` describing what it does, plus one module with its arguments." },
      { icon: FiCheckCircle, title: "Idempotent runs", text: "Run it as often as you like; only differences from the desired state are changed." },
      { icon: FiGitBranch, title: "Version control", text: "Playbooks are text, so they live in Git, get reviewed and have history like any code." },
    ],
  },
  {
    type: "cards",
    heading: "YAML rules you must know",
    text: "Almost every beginner playbook error is a YAML formatting error. These rules cover most of them.",
    items: [
      { heading: "Indentation", points: ["Use **spaces only**, never tabs.", "Two spaces per level is the convention.", "Items at the same level must line up exactly.", "Module arguments are indented under the module name."] },
      { heading: "Syntax", points: ["A list item starts with `- ` (dash and space).", "A dictionary entry is `key: value` with a space after the colon.", "Quote values that start with `{{` or contain `: `.", "Booleans: use `true` / `false`."] },
    ],
  },
  {
    type: "terminal",
    heading: "Your first playbook",
    snippets: [
      {
        title: "Write the playbook",
        description: "One play for the `webservers` group with three tasks. `become: true` runs every task with sudo.",
        label: "webserver.yml",
        content: `---
- name: Configure web servers
  hosts: webservers
  become: true

  tasks:
    - name: Install httpd
      ansible.builtin.dnf:
        name: httpd
        state: present

    - name: Deploy the home page
      ansible.builtin.copy:
        content: "Welcome to {{ inventory_hostname }}\\n"
        dest: /var/www/html/index.html
        mode: "0644"

    - name: Start and enable httpd
      ansible.builtin.service:
        name: httpd
        state: started
        enabled: true`,
      },
      {
        title: "Check syntax and list the tasks",
        description: "`--syntax-check` parses the YAML without connecting to any host. `--list-tasks` shows what would run.",
        content: `[ansible@control ~]$ ansible-playbook webserver.yml --syntax-check

playbook: webserver.yml
[ansible@control ~]$ ansible-playbook webserver.yml --list-tasks

playbook: webserver.yml

  play #1 (webservers): Configure web servers	TAGS: []
    tasks:
      Install httpd	TAGS: []
      Deploy the home page	TAGS: []
      Start and enable httpd	TAGS: []`,
      },
      {
        title: "Run the playbook",
        description: "Each task is run on all hosts before the next task starts. The recap at the end summarises every host.",
        content: `[ansible@control ~]$ ansible-playbook webserver.yml

PLAY [Configure web servers] ***************************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]
ok: [node2]

TASK [Install httpd] ***********************************************************
changed: [node2]
changed: [node1]

TASK [Deploy the home page] ****************************************************
changed: [node1]
changed: [node2]

TASK [Start and enable httpd] **************************************************
changed: [node1]
changed: [node2]

PLAY RECAP *********************************************************************
node1                      : ok=4    changed=3    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=4    changed=3    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0

[ansible@control ~]$ curl -s http://node1
Welcome to node1`,
      },
      {
        title: "Preview a change with --check --diff",
        description: "Edit the `content` line to read `Welcome to {{ inventory_hostname }} (managed by Ansible)`. Check mode reports what **would** change without touching the servers, and `--diff` shows the exact lines.",
        content: `[ansible@control ~]$ ansible-playbook webserver.yml --check --diff

PLAY [Configure web servers] ***************************************************

TASK [Gathering Facts] *********************************************************
ok: [node2]
ok: [node1]

TASK [Install httpd] ***********************************************************
ok: [node1]
ok: [node2]

TASK [Deploy the home page] ****************************************************
--- before: /var/www/html/index.html
+++ after: /home/ansible/.ansible/tmp/ansible-local-5122qf1m/tmpk3j9x2aw
@@ -1 +1 @@
-Welcome to node1
+Welcome to node1 (managed by Ansible)

changed: [node1]
--- before: /var/www/html/index.html
+++ after: /home/ansible/.ansible/tmp/ansible-local-5122qf1m/tmp0d7lq8vn
@@ -1 +1 @@
-Welcome to node2
+Welcome to node2 (managed by Ansible)

changed: [node2]

TASK [Start and enable httpd] **************************************************
ok: [node1]
ok: [node2]

PLAY RECAP *********************************************************************
node1                      : ok=4    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=4    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "A playbook with two plays",
        description: "Each play targets a different group. Plays run in the order they appear in the file.",
        label: "site.yml",
        content: `---
- name: Configure web servers
  hosts: webservers
  become: true
  tasks:
    - name: Install httpd
      ansible.builtin.dnf:
        name: httpd
        state: present

- name: Configure database servers
  hosts: dbservers
  become: true
  tasks:
    - name: Install PostgreSQL server
      ansible.builtin.dnf:
        name: postgresql-server
        state: present`,
      },
      {
        title: "Spot a YAML error",
        description: "Here `state` is indented one space too far. Ansible points to the line and column of the problem.",
        content: `[ansible@control ~]$ ansible-playbook broken.yml --syntax-check
ERROR! We were unable to read either as JSON nor YAML, these are the errors we got from each:
JSON: Expecting value: line 1 column 1 (char 0)

Syntax Error while loading YAML.
  mapping values are not allowed in this context

The error appears to be in '/home/ansible/broken.yml': line 10, column 15, but may
be elsewhere in the file depending on the exact syntax problem.

The offending line appears to be:

        name: httpd
         state: present
              ^ here`,
      },
    ],
  },
  {
    type: "table",
    heading: "Ad-hoc command vs playbook",
    columns: ["Point", "Ad-hoc command", "Playbook"],
    rows: [
      ["Command", "`ansible`", "`ansible-playbook`"],
      ["Scope", "One module, one time.", "Many tasks and plays in a fixed order."],
      ["Saved", "Only in shell history.", "A file you can keep in Git and review."],
      ["Logic", "None.", "Variables, conditions, loops, handlers, templates."],
      ["Best for", "Quick checks and urgent one-off fixes.", "Repeatable configuration and deployments."],
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Use a YAML-aware editor",
    text: "Put `autocmd FileType yaml setlocal ts=2 sts=2 sw=2 expandtab` in `~/.vimrc` so Tab inserts two spaces in YAML files. VS Code with the Red Hat YAML / Ansible extension highlights indentation errors as you type. `ansible-lint` (installable with pip) also checks style and best practices.",
  },
  {
    type: "practice",
    items: [
      "Write `webserver.yml` above, run `--syntax-check`, then run it for real.",
      "Change the home page text and preview the change with `--check --diff` before applying it.",
      "Run it a second time and confirm the recap shows `changed=0`.",
      "Open `http://node1` and `http://node2` with `curl` and check each page shows its own hostname.",
      "Add a second play to the file that installs `postgresql-server` on `dbservers`.",
      "Break the indentation on purpose, read the error message and fix it.",
    ],
    footer: "Next, look at how tasks are executed in Playbook Task.",
  },
];

export default function AnsiblePlaybookPage() {
  return <LessonTemplate course="ansible" slug="ansible-playbook" blocks={blocks} />;
}
