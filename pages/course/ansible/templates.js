// pages/course/ansible/templates.js
import React from "react";
import { FiFileText, FiCode, FiRepeat, FiFilter, FiCheckCircle, FiServer } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Why templates?",
    paragraphs: [
      "The `copy` module pushes the same file to every host. Real config files are rarely identical: the listen port, server name, memory size or list of backend servers often differ per host or per environment. A **template** is a config file with placeholders that Ansible fills in for each host before copying it.",
      "Ansible uses the **Jinja2** template engine. Template files usually end in `.j2` and live in a `templates/` directory next to the playbook (or inside a role). The `ansible.builtin.template` module renders the file **on the control node** using that host's variables and facts, then copies the result to the managed node.",
      "Like `copy`, the module is idempotent: if the rendered output matches the file already on the host, the task reports `ok` and notifies nothing.",
    ],
  },
  {
    type: "features",
    heading: "Jinja2 building blocks",
    items: [
      { icon: FiCode, title: "Expressions", text: "`{{ variable }}` prints a value. Works with variables, facts like `{{ ansible_facts['hostname'] }}` and math such as `{{ ansible_facts['memtotal_mb'] // 4 }}`." },
      { icon: FiRepeat, title: "Statements", text: "`{% for %}` ... `{% endfor %}` loops and `{% if %}` ... `{% endif %}` conditions control which lines are generated." },
      { icon: FiFilter, title: "Filters", text: "Transform values with a pipe: `{{ port | default(80) }}`, `{{ name | upper }}`, `{{ list | join(', ') }}`." },
      { icon: FiFileText, title: "Comments", text: "`{# ... #}` is a template comment. It is removed during rendering and never reaches the server." },
      { icon: FiServer, title: "Magic variables", text: "`inventory_hostname`, `groups['webservers']` and `hostvars[host]` let a template refer to other hosts in the inventory." },
      { icon: FiCheckCircle, title: "Validation", text: "The `validate` option runs a command against the rendered file before it replaces the real one." },
    ],
  },
  {
    type: "terminal",
    heading: "Template examples",
    text: "Project directory on the control node: `~/web-tpl` with `site.yml`, `group_vars/webservers.yml` and a `templates/` folder.",
    snippets: [
      {
        title: "Variables used by the templates",
        label: "group_vars/webservers.yml",
        content: `---
http_port: 80
server_admin: webmaster@example.com
doc_root: /var/www/html
max_request_workers: 150
enable_status_page: true
allowed_status_networks:
  - 127.0.0.1
  - 192.168.1.0/24`,
      },
      {
        title: "A virtual host template",
        description: "Variables, a fact, a filter with a default, an `if` block and a `for` loop in one file. `ansible_managed` adds a warning header.",
        label: "templates/site.conf.j2",
        content: `# {{ ansible_managed }}
# Host: {{ inventory_hostname }} ({{ ansible_facts['default_ipv4']['address'] }})

Listen {{ http_port }}

<VirtualHost *:{{ http_port }}>
    ServerName {{ ansible_facts['fqdn'] }}
    ServerAdmin {{ server_admin }}
    DocumentRoot {{ doc_root }}
    ErrorLog /var/log/httpd/{{ inventory_hostname }}-error.log
    CustomLog /var/log/httpd/{{ inventory_hostname }}-access.log combined
</VirtualHost>

<IfModule mpm_event_module>
    MaxRequestWorkers {{ max_request_workers | default(256) }}
</IfModule>

{% if enable_status_page %}
<Location "/server-status">
    SetHandler server-status
{% for net in allowed_status_networks %}
    Require ip {{ net }}
{% endfor %}
</Location>
{% endif %}`,
      },
      {
        title: "The playbook",
        description: "On RHEL 9 the main `httpd.conf` already has `Listen 80`, so this example removes that line when we manage the port ourselves. The handler reloads Apache only when a file changes.",
        label: "site.yml",
        content: `---
- name: Deploy templated Apache config
  hosts: webservers
  become: true

  tasks:
    - name: Install httpd
      ansible.builtin.dnf:
        name: httpd
        state: present

    - name: Remove default Listen line
      ansible.builtin.lineinfile:
        path: /etc/httpd/conf/httpd.conf
        regexp: '^Listen '
        state: absent
      notify: reload httpd

    - name: Deploy virtual host
      ansible.builtin.template:
        src: templates/site.conf.j2
        dest: /etc/httpd/conf.d/site.conf
        owner: root
        group: root
        mode: "0644"
      notify: reload httpd

    - name: Deploy index page
      ansible.builtin.template:
        src: templates/index.html.j2
        dest: "{{ doc_root }}/index.html"
        mode: "0644"

    - name: Start httpd
      ansible.builtin.service:
        name: httpd
        state: started
        enabled: true

  handlers:
    - name: reload httpd
      ansible.builtin.service:
        name: httpd
        state: reloaded`,
      },
      {
        title: "Run with --diff to see the rendered changes",
        description: "`--diff` shows exactly which lines a template changes. Combine with `--check` for a dry run that touches nothing.",
        content: `[ansible@control web-tpl]$ ansible-playbook site.yml --diff --limit node1

PLAY [Deploy templated Apache config] ******************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]

TASK [Install httpd] ***********************************************************
ok: [node1]

TASK [Remove default Listen line] **********************************************
ok: [node1]

TASK [Deploy virtual host] *****************************************************
--- before: /etc/httpd/conf.d/site.conf
+++ after: /home/ansible/.ansible/tmp/ansible-local-4127r9l0x2/tmpk3b1v8_q/site.conf.j2
@@ -14,7 +14,7 @@
 </VirtualHost>

 <IfModule mpm_event_module>
-    MaxRequestWorkers 100
+    MaxRequestWorkers 150
 </IfModule>

changed: [node1]

TASK [Deploy index page] *******************************************************
ok: [node1]

TASK [Start httpd] *************************************************************
ok: [node1]

RUNNING HANDLER [reload httpd] *************************************************
changed: [node1]

PLAY RECAP *********************************************************************
node1                      : ok=7    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Check the rendered file on the managed node",
        description: "Every Jinja2 expression has been replaced with node1's own values.",
        content: `[ansible@control web-tpl]$ ansible node1 -b -m ansible.builtin.command -a "cat /etc/httpd/conf.d/site.conf"
node1 | CHANGED | rc=0 >>
# Ansible managed
# Host: node1 (192.168.1.21)

Listen 80

<VirtualHost *:80>
    ServerName node1.lab.local
    ServerAdmin webmaster@example.com
    DocumentRoot /var/www/html
    ErrorLog /var/log/httpd/node1-error.log
    CustomLog /var/log/httpd/node1-access.log combined
</VirtualHost>

<IfModule mpm_event_module>
    MaxRequestWorkers 150
</IfModule>

<Location "/server-status">
    SetHandler server-status
    Require ip 127.0.0.1
    Require ip 192.168.1.0/24
</Location>`,
      },
      {
        title: "Loop over inventory hosts and validate before replacing",
        description: "This template builds `/etc/hosts` entries for every host in the inventory using their gathered IP facts. The second example shows `validate`: `%s` is replaced with the path of the temporary rendered file.",
        label: "templates/hosts.j2 and a validate task",
        content: `# templates/hosts.j2  (deploy from a play with hosts: all, so facts exist for every host)
127.0.0.1   localhost localhost.localdomain
{% for host in groups['all'] | sort %}
{{ hostvars[host]['ansible_facts']['default_ipv4']['address'] }}   {{ host }}.lab.local {{ host }}
{% endfor %}

# Task that refuses to install a broken sshd_config
- name: Deploy sshd_config
  ansible.builtin.template:
    src: templates/sshd_config.j2
    dest: /etc/ssh/sshd_config
    owner: root
    group: root
    mode: "0600"
    validate: /usr/sbin/sshd -t -f %s
  notify: reload sshd`,
      },
    ],
  },
  {
    type: "table",
    heading: "Common template module options",
    columns: ["Option", "Purpose"],
    rows: [
      ["src", "Path to the `.j2` file. Relative paths are looked up in `templates/` (and the playbook directory)."],
      ["dest", "Absolute path of the rendered file on the managed node."],
      ["owner / group / mode", "File ownership and permissions. Quote modes, e.g. `\"0644\"`, so YAML does not treat them as numbers."],
      ["backup", "`backup: true` keeps a timestamped copy of the old file before replacing it."],
      ["validate", "Command run on the rendered temp file (`%s`). If it fails, the real file is not touched."],
      ["force", "Default `true`. With `false`, the file is only created if it does not already exist."],
      ["trim_blocks / lstrip_blocks", "Whitespace control for `{% %}` lines. `trim_blocks` defaults to true in Ansible."],
    ],
  },
  {
    type: "cards",
    heading: "Useful filters in config templates",
    items: [
      { heading: "Values", points: ["`{{ port | default(8080) }}` uses a fallback when undefined.", "`{{ name | lower }}` / `| upper` change case.", "`{{ value | int }}` or `| bool` convert types.", "`{{ path | basename }}` gets the filename from a path."] },
      { heading: "Lists and data", points: ["`{{ users | join(',') }}` joins a list into one string.", "`{{ groups['webservers'] | length }}` counts hosts.", "`{{ config | to_nice_yaml }}` / `| to_nice_json` dump a dict.", "`{{ list | unique | sort }}` removes duplicates and sorts."] },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Facts must be gathered",
    text: "Expressions like `ansible_facts['default_ipv4']` only work if facts were gathered for that host. If a play uses `gather_facts: false`, or the template reads `hostvars` for a host that was not in any play yet, you get an undefined variable error. Run the play against `all` (or add a first play that only gathers facts on all hosts) before templates read other hosts' facts.",
  },
  {
    type: "practice",
    items: [
      "Create `templates/motd.j2` that prints the hostname, OS (`ansible_facts['distribution']` and version) and total memory, and deploy it to `/etc/motd`.",
      "Add a variable `http_port` and render it into an Apache vhost. Change the value and re-run with `--diff --check`.",
      "Write a template that loops over `groups['webservers']` and outputs one line per host with its IP.",
      "Use `{% if %}` to add a block only on hosts in the `dbservers` group (hint: `'dbservers' in group_names`).",
      "Add `validate: /usr/sbin/sshd -t -f %s` to an sshd_config template, introduce a typo and confirm the bad file is rejected.",
    ],
    footer: "Next, organise tasks, handlers and templates into reusable Ansible Roles.",
  },
];

export default function AnsibleTemplatesPage() {
  return <LessonTemplate course="ansible" slug="templates" blocks={blocks} />;
}
