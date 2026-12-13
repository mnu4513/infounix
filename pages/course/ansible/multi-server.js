// pages/course/ansible/multi-server.js
import React from "react";
import { FiLayers, FiShuffle, FiServer, FiDatabase, FiShield, FiRepeat } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Project goal",
    paragraphs: [
      "Real services are rarely one server. In this project a single `ansible-playbook site.yml` builds a three-tier stack: an **HAProxy load balancer** in front of two **web/app servers**, which talk to a **MariaDB database** server. Each tier is a role, each role targets an inventory group, and the plays run in dependency order: baseline first, then database, then web, then the load balancer.",
      "For this project add one more VM to the lab: `lb1` at **192.168.1.41** (Rocky 9, same `ansible` user and SSH key as the other nodes). The other hosts stay the same: `node1` 192.168.1.21 and `node2` 192.168.1.22 in `webservers`, and `db1` 192.168.1.31 in `dbservers`.",
    ],
  },
  {
    type: "table",
    heading: "Target architecture",
    columns: ["Host", "Group", "Role", "Listens on", "Accepts traffic from"],
    rows: [
      ["lb1 (192.168.1.41)", "lbservers", "HAProxy round-robin load balancer", "80/tcp", "Anyone (clients)"],
      ["node1 (192.168.1.21)", "webservers", "Apache app server", "80/tcp", "Load balancer and admins"],
      ["node2 (192.168.1.22)", "webservers", "Apache app server", "80/tcp", "Load balancer and admins"],
      ["db1 (192.168.1.31)", "dbservers", "MariaDB", "3306/tcp", "Web servers only (firewalld rich rules)"],
    ],
  },
  {
    type: "features",
    heading: "Multi-server techniques in this project",
    items: [
      { icon: FiLayers, title: "One play per tier", text: "Each play targets a group and applies one role, so the order of plays defines the order of the rollout." },
      { icon: FiServer, title: "Cross-host variables", text: "`groups['webservers']` and `hostvars[host]['ansible_host']` let the load balancer and DB learn about the web servers." },
      { icon: FiShuffle, title: "Generated LB config", text: "The HAProxy backend list is rendered from the inventory, so adding `node3` needs no template change." },
      { icon: FiRepeat, title: "Rolling updates", text: "`serial: 1` updates one web server at a time so the site stays up during changes." },
      { icon: FiShield, title: "Least-privilege firewall", text: "The database port is opened only to the web servers' IP addresses." },
      { icon: FiDatabase, title: "Facts reused", text: "Facts gathered in the first play stay in memory, so later plays use `gather_facts: false` and run faster." },
    ],
  },
  {
    type: "terminal",
    heading: "Project files",
    snippets: [
      {
        title: "Directory layout",
        content: `[ansible@control ~]$ tree multi-server
multi-server
├── ansible.cfg
├── group_vars
│   └── all.yml
├── inventory
│   └── hosts.ini
├── requirements.yml
├── roles
│   ├── common
│   │   ├── tasks/main.yml
│   │   └── templates/hosts.j2
│   ├── db
│   │   ├── handlers/main.yml
│   │   ├── tasks/main.yml
│   │   └── templates/bind-address.cnf.j2
│   ├── haproxy
│   │   ├── handlers/main.yml
│   │   ├── tasks/main.yml
│   │   └── templates/haproxy.cfg.j2
│   └── web
│       ├── tasks/main.yml
│       └── templates/index.html.j2
└── site.yml`,
      },
      {
        title: "Inventory and shared variables",
        description: "`ansible.cfg` and `requirements.yml` are the same as in the web server project (inventory path updated, `ansible.posix` collection).",
        label: "inventory/hosts.ini + group_vars/all.yml",
        content: `# inventory/hosts.ini
[lbservers]
lb1 ansible_host=192.168.1.41

[webservers]
node1 ansible_host=192.168.1.21
node2 ansible_host=192.168.1.22

[dbservers]
db1 ansible_host=192.168.1.31

# group_vars/all.yml
---
web_port: 80
db_port: 3306
db_host: "{{ hostvars[groups['dbservers'][0]]['ansible_host'] }}"
base_packages:
  - chrony
  - firewalld
  - vim-enhanced`,
      },
      {
        title: "The site playbook",
        label: "site.yml",
        content: `---
- name: Common baseline on every server
  hosts: all
  become: true
  roles:
    - common

- name: Database tier
  hosts: dbservers
  become: true
  gather_facts: false
  roles:
    - db

- name: Web tier, one server at a time
  hosts: webservers
  become: true
  gather_facts: false
  serial: 1
  max_fail_percentage: 0
  roles:
    - web

- name: Load balancer tier
  hosts: lbservers
  become: true
  gather_facts: false
  roles:
    - haproxy`,
      },
      {
        title: "common and db roles",
        label: "roles/common/* + roles/db/*",
        content: `# roles/common/tasks/main.yml
---
- name: Install base packages
  ansible.builtin.dnf:
    name: "{{ base_packages }}"
    state: present

- name: Start base services
  ansible.builtin.service:
    name: "{{ item }}"
    state: started
    enabled: true
  loop:
    - chronyd
    - firewalld

- name: Deploy /etc/hosts for all lab servers
  ansible.builtin.template:
    src: hosts.j2
    dest: /etc/hosts
    mode: "0644"

# roles/common/templates/hosts.j2
127.0.0.1   localhost localhost.localdomain
{% for host in groups['all'] | sort %}
{{ hostvars[host]['ansible_host'] }}   {{ host }}
{% endfor %}

# roles/db/tasks/main.yml
---
- name: Install MariaDB server
  ansible.builtin.dnf:
    name: mariadb-server
    state: present

- name: Listen on the private interface
  ansible.builtin.template:
    src: bind-address.cnf.j2
    dest: /etc/my.cnf.d/bind-address.cnf
    mode: "0644"
  notify: restart mariadb

- name: Start MariaDB
  ansible.builtin.service:
    name: mariadb
    state: started
    enabled: true

- name: Allow MariaDB only from web servers
  ansible.posix.firewalld:
    rich_rule: 'rule family="ipv4" source address="{{ hostvars[item].ansible_host }}" port port="{{ db_port }}" protocol="tcp" accept'
    permanent: true
    immediate: true
    state: enabled
  loop: "{{ groups['webservers'] }}"

# roles/db/templates/bind-address.cnf.j2
[mysqld]
bind-address = {{ ansible_host }}
port = {{ db_port }}

# roles/db/handlers/main.yml
---
- name: restart mariadb
  ansible.builtin.service:
    name: mariadb
    state: restarted`,
      },
      {
        title: "web role",
        description: "The web servers stand in for an application tier. The last task proves each one can reach the database through the firewall.",
        label: "roles/web/*",
        content: `# roles/web/tasks/main.yml
---
- name: Install Apache
  ansible.builtin.dnf:
    name: httpd
    state: present

- name: Deploy application page
  ansible.builtin.template:
    src: index.html.j2
    dest: /var/www/html/index.html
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

- name: Check the database port is reachable
  ansible.builtin.wait_for:
    host: "{{ db_host }}"
    port: "{{ db_port }}"
    timeout: 10

# roles/web/templates/index.html.j2
<html><body>
<h1>Served by {{ inventory_hostname }} ({{ ansible_host }})</h1>
<p>Database: {{ db_host }}:{{ db_port }}</p>
</body></html>`,
      },
      {
        title: "haproxy role",
        description: "The backend `server` lines are generated from the `webservers` group. `validate` runs `haproxy -c` so a broken config is never installed.",
        label: "roles/haproxy/*",
        content: `# roles/haproxy/tasks/main.yml
---
- name: Install HAProxy
  ansible.builtin.dnf:
    name: haproxy
    state: present

- name: Deploy haproxy.cfg
  ansible.builtin.template:
    src: haproxy.cfg.j2
    dest: /etc/haproxy/haproxy.cfg
    mode: "0644"
    validate: haproxy -c -f %s
  notify: reload haproxy

- name: Start and enable HAProxy
  ansible.builtin.service:
    name: haproxy
    state: started
    enabled: true

- name: Open HTTP in firewalld
  ansible.posix.firewalld:
    service: http
    permanent: true
    immediate: true
    state: enabled

# roles/haproxy/handlers/main.yml
---
- name: reload haproxy
  ansible.builtin.service:
    name: haproxy
    state: reloaded

# roles/haproxy/templates/haproxy.cfg.j2
# {{ ansible_managed }}
global
    log         127.0.0.1 local2
    chroot      /var/lib/haproxy
    pidfile     /var/run/haproxy.pid
    maxconn     4000
    user        haproxy
    group       haproxy
    daemon

defaults
    mode            http
    log             global
    option          httplog
    option          forwardfor
    timeout connect 5s
    timeout client  30s
    timeout server  30s

frontend web_front
    bind *:80
    default_backend web_back

backend web_back
    balance roundrobin
    option httpchk GET /
{% for host in groups['webservers'] %}
    server {{ host }} {{ hostvars[host]['ansible_host'] }}:{{ web_port }} check
{% endfor %}`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Run the whole stack",
    snippets: [
      {
        title: "First run",
        description: "Notice the web tier play header printed twice: with `serial: 1` each web server is a separate batch.",
        content: `[ansible@control multi-server]$ ansible-playbook site.yml

PLAY [Common baseline on every server] *****************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]
ok: [lb1]
ok: [db1]
ok: [node2]

TASK [common : Install base packages] ******************************************
changed: [node2]
changed: [node1]
changed: [db1]
changed: [lb1]

TASK [common : Start base services] ********************************************
ok: [node1] => (item=chronyd)
ok: [node2] => (item=chronyd)
ok: [db1] => (item=chronyd)
ok: [lb1] => (item=chronyd)
ok: [node1] => (item=firewalld)
ok: [node2] => (item=firewalld)
ok: [db1] => (item=firewalld)
ok: [lb1] => (item=firewalld)

TASK [common : Deploy /etc/hosts for all lab servers] **************************
changed: [node1]
changed: [node2]
changed: [db1]
changed: [lb1]

PLAY [Database tier] ***********************************************************

TASK [db : Install MariaDB server] *********************************************
changed: [db1]

TASK [db : Listen on the private interface] ************************************
changed: [db1]

TASK [db : Start MariaDB] ******************************************************
changed: [db1]

TASK [db : Allow MariaDB only from web servers] ********************************
changed: [db1] => (item=node1)
changed: [db1] => (item=node2)

RUNNING HANDLER [db : restart mariadb] *****************************************
changed: [db1]

PLAY [Web tier, one server at a time] ******************************************

TASK [web : Install Apache] ****************************************************
changed: [node1]

TASK [web : Deploy application page] *******************************************
changed: [node1]

TASK [web : Start and enable Apache] *******************************************
changed: [node1]

TASK [web : Open HTTP in firewalld] ********************************************
changed: [node1]

TASK [web : Check the database port is reachable] ******************************
ok: [node1]

PLAY [Web tier, one server at a time] ******************************************

TASK [web : Install Apache] ****************************************************
changed: [node2]

TASK [web : Deploy application page] *******************************************
changed: [node2]

TASK [web : Start and enable Apache] *******************************************
changed: [node2]

TASK [web : Open HTTP in firewalld] ********************************************
changed: [node2]

TASK [web : Check the database port is reachable] ******************************
ok: [node2]

PLAY [Load balancer tier] ******************************************************

TASK [haproxy : Install HAProxy] ***********************************************
changed: [lb1]

TASK [haproxy : Deploy haproxy.cfg] ********************************************
changed: [lb1]

TASK [haproxy : Start and enable HAProxy] **************************************
changed: [lb1]

TASK [haproxy : Open HTTP in firewalld] ****************************************
changed: [lb1]

RUNNING HANDLER [haproxy : reload haproxy] *************************************
changed: [lb1]

PLAY RECAP *********************************************************************
db1                        : ok=9    changed=7    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
lb1                        : ok=9    changed=7    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node1                      : ok=9    changed=6    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=9    changed=6    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Check the rendered HAProxy backend",
        content: `[ansible@control multi-server]$ ansible lb1 -b -m ansible.builtin.command -a "sed -n '/^backend/,\\$p' /etc/haproxy/haproxy.cfg"
lb1 | CHANGED | rc=0 >>
backend web_back
    balance roundrobin
    option httpchk GET /
    server node1 192.168.1.21:80 check
    server node2 192.168.1.22:80 check`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Verify from the control node",
    snippets: [
      {
        title: "Round-robin through the load balancer",
        description: "Each request to `lb1` goes to the next web server in turn.",
        content: `[ansible@control multi-server]$ for i in 1 2 3 4; do curl -s http://192.168.1.41/ | grep h1; done
<h1>Served by node1 (192.168.1.21)</h1>
<h1>Served by node2 (192.168.1.22)</h1>
<h1>Served by node1 (192.168.1.21)</h1>
<h1>Served by node2 (192.168.1.22)</h1>`,
      },
      {
        title: "Fail one web server and watch HAProxy route around it",
        description: "The `check` option health-checks each backend every 2 seconds and removes it after 3 failures.",
        content: `[ansible@control multi-server]$ ansible node1 -b -m ansible.builtin.service -a "name=httpd state=stopped" | head -4
node1 | CHANGED => {
    "changed": true,
    "name": "httpd",
    "state": "stopped",
[ansible@control multi-server]$ for i in 1 2 3; do curl -s http://192.168.1.41/ | grep h1; done
<h1>Served by node2 (192.168.1.22)</h1>
<h1>Served by node2 (192.168.1.22)</h1>
<h1>Served by node2 (192.168.1.22)</h1>
[ansible@control multi-server]$ ansible-playbook site.yml --limit node1 | tail -3

PLAY RECAP *********************************************************************
node1                      : ok=9    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
      {
        title: "Prove the database firewall rule",
        description: "Web servers can reach port 3306 on `db1`; the load balancer cannot.",
        content: `[ansible@control multi-server]$ ansible webservers,lbservers -m ansible.builtin.wait_for -a "host=192.168.1.31 port=3306 timeout=3" -o
node1 | SUCCESS => {"changed": false,"elapsed": 0,"match_groupdict": {},"match_groups": [],"path": null,"port": 3306,"search_regex": null,"state": "started"}
node2 | SUCCESS => {"changed": false,"elapsed": 0,"match_groupdict": {},"match_groups": [],"path": null,"port": 3306,"search_regex": null,"state": "started"}
lb1 | FAILED! => {"changed": false,"elapsed": 3,"msg": "Timeout when waiting for 192.168.1.31:3306"}`,
      },
      {
        title: "Second run: idempotent across all tiers",
        content: `[ansible@control multi-server]$ ansible-playbook site.yml | tail -6

PLAY RECAP *********************************************************************
db1                        : ok=8    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
lb1                        : ok=8    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node1                      : ok=9    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=9    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
    ],
  },
  {
    type: "cards",
    heading: "Taking it further",
    items: [
      { heading: "Zero-downtime rolling updates", points: ["Add `pre_tasks` in the web play that disable the node in HAProxy with `community.general.haproxy` and `delegate_to: lb1`.", "Re-enable it in `post_tasks` after a `uri` health check passes.", "Keep `serial: 1` (or a percentage like `serial: \"30%\"`) for larger fleets."] },
      { heading: "Hardening and scale", points: ["Store DB passwords in an Ansible Vault file under `group_vars/dbservers/`.", "Restrict web servers' port 80 to the load balancer's IP with a rich rule.", "Add `node3` to `[webservers]` and rerun: the HAProxy config updates itself.", "Replace the static inventory with a dynamic inventory plugin in the cloud."] },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "SELinux and HAProxy backends",
    text: "On RHEL/Rocky 9, HAProxy may connect to backends on standard HTTP ports. If your app servers listen on a non-standard port, HAProxy connections are blocked by SELinux. Allow it with `ansible.posix.seboolean` (`name: haproxy_connect_any`, `state: true`, `persistent: true`) or label the port with `community.general.seport`.",
  },
  {
    type: "practice",
    items: [
      "Create `lb1`, build the project and run `site.yml` until the second run reports `changed=0` everywhere.",
      "Loop `curl` against `lb1` and confirm traffic alternates between `node1` and `node2`.",
      "Stop `httpd` on one node, confirm HAProxy only uses the other, then fix it by rerunning the playbook with `--limit`.",
      "Prove with `wait_for` that only the web servers can reach `db1` on port 3306.",
      "Add a third web server to the inventory and check that the HAProxy backend list updates on the next run.",
    ],
    footer: "Next, review everything you learned with Ansible Interview Preparation.",
  },
];

export default function AnsibleMultiServerPage() {
  return <LessonTemplate course="ansible" slug="multi-server" blocks={blocks} />;
}
