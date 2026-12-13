// pages/course/ansible/ansible-config.js
import React from "react";
import { FiSettings, FiLayers, FiCpu, FiZap, FiDatabase, FiFileText } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What ansible.cfg controls",
    paragraphs: [
      "`ansible.cfg` sets the defaults for every `ansible`, `ansible-playbook` and `ansible-inventory` command: where the inventory is, which user to connect as, whether to use sudo, how many hosts to work on in parallel, SSH options, fact caching, logging and more. Getting it right saves typing on every command and can make large runs several times faster.",
      "The file is INI format with sections such as `[defaults]`, `[privilege_escalation]`, `[ssh_connection]` and `[inventory]`. Ansible uses **only one** config file: the first one it finds. Settings are not merged between files.",
    ],
  },
  {
    type: "table",
    heading: "Config file precedence",
    text: "Ansible checks these locations in order and stops at the first one that exists:",
    columns: ["Order", "Location", "Typical use"],
    rows: [
      ["1", "`ANSIBLE_CONFIG` environment variable", "Point to a specific file, e.g. in CI: `export ANSIBLE_CONFIG=/srv/ci/ansible.cfg`."],
      ["2", "`./ansible.cfg` in the current directory", "Per-project config committed with the playbooks. The recommended approach."],
      ["3", "`~/.ansible.cfg` in your home directory", "Personal defaults for one user."],
      ["4", "`/etc/ansible/ansible.cfg`", "System-wide default, used when nothing else is found."],
    ],
  },
  {
    type: "features",
    heading: "Settings that matter most",
    items: [
      { icon: FiFileText, title: "inventory / remote_user", text: "Default inventory path and SSH user, so you can drop `-i` and `-u` from every command." },
      { icon: FiCpu, title: "forks", text: "How many hosts Ansible works on at the same time. Default is **5**, which is low for anything beyond a small lab." },
      { icon: FiZap, title: "pipelining", text: "Runs modules over the existing SSH session instead of copying files first. Fewer SSH operations per task, often a big speed-up." },
      { icon: FiDatabase, title: "Fact caching", text: "`gathering = smart` with a `jsonfile` or `redis` cache skips fact gathering for hosts with fresh cached facts." },
      { icon: FiSettings, title: "timeout", text: "SSH connection timeout in seconds (default **10**). Raise it for slow WAN links or busy hosts." },
      { icon: FiLayers, title: "Overrides", text: "Environment variables (`ANSIBLE_FORKS=20`) override the file, and command-line flags (`-f 20`) override both." },
    ],
  },
  {
    type: "terminal",
    heading: "Working with ansible.cfg",
    text: "The project lives in `/home/ansible/project` on the control node.",
    snippets: [
      {
        title: "Check which config file is in use",
        description: "Always the first thing to check when Ansible ignores your settings.",
        content: `[ansible@control project]$ ansible --version
ansible [core 2.16.3]
  config file = /home/ansible/project/ansible.cfg
  configured module search path = ['/home/ansible/.ansible/plugins/modules', '/usr/share/ansible/plugins/modules']
  ansible python module location = /usr/lib/python3.12/site-packages/ansible
  ansible collection location = /home/ansible/.ansible/collections:/usr/share/ansible/collections
  executable location = /usr/bin/ansible
  python version = 3.12.1 (main, Feb 21 2024, 00:00:00) [GCC 11.4.1 20231218 (Red Hat 11.4.1-3)] (/usr/bin/python3.12)
  jinja version = 3.1.2
  libyaml = True`,
      },
      {
        title: "A production-style ansible.cfg",
        description: "Every line here is a real, commonly used setting. Comments start with `#` or `;`.",
        label: "ansible.cfg",
        content: `[defaults]
inventory          = ./inventory
remote_user        = ansible
roles_path         = ./roles
collections_path   = ./collections:~/.ansible/collections
forks              = 20
timeout            = 30
host_key_checking  = False
interpreter_python = auto_silent
log_path           = ./ansible.log
retry_files_enabled = False

# Faster runs: only gather facts when they are not cached
gathering               = smart
fact_caching            = jsonfile
fact_caching_connection = ./.facts_cache
fact_caching_timeout    = 7200

# Per-task timing summary (needs the ansible.posix collection)
callbacks_enabled = ansible.posix.profile_tasks

[privilege_escalation]
become          = True
become_method   = sudo
become_user     = root
become_ask_pass = False

[ssh_connection]
pipelining = True
ssh_args   = -o ControlMaster=auto -o ControlPersist=60s`,
      },
      {
        title: "Show only the settings you changed",
        description: "`ansible-config dump --only-changed` lists every setting that differs from the default and where its value came from.",
        content: `[ansible@control project]$ ansible-config dump --only-changed
CALLBACKS_ENABLED(/home/ansible/project/ansible.cfg) = ['ansible.posix.profile_tasks']
COLLECTIONS_PATHS(/home/ansible/project/ansible.cfg) = ['/home/ansible/project/collections', '/home/ansible/.ansible/collections']
CONFIG_FILE() = /home/ansible/project/ansible.cfg
DEFAULT_BECOME(/home/ansible/project/ansible.cfg) = True
DEFAULT_BECOME_METHOD(/home/ansible/project/ansible.cfg) = sudo
DEFAULT_BECOME_USER(/home/ansible/project/ansible.cfg) = root
DEFAULT_FORKS(/home/ansible/project/ansible.cfg) = 20
DEFAULT_GATHERING(/home/ansible/project/ansible.cfg) = smart
DEFAULT_HOST_LIST(/home/ansible/project/ansible.cfg) = ['/home/ansible/project/inventory']
DEFAULT_LOG_PATH(/home/ansible/project/ansible.cfg) = /home/ansible/project/ansible.log
DEFAULT_REMOTE_USER(/home/ansible/project/ansible.cfg) = ansible
DEFAULT_ROLES_PATH(/home/ansible/project/ansible.cfg) = ['/home/ansible/project/roles']
DEFAULT_TIMEOUT(/home/ansible/project/ansible.cfg) = 30
HOST_KEY_CHECKING(/home/ansible/project/ansible.cfg) = False
INTERPRETER_PYTHON(/home/ansible/project/ansible.cfg) = auto_silent
RETRY_FILES_ENABLED(/home/ansible/project/ansible.cfg) = False`,
      },
      {
        title: "Environment variables and flags override the file",
        description: "Handy for one-off changes without editing the file. The dump shows the source as `env:`.",
        content: `[ansible@control project]$ ANSIBLE_FORKS=50 ansible-config dump --only-changed | grep FORKS
DEFAULT_FORKS(env: ANSIBLE_FORKS) = 50

[ansible@control project]$ ansible-config list | grep -A3 '^DEFAULT_FORKS:'
DEFAULT_FORKS:
  default: 5
  description: Maximum number of forks Ansible will use to execute tasks on target
    hosts.

[ansible@control project]$ ansible-playbook site.yml -f 10     # -f beats both env and file`,
      },
      {
        title: "Generate a full commented template",
        description: "`ansible-config init` writes every available option, commented out, with its description. Good starting point for a new project.",
        content: `[ansible@control project]$ ansible-config init --disabled > ansible.cfg.example
[ansible@control project]$ grep -B1 '^;forks' ansible.cfg.example
# (integer) Maximum number of forks Ansible will use to execute tasks on target hosts.
;forks=5`,
      },
      {
        title: "Measure the effect of tuning",
        description: "With `profile_tasks` enabled, each run ends with a per-task timing summary. Run once with defaults and once with tuning to compare.",
        content: `[ansible@control project]$ ansible-playbook site.yml
...
PLAY RECAP *********************************************************************
db1                        : ok=6    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node1                      : ok=9    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
node2                      : ok=9    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0

Sunday 13 December 2026  10:42:18 +0530 (0:00:00.611)       0:00:06.302 ******
===============================================================================
common : Install base packages ------------------------------------------ 2.41s
web : Install httpd ----------------------------------------------------- 1.37s
Gathering Facts --------------------------------------------------------- 0.92s
web : Deploy virtual host ----------------------------------------------- 0.48s
common : Configure chrony ----------------------------------------------- 0.39s

[ansible@control project]$ ls .facts_cache/
db1  node1  node2`,
      },
    ],
  },
  {
    type: "table",
    heading: "Performance tuning reference",
    columns: ["Setting", "Section", "Effect"],
    rows: [
      ["forks = 20", "[defaults]", "More hosts in parallel. Limited by control node CPU and memory; 20 to 50 is common."],
      ["pipelining = True", "[ssh_connection]", "Fewer SSH operations per task. Requires that sudo does not enforce `requiretty` (RHEL 9 default is fine)."],
      ["ControlPersist=60s", "[ssh_connection] ssh_args", "Reuses SSH connections between tasks instead of reconnecting each time. Part of the default `ssh_args`; keep it if you override them."],
      ["gathering = smart", "[defaults]", "Skip fact gathering if facts are already cached."],
      ["fact_caching = jsonfile", "[defaults]", "Store facts on disk between runs. Use `redis` for shared caches."],
      ["gather_facts: false", "play keyword", "Skip facts entirely for plays that do not need them."],
      ["strategy = free", "[defaults] or play", "Fast hosts do not wait for slow ones at each task. Output becomes harder to read."],
      ["timeout = 30", "[defaults]", "Avoid false unreachable errors on slow links; does not speed things up."],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "ansible.cfg in a world-writable directory is ignored",
    text: "For security, Ansible will not load `./ansible.cfg` from a world-writable directory such as `/tmp` and prints: `[WARNING]: Ansible is being run in a world writable directory (/tmp/project), ignoring it as an ansible.cfg source.` Fix the directory permissions (`chmod o-w`) or set `ANSIBLE_CONFIG` explicitly.",
  },
  {
    type: "practice",
    items: [
      "Run `ansible --version` from your home directory and from a project directory, and note which config file is used each time.",
      "Create a project `ansible.cfg` with `forks = 20`, `become = True` and `log_path`, then verify with `ansible-config dump --only-changed`.",
      "Override forks with `ANSIBLE_FORKS=2` and confirm the source shows as `env:`.",
      "Enable `pipelining` and `profile_tasks`, run a playbook twice and compare the timings.",
      "Turn on `jsonfile` fact caching with `gathering = smart` and check the cache directory after a run.",
    ],
    footer: "Next, put everything together in the Real Project: Web Server Deployment.",
  },
];

export default function AnsibleConfigPage() {
  return <LessonTemplate course="ansible" slug="ansible-config" blocks={blocks} />;
}
