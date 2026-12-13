// pages/course/ansible/tags.js
import React from "react";
import { FiTag, FiFilter, FiZap, FiList, FiLayers, FiAlertTriangle } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What are tags?",
    paragraphs: [
      "A full site playbook might install packages, deploy configs, create users, open firewall ports and run health checks across dozens of servers. When you only changed one config file, running everything is slow and adds risk. **Tags** are labels you attach to tasks (or blocks, roles and plays) so you can run or skip just those parts.",
      "Use `--tags` to run only matching tasks and `--skip-tags` to run everything except them. `--list-tags` and `--list-tasks` show what a tag selection would do without running anything.",
    ],
  },
  {
    type: "features",
    heading: "Tag basics",
    items: [
      { icon: FiTag, title: "Any name you like", text: "`tags: config` or a list `tags: [config, httpd]`. Pick a consistent naming scheme for the team." },
      { icon: FiFilter, title: "--tags / --skip-tags", text: "Select or exclude tasks by tag. Both accept a comma-separated list: `--tags config,service`." },
      { icon: FiLayers, title: "Inheritance", text: "Tags on a play, block, `roles:` entry, `import_role` or `import_tasks` are applied to every task inside." },
      { icon: FiZap, title: "Special tags", text: "`always` runs unless explicitly skipped; `never` only runs when explicitly requested." },
      { icon: FiList, title: "Preview", text: "`--list-tags` shows every tag in the playbook; `--list-tasks --tags x` shows which tasks would run." },
      { icon: FiAlertTriangle, title: "include_* is different", text: "Dynamic `include_tasks` / `include_role` do **not** pass tags to their tasks unless you use `apply`." },
    ],
  },
  {
    type: "terminal",
    heading: "Using tags",
    text: "A web server playbook for the `webservers` group (`node1`, `node2`).",
    snippets: [
      {
        title: "A tagged playbook",
        label: "web.yml",
        content: `---
- name: Configure web servers
  hosts: webservers
  become: true

  tasks:
    - name: Install httpd and mod_ssl
      ansible.builtin.dnf:
        name: [httpd, mod_ssl]
        state: present
      tags: packages

    - name: Deploy httpd.conf
      ansible.builtin.template:
        src: templates/httpd.conf.j2
        dest: /etc/httpd/conf/httpd.conf
        mode: "0644"
      notify: restart httpd
      tags: [config, httpd]

    - name: Start and enable httpd
      ansible.builtin.service:
        name: httpd
        state: started
        enabled: true
      tags: service

    - name: Show which host was configured
      ansible.builtin.debug:
        msg: "{{ inventory_hostname }} runs {{ ansible_facts['distribution'] }} {{ ansible_facts['distribution_version'] }}"
      tags: always

    - name: Dump all facts (troubleshooting only)
      ansible.builtin.debug:
        var: ansible_facts
      tags: [never, debug]

  handlers:
    - name: restart httpd
      ansible.builtin.service:
        name: httpd
        state: restarted`,
      },
      {
        title: "List tags and tasks before running",
        content: `[ansible@control ~]$ ansible-playbook web.yml --list-tags

playbook: web.yml

  play #1 (webservers): Configure web servers	TAGS: []
      TASK TAGS: [always, config, debug, httpd, never, packages, service]

[ansible@control ~]$ ansible-playbook web.yml --list-tasks --tags config

playbook: web.yml

  play #1 (webservers): Configure web servers	TAGS: []
    tasks:
      Deploy httpd.conf	TAGS: [config, httpd]
      Show which host was configured	TAGS: [always]`,
      },
      {
        title: "Run only the config tasks",
        description: "Only the `config` task runs, plus the `always` task and fact gathering (which is implicitly tagged `always`). The handler still runs because the config changed.",
        content: `[ansible@control ~]$ ansible-playbook web.yml --tags config

PLAY [Configure web servers] ***************************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]
ok: [node2]

TASK [Deploy httpd.conf] *******************************************************
changed: [node1]
changed: [node2]

TASK [Show which host was configured] ******************************************
ok: [node1] => {
    "msg": "node1 runs Rocky 9.5"
}
ok: [node2] => {
    "msg": "node2 runs Rocky 9.5"
}

RUNNING HANDLER [restart httpd] ************************************************
changed: [node1]
changed: [node2]

PLAY RECAP *********************************************************************
node1                      : ok=4    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=4    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Skip tags and run never-tagged tasks",
        description: "`--skip-tags packages` avoids the slow dnf step. A `never` task runs only when one of its other tags is requested.",
        content: `[ansible@control ~]$ ansible-playbook web.yml --skip-tags packages --limit node1

TASK [Gathering Facts] *********************************************************
ok: [node1]

TASK [Deploy httpd.conf] *******************************************************
ok: [node1]

TASK [Start and enable httpd] **************************************************
ok: [node1]

TASK [Show which host was configured] ******************************************
ok: [node1] => {
    "msg": "node1 runs Rocky 9.5"
}

PLAY RECAP *********************************************************************
node1                      : ok=4    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0

[ansible@control ~]$ ansible-playbook web.yml --tags debug --limit node1 | grep TASK
TASK [Gathering Facts] *********************************************************
TASK [Show which host was configured] ******************************************
TASK [Dump all facts (troubleshooting only)] ***********************************`,
      },
      {
        title: "Tags on blocks, roles and includes",
        description: "Tags on `block`, `roles:` and `import_tasks` are inherited. With `include_tasks`, tag the include itself **and** use `apply` so the tasks inside get the tag too.",
        label: "site.yml",
        content: `---
- name: Site playbook
  hosts: webservers
  become: true

  roles:
    - role: common
      tags: common
    - role: web
      tags: web

  tasks:
    - name: Firewall settings
      tags: firewall
      block:
        - name: Open http
          ansible.posix.firewalld:
            service: http
            permanent: true
            immediate: true
            state: enabled

    - name: Static import, tags inherited
      ansible.builtin.import_tasks: users.yml
      tags: users

    - name: Dynamic include, tags applied with apply
      ansible.builtin.include_tasks:
        file: monitoring.yml
        apply:
          tags: monitoring
      tags: monitoring`,
      },
    ],
  },
  {
    type: "table",
    heading: "Special tags",
    columns: ["Tag", "Behaviour"],
    rows: [
      ["always", "Task runs on every run, even with `--tags something_else`. Only skipped with `--skip-tags always`."],
      ["never", "Task never runs unless you request one of its tags, or `--tags never`."],
      ["tagged", "With `--tags tagged`: run only tasks that have at least one tag."],
      ["untagged", "With `--tags untagged`: run only tasks with no tags (plus `always`)."],
      ["all", "The default for `--tags`: run everything except `never` tasks."],
    ],
  },
  {
    type: "cards",
    heading: "Tagging strategy",
    items: [
      { heading: "Good habits", points: ["Tag by function: `packages`, `config`, `service`, `users`, `firewall`.", "Tag each role with its own name in the site playbook.", "Use `never` for dangerous or debug-only tasks such as wiping data.", "Always check with `--list-tasks --tags x` on a big playbook."] },
      { heading: "Common pitfalls", points: ["A task that registers a variable may be skipped by tags, breaking later tasks that use it.", "Facts are still gathered with `--tags`; use `gather_facts: false` if you do not need them.", "Forgetting `apply` on `include_tasks` means its tasks silently do not run.", "Too many unique tags make the playbook harder to use, not easier."] },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Combine with --limit and --check",
    text: "`ansible-playbook site.yml --tags config --limit node1 --check --diff` previews exactly what a config change would do on one server. This is the safest way to test a change before rolling it out to all webservers.",
  },
  {
    type: "practice",
    items: [
      "Tag the tasks of your web playbook with `packages`, `config` and `service`.",
      "Run `--list-tags` and `--list-tasks --tags config` and compare the results.",
      "Run only `--tags service` and confirm no packages are installed.",
      "Add a `never` tagged task that prints all facts, and run it with `--tags debug`.",
      "Use `include_tasks` with and without `apply` and see which tasks run with `--tags`.",
    ],
    footer: "Next, tune forks, timeouts and defaults in Ansible Configuration.",
  },
];

export default function AnsibleTagsPage() {
  return <LessonTemplate course="ansible" slug="tags" blocks={blocks} />;
}
