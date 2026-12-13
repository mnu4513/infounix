// pages/course/ansible/webserver-project.js
import React from "react";
import { FiTarget, FiPackage, FiSettings, FiShield, FiCheckCircle, FiGlobe } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Project goal",
    paragraphs: [
      "In this project you deploy Apache (`httpd`) to both web servers, `node1` (192.168.1.21) and `node2` (192.168.1.22), using everything from the previous lessons: an inventory with group variables, a role, Jinja2 templates, handlers, a firewall rule and a health check. At the end, browsing to either server from the control node shows a page generated for that host.",
      "The playbook must be **idempotent**: the first run configures everything, and a second run must report `changed=0`. That is how you know the automation describes the desired state rather than just running commands.",
    ],
  },
  {
    type: "steps",
    heading: "What the automation does",
    items: [
      { title: "Install", text: "Install the `httpd` package with `ansible.builtin.dnf`." },
      { title: "Configure", text: "Create a document root and deploy a virtual host from a Jinja2 template, then check syntax with `httpd -t`." },
      { title: "Content", text: "Render an `index.html` that shows the host name, IP address and OS of each server." },
      { title: "Service", text: "Start and enable `httpd`; reload it through a handler only when config changes." },
      { title: "Firewall", text: "Open the `http` service permanently and immediately in firewalld with `ansible.posix.firewalld`." },
      { title: "Verify", text: "Flush handlers and call the site with `ansible.builtin.uri` before the play ends, then test with `curl` from `control`." },
    ],
  },
  {
    type: "terminal",
    heading: "Project files",
    snippets: [
      {
        title: "Directory layout",
        content: `[ansible@control ~]$ tree webserver-project
webserver-project
├── ansible.cfg
├── group_vars
│   └── webservers.yml
├── inventory
│   └── hosts.ini
├── requirements.yml
├── roles
│   └── apache
│       ├── defaults
│       │   └── main.yml
│       ├── handlers
│       │   └── main.yml
│       ├── tasks
│       │   └── main.yml
│       └── templates
│           ├── index.html.j2
│           └── vhost.conf.j2
└── site.yml

8 directories, 10 files`,
      },
      {
        title: "ansible.cfg, inventory and requirements",
        label: "ansible.cfg + inventory/hosts.ini + requirements.yml",
        content: `# ansible.cfg
[defaults]
inventory         = ./inventory/hosts.ini
remote_user       = ansible
roles_path        = ./roles
host_key_checking = False
forks             = 10

[privilege_escalation]
become        = True
become_method = sudo
become_user   = root

# inventory/hosts.ini
[webservers]
node1 ansible_host=192.168.1.21
node2 ansible_host=192.168.1.22

[dbservers]
db1 ansible_host=192.168.1.31

# requirements.yml
---
collections:
  - name: ansible.posix`,
      },
      {
        title: "Group variables and role defaults",
        description: "Defaults are safe fallbacks inside the role; `group_vars` sets the real values for this project.",
        label: "group_vars/webservers.yml + roles/apache/defaults/main.yml",
        content: `# group_vars/webservers.yml
---
apache_site_name: infounix
apache_server_admin: webmaster@infounix.lab
apache_doc_root: /var/www/infounix

# roles/apache/defaults/main.yml
---
apache_port: 80
apache_site_name: default
apache_server_admin: root@localhost
apache_doc_root: /var/www/html`,
      },
      {
        title: "Role tasks",
        label: "roles/apache/tasks/main.yml",
        content: `---
- name: Install Apache
  ansible.builtin.dnf:
    name: httpd
    state: present

- name: Create document root
  ansible.builtin.file:
    path: "{{ apache_doc_root }}"
    state: directory
    owner: root
    group: root
    mode: "0755"

- name: Deploy virtual host
  ansible.builtin.template:
    src: vhost.conf.j2
    dest: "/etc/httpd/conf.d/{{ apache_site_name }}.conf"
    owner: root
    group: root
    mode: "0644"
  notify: reload httpd

- name: Check Apache configuration syntax
  ansible.builtin.command: /usr/sbin/httpd -t
  changed_when: false

- name: Deploy home page
  ansible.builtin.template:
    src: index.html.j2
    dest: "{{ apache_doc_root }}/index.html"
    owner: root
    group: root
    mode: "0644"

- name: Start and enable Apache
  ansible.builtin.service:
    name: httpd
    state: started
    enabled: true

- name: Open HTTP in firewalld
  ansible.posix.firewalld:
    service: http
    permanent: true
    immediate: true
    state: enabled

- name: Apply pending config changes now
  ansible.builtin.meta: flush_handlers

- name: Verify the site responds locally
  ansible.builtin.uri:
    url: "http://localhost:{{ apache_port }}/"
    return_content: true
  register: page
  failed_when: inventory_hostname not in page.content`,
      },
      {
        title: "Handler and templates",
        label: "roles/apache/handlers/main.yml + templates/*.j2",
        content: `# roles/apache/handlers/main.yml
---
- name: reload httpd
  ansible.builtin.service:
    name: httpd
    state: reloaded

# roles/apache/templates/vhost.conf.j2
# {{ ansible_managed }}
<VirtualHost *:{{ apache_port }}>
    ServerName {{ inventory_hostname }}
    ServerAdmin {{ apache_server_admin }}
    DocumentRoot {{ apache_doc_root }}

    <Directory "{{ apache_doc_root }}">
        Options -Indexes +FollowSymLinks
        AllowOverride None
        Require all granted
    </Directory>

    ErrorLog /var/log/httpd/{{ apache_site_name }}_error.log
    CustomLog /var/log/httpd/{{ apache_site_name }}_access.log combined
</VirtualHost>

# roles/apache/templates/index.html.j2
<!DOCTYPE html>
<html>
  <head><title>{{ apache_site_name }} on {{ inventory_hostname }}</title></head>
  <body>
    <h1>Welcome to {{ apache_site_name }}</h1>
    <p>Served by {{ inventory_hostname }} ({{ ansible_facts['default_ipv4']['address'] }})</p>
    <p>OS: {{ ansible_facts['distribution'] }} {{ ansible_facts['distribution_version'] }}</p>
    <p>Deployed by Ansible</p>
  </body>
</html>`,
      },
      {
        title: "The site playbook",
        label: "site.yml",
        content: `---
- name: Deploy Apache web servers
  hosts: webservers
  roles:
    - apache`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Run and verify",
    snippets: [
      {
        title: "Install the collection and check syntax",
        content: `[ansible@control webserver-project]$ ansible-galaxy collection install -r requirements.yml
Starting galaxy collection install process
Process install dependency map
Starting collection install process
Installing 'ansible.posix:1.6.2' to '/home/ansible/.ansible/collections/ansible_collections/ansible/posix'
ansible.posix:1.6.2 was installed successfully
[ansible@control webserver-project]$ ansible-playbook site.yml --syntax-check

playbook: site.yml
[ansible@control webserver-project]$ ansible webservers -m ansible.builtin.ping -o
node1 | SUCCESS => {"ansible_facts": {"discovered_interpreter_python": "/usr/bin/python3"},"changed": false,"ping": "pong"}
node2 | SUCCESS => {"ansible_facts": {"discovered_interpreter_python": "/usr/bin/python3"},"changed": false,"ping": "pong"}`,
      },
      {
        title: "First run",
        content: `[ansible@control webserver-project]$ ansible-playbook site.yml

PLAY [Deploy Apache web servers] ***********************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]
ok: [node2]

TASK [apache : Install Apache] *************************************************
changed: [node2]
changed: [node1]

TASK [apache : Create document root] *******************************************
changed: [node1]
changed: [node2]

TASK [apache : Deploy virtual host] ********************************************
changed: [node1]
changed: [node2]

TASK [apache : Check Apache configuration syntax] ******************************
ok: [node1]
ok: [node2]

TASK [apache : Deploy home page] ***********************************************
changed: [node1]
changed: [node2]

TASK [apache : Start and enable Apache] ****************************************
changed: [node1]
changed: [node2]

TASK [apache : Open HTTP in firewalld] *****************************************
changed: [node1]
changed: [node2]

RUNNING HANDLER [apache : reload httpd] ****************************************
changed: [node1]
changed: [node2]

TASK [apache : Verify the site responds locally] *******************************
ok: [node1]
ok: [node2]

PLAY RECAP *********************************************************************
node1                      : ok=10   changed=7    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=10   changed=7    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Second run proves idempotency",
        description: "Nothing changed, so no handler ran and every task is `ok`.",
        content: `[ansible@control webserver-project]$ ansible-playbook site.yml | tail -4

PLAY RECAP *********************************************************************
node1                      : ok=9    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=9    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Test from the control node",
        description: "This request crosses the network and the firewall, which the in-play `uri` check (run on the node itself) does not.",
        content: `[ansible@control webserver-project]$ curl -s http://192.168.1.21/
<!DOCTYPE html>
<html>
  <head><title>infounix on node1</title></head>
  <body>
    <h1>Welcome to infounix</h1>
    <p>Served by node1 (192.168.1.21)</p>
    <p>OS: Rocky 9.5</p>
    <p>Deployed by Ansible</p>
  </body>
</html>
[ansible@control webserver-project]$ curl -sI http://192.168.1.22/ | head -3
HTTP/1.1 200 OK
Date: Sun, 13 Dec 2026 06:14:52 GMT
Server: Apache/2.4.62 (Rocky Linux)`,
      },
      {
        title: "Check service and firewall state with ad-hoc commands",
        content: `[ansible@control webserver-project]$ ansible webservers -m ansible.builtin.command -a "systemctl is-enabled httpd" -o
node1 | CHANGED | rc=0 | (stdout) enabled
node2 | CHANGED | rc=0 | (stdout) enabled
[ansible@control webserver-project]$ ansible webservers -m ansible.builtin.command -a "firewall-cmd --list-services" -o
node1 | CHANGED | rc=0 | (stdout) cockpit dhcpv6-client http ssh
node2 | CHANGED | rc=0 | (stdout) cockpit dhcpv6-client http ssh`,
      },
    ],
  },
  {
    type: "features",
    heading: "Production practices used here",
    items: [
      { icon: FiPackage, title: "Role-based", text: "All Apache logic lives in one `apache` role that can be reused in other projects." },
      { icon: FiSettings, title: "Variables, not hard-coding", text: "Site name, paths and admin email come from `group_vars`, with safe role defaults." },
      { icon: FiShield, title: "Firewall managed in code", text: "The port is opened by Ansible, not by hand, so rebuilt servers come up correctly." },
      { icon: FiTarget, title: "Reload, not restart", text: "Config changes trigger a `reloaded` handler, which keeps existing connections alive." },
      { icon: FiCheckCircle, title: "Built-in verification", text: "A syntax check and an HTTP check fail the run if Apache is broken." },
      { icon: FiGlobe, title: "Idempotent", text: "A second run changes nothing, so the playbook is safe to schedule regularly to fix drift." },
    ],
  },
  {
    type: "table",
    heading: "Troubleshooting",
    columns: ["Symptom", "Likely cause and fix"],
    rows: [
      ["couldn't resolve module/action 'ansible.posix.firewalld'", "Collection not installed. Run `ansible-galaxy collection install -r requirements.yml`."],
      ["Check Apache configuration syntax fails", "Template error in `vhost.conf.j2`. Run `httpd -t` on the node to see the line number."],
      ["curl from control times out", "Firewall rule missing or firewalld not running: `firewall-cmd --list-services` on the node."],
      ["403 Forbidden", "Missing `Require all granted` or wrong SELinux label. Check with `ls -Zd /var/www/infounix`; restore with `restorecon -Rv`."],
      ["Missing sudo password", "Passwordless sudo is not set up for `ansible`. Fix sudoers or run with `--ask-become-pass`."],
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Using a non-standard port or document root",
    text: "SELinux only allows Apache to bind to labelled ports and read labelled content. If you change `apache_port` to e.g. 8080 you also need `community.general.seport` (port type `http_port_t`) and to open that port in firewalld. Content under `/var/www` is labelled correctly by default; other paths need `community.general.sefcontext` plus `restorecon`.",
  },
  {
    type: "practice",
    items: [
      "Build the project exactly as shown and run it until the second run reports `changed=0`.",
      "Change `apache_server_admin` in `group_vars` and confirm only the vhost task and the handler report changed on the next run.",
      "Break `vhost.conf.j2` on purpose and see the syntax-check task stop the run before Apache reloads.",
      "Add `mod_ssl` to the role and open the `https` service in firewalld.",
      "Run with `--check --diff` after editing `index.html.j2` to preview the change without applying it.",
    ],
    footer: "Next, extend this into a load-balanced setup in Multi Server Automation.",
  },
];

export default function AnsibleWebserverProjectPage() {
  return <LessonTemplate course="ansible" slug="webserver-project" blocks={blocks} />;
}
