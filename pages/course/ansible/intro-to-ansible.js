// pages/course/ansible/intro-to-ansible.js
import React from "react";
import { FiServer, FiTerminal, FiCode, FiRefreshCw, FiLayers, FiShield } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is Ansible?",
    paragraphs: [
      "**Ansible** is an open source automation tool for configuring servers, installing software, deploying applications and running the same change on many machines at once. You describe the result you want in plain YAML files, and Ansible connects to each server and makes it match.",
      "Ansible is **agentless**. Nothing has to be installed or kept running on the servers you manage. It logs in over **SSH** (the same way you do), copies a small Python module to the server, runs it, collects the result as JSON and removes the module again. The only requirements on a managed Linux node are SSH access and Python 3.",
      "The project is maintained by Red Hat. The engine is called `ansible-core` and provides the `ansible`, `ansible-playbook`, `ansible-doc`, `ansible-galaxy` and `ansible-vault` commands. The larger `ansible` package adds many community collections on top of the core.",
    ],
  },
  {
    type: "features",
    heading: "Core ideas",
    items: [
      { icon: FiServer, title: "Agentless", text: "No daemon on managed nodes. Ansible uses SSH and Python that RHEL already ships with, so there is nothing to patch or monitor on each server." },
      { icon: FiCode, title: "Declarative YAML", text: "Playbooks describe the desired state, for example \"`httpd` is installed and running\", rather than the shell commands to get there." },
      { icon: FiRefreshCw, title: "Idempotent", text: "Running the same playbook twice is safe. If a server is already in the desired state, Ansible reports `ok` and changes nothing." },
      { icon: FiTerminal, title: "Push model", text: "You run Ansible from the control node when you choose. Servers do not poll a master for changes." },
      { icon: FiLayers, title: "Modules", text: "Each task calls a module such as `ansible.builtin.dnf` or `ansible.builtin.copy`. Thousands are available in collections." },
      { icon: FiShield, title: "Uses existing security", text: "Authentication is plain SSH keys and privilege escalation is plain `sudo`. No extra PKI or certificates to manage." },
    ],
  },
  {
    type: "table",
    heading: "Ansible vocabulary",
    columns: ["Term", "Meaning"],
    rows: [
      ["Control node", "The machine where Ansible is installed and where you run commands. In our lab this is `control`."],
      ["Managed node", "A server that Ansible configures. In our lab: `node1`, `node2` and `db1`."],
      ["Inventory", "A file that lists managed nodes and puts them into groups such as `webservers` and `dbservers`."],
      ["Module", "A unit of work, for example install a package, copy a file or start a service."],
      ["Task", "One call to a module with its arguments."],
      ["Play", "A set of tasks run against a group of hosts."],
      ["Playbook", "A YAML file containing one or more plays."],
      ["Role / Collection", "Ways to package and reuse playbook content and modules."],
    ],
  },
  {
    type: "steps",
    heading: "What happens when Ansible runs a task",
    items: [
      { title: "Read the inventory", text: "Ansible works out which hosts match the pattern you gave, for example `webservers`." },
      { title: "Connect over SSH", text: "It opens SSH connections to several hosts in parallel (5 by default, controlled by `forks`)." },
      { title: "Copy and run the module", text: "The module code is sent to a temporary directory under `~/.ansible/tmp` on the node and executed with Python." },
      { title: "Return JSON", text: "The module reports whether it changed anything, plus any data, and Ansible removes the temporary files." },
      { title: "Show the result", text: "You see `ok`, `changed`, `failed` or `unreachable` for each host." },
    ],
  },
  {
    type: "terminal",
    heading: "A first look",
    text: "These examples run on the lab control node. The next lessons show how to set it up; here the goal is just to see what Ansible looks like.",
    snippets: [
      {
        title: "Check the installed version",
        description: "`ansible --version` shows the core version, the config file in use and the Python interpreter.",
        content: `[ansible@control ~]$ ansible --version
ansible [core 2.16.3]
  config file = /home/ansible/ansible.cfg
  configured module search path = ['/home/ansible/.ansible/plugins/modules', '/usr/share/ansible/plugins/modules']
  ansible python module location = /usr/lib/python3.12/site-packages/ansible
  ansible collection location = /home/ansible/.ansible/collections:/usr/share/ansible/collections
  executable location = /usr/bin/ansible
  python version = 3.12.1 (main, Feb 21 2024, 00:00:00) [GCC 11.4.1 20231218 (Red Hat 11.4.1-3)] (/usr/bin/python3.12)
  jinja version = 3.1.2
  libyaml = True`,
      },
      {
        title: "Ping every managed node",
        description: "The `ping` module is not ICMP ping. It logs in over SSH and checks that Python works, then replies `pong`.",
        content: `[ansible@control ~]$ ansible all -m ansible.builtin.ping
node1 | SUCCESS => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/bin/python3"
    },
    "changed": false,
    "ping": "pong"
}
node2 | SUCCESS => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/bin/python3"
    },
    "changed": false,
    "ping": "pong"
}
db1 | SUCCESS => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/bin/python3"
    },
    "changed": false,
    "ping": "pong"
}`,
      },
      {
        title: "Run one command on a group",
        description: "An ad-hoc command against the `webservers` group. `-o` prints one line per host.",
        content: `[ansible@control ~]$ ansible webservers -m ansible.builtin.command -a "uptime" -o
node1 | CHANGED | rc=0 | (stdout)  10:14:22 up 3 days,  2:11,  1 user,  load average: 0.00, 0.01, 0.00
node2 | CHANGED | rc=0 | (stdout)  10:14:22 up 3 days,  2:09,  1 user,  load average: 0.03, 0.02, 0.00`,
      },
      {
        title: "A tiny playbook",
        description: "This playbook makes sure Apache is installed and running on the web servers.",
        label: "web.yml",
        content: `---
- name: Make sure Apache is running
  hosts: webservers
  become: true
  tasks:
    - name: Install httpd
      ansible.builtin.dnf:
        name: httpd
        state: present

    - name: Start and enable httpd
      ansible.builtin.service:
        name: httpd
        state: started
        enabled: true`,
      },
      {
        title: "Run it twice to see idempotency",
        description: "The first run makes changes. The second run finds nothing to do and reports `changed=0`.",
        content: `[ansible@control ~]$ ansible-playbook web.yml

PLAY [Make sure Apache is running] *********************************************

TASK [Gathering Facts] *********************************************************
ok: [node1]
ok: [node2]

TASK [Install httpd] ***********************************************************
changed: [node1]
changed: [node2]

TASK [Start and enable httpd] **************************************************
changed: [node1]
changed: [node2]

PLAY RECAP *********************************************************************
node1                      : ok=3    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=3    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0

[ansible@control ~]$ ansible-playbook web.yml
...
PLAY RECAP *********************************************************************
node1                      : ok=3    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=3    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0`,
      },
    ],
  },
  {
    type: "table",
    heading: "Ansible compared with Puppet and Chef",
    columns: ["Point", "Ansible", "Puppet / Chef"],
    rows: [
      ["Agent", "None. Uses SSH (or WinRM for Windows).", "An agent runs on every node and checks in with a server."],
      ["Language", "YAML playbooks with Jinja2 templating.", "Puppet DSL / Ruby-based Chef recipes."],
      ["Model", "Push: you run it when you want.", "Mostly pull: agents fetch config on a schedule (often every 30 minutes)."],
      ["Setup", "Install one package on the control node.", "Master server, certificates and agents to install and maintain."],
      ["Learning curve", "Low. Readable by admins who know the shell.", "Higher. You need to learn the DSL and the server architecture."],
      ["Drift correction", "Only when you run it (or schedule it, for example with AAP or cron).", "Continuous, because agents re-apply config regularly."],
    ],
  },
  {
    type: "cards",
    heading: "Real world use cases",
    items: [
      { heading: "Server configuration", points: ["Install a standard set of packages on every new server.", "Push `/etc/chrony.conf`, `/etc/motd` and sudo rules.", "Create admin users and their SSH keys.", "Apply SSH and firewall hardening."] },
      { heading: "Daily operations", points: ["Patch all servers with `dnf update`, a few at a time.", "Restart a service across a whole group.", "Collect disk, memory or version information.", "Rotate passwords or certificates."] },
      { heading: "Application deployment", points: ["Copy a new release, update config, restart the service.", "Roll out to one server first, then the rest.", "Template config files per environment."] },
      { heading: "Provisioning and cloud", points: ["Create VMs and cloud instances with cloud collections.", "Configure network devices from Cisco, Juniper and others.", "Build an environment end to end from one playbook."] },
    ],
  },
  {
    type: "callout",
    tone: "info",
    title: "ansible-core vs Ansible Automation Platform",
    text: "`ansible-core` is the free command line engine you will use in this course. **Red Hat Ansible Automation Platform (AAP)** is a paid product that adds a web UI, scheduling, role-based access and logging on top of it. The playbooks are the same in both.",
  },
  {
    type: "practice",
    items: [
      "Write down the hostnames and IPs of the machines you will use as control and managed nodes.",
      "On a RHEL or Rocky system, run `python3 --version` and `systemctl status sshd` to confirm the two things a managed node needs.",
      "Read the `web.yml` playbook above and explain in your own words what each task does.",
      "List three repetitive tasks from your own work that you would like to automate with Ansible.",
    ],
    footer: "Next, build the practice lab in Ansible Lab Setup.",
  },
];

export default function AnsibleIntroPage() {
  return <LessonTemplate course="ansible" slug="intro-to-ansible" blocks={blocks} />;
}
