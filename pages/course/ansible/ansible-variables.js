// pages/course/ansible/ansible-variables.js
import React from "react";
import { FiSettings, FiLayers, FiServer, FiCpu, FiLock, FiTerminal } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Why variables?",
    paragraphs: [
      "Hard-coding a package name, port or path in a playbook means editing the playbook every time the value differs between servers or environments. **Variables** let you write the logic once and supply the values separately: per play, per group, per host, or on the command line.",
      "You reference a variable with Jinja2 syntax: `{{ variable_name }}`. Names may contain letters, numbers and underscores and must start with a letter or underscore, for example `http_port` or `app_user`. Avoid hyphens and Python keywords.",
    ],
  },
  {
    type: "features",
    heading: "Where variables come from",
    items: [
      { icon: FiSettings, title: "Play vars", text: "A `vars:` section in the play, or external files listed in `vars_files:`." },
      { icon: FiLayers, title: "Group variables", text: "Files in `group_vars/<group>.yml` apply to every host in that group. `group_vars/all.yml` applies to everyone." },
      { icon: FiServer, title: "Host variables", text: "Files in `host_vars/<host>.yml` apply to a single host and override group values." },
      { icon: FiTerminal, title: "Extra vars", text: "`-e \"key=value\"` on the command line. These have the highest precedence and override everything." },
      { icon: FiCpu, title: "Facts and registered vars", text: "`ansible_facts` gathered from each host, and results saved with `register:`." },
      { icon: FiLock, title: "Magic variables", text: "Built in: `inventory_hostname`, `groups`, `hostvars`, `group_names`, `ansible_play_hosts`." },
    ],
  },
  {
    type: "terminal",
    heading: "Using variables",
    snippets: [
      {
        title: "Variables in the play",
        description: "Define them under `vars:` and use them anywhere in the play. When a value **starts** with `{{`, wrap the whole value in quotes, otherwise YAML reads it as a dictionary.",
        label: "web-vars.yml",
        content: `---
- name: Deploy a web server with variables
  hosts: webservers
  become: true
  vars:
    web_package: httpd
    web_service: httpd
    doc_root: /var/www/html
    site_title: "InfoUnix Lab"

  tasks:
    - name: Install {{ web_package }}
      ansible.builtin.dnf:
        name: "{{ web_package }}"
        state: present

    - name: Write the home page
      ansible.builtin.copy:
        content: "<h1>{{ site_title }}</h1><p>Served by {{ inventory_hostname }}</p>\\n"
        dest: "{{ doc_root }}/index.html"
        mode: "0644"

    - name: Start {{ web_service }}
      ansible.builtin.service:
        name: "{{ web_service }}"
        state: started
        enabled: true`,
      },
      {
        title: "Group and host variables",
        description: "Ansible loads these files automatically based on the host's groups and name. `db1` gets the `dbservers` values plus its own override.",
        content: `[ansible@control ~]$ cat group_vars/all.yml
---
ntp_server: 192.168.1.1
admin_email: ops@example.com
[ansible@control ~]$ cat group_vars/dbservers.yml
---
db_port: 5432
db_max_connections: 100
[ansible@control ~]$ cat host_vars/db1.yml
---
db_max_connections: 300
[ansible@control ~]$ ansible db1 -m ansible.builtin.debug -a "msg='port={{ db_port }} max={{ db_max_connections }} ntp={{ ntp_server }}'"
db1 | SUCCESS => {
    "msg": "port=5432 max=300 ntp=192.168.1.1"
}`,
      },
      {
        title: "vars_files and extra vars",
        description: "`vars_files` keeps values out of the playbook. `-e` overrides any of them for a single run.",
        content: `[ansible@control ~]$ cat vars/app.yml
---
app_name: inventory-api
app_port: 8080
[ansible@control ~]$ cat show-app.yml
---
- name: Show application settings
  hosts: node1
  gather_facts: false
  vars_files:
    - vars/app.yml
  tasks:
    - name: Print settings
      ansible.builtin.debug:
        msg: "{{ app_name }} listens on port {{ app_port }}"
[ansible@control ~]$ ansible-playbook show-app.yml -e "app_port=9090"

PLAY [Show application settings] ***********************************************

TASK [Print settings] **********************************************************
ok: [node1] => {
    "msg": "inventory-api listens on port 9090"
}

PLAY RECAP *********************************************************************
node1                      : ok=1    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Lists and dictionaries",
        description: "Variables can hold structured data. Access dictionary keys with a dot or with brackets, and list items by index.",
        label: "structured-vars.yml",
        content: `---
- name: Structured variables
  hosts: node1
  gather_facts: false
  vars:
    admin_users:
      - alice
      - bob
    app:
      name: inventory-api
      port: 8080
      log_dir: /var/log/inventory-api
  tasks:
    - name: Show values
      ansible.builtin.debug:
        msg:
          - "First admin: {{ admin_users[0] }}"
          - "App: {{ app.name }} on {{ app['port'] }}"
          - "Logs in {{ app.log_dir }}"

# Output:
# ok: [node1] => {
#     "msg": [
#         "First admin: alice",
#         "App: inventory-api on 8080",
#         "Logs in /var/log/inventory-api"
#     ]
# }`,
      },
      {
        title: "Facts, registered results and magic variables",
        description: "Facts describe the host; `register` captures a task result; `hostvars` reads variables of another host (here the `ansible_host` value set for `db1` in the inventory).",
        label: "facts-vars.yml",
        content: `---
- name: Facts and magic variables
  hosts: webservers
  tasks:
    - name: Get the running kernel
      ansible.builtin.command: uname -r
      register: kernel
      changed_when: false

    - name: Report
      ansible.builtin.debug:
        msg: >-
          {{ inventory_hostname }} runs
          {{ ansible_facts['distribution'] }} {{ ansible_facts['distribution_version'] }},
          kernel {{ kernel.stdout }}, IP {{ ansible_facts['default_ipv4']['address'] }}.
          Database host is {{ hostvars['db1']['ansible_host'] }}.

# TASK [Report] *****************************************************************
# ok: [node1] => {
#     "msg": "node1 runs Rocky 9.3, kernel 5.14.0-362.24.1.el9_3.x86_64, IP 192.168.1.21. Database host is 192.168.1.31."
# }
# ok: [node2] => {
#     "msg": "node2 runs Rocky 9.3, kernel 5.14.0-362.24.1.el9_3.x86_64, IP 192.168.1.22. Database host is 192.168.1.31."
# }`,
      },
    ],
  },
  {
    type: "table",
    heading: "Variable precedence (lowest to highest)",
    text: "When the same variable is defined in several places, the one higher in this list wins. This is a simplified version of the full list in the Ansible documentation.",
    columns: ["Level", "Source"],
    rows: [
      ["1 (lowest)", "Role defaults (`roles/x/defaults/main.yml`)."],
      ["2", "Inventory group vars, `group_vars/all`, then `group_vars/<group>`."],
      ["3", "Inventory host vars and `host_vars/<host>`."],
      ["4", "Host facts (`ansible_facts`)."],
      ["5", "Play `vars:`, then `vars_prompt:`, then `vars_files:`."],
      ["6", "Role vars (`roles/x/vars/main.yml`)."],
      ["7", "Block vars, then task vars."],
      ["8", "`include_vars`, then `set_fact` and `register`."],
      ["9 (highest)", "Extra vars on the command line: `-e`. These always win."],
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Keep it simple",
    text: "Precedence problems are usually design problems. Define each variable in **one** obvious place: defaults in `group_vars/all.yml`, differences in the group or host file, and `-e` only for one-off overrides. Run `ansible-inventory --host <name>` to see what a host actually receives from inventory.",
  },
  {
    type: "cards",
    heading: "Secure and reusable variables",
    items: [
      { heading: "Secrets", points: ["Never put plain-text passwords in playbooks or Git.", "Encrypt them with `ansible-vault encrypt group_vars/dbservers/vault.yml`.", "Run with `--ask-vault-pass` or a vault password file.", "Add `no_log: true` to tasks that handle secrets so they are not printed."] },
      { heading: "Reusable playbooks", points: ["Use variables for anything that differs between servers.", "Give variables clear, prefixed names: `web_port`, `db_port`.", "Use `{{ var | default('value') }}` for optional values.", "Keep per-environment values in separate inventories."] },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Quote values that start with {{",
    text: "`name: {{ web_package }}` is a YAML error because YAML sees `{` as the start of a dictionary. Write `name: \"{{ web_package }}\"`. Values where the braces come later, like `msg: Port is {{ port }}`, do not need quotes, but quoting them does no harm.",
  },
  {
    type: "practice",
    items: [
      "Rewrite `webserver.yml` from the playbook lesson so the package, service and document root are variables.",
      "Create `group_vars/webservers.yml` with `http_port: 80` and override it to `8080` for `node2` in `host_vars/node2.yml`. Print it on both hosts with `debug`.",
      "Run a playbook with `-e \"http_port=9000\"` and confirm it overrides both files.",
      "Print `ansible_facts['memtotal_mb']` and `ansible_facts['hostname']` for every host.",
      "Use `hostvars['db1']['ansible_host']` in a task that runs on `node1`.",
    ],
    footer: "Next, run tasks only when needed with Conditionals in Ansible.",
  },
];

export default function AnsibleVariablesPage() {
  return <LessonTemplate course="ansible" slug="ansible-variables" blocks={blocks} />;
}
