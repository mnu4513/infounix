// pages/course/ansible/static-inventory.js
import React from "react";
import { FiList, FiLayers, FiSettings, FiGrid } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is an inventory?",
    paragraphs: [
      "The **inventory** tells Ansible which hosts exist, how to reach them and how they are grouped. Every `ansible` and `ansible-playbook` command needs one. A **static inventory** is a plain text file you write and maintain by hand, in either INI or YAML format.",
      "Groups are what make an inventory useful. Instead of listing servers in every command, you target a group such as `webservers` or `dbservers`. A host can belong to several groups, and groups can contain other groups.",
    ],
  },
  {
    type: "features",
    heading: "Inventory building blocks",
    items: [
      { icon: FiList, title: "Hosts", text: "A hostname or IP. Use `ansible_host` to give a host a friendly name while connecting to an IP." },
      { icon: FiLayers, title: "Groups", text: "A `[name]` section in INI. Two groups always exist: `all` (every host) and `ungrouped` (hosts in no other group)." },
      { icon: FiGrid, title: "Child groups", text: "A `[name:children]` section builds a group out of other groups, for example `production` containing `webservers` and `dbservers`." },
      { icon: FiSettings, title: "Variables", text: "Connection settings and your own values can be set per host or per group, inline or in `host_vars/` and `group_vars/` directories." },
    ],
  },
  {
    type: "terminal",
    heading: "Writing inventories",
    snippets: [
      {
        title: "A grouped INI inventory for the lab",
        description: "`ansible_host` lets Ansible connect by IP even if the name is not in DNS. The `[production:children]` group contains both server groups.",
        label: "inventory",
        content: `[webservers]
node1 ansible_host=192.168.1.21
node2 ansible_host=192.168.1.22

[dbservers]
db1 ansible_host=192.168.1.31

[production:children]
webservers
dbservers

[webservers:vars]
http_port=80

[all:vars]
ansible_user=ansible`,
      },
      {
        title: "The same inventory in YAML",
        description: "YAML inventories are easier to read once you have nested groups and many variables. Hosts are dictionary keys, so they end with a colon.",
        label: "inventory.yml",
        content: `all:
  vars:
    ansible_user: ansible
  children:
    webservers:
      hosts:
        node1:
          ansible_host: 192.168.1.21
        node2:
          ansible_host: 192.168.1.22
      vars:
        http_port: 80
    dbservers:
      hosts:
        db1:
          ansible_host: 192.168.1.31
    production:
      children:
        webservers:
        dbservers:`,
      },
      {
        title: "View the group tree",
        description: "`ansible-inventory --graph` shows how Ansible understood your file. Use `-i` to point at a specific inventory.",
        content: `[ansible@control ~]$ ansible-inventory -i inventory --graph
@all:
  |--@ungrouped:
  |--@production:
  |  |--@webservers:
  |  |  |--node1
  |  |  |--node2
  |  |--@dbservers:
  |  |  |--db1`,
      },
      {
        title: "List hosts matched by a pattern",
        description: "`--list-hosts` shows which hosts a command would touch, without connecting to them. Patterns support union (`:`), intersection (`:&`) and exclusion (`:!`).",
        content: `[ansible@control ~]$ ansible webservers --list-hosts
  hosts (2):
    node1
    node2
[ansible@control ~]$ ansible 'production:!dbservers' --list-hosts
  hosts (2):
    node1
    node2
[ansible@control ~]$ ansible 'node*' --list-hosts
  hosts (2):
    node1
    node2`,
      },
      {
        title: "Move variables into group_vars and host_vars",
        description: "Ansible automatically loads files named after a group or host from directories next to the inventory. This keeps the inventory file short.",
        content: `[ansible@control ~]$ tree
.
├── ansible.cfg
├── inventory
├── group_vars
│   ├── all.yml
│   └── webservers.yml
└── host_vars
    └── db1.yml
[ansible@control ~]$ cat group_vars/webservers.yml
---
http_port: 80
doc_root: /var/www/html
[ansible@control ~]$ cat host_vars/db1.yml
---
ansible_host: 192.168.1.31
db_port: 5432`,
      },
      {
        title: "Check the variables a host ends up with",
        description: "`ansible-inventory --host` merges inventory, `group_vars` and `host_vars` and prints the result for one host.",
        content: `[ansible@control ~]$ ansible-inventory --host node1
{
    "ansible_host": "192.168.1.21",
    "ansible_user": "ansible",
    "doc_root": "/var/www/html",
    "http_port": 80
}`,
      },
    ],
  },
  {
    type: "table",
    heading: "Useful connection variables",
    text: "These special variables control how Ansible connects to a host. Set them in the inventory or in `host_vars` / `group_vars`.",
    columns: ["Variable", "Purpose"],
    rows: [
      ["ansible_host", "Real address to connect to, when it differs from the inventory name."],
      ["ansible_port", "SSH port, if not 22."],
      ["ansible_user", "Remote user to log in as."],
      ["ansible_ssh_private_key_file", "Private key to use for this host or group."],
      ["ansible_become", "Set to `true` to use sudo by default for this host."],
      ["ansible_python_interpreter", "Path to Python on the node, for example `/usr/bin/python3`."],
      ["ansible_connection", "Connection type: `ssh` (default), `local`, `winrm` and others."],
    ],
  },
  {
    type: "cards",
    heading: "Production style layout",
    text: "Larger teams keep a separate inventory per environment, so a command aimed at staging can never touch production by accident.",
    items: [
      { heading: "Directory structure", points: ["`inventories/production/hosts`", "`inventories/production/group_vars/`", "`inventories/staging/hosts`", "`inventories/staging/group_vars/`"] },
      { heading: "Good habits", points: ["Group by role (`webservers`) and by location or environment (`dc1`, `prod`).", "Use ranges like `web[01:20].example.com` for numbered hosts.", "Keep secrets out of inventory; use Ansible Vault.", "Store the inventory in Git with the playbooks."] },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Host ranges",
    text: "`node[1:2]` in an INI inventory expands to `node1` and `node2`. Leading zeros are kept, so `web[01:10]` gives `web01` to `web10`. Letters work too: `db-[a:c]`.",
  },
  {
    type: "practice",
    items: [
      "Write the lab inventory in INI format with `webservers`, `dbservers` and a `production` parent group.",
      "Convert it to YAML and confirm both give the same output from `ansible-inventory --graph`.",
      "Move `http_port` into `group_vars/webservers.yml` and check it with `ansible-inventory --host node2`.",
      "Use `--list-hosts` to show all hosts in `production` except `node2`.",
      "Add a host to the file without any group and find it under `@ungrouped` in the graph.",
    ],
    footer: "Next, learn the modules you will use most in Ansible Modules.",
  },
];

export default function AnsibleStaticInventoryPage() {
  return <LessonTemplate course="ansible" slug="static-inventory" blocks={blocks} />;
}
