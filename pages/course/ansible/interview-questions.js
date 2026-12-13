// pages/course/ansible/interview-questions.js
import React from "react";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "How to use this page",
    paragraphs: [
      "These questions are grouped from **beginner** to **advanced** and finish with **scenario** questions, which is how most DevOps and Linux admin interviews are structured. Interviewers care less about memorised definitions and more about whether you have actually run Ansible: mention real commands, real output (`changed`, `ok`, PLAY RECAP) and real problems you solved.",
      "For each answer, try to explain it out loud in your own words and then demonstrate it in your lab with `control`, `node1`, `node2` and `db1`.",
    ],
  },
  {
    type: "qa",
    heading: "Core questions: beginner to advanced",
    items: [
      { q: "1. What is Ansible and why is it called agentless?", a: "Ansible is an open-source automation tool for configuration management, application deployment and orchestration. It is agentless because nothing has to be installed or kept running on managed Linux nodes: it connects over SSH, copies small Python modules, runs them and removes them. Managed nodes only need SSH and Python." },
      { q: "2. What is the difference between the control node and a managed node?", a: "The control node is the machine where Ansible is installed and where you run `ansible` and `ansible-playbook`. Managed nodes are the servers being configured. Windows cannot be a control node, but it can be a managed node over WinRM or SSH." },
      { q: "3. What is an inventory?", a: "The inventory lists the hosts Ansible manages and organises them into groups such as `webservers` and `dbservers`. It can be a static INI or YAML file, or a dynamic inventory plugin or script that queries a cloud provider or CMDB at runtime." },
      { q: "4. What is the difference between an ad-hoc command and a playbook?", a: "An ad-hoc command runs a single module once from the command line, e.g. `ansible webservers -m ansible.builtin.service -a \"name=httpd state=restarted\" -b`. A playbook is a YAML file with one or more plays and many tasks that can be version-controlled, reviewed and rerun. Ad-hoc is for quick one-off jobs; playbooks are for repeatable automation." },
      { q: "5. What is idempotency and why does it matter?", a: "Idempotency means running the same task many times produces the same end state, and only makes changes when the system is not already in that state. A good playbook's second run reports `changed=0`. It makes playbooks safe to rerun and lets you use them to correct configuration drift." },
      { q: "6. What is a module? Name some you use daily.", a: "A module is a unit of code that performs one action on a managed node and returns JSON. Common ones are `ansible.builtin.dnf`, `service`, `copy`, `template`, `file`, `user`, `lineinfile`, `command`, `shell` and `ansible.posix.firewalld`. `ansible-doc <module>` shows its documentation and examples." },
      { q: "7. What is the difference between the command and shell modules?", a: "`command` runs a program directly without a shell, so pipes, redirects and variables like `$HOME` do not work, which makes it safer. `shell` runs through `/bin/sh` and supports those features. Prefer a dedicated module first, then `command`, and use `shell` only when you need shell features." },
      { q: "8. What are facts?", a: "Facts are information about a managed node, such as OS, IP addresses, memory and disks, collected by the `setup` module at the start of a play (Gathering Facts). They are available as `ansible_facts['distribution']` and similar. You can disable gathering with `gather_facts: false` to save time." },
      { q: "9. Where can you define variables, and which wins?", a: "Variables can come from role defaults, inventory, `group_vars`, `host_vars`, play `vars`, `vars_files`, registered results, `set_fact` and `-e` extra vars. Role defaults have the lowest precedence and `-e` extra vars always have the highest. Broadly, more specific beats more general: host_vars beats group_vars, and a specific group beats `all`." },
      { q: "10. What are handlers?", a: "Handlers are tasks that run only when notified by another task that reported `changed`, typically to restart or reload a service. They run once at the end of the play even if notified many times, and `meta: flush_handlers` runs them earlier." },
      { q: "11. What is a role and what is its directory structure?", a: "A role packages tasks, handlers, templates, files, variables and metadata for one function so it can be reused. The standard directories are `tasks`, `handlers`, `defaults`, `vars`, `templates`, `files`, `meta` and `tests`, each with a `main.yml` where applicable. Create one with `ansible-galaxy role init <name>`." },
      { q: "12. What is the difference between defaults/main.yml and vars/main.yml in a role?", a: "`defaults` have the lowest precedence of all variables and are meant to be overridden by users. `vars` have high precedence (above inventory and play vars) and are meant for internal values that should not normally change." },
      { q: "13. How do Jinja2 templates work in Ansible?", a: "The `template` module renders a `.j2` file on the control node, replacing `{{ variables }}` and processing `{% for %}` and `{% if %}` blocks with that host's variables, then copies the result to the managed node. Filters such as `default`, `join` and `to_nice_yaml` transform values." },
      { q: "14. How do you protect passwords in Ansible?", a: "With Ansible Vault: `ansible-vault create`, `encrypt` or `encrypt_string` encrypt data with AES-256, and playbooks are run with `--ask-vault-pass` or `--vault-password-file`. Vault IDs allow different passwords per environment. Add `no_log: true` to tasks that handle secrets so they are not printed." },
      { q: "15. What is the difference between import_tasks and include_tasks?", a: "`import_*` is static: processed when the playbook is parsed, so tags and `when` are applied to every imported task and the tasks show in `--list-tasks`. `include_*` is dynamic: processed at runtime, so it can be used with loops and variables in the filename, but tags and conditions apply to the include statement itself unless you use `apply`." },
      { q: "16. How do you handle errors in a playbook?", a: "Use `ignore_errors` to continue past a failure, `failed_when` and `changed_when` to define your own result rules, and `block` with `rescue` and `always` for try/catch/finally logic. `any_errors_fatal` and `max_fail_percentage` stop a rollout when too many hosts fail." },
      { q: "17. How do you test a playbook without making changes?", a: "Run it with `--check` (dry run) and `--diff` to see what would change, plus `--syntax-check` for YAML errors. Tools like `ansible-lint` catch bad practices, and Molecule tests roles against throwaway containers or VMs." },
      { q: "18. What is ansible.cfg and in what order is it searched?", a: "It is the configuration file for Ansible defaults such as inventory, remote user, forks and privilege escalation. Ansible uses the first one it finds: the `ANSIBLE_CONFIG` environment variable, then `./ansible.cfg`, then `~/.ansible.cfg`, then `/etc/ansible/ansible.cfg`. `ansible --version` shows which one is active." },
      { q: "19. How do you speed up Ansible on hundreds of servers?", a: "Increase `forks`, enable SSH `pipelining` and ControlPersist, cache facts with `gathering = smart` and a `jsonfile` or `redis` cache, and disable `gather_facts` where facts are not needed. The `free` strategy and async tasks help with long-running jobs. Measure with the `ansible.posix.profile_tasks` callback." },
      { q: "20. What are collections and what is FQCN?", a: "Collections are the distribution format for modules, plugins and roles, installed with `ansible-galaxy collection install`, e.g. `ansible.posix` or `amazon.aws`. FQCN (fully qualified collection name) like `ansible.builtin.copy` names the exact module, avoiding ambiguity when two collections ship modules with the same short name." },
      { q: "21. What is the difference between serial and forks?", a: "`forks` is how many hosts Ansible works on in parallel within a task. `serial` is a play keyword that splits hosts into batches, running the whole play on one batch before starting the next, which is used for rolling updates." },
      { q: "22. What is delegate_to and when would you use it?", a: "`delegate_to` runs a task on a different host than the one currently being processed, while still using that host's variables. A common use is taking a web server out of a load balancer by running the command on the load balancer during a rolling update. `run_once: true` is often combined with it." },
    ],
  },
  {
    type: "qa",
    heading: "Scenario-based questions",
    items: [
      { q: "A config change should restart Apache, but only on servers where the file actually changed. How?", a: "Deploy the file with `template` or `copy` and add `notify: restart httpd`, with a matching handler. Only hosts where the task reports `changed` get the restart, and it happens once at the end of the play. Add `validate` to the template so a broken file never triggers a restart." },
      { q: "Your playbook fails on 1 of 50 servers halfway through. What do you do?", a: "Read the `fatal:` message and the PLAY RECAP to identify the host and task, rerun that task with `-vvv` on that host (`--limit host`), fix the cause, then rerun with `--limit` or `--start-at-task`. Because the playbook is idempotent, rerunning it on all hosts is also safe." },
      { q: "You must update 20 web servers behind a load balancer with no downtime.", a: "Use `serial` (e.g. `serial: 2` or `\"10%\"`) so only a few servers update at a time. In `pre_tasks`, disable each host in the load balancer with `delegate_to`, update it, verify with a `uri` health check, and re-enable it in `post_tasks`. Set `max_fail_percentage: 0` so the rollout stops on the first failure." },
      { q: "Ansible says a host is UNREACHABLE. How do you troubleshoot?", a: "Check basic SSH first: `ssh ansible@node1` from the control node, the host name or `ansible_host` IP, DNS, and the firewall. Then check the user, key and `remote_user` in `ansible.cfg`, and run `ansible node1 -m ping -vvvv` to see the exact SSH command and error." },
      { q: "A shell task reports changed on every run and keeps triggering a handler.", a: "`command` and `shell` cannot know if they changed anything, so they always report changed. Add `changed_when` based on the output or return code, use `creates`/`removes` arguments, or better, replace it with a proper module that is idempotent." },
      { q: "Developers need the same playbook for dev, test and prod with different settings and passwords.", a: "Keep one set of roles and playbooks, and use separate inventories (e.g. `inventories/dev`, `inventories/prod`) each with their own `group_vars`. Encrypt each environment's secrets with its own vault ID, and select the environment with `-i inventories/prod --vault-id prod@prompt`." },
    ],
  },
  {
    type: "table",
    heading: "Commands worth knowing by heart",
    columns: ["Command", "What it shows or does"],
    rows: [
      ["ansible all -m ansible.builtin.ping", "Checks SSH connectivity and Python on every host."],
      ["ansible-playbook site.yml --check --diff", "Dry run that shows what would change."],
      ["ansible-playbook site.yml --syntax-check", "Validates playbook syntax without connecting to hosts."],
      ["ansible-playbook site.yml --list-tasks --tags config", "Which tasks a tag selection would run."],
      ["ansible-inventory --graph", "The group and host tree Ansible sees."],
      ["ansible-doc ansible.builtin.template", "Module documentation and examples, offline."],
      ["ansible-config dump --only-changed", "Settings that differ from the defaults, and where they come from."],
      ["ansible-vault encrypt_string 'secret' --name db_pass", "Encrypts a single value for use in a vars file."],
      ["ansible-galaxy role init web", "Creates a role skeleton."],
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Answer with an example",
    text: "When asked about a concept, give a two-line example from your own work: 'I used handlers to reload httpd only when the vhost template changed, so a nightly run caused no restarts unless someone edited the config.' This shows hands-on experience much better than a textbook definition.",
  },
  {
    type: "practice",
    items: [
      "Answer each core question out loud in under a minute without looking at the answer.",
      "For every scenario question, build a small playbook in your lab that demonstrates the solution.",
      "Explain variable precedence using a variable set in role defaults, `group_vars` and `-e`, and show which one wins.",
      "Run each command in the reference table against your lab and be ready to explain its output.",
      "Walk through your web server and multi-server projects as if presenting them in an interview.",
    ],
    footer: "You have completed the Ansible course. Revisit any lesson from the course overview to practise again.",
  },
];

export default function AnsibleInterviewQuestionsPage() {
  return <LessonTemplate course="ansible" slug="interview-questions" blocks={blocks} />;
}
