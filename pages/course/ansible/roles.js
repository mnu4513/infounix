// pages/course/ansible/roles.js
import React from "react";
import { FiFolder, FiPackage, FiLayers, FiRepeat, FiGitBranch, FiSettings } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is a role?",
    paragraphs: [
      "As playbooks grow, one long file with dozens of tasks, handlers, templates and variables becomes hard to read and impossible to reuse. A **role** is a standard directory layout that groups everything needed to configure one thing, such as Apache, MariaDB or a base OS hardening profile.",
      "Ansible knows the layout, so it loads `tasks/main.yml`, `handlers/main.yml`, `defaults/main.yml` and the rest automatically. Your playbook shrinks to a list of roles applied to groups of hosts, and the same role can be shared between projects or downloaded from **Ansible Galaxy**.",
    ],
  },
  {
    type: "features",
    heading: "Why teams use roles",
    items: [
      { icon: FiRepeat, title: "Reusable", text: "Write the `web` role once and apply it to dev, test and prod with different variables." },
      { icon: FiFolder, title: "Predictable layout", text: "Anyone who knows Ansible knows where to find a role's tasks, templates and defaults." },
      { icon: FiSettings, title: "Overridable defaults", text: "`defaults/main.yml` holds the lowest-priority variables, so users can override them from inventory or the playbook." },
      { icon: FiGitBranch, title: "Dependencies", text: "`meta/main.yml` can list other roles that must run first, such as a `common` role." },
      { icon: FiPackage, title: "Shareable", text: "Install community roles with `ansible-galaxy` or keep your own in a Git repository." },
      { icon: FiLayers, title: "Composable", text: "A site playbook combines roles: `common` on all hosts, `web` on webservers, `db` on dbservers." },
    ],
  },
  {
    type: "table",
    heading: "Role directory structure",
    columns: ["Directory", "Contents"],
    rows: [
      ["tasks/main.yml", "The main list of tasks. The only directory a role really needs."],
      ["handlers/main.yml", "Handlers that the role's tasks (or other roles) can notify."],
      ["defaults/main.yml", "Default variables, **lowest** precedence. Meant to be overridden."],
      ["vars/main.yml", "Role variables with **high** precedence. For values users should not normally change."],
      ["templates/", "Jinja2 templates used by `template` tasks. Referenced by filename only."],
      ["files/", "Static files used by `copy` or `script` tasks."],
      ["meta/main.yml", "Role metadata: author, supported platforms and `dependencies`."],
      ["tests/", "A sample inventory and playbook for testing the role."],
      ["README.md", "Documentation: what the role does and which variables it accepts."],
    ],
  },
  {
    type: "terminal",
    heading: "Building a role step by step",
    text: "We create a `web` role inside a project at `/home/ansible/project` and apply it to `node1` and `node2`.",
    snippets: [
      {
        title: "Create the skeleton with ansible-galaxy",
        description: "`ansible-galaxy role init` generates the full layout. `--init-path` chooses where it goes.",
        content: `[ansible@control project]$ ansible-galaxy role init --init-path roles web
- Role web was created successfully
[ansible@control project]$ tree roles/web
roles/web
├── README.md
├── defaults
│   └── main.yml
├── files
├── handlers
│   └── main.yml
├── meta
│   └── main.yml
├── tasks
│   └── main.yml
├── templates
├── tests
│   ├── inventory
│   └── test.yml
└── vars
    └── main.yml

8 directories, 8 files`,
      },
      {
        title: "Fill in defaults, tasks and handlers",
        description: "Inside a role you reference templates and files by name only; Ansible looks in the role's own `templates/` and `files/` directories.",
        label: "roles/web/defaults/main.yml + tasks/main.yml + handlers/main.yml",
        content: `# roles/web/defaults/main.yml
---
web_package: httpd
web_service: httpd
web_port: 80
web_doc_root: /var/www/html

# roles/web/tasks/main.yml
---
- name: Install web server package
  ansible.builtin.dnf:
    name: "{{ web_package }}"
    state: present

- name: Deploy virtual host
  ansible.builtin.template:
    src: vhost.conf.j2
    dest: /etc/httpd/conf.d/vhost.conf
    mode: "0644"
  notify: restart web

- name: Deploy index page
  ansible.builtin.copy:
    content: "Hello from {{ inventory_hostname }}\\n"
    dest: "{{ web_doc_root }}/index.html"
    mode: "0644"

- name: Start and enable web service
  ansible.builtin.service:
    name: "{{ web_service }}"
    state: started
    enabled: true

# roles/web/handlers/main.yml
---
- name: restart web
  ansible.builtin.service:
    name: "{{ web_service }}"
    state: restarted`,
      },
      {
        title: "Add a dependency on a common role",
        description: "Roles listed in `dependencies` run before this role. A dependency only runs once per play unless its parameters differ.",
        label: "roles/web/meta/main.yml",
        content: `---
galaxy_info:
  author: InfoUnix
  description: Apache web server
  license: MIT
  min_ansible_version: "2.16"
  platforms:
    - name: EL
      versions:
        - "9"

dependencies:
  - role: common`,
      },
      {
        title: "Use the role in a playbook",
        description: "Three ways to call a role. `roles:` and `import_role` are static (loaded at parse time); `include_role` is dynamic and can be used with `when` or loops at runtime.",
        label: "site.yml and other-styles.yml",
        content: `---
- name: Configure web servers
  hosts: webservers
  become: true
  roles:
    - role: web
      vars:
        web_port: 8080

# other-styles.yml (alternative ways to call a role)
---
- name: Example of import_role and include_role
  hosts: webservers
  become: true
  tasks:
    - name: Static import
      ansible.builtin.import_role:
        name: web

    - name: Dynamic include only on RHEL family
      ansible.builtin.include_role:
        name: web
      when: ansible_facts['os_family'] == "RedHat"`,
      },
      {
        title: "Run it",
        description: "Task names are prefixed with the role name, which makes long runs easy to follow.",
        content: `[ansible@control project]$ ansible-playbook site.yml

PLAY [Configure web servers] ***************************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]
ok: [node2]

TASK [common : Install base packages] ******************************************
ok: [node1]
ok: [node2]

TASK [web : Install web server package] ****************************************
changed: [node1]
changed: [node2]

TASK [web : Deploy virtual host] ***********************************************
changed: [node1]
changed: [node2]

TASK [web : Deploy index page] *************************************************
changed: [node1]
changed: [node2]

TASK [web : Start and enable web service] **************************************
changed: [node1]
changed: [node2]

RUNNING HANDLER [web : restart web] ********************************************
changed: [node1]
changed: [node2]

PLAY RECAP *********************************************************************
node1                      : ok=7    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=7    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Install roles from Ansible Galaxy",
        description: "List required roles and collections in `requirements.yml` so every team member installs the same versions.",
        content: `[ansible@control project]$ cat requirements.yml
---
roles:
  - name: geerlingguy.mysql
collections:
  - name: ansible.posix
  - name: community.general

[ansible@control project]$ ansible-galaxy role install -r requirements.yml -p roles/
Starting galaxy role install process
- downloading role 'mysql', owned by geerlingguy
- downloading role from https://github.com/geerlingguy/ansible-role-mysql/archive/4.3.4.tar.gz
- extracting geerlingguy.mysql to /home/ansible/project/roles/geerlingguy.mysql
- geerlingguy.mysql (4.3.4) was installed successfully

[ansible@control project]$ ansible-galaxy collection install -r requirements.yml
Starting galaxy collection install process
Process install dependency map
Starting collection install process
Installing 'ansible.posix:1.6.2' to '/home/ansible/.ansible/collections/ansible_collections/ansible/posix'
ansible.posix:1.6.2 was installed successfully
Installing 'community.general:9.5.0' to '/home/ansible/.ansible/collections/ansible_collections/community/general'
community.general:9.5.0 was installed successfully

[ansible@control project]$ ansible-galaxy role list
# /home/ansible/project/roles
- common, (unknown version)
- geerlingguy.mysql, 4.3.4
- web, (unknown version)`,
      },
    ],
  },
  {
    type: "cards",
    heading: "defaults vs vars",
    text: "Both hold role variables, but their precedence is very different. Getting this wrong is the most common role design mistake.",
    items: [
      { heading: "defaults/main.yml", points: ["Lowest precedence of all variables.", "Overridden by inventory, `group_vars`, `host_vars`, play vars and `-e`.", "Put every tunable setting here: ports, package names, paths.", "Document each one in the role README."] },
      { heading: "vars/main.yml", points: ["Higher precedence than inventory and play `vars`.", "Only `-e`, `set_fact`, block/task vars and include params beat it.", "Use for internal constants, e.g. OS-specific package names.", "Do not put user-facing settings here; they become hard to override."] },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Where Ansible looks for roles",
    text: "Ansible searches a `roles/` directory next to the playbook first, then the paths in `roles_path` (default `~/.ansible/roles:/usr/share/ansible/roles:/etc/ansible/roles`). Set `roles_path = ./roles` in your project `ansible.cfg` to keep everything self-contained.",
  },
  {
    type: "practice",
    items: [
      "Create a `common` role that installs `vim`, `chrony` and `bash-completion` and starts `chronyd`.",
      "Create a `web` role with `ansible-galaxy role init`, move your Apache tasks and templates into it, and apply it to `webservers`.",
      "Override `web_port` from `group_vars/webservers.yml` and confirm the default in `defaults/main.yml` is ignored.",
      "Make `web` depend on `common` through `meta/main.yml` and check the task order in the output.",
      "Write a `requirements.yml` for `ansible.posix` and install it with `ansible-galaxy collection install -r`.",
    ],
    footer: "Next, pull hosts from cloud providers and scripts with Dynamic Inventory.",
  },
];

export default function AnsibleRolesPage() {
  return <LessonTemplate course="ansible" slug="roles" blocks={blocks} />;
}
