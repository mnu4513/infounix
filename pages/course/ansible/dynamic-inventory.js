// pages/course/ansible/dynamic-inventory.js
import React from "react";
import { FiCloud, FiCode, FiRefreshCw, FiGrid, FiDatabase, FiFolder } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Static vs dynamic inventory",
    paragraphs: [
      "A static inventory is a file you edit by hand. That works for a fixed lab like `node1`, `node2` and `db1`, but not for cloud environments where instances are created and destroyed by auto scaling, Terraform or other teams. A hand-written list goes out of date within hours.",
      "A **dynamic inventory** asks a source of truth (AWS, Azure, GCP, VMware, a CMDB, a database) for the current list of hosts **every time Ansible runs**. Groups and host variables are built from tags, regions and other metadata, so a new instance tagged `Role=web` is automatically part of the web group on the next run.",
      "Ansible supports two kinds: **inventory plugins** (the modern, recommended way, configured with a YAML file) and **inventory scripts** (any executable that prints JSON). Both are passed with `-i` like a normal inventory.",
    ],
  },
  {
    type: "features",
    heading: "Key ideas",
    items: [
      { icon: FiCloud, title: "Inventory plugins", text: "Ship in collections, e.g. `amazon.aws.aws_ec2`, `azure.azcollection.azure_rm`, `google.cloud.gcp_compute`. Configured by a YAML file starting with `plugin:`." },
      { icon: FiCode, title: "Script inventories", text: "Any executable that prints JSON for `--list` (and optionally `--host <name>`). Good for in-house CMDBs." },
      { icon: FiGrid, title: "Generated groups", text: "`keyed_groups` and `groups` turn tags and attributes into Ansible groups such as `role_web` or `env_prod`." },
      { icon: FiRefreshCw, title: "Always current", text: "The host list is fetched at runtime. Optional caching avoids calling the cloud API on every run." },
      { icon: FiFolder, title: "Mix sources", text: "Point `-i` at a directory and Ansible merges every static file, plugin config and script inside it." },
      { icon: FiDatabase, title: "ansible-inventory", text: "`ansible-inventory --graph` and `--list` show exactly what Ansible sees, without running any tasks." },
    ],
  },
  {
    type: "terminal",
    heading: "AWS EC2 inventory plugin",
    text: "The control node needs the `amazon.aws` collection, the `boto3` and `botocore` Python libraries, and AWS credentials (environment variables, `~/.aws/credentials` or an instance IAM role).",
    snippets: [
      {
        title: "Install the collection and Python dependencies",
        content: `[ansible@control ~]$ ansible-galaxy collection install amazon.aws
Starting galaxy collection install process
Process install dependency map
Starting collection install process
Installing 'amazon.aws:8.2.1' to '/home/ansible/.ansible/collections/ansible_collections/amazon/aws'
amazon.aws:8.2.1 was installed successfully
[ansible@control ~]$ python3 -m pip install --user boto3 botocore
Successfully installed boto3-1.35.36 botocore-1.35.36 jmespath-1.0.1 s3transfer-0.10.3
[ansible@control ~]$ aws sts get-caller-identity --query Account --output text
123456789012`,
      },
      {
        title: "Write the plugin config",
        description: "The filename **must** end in `aws_ec2.yml` or `aws_ec2.yaml`, otherwise the plugin will not accept it.",
        label: "inventory/prod.aws_ec2.yml",
        content: `---
plugin: amazon.aws.aws_ec2
regions:
  - ap-south-1

# Only running instances that belong to this project
filters:
  instance-state-name: running
  tag:Project: infounix

# Inventory hostname: Name tag, falling back to the private IP
hostnames:
  - tag:Name
  - private-ip-address

# Build groups from tags and placement
keyed_groups:
  - key: tags.Role
    prefix: role
  - key: tags.Environment
    prefix: env
  - key: placement.availability_zone
    prefix: az

# Extra host variables
compose:
  ansible_host: private_ip_address
  ansible_user: "'ec2-user'"`,
      },
      {
        title: "See the generated groups",
        description: "Tags `Role=web` and `Role=db` became groups `role_web` and `role_db`. `ansible-inventory` makes no changes; it only queries.",
        content: `[ansible@control ~]$ ansible-inventory -i inventory/prod.aws_ec2.yml --graph
@all:
  |--@ungrouped:
  |--@aws_ec2:
  |  |--web-01
  |  |--web-02
  |  |--db-01
  |--@role_web:
  |  |--web-01
  |  |--web-02
  |--@role_db:
  |  |--db-01
  |--@env_prod:
  |  |--web-01
  |  |--web-02
  |  |--db-01
  |--@az_ap_south_1a:
  |  |--web-01
  |  |--db-01
  |--@az_ap_south_1b:
  |  |--web-02`,
      },
      {
        title: "Target generated groups in a playbook",
        description: "Use the generated group names exactly like static ones.",
        content: `[ansible@control ~]$ ansible -i inventory/prod.aws_ec2.yml role_web -m ansible.builtin.ping
web-01 | SUCCESS => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/bin/python3"
    },
    "changed": false,
    "ping": "pong"
}
web-02 | SUCCESS => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/bin/python3"
    },
    "changed": false,
    "ping": "pong"
}`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "A simple script inventory",
    text: "When your hosts live in an internal database or API, a small script is often enough. This one returns our lab hosts. In real use it would query the CMDB instead of a hard-coded dictionary.",
    snippets: [
      {
        title: "The script",
        description: "Ansible calls it with `--list`. Because the output includes `_meta.hostvars`, Ansible does not need to call `--host` once per host, which keeps it fast.",
        label: "inventory/lab_inventory.py",
        content: `#!/usr/bin/env python3
"""Minimal dynamic inventory script for the InfoUnix lab."""
import json
import sys


def get_inventory():
    # Replace this with a call to your CMDB / API
    return {
        "webservers": {
            "hosts": ["node1", "node2"],
            "vars": {"http_port": 80},
        },
        "dbservers": {
            "hosts": ["db1"],
        },
        "rhel9": {
            "children": ["webservers", "dbservers"],
        },
        "_meta": {
            "hostvars": {
                "node1": {"ansible_host": "192.168.1.21"},
                "node2": {"ansible_host": "192.168.1.22"},
                "db1": {"ansible_host": "192.168.1.31", "db_port": 3306},
            }
        },
    }


if __name__ == "__main__":
    if len(sys.argv) == 2 and sys.argv[1] == "--list":
        print(json.dumps(get_inventory(), indent=2))
    elif len(sys.argv) == 3 and sys.argv[1] == "--host":
        # All host vars are already in _meta, so return an empty dict
        print(json.dumps({}))
    else:
        print("Usage: lab_inventory.py --list | --host <hostname>", file=sys.stderr)
        sys.exit(1)`,
      },
      {
        title: "Make it executable and test it",
        description: "If the file is not executable, Ansible tries to parse it as an INI or YAML file and fails.",
        content: `[ansible@control ~]$ chmod +x inventory/lab_inventory.py
[ansible@control ~]$ ./inventory/lab_inventory.py --list | head -8
{
  "webservers": {
    "hosts": [
      "node1",
      "node2"
    ],
    "vars": {
      "http_port": 80
[ansible@control ~]$ ansible-inventory -i inventory/lab_inventory.py --graph
@all:
  |--@ungrouped:
  |--@rhel9:
  |  |--@webservers:
  |  |  |--node1
  |  |  |--node2
  |  |--@dbservers:
  |  |  |--db1`,
      },
      {
        title: "Inspect host variables and run against it",
        content: `[ansible@control ~]$ ansible-inventory -i inventory/lab_inventory.py --host db1
{
    "ansible_host": "192.168.1.31",
    "db_port": 3306
}
[ansible@control ~]$ ansible -i inventory/lab_inventory.py webservers -m ansible.builtin.command -a "hostname -s"
node1 | CHANGED | rc=0 >>
node1
node2 | CHANGED | rc=0 >>
node2`,
      },
    ],
  },
  {
    type: "table",
    heading: "Useful commands and settings",
    columns: ["Command / setting", "Purpose"],
    rows: [
      ["ansible-inventory --graph", "Tree view of groups and hosts."],
      ["ansible-inventory --list", "Full JSON, including all host variables. Add `-y` for YAML."],
      ["ansible-inventory --host <name>", "Variables for a single host."],
      ["ansible-doc -t inventory -l", "List every inventory plugin available on the control node."],
      ["ansible-doc -t inventory amazon.aws.aws_ec2", "All options for a specific plugin."],
      ["-i inventory/", "Use a directory: static files, plugin configs and scripts in it are merged."],
      ["[inventory] enable_plugins", "In `ansible.cfg`. Controls which plugins may parse sources. The default includes `auto`, which loads any plugin named by `plugin:`."],
      ["cache: true", "In the plugin YAML (with `cache_plugin` and `cache_timeout`). Avoids hitting the cloud API on every run."],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Never hard-code cloud credentials",
    text: "Do not put `aws_access_key` and `aws_secret_key` in the inventory YAML. Use an IAM role on the control node, AWS profiles (`profile:` option), or environment variables. If a secret must live in the project, encrypt it with Ansible Vault, covered in the next lesson.",
  },
  {
    type: "practice",
    items: [
      "Write the lab script inventory above, make it executable and confirm `ansible-inventory --graph` shows all three hosts.",
      "Add a new host to the script and run `ansible all -i inventory/lab_inventory.py -m ping`.",
      "Put a static INI file and the script in the same `inventory/` directory and verify that groups from both appear.",
      "Run `ansible-doc -t inventory -l` and find the plugins for Azure, GCP and VMware.",
      "If you have an AWS account, create two tagged instances and build `role_` groups with `keyed_groups`.",
    ],
    footer: "Next, protect passwords and keys with Ansible Vault.",
  },
];

export default function AnsibleDynamicInventoryPage() {
  return <LessonTemplate course="ansible" slug="dynamic-inventory" blocks={blocks} />;
}
