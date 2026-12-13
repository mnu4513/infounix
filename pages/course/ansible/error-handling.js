// pages/course/ansible/error-handling.js
import React from "react";
import { FiAlertTriangle, FiShield, FiRefreshCw, FiCheckCircle, FiFilter, FiTarget } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "How Ansible handles failures by default",
    paragraphs: [
      "When a task fails on a host, Ansible **stops running tasks on that host** and carries on with the remaining hosts. At the end, the PLAY RECAP shows `failed=1` for that host and `ansible-playbook` exits with a non-zero code. This is a safe default: a half-configured server is not pushed any further.",
      "Real automation needs more control. Some commands return non-zero for harmless reasons, some failures should trigger a rollback, and some should stop the whole rollout immediately. Ansible gives you keywords for each case: `ignore_errors`, `failed_when`, `changed_when`, `block`/`rescue`/`always`, `until`/`retries`, `any_errors_fatal` and `max_fail_percentage`.",
    ],
  },
  {
    type: "features",
    heading: "Error handling tools",
    items: [
      { icon: FiAlertTriangle, title: "ignore_errors", text: "Report the failure but continue with the next task. The recap counts it under `ignored`." },
      { icon: FiFilter, title: "failed_when", text: "Define your own failure condition, e.g. based on `rc` or text in `stdout`, instead of the module's default." },
      { icon: FiCheckCircle, title: "changed_when", text: "Tell Ansible when a task really changed something. `changed_when: false` for read-only commands." },
      { icon: FiShield, title: "block / rescue / always", text: "Group tasks like try/catch/finally. `rescue` runs on failure; `always` runs no matter what." },
      { icon: FiRefreshCw, title: "until / retries", text: "Repeat a task until a condition is true, e.g. waiting for a service to become healthy." },
      { icon: FiTarget, title: "any_errors_fatal", text: "Abort the play on all hosts as soon as one host fails. Essential for clustered services." },
    ],
  },
  {
    type: "terminal",
    heading: "Examples",
    text: "All examples run against the lab `webservers` group (`node1`, `node2`).",
    snippets: [
      {
        title: "ignore_errors: continue after a failure",
        description: "The check fails because the directory does not exist yet, but the play continues and the next task uses the registered result.",
        label: "check.yml",
        content: `---
- name: Ignore an expected failure
  hosts: node1
  become: true
  tasks:
    - name: Check for existing app config
      ansible.builtin.command: ls /opt/app/config
      register: cfg_check
      ignore_errors: true

    - name: Create config directory if missing
      ansible.builtin.file:
        path: /opt/app/config
        state: directory
        mode: "0755"
      when: cfg_check is failed`,
      },
      {
        title: "Output with ...ignoring",
        content: `[ansible@control ~]$ ansible-playbook check.yml

PLAY [Ignore an expected failure] **********************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]

TASK [Check for existing app config] *******************************************
fatal: [node1]: FAILED! => {"changed": true, "cmd": ["ls", "/opt/app/config"], "delta": "0:00:00.003512", "end": "2026-12-13 10:21:07.381244", "msg": "non-zero return code", "rc": 2, "start": "2026-12-13 10:21:07.377732", "stderr": "ls: cannot access '/opt/app/config': No such file or directory", "stderr_lines": ["ls: cannot access '/opt/app/config': No such file or directory"], "stdout": "", "stdout_lines": []}
...ignoring

TASK [Create config directory if missing] **************************************
changed: [node1]

PLAY RECAP *********************************************************************
node1                      : ok=3    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=1`,
      },
      {
        title: "failed_when and changed_when",
        description: "`grep` returns 1 when nothing matches, which Ansible would treat as a failure. Here only `rc` 2 or higher (a real error) fails, and the read-only task never reports changed.",
        label: "errors-in-log.yml",
        content: `---
- name: Scan Apache error log
  hosts: webservers
  become: true
  tasks:
    - name: Search for fatal errors
      ansible.builtin.command: grep -c "AH00526" /var/log/httpd/error_log
      register: log_scan
      changed_when: false
      failed_when: log_scan.rc >= 2

    - name: Fail if syntax errors were logged
      ansible.builtin.fail:
        msg: "{{ inventory_hostname }} logged {{ log_scan.stdout }} config syntax errors"
      when: log_scan.stdout | int > 0

[ansible@control ~]$ ansible-playbook errors-in-log.yml

TASK [Search for fatal errors] *************************************************
ok: [node1]
ok: [node2]

TASK [Fail if syntax errors were logged] ***************************************
skipping: [node1]
fatal: [node2]: FAILED! => {"changed": false, "msg": "node2 logged 3 config syntax errors"}

PLAY RECAP *********************************************************************
node1                      : ok=2    changed=0    unreachable=0    failed=0    skipped=1    rescued=0    ignored=0
node2                      : ok=2    changed=0    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "block, rescue and always",
        description: "If any task in `block` fails, Ansible runs `rescue`. `always` runs in both cases. Inside `rescue`, `ansible_failed_task` and `ansible_failed_result` describe what went wrong.",
        label: "deploy.yml",
        content: `---
- name: Upgrade application with rollback
  hosts: node1
  become: true
  tasks:
    - name: Upgrade and verify
      block:
        - name: Install new application version
          ansible.builtin.dnf:
            name: myapp-2.0
            state: present

        - name: Restart application
          ansible.builtin.service:
            name: myapp
            state: restarted

      rescue:
        - name: Roll back to the previous version
          ansible.builtin.dnf:
            name: myapp-1.9
            state: present
            allow_downgrade: true

        - name: Record the failure
          ansible.builtin.debug:
            msg: "Task '{{ ansible_failed_task.name }}' failed: {{ ansible_failed_result.msg }}"

      always:
        - name: Report completion
          ansible.builtin.debug:
            msg: "Deployment attempt finished on {{ inventory_hostname }}"`,
      },
      {
        title: "Output: the failure is rescued",
        description: "The host is counted as `rescued=1` and `failed=0`, so the playbook exits successfully.",
        content: `[ansible@control ~]$ ansible-playbook deploy.yml

PLAY [Upgrade application with rollback] ***************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]

TASK [Install new application version] *****************************************
fatal: [node1]: FAILED! => {"changed": false, "failures": ["No package myapp-2.0 available."], "msg": "Failed to install some of the specified packages", "rc": 1, "results": []}

TASK [Roll back to the previous version] ***************************************
ok: [node1]

TASK [Record the failure] ******************************************************
ok: [node1] => {
    "msg": "Task 'Install new application version' failed: Failed to install some of the specified packages"
}

TASK [Report completion] *******************************************************
ok: [node1] => {
    "msg": "Deployment attempt finished on node1"
}

PLAY RECAP *********************************************************************
node1                      : ok=4    changed=0    unreachable=0    failed=0    skipped=0    rescued=1    ignored=0`,
      },
      {
        title: "Retry until a service is healthy",
        description: "`until` re-runs the task until the condition is true, up to `retries` times, waiting `delay` seconds between attempts.",
        content: `    - name: Wait for the health endpoint
      ansible.builtin.uri:
        url: "http://localhost/health"
        status_code: 200
      register: health
      until: health.status == 200
      retries: 5
      delay: 3

[ansible@control ~]$ ansible-playbook deploy.yml --limit node1
...
TASK [Wait for the health endpoint] ********************************************
FAILED - RETRYING: [node1]: Wait for the health endpoint (5 retries left).
FAILED - RETRYING: [node1]: Wait for the health endpoint (4 retries left).
ok: [node1]`,
      },
      {
        title: "Validate assumptions with assert, and stop everything with any_errors_fatal",
        description: "In a rolling update you do not want to keep going if one server breaks. `any_errors_fatal: true` ends the play for all hosts on the first failure.",
        content: `---
- name: Pre-flight checks
  hosts: webservers
  any_errors_fatal: true
  tasks:
    - name: Check enough free memory
      ansible.builtin.assert:
        that:
          - ansible_facts['memfree_mb'] > 512
        fail_msg: "{{ inventory_hostname }} has only {{ ansible_facts['memfree_mb'] }} MB free"
        success_msg: "Memory OK"

[ansible@control ~]$ ansible-playbook preflight.yml

TASK [Check enough free memory] ************************************************
ok: [node1] => {
    "changed": false,
    "msg": "Memory OK"
}
fatal: [node2]: FAILED! => {
    "assertion": "ansible_facts['memfree_mb'] > 512",
    "changed": false,
    "evaluated_to": false,
    "msg": "node2 has only 310 MB free"
}

NO MORE HOSTS LEFT *************************************************************

PLAY RECAP *********************************************************************
node1                      : ok=2    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=1    changed=0    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0`,
      },
    ],
  },
  {
    type: "table",
    heading: "Error handling keywords at a glance",
    columns: ["Keyword", "Level", "Effect"],
    rows: [
      ["ignore_errors: true", "task / block", "Continue after a task failure. Only covers tasks that ran and returned failed. It does not ignore unreachable hosts, undefined variables or syntax errors."],
      ["ignore_unreachable: true", "task / play", "Continue when the host cannot be contacted for that task."],
      ["failed_when", "task", "Custom expression that decides failure. Replaces the module's own rule."],
      ["changed_when", "task", "Custom expression for `changed`. Affects handlers and the recap."],
      ["block / rescue / always", "task group", "Try / catch / finally. A rescued failure does not fail the host."],
      ["until / retries / delay", "task", "Retry a task until a condition is met. Default `retries` is 3, `delay` is 5 seconds."],
      ["any_errors_fatal: true", "play / block", "Stop the play on all hosts as soon as any host fails."],
      ["max_fail_percentage", "play", "Abort once more than this percentage of hosts in the current batch have failed. Often used with `serial`."],
      ["ansible.builtin.fail / assert", "task", "Fail on purpose with a clear message when a condition is (or is not) met."],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Don't hide real problems",
    text: "`ignore_errors: true` on every task makes a playbook look green while servers stay broken. Prefer `failed_when` with a precise condition, or a `block`/`rescue` that actually fixes or rolls back. Retry files are disabled by default, so after a failed run fix the cause and rerun with `--limit node2` or `--start-at-task \"Task name\"`.",
  },
  {
    type: "practice",
    items: [
      "Run `command: /bin/false` with `ignore_errors: true` and find `ignored=1` in the recap.",
      "Use `grep` against `/etc/passwd` with `failed_when: result.rc >= 2` and `changed_when: false` so a missing user is not a failure.",
      "Build a `block` that installs a non-existent package, a `rescue` that prints `ansible_failed_result.msg`, and an `always` that writes a timestamp to `/tmp/last_run`.",
      "Add an `until` loop that waits for `httpd` to answer on port 80 after a restart.",
      "Add `any_errors_fatal: true` to a play, stop `sshd` on one node, and watch the whole play stop.",
    ],
    footer: "Next, run only the parts of a playbook you need with Tags.",
  },
];

export default function AnsibleErrorHandlingPage() {
  return <LessonTemplate course="ansible" slug="error-handling" blocks={blocks} />;
}
