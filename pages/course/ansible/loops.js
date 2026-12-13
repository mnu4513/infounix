// pages/course/ansible/loops.js
import React from "react";
import { FiRepeat, FiList, FiDatabase, FiZap, FiFilter } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Why loops?",
    paragraphs: [
      "Creating ten users, opening five firewall ports or creating several directories would mean writing the same task again and again. A **loop** runs one task once for each item in a list. Inside the task, the current item is available as `{{ item }}`.",
      "The modern keyword is `loop:`, available since Ansible 2.5. Older playbooks use `with_items:`, `with_dict:` and other `with_*` keywords. They still work, but `loop:` combined with filters is the recommended form for new code.",
    ],
  },
  {
    type: "features",
    heading: "Loop concepts",
    items: [
      { icon: FiRepeat, title: "loop", text: "Takes a list. The task runs once per element, with the element in `item`." },
      { icon: FiList, title: "Lists of dictionaries", text: "Each item can carry several values, used as `item.name`, `item.uid` and so on." },
      { icon: FiDatabase, title: "register with loops", text: "The registered variable gets a `results` list with one entry per item." },
      { icon: FiFilter, title: "loop + when", text: "The condition is checked **for each item**, so you can skip some items and not others." },
      { icon: FiZap, title: "loop_control", text: "Change the loop variable name, print a short `label`, get an index or pause between items." },
    ],
  },
  {
    type: "terminal",
    heading: "Loops in practice",
    snippets: [
      {
        title: "Create several users",
        description: "A simple list of names. The task runs three times on each host.",
        label: "users.yml",
        content: `---
- name: Create application users
  hosts: webservers
  become: true
  tasks:
    - name: Create users
      ansible.builtin.user:
        name: "{{ item }}"
        state: present
      loop:
        - alice
        - bob
        - carol

[ansible@control ~]$ ansible-playbook users.yml
...
TASK [Create users] ************************************************************
changed: [node1] => (item=alice)
changed: [node2] => (item=alice)
changed: [node1] => (item=bob)
changed: [node2] => (item=bob)
changed: [node1] => (item=carol)
changed: [node2] => (item=carol)

PLAY RECAP *********************************************************************
node1                      : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Loop over a list of dictionaries",
        description: "Each user gets its own groups and shell. `loop_control.label` keeps the output short by printing only the name instead of the whole dictionary.",
        label: "users-detailed.yml",
        content: `---
- name: Create users with details
  hosts: all
  become: true
  vars:
    admin_users:
      - { name: alice, groups: wheel, shell: /bin/bash }
      - { name: bob,   groups: wheel, shell: /bin/bash }
      - { name: svc_backup, groups: "", shell: /sbin/nologin }
  tasks:
    - name: Create users
      ansible.builtin.user:
        name: "{{ item.name }}"
        groups: "{{ item.groups }}"
        append: true
        shell: "{{ item.shell }}"
      loop: "{{ admin_users }}"
      loop_control:
        label: "{{ item.name }}"

# TASK [Create users] ************************************************************
# ok: [node1] => (item=alice)
# changed: [db1] => (item=alice)
# ...
# changed: [db1] => (item=svc_backup)`,
      },
      {
        title: "Install packages: pass the list, do not loop",
        description: "`dnf` accepts a list in `name`, which resolves dependencies once and runs a single transaction. Looping over packages is slower and is an anti-pattern for package modules.",
        label: "packages.yml",
        content: `    # Good: one dnf transaction
    - name: Install admin tools
      ansible.builtin.dnf:
        name:
          - tmux
          - htop
          - tcpdump
          - bind-utils
        state: present

    # Works, but runs dnf four times
    - name: Install admin tools (slow)
      ansible.builtin.dnf:
        name: "{{ item }}"
        state: present
      loop:
        - tmux
        - htop
        - tcpdump
        - bind-utils`,
      },
      {
        title: "Loop with a condition and register",
        description: "Create directories only for apps that are enabled, then show the result of each item from `results`.",
        label: "app-dirs.yml",
        content: `---
- name: Application directories
  hosts: node1
  become: true
  gather_facts: false
  vars:
    apps:
      - { name: inventory, enabled: true }
      - { name: billing,   enabled: false }
      - { name: reports,   enabled: true }
  tasks:
    - name: Create app directories
      ansible.builtin.file:
        path: "/opt/{{ item.name }}"
        state: directory
        mode: "0755"
      loop: "{{ apps }}"
      loop_control:
        label: "{{ item.name }}"
      when: item.enabled | bool
      register: dir_result

    - name: Show which items changed
      ansible.builtin.debug:
        msg: "{{ dir_result.results | selectattr('changed') | map(attribute='item.name') | list }}"

[ansible@control ~]$ ansible-playbook app-dirs.yml

PLAY [Application directories] *************************************************

TASK [Create app directories] **************************************************
changed: [node1] => (item=inventory)
skipping: [node1] => (item=billing)
changed: [node1] => (item=reports)

TASK [Show which items changed] ************************************************
ok: [node1] => {
    "msg": [
        "inventory",
        "reports"
    ]
}

PLAY RECAP *********************************************************************
node1                      : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Loop over a dictionary",
        description: "`loop` needs a list. The `dict2items` filter turns a dictionary into a list of `key` / `value` pairs.",
        label: "sysctl-loop.yml",
        content: `---
- name: Kernel settings from a dictionary
  hosts: dbservers
  become: true
  vars:
    kernel_settings:
      vm.swappiness: 10
      net.core.somaxconn: 1024
      fs.file-max: 2097152
  tasks:
    - name: Apply kernel settings
      ansible.posix.sysctl:
        name: "{{ item.key }}"
        value: "{{ item.value }}"
        sysctl_file: /etc/sysctl.d/90-ansible.conf
        state: present
      loop: "{{ kernel_settings | dict2items }}"

# TASK [Apply kernel settings] ***************************************************
# changed: [db1] => (item={'key': 'vm.swappiness', 'value': 10})
# changed: [db1] => (item={'key': 'net.core.somaxconn', 'value': 1024})
# changed: [db1] => (item={'key': 'fs.file-max', 'value': 2097152})`,
      },
      {
        title: "Index, custom variable name and pause",
        description: "`loop_var` renames `item` (needed when loops are nested through includes), `index_var` gives the position, and `pause` waits between items.",
        label: "loop-control.yml",
        content: `    - name: Walk through app instances with a pause
      ansible.builtin.debug:
        msg: "Instance {{ idx + 1 }}: {{ port }}"
      loop: [8081, 8082, 8083]
      loop_control:
        loop_var: port
        index_var: idx
        pause: 2

# ok: [node1] => (item=8081) => {
#     "msg": "Instance 1: 8081"
# }
# ok: [node1] => (item=8082) => {
#     "msg": "Instance 2: 8082"
# }
# ok: [node1] => (item=8083) => {
#     "msg": "Instance 3: 8083"
# }`,
      },
    ],
  },
  {
    type: "table",
    heading: "Legacy with_* keywords and their loop equivalents",
    text: "You will meet these in older playbooks and roles. They still work in ansible-core 2.16, but write new code with `loop:`.",
    columns: ["Legacy form", "Modern form"],
    rows: [
      ["with_items: \"{{ list }}\"", "`loop: \"{{ list | flatten(levels=1) }}\"` (or just `loop: \"{{ list }}\"` for a flat list)"],
      ["with_list: \"{{ list }}\"", "`loop: \"{{ list }}\"`"],
      ["with_dict: \"{{ dict }}\"", "`loop: \"{{ dict | dict2items }}\"`"],
      ["with_indexed_items", "`loop:` with `loop_control: index_var: idx`"],
      ["with_sequence: start=1 end=5", "`loop: \"{{ range(1, 6) | list }}\"`"],
      ["with_fileglob: \"files/*.conf\"", "`loop: \"{{ query('fileglob', 'files/*.conf') }}\"`"],
      ["with_nested / with_cartesian", "`loop: \"{{ list1 | product(list2) | list }}\"`"],
    ],
  },
  {
    type: "terminal",
    heading: "with_items for comparison",
    snippets: [
      {
        title: "The same user loop written the old way",
        description: "This still runs and gives the same output. `with_items` also flattens nested lists one level, which `loop` does not do on its own.",
        label: "users-legacy.yml",
        content: `    - name: Create users (legacy syntax)
      ansible.builtin.user:
        name: "{{ item }}"
        state: present
      with_items:
        - alice
        - bob
        - carol`,
      },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Prefer list arguments over loops when a module supports them",
    text: "`ansible.builtin.dnf`, `ansible.builtin.package` and several other modules accept a list directly. One call with a list is faster and gives a single, consistent transaction. Keep loops for modules that work on one object at a time, such as `user`, `file`, `lineinfile` or `firewalld`.",
  },
  {
    type: "callout",
    tone: "warning",
    title: "Use loop_control.label with large items",
    text: "Without a label, Ansible prints the whole item for every iteration. With dictionaries that contain passwords or keys, that can leak secrets into logs. Set `label` to something harmless like `item.name`, and add `no_log: true` to tasks that handle secrets.",
  },
  {
    type: "practice",
    items: [
      "Create users `dev1`, `dev2` and `dev3` on the web servers with a single looped task.",
      "Define a list of dictionaries with `name` and `uid`, create those users and use `loop_control.label` to print only the name.",
      "Install `tmux`, `htop` and `tcpdump` using a list in `name:` instead of a loop and compare the run time with the looped version.",
      "Create `/opt/<app>` directories only for apps whose `enabled` flag is true, and print the changed items from `results`.",
      "Rewrite an old `with_items` task you find (or write one) using `loop:`.",
    ],
    footer: "Next, restart services only when something changes with Handlers.",
  },
];

export default function AnsibleLoopsPage() {
  return <LessonTemplate course="ansible" slug="loops" blocks={blocks} />;
}
