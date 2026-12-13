// pages/course/ansible/playbook-task.js
import React from "react";
import { FiList, FiLayers, FiAlertTriangle, FiTerminal, FiPlay } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "How tasks run",
    paragraphs: [
      "Tasks in a play run **top to bottom**, in the order they are written. With the default `linear` strategy, Ansible runs task 1 on every host in the play (up to `forks` hosts at a time), waits until all of them finish, and only then moves on to task 2.",
      "If a task **fails** on a host, that host is removed from the rest of the play, but the other hosts carry on. At the end, the `PLAY RECAP` shows how many tasks were `ok`, `changed`, `failed`, `skipped` and so on for each host.",
      "Before the first task, Ansible runs an implicit **Gathering Facts** task (the `setup` module) unless you set `gather_facts: false`. Facts are what let later tasks know the OS, IPs and hardware of each host.",
    ],
  },
  {
    type: "features",
    heading: "Execution rules",
    items: [
      { icon: FiList, title: "In order", text: "Tasks never run out of order. If task 3 needs a file from task 2, put task 2 first." },
      { icon: FiLayers, title: "Host by host in parallel", text: "Each task runs on several hosts at once (`forks`, default 5), and the play waits for all of them." },
      { icon: FiAlertTriangle, title: "Failures stop that host", text: "A failed host skips the remaining tasks. Others continue unless you set `any_errors_fatal: true`." },
      { icon: FiPlay, title: "Task status", text: "`ok`, `changed`, `skipping`, `failed` and `fatal` / `unreachable` are printed per host for every task." },
      { icon: FiTerminal, title: "Debugging tools", text: "`debug`, `register`, `-v` to `-vvvv`, `--step` and `--start-at-task` help find problems." },
    ],
  },
  {
    type: "terminal",
    heading: "Several modules in one play",
    snippets: [
      {
        title: "A baseline playbook for all servers",
        description: "Six tasks using six different modules. Each one depends only on the tasks above it.",
        label: "baseline.yml",
        content: `---
- name: Apply server baseline
  hosts: all
  become: true

  tasks:
    - name: Install common packages
      ansible.builtin.dnf:
        name:
          - chrony
          - vim-enhanced
          - bash-completion
        state: present

    - name: Create the ops group
      ansible.builtin.group:
        name: ops
        state: present

    - name: Create the opsadmin user
      ansible.builtin.user:
        name: opsadmin
        groups: ops
        append: true

    - name: Create a scripts directory
      ansible.builtin.file:
        path: /opt/scripts
        state: directory
        owner: opsadmin
        group: ops
        mode: "0750"

    - name: Set the login banner
      ansible.builtin.copy:
        content: "Authorised access only. Managed by Ansible.\\n"
        dest: /etc/motd
        mode: "0644"

    - name: Start and enable chronyd
      ansible.builtin.service:
        name: chronyd
        state: started
        enabled: true`,
      },
      {
        title: "Run it and follow the order",
        description: "Every task finishes on all three hosts before the next begins. Host order inside a task can vary because hosts run in parallel.",
        content: `[ansible@control ~]$ ansible-playbook baseline.yml

PLAY [Apply server baseline] ***************************************************

TASK [Gathering Facts] *********************************************************
ok: [node2]
ok: [db1]
ok: [node1]

TASK [Install common packages] *************************************************
ok: [node1]
changed: [node2]
changed: [db1]

TASK [Create the ops group] ****************************************************
changed: [node1]
changed: [node2]
changed: [db1]

TASK [Create the opsadmin user] ************************************************
changed: [node1]
changed: [node2]
changed: [db1]

TASK [Create a scripts directory] **********************************************
changed: [node1]
changed: [node2]
changed: [db1]

TASK [Set the login banner] ****************************************************
changed: [node2]
changed: [node1]
changed: [db1]

TASK [Start and enable chronyd] ************************************************
ok: [node1]
ok: [node2]
ok: [db1]

PLAY RECAP *********************************************************************
db1                        : ok=7    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node1                      : ok=7    changed=4    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=7    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "What a failure looks like",
        description: "A typo in a package name fails on every host. Failed hosts do not run any later task, and the recap shows `failed=1`.",
        content: `TASK [Install common packages] *************************************************
fatal: [node1]: FAILED! => {"changed": false, "failures": ["No package vim-enhancd available."], "msg": "Failed to install some of the specified packages", "rc": 1, "results": []}
fatal: [node2]: FAILED! => {"changed": false, "failures": ["No package vim-enhancd available."], "msg": "Failed to install some of the specified packages", "rc": 1, "results": []}
fatal: [db1]: FAILED! => {"changed": false, "failures": ["No package vim-enhancd available."], "msg": "Failed to install some of the specified packages", "rc": 1, "results": []}

PLAY RECAP *********************************************************************
db1                        : ok=1    changed=0    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0
node1                      : ok=1    changed=0    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0
node2                      : ok=1    changed=0    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Debugging tasks",
    snippets: [
      {
        title: "register and debug",
        description: "`register` saves a task's result in a variable. `debug` prints a message or a variable. `changed_when: false` stops a read-only command from being reported as `changed`.",
        label: "check-disk.yml",
        content: `---
- name: Check root file system usage
  hosts: all
  gather_facts: false

  tasks:
    - name: Read disk usage of /
      ansible.builtin.command: df -h /
      register: df_out
      changed_when: false

    - name: Show the output
      ansible.builtin.debug:
        var: df_out.stdout_lines

    - name: Show one line with a message
      ansible.builtin.debug:
        msg: "{{ inventory_hostname }}: {{ df_out.stdout_lines[1] }}"`,
      },
      {
        title: "Output of the debug tasks",
        description: "`gather_facts: false` skips the facts step, which makes small playbooks faster.",
        content: `[ansible@control ~]$ ansible-playbook check-disk.yml -l node1

PLAY [Check root file system usage] ********************************************

TASK [Read disk usage of /] ****************************************************
ok: [node1]

TASK [Show the output] *********************************************************
ok: [node1] => {
    "df_out.stdout_lines": [
        "Filesystem           Size  Used Avail Use% Mounted on",
        "/dev/mapper/rl-root   17G  3.2G   14G  19% /"
    ]
}

TASK [Show one line with a message] ********************************************
ok: [node1] => {
    "msg": "node1: /dev/mapper/rl-root   17G  3.2G   14G  19% /"
}

PLAY RECAP *********************************************************************
node1                      : ok=3    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Step through tasks and resume from a task",
        description: "`--step` asks before each task. `--start-at-task` skips everything above the named task, useful after fixing a failure late in a long playbook.",
        content: `[ansible@control ~]$ ansible-playbook baseline.yml --step -l node1

PLAY [Apply server baseline] ***************************************************
Perform task: TASK: Gathering Facts (N)o/(y)es/(c)ontinue: y

TASK [Gathering Facts] *********************************************************
ok: [node1]
Perform task: TASK: Install common packages (N)o/(y)es/(c)ontinue: n
...
[ansible@control ~]$ ansible-playbook baseline.yml --start-at-task "Set the login banner"

PLAY [Apply server baseline] ***************************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]
ok: [node2]
ok: [db1]

TASK [Set the login banner] ****************************************************
ok: [node1]
ok: [node2]
ok: [db1]
...`,
      },
      {
        title: "Verbose mode",
        description: "`-v` shows each task's full result; `-vvv` adds SSH and module transfer details. Use the lowest level that answers your question.",
        content: `[ansible@control ~]$ ansible-playbook baseline.yml -l db1 -v
Using /home/ansible/ansible.cfg as config file

PLAY [Apply server baseline] ***************************************************
...
TASK [Create the ops group] ****************************************************
ok: [db1] => {"changed": false, "gid": 1002, "name": "ops", "state": "present", "system": false}
...`,
      },
    ],
  },
  {
    type: "table",
    heading: "ansible-playbook options for working with tasks",
    columns: ["Option", "Use"],
    rows: [
      ["--list-tasks", "Print the task names in order, without running them."],
      ["--syntax-check", "Check the playbook for YAML and structure errors."],
      ["-C / --check", "Dry run: report changes without making them."],
      ["-D / --diff", "Show file differences for changed tasks."],
      ["-l / --limit", "Run only on some hosts, e.g. `-l node1`."],
      ["--step", "Confirm each task interactively."],
      ["--start-at-task \"name\"", "Begin at the named task and skip those above it."],
      ["-v ... -vvvv", "Increase output detail."],
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Always name your tasks",
    text: "Task names appear in the output, in `--list-tasks` and in `--start-at-task`. A clear name like `Install common packages` makes logs readable and lets you restart at the right place. Without a name, Ansible prints only the module name.",
  },
  {
    type: "practice",
    items: [
      "Write `baseline.yml` and run it twice. Compare the `changed` counts in the two recaps.",
      "Misspell a package name, run the playbook, and confirm no later tasks run on the failed hosts.",
      "Register the output of `free -m` and print it with `debug` using `var:`.",
      "Use `--start-at-task` to run only the last two tasks of `baseline.yml`.",
      "Run the playbook with `--step` on `db1` and skip the package task.",
    ],
    footer: "Next, make playbooks dynamic with Ansible Variables.",
  },
];

export default function AnsiblePlaybookTaskPage() {
  return <LessonTemplate course="ansible" slug="playbook-task" blocks={blocks} />;
}
