// pages/course/ansible/handlers.js
import React from "react";
import { FiBell, FiRefreshCw, FiRepeat, FiZap, FiList, FiAlertTriangle } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is a handler?",
    paragraphs: [
      "A **handler** is a task that only runs when another task tells it to. A normal task triggers a handler with the `notify` keyword, and the handler runs **only if that task reported** `changed`. If the config file was already correct, the task reports `ok` and the handler is skipped.",
      "The classic use is restarting or reloading a service after its configuration changes. Without handlers you would either restart `httpd` on every run (causing needless downtime) or never restart it (so new settings never load). Handlers give you the correct behaviour: restart only when something actually changed.",
      "Handlers are defined in a `handlers:` section of a play (or in `handlers/main.yml` inside a role). They use the same modules as normal tasks.",
    ],
  },
  {
    type: "features",
    heading: "How handlers behave",
    items: [
      { icon: FiBell, title: "Triggered by change", text: "`notify` only fires when the task result is `changed`. An `ok` result does not notify anything." },
      { icon: FiRepeat, title: "Run once", text: "If five tasks notify the same handler, it still runs **once**, after the tasks in that section finish." },
      { icon: FiList, title: "Definition order", text: "Handlers run in the order they are written in the `handlers:` section, not in the order they were notified." },
      { icon: FiZap, title: "Run at the end", text: "By default notified handlers run after all `tasks` in the play. Use `meta: flush_handlers` to run them earlier." },
      { icon: FiRefreshCw, title: "listen topics", text: "Several handlers can `listen` to one topic name, so a single `notify` can trigger a group of handlers." },
      { icon: FiAlertTriangle, title: "Failures stop them", text: "If a host fails before handlers run, its pending handlers are skipped unless you use `--force-handlers`." },
    ],
  },
  {
    type: "terminal",
    heading: "Handlers in practice",
    text: "Examples run from the control node against the `webservers` group (`node1` 192.168.1.21 and `node2` 192.168.1.22).",
    snippets: [
      {
        title: "A basic notify and handler",
        description: "The template task notifies `restart httpd`. The handler name in `notify` must match the handler's `name` exactly.",
        label: "httpd.yml",
        content: `---
- name: Configure Apache
  hosts: webservers
  become: true

  tasks:
    - name: Install httpd
      ansible.builtin.dnf:
        name: httpd
        state: present

    - name: Deploy httpd.conf
      ansible.builtin.template:
        src: templates/httpd.conf.j2
        dest: /etc/httpd/conf/httpd.conf
        owner: root
        group: root
        mode: "0644"
      notify: restart httpd

    - name: Start and enable httpd
      ansible.builtin.service:
        name: httpd
        state: started
        enabled: true

  handlers:
    - name: restart httpd
      ansible.builtin.service:
        name: httpd
        state: restarted`,
      },
      {
        title: "First run: config changed, handler runs",
        description: "The file was changed on both hosts, so the handler runs at the end of the play.",
        content: `[ansible@control ~]$ ansible-playbook httpd.yml

PLAY [Configure Apache] ********************************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]
ok: [node2]

TASK [Install httpd] ***********************************************************
ok: [node1]
ok: [node2]

TASK [Deploy httpd.conf] *******************************************************
changed: [node1]
changed: [node2]

TASK [Start and enable httpd] **************************************************
ok: [node1]
ok: [node2]

RUNNING HANDLER [restart httpd] ************************************************
changed: [node1]
changed: [node2]

PLAY RECAP *********************************************************************
node1                      : ok=5    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=5    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Second run: nothing changed, no restart",
        description: "The template is already in place, so the task reports `ok` and the handler never appears in the output.",
        content: `[ansible@control ~]$ ansible-playbook httpd.yml

PLAY [Configure Apache] ********************************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]
ok: [node2]

TASK [Install httpd] ***********************************************************
ok: [node1]
ok: [node2]

TASK [Deploy httpd.conf] *******************************************************
ok: [node1]
ok: [node2]

TASK [Start and enable httpd] **************************************************
ok: [node1]
ok: [node2]

PLAY RECAP *********************************************************************
node1                      : ok=4    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=4    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Notify several handlers and use listen",
        description: "`notify` accepts a list. Handlers that share a `listen` topic all run when that topic is notified, in definition order.",
        label: "web-stack.yml",
        content: `---
- name: Web stack with grouped handlers
  hosts: webservers
  become: true

  tasks:
    - name: Deploy virtual host
      ansible.builtin.template:
        src: templates/site.conf.j2
        dest: /etc/httpd/conf.d/site.conf
        mode: "0644"
      notify: "web config changed"

    - name: Deploy PHP settings
      ansible.builtin.copy:
        src: files/php.ini
        dest: /etc/php.ini
        mode: "0644"
      notify:
        - restart php-fpm
        - reload httpd

  handlers:
    - name: Validate httpd syntax
      ansible.builtin.command: /usr/sbin/httpd -t
      changed_when: false
      listen: "web config changed"

    - name: reload httpd
      ansible.builtin.service:
        name: httpd
        state: reloaded
      listen: "web config changed"

    - name: restart php-fpm
      ansible.builtin.service:
        name: php-fpm
        state: restarted`,
      },
      {
        title: "Run handlers early with meta: flush_handlers",
        description: "Useful when a later task depends on the restarted service, for example a health check against the new config.",
        label: "flush.yml",
        content: `  tasks:
    - name: Deploy httpd.conf
      ansible.builtin.template:
        src: templates/httpd.conf.j2
        dest: /etc/httpd/conf/httpd.conf
      notify: restart httpd

    - name: Run pending handlers now
      ansible.builtin.meta: flush_handlers

    - name: Check the site responds after restart
      ansible.builtin.uri:
        url: "http://localhost/"
        status_code: 200

  handlers:
    - name: restart httpd
      ansible.builtin.service:
        name: httpd
        state: restarted`,
      },
      {
        title: "Force handlers after a failure",
        description: "Suppose the playbook also has a `Copy application bundle` task and it fails on `node2`. Without `--force-handlers` its pending restart would be dropped and the new config would sit on disk unloaded.",
        content: `[ansible@control ~]$ ansible-playbook httpd.yml --force-handlers
...
TASK [Deploy httpd.conf] *******************************************************
changed: [node1]
changed: [node2]

TASK [Copy application bundle] *************************************************
ok: [node1]
fatal: [node2]: FAILED! => {"changed": false, "msg": "Could not find or access 'files/app.tar.gz' on the Ansible Controller."}

RUNNING HANDLER [restart httpd] ************************************************
changed: [node1]
changed: [node2]

PLAY RECAP *********************************************************************
node1                      : ok=5    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=4    changed=2    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0`,
      },
    ],
  },
  {
    type: "table",
    heading: "Handler keywords and options",
    columns: ["Keyword / option", "What it does"],
    rows: [
      ["notify", "On a task. Names one handler (string) or several (list) to trigger when the task reports `changed`."],
      ["handlers:", "Play-level section where handlers are defined. In a role this is `handlers/main.yml`."],
      ["listen", "On a handler. Subscribes it to a topic name so one `notify` can trigger several handlers."],
      ["meta: flush_handlers", "Runs all handlers notified so far, right at that point in the play."],
      ["--force-handlers", "Command-line flag. Runs notified handlers even on hosts where a later task failed."],
      ["force_handlers: true", "Same as the flag, set at play level or in `ansible.cfg` under `[defaults]`."],
      ["changed_when", "Controls whether a task counts as changed, and therefore whether it notifies its handlers."],
    ],
  },
  {
    type: "cards",
    heading: "Best practices",
    items: [
      { heading: "Do", points: ["Use `state: reloaded` when the service supports it; it avoids dropping connections.", "Give handlers clear, unique names like `restart httpd`.", "Validate config files in the task (`validate:` on `template`) so a bad file never triggers a restart.", "Use `listen` topics in roles so other roles can notify them without knowing exact names."] },
      { heading: "Avoid", points: ["Restarting services as a normal task on every run.", "Using `command` or `shell` tasks to notify handlers without `changed_when`; they always report changed.", "Relying on notification order; definition order is what counts.", "Expecting handlers to run in the middle of a play without `flush_handlers`."] },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Where handlers get flushed",
    text: "Ansible flushes handlers automatically after `pre_tasks`, after `roles` plus `tasks`, and after `post_tasks`. So a handler notified in `pre_tasks` runs before the roles start. Keep this in mind when ordering a play.",
  },
  {
    type: "practice",
    items: [
      "Write a playbook that deploys `/etc/motd` with the `copy` module and notifies a handler that prints a `debug` message.",
      "Run it twice and confirm the handler only runs on the first run.",
      "Add two tasks that notify the same handler and verify it still runs once.",
      "Create two handlers that both `listen` to `web config changed` and trigger them with one `notify`.",
      "Add `meta: flush_handlers` before a `uri` health check and observe the new order in the output.",
    ],
    footer: "Next, generate dynamic configuration files with Templates (Jinja2).",
  },
];

export default function AnsibleHandlersPage() {
  return <LessonTemplate course="ansible" slug="handlers" blocks={blocks} />;
}
