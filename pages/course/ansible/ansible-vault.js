// pages/course/ansible/ansible-vault.js
import React from "react";
import { FiLock, FiKey, FiShield, FiFileText, FiEye, FiLayers } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is Ansible Vault?",
    paragraphs: [
      "Playbooks need secrets: database passwords, API tokens, TLS private keys. Storing them in plain text in a Git repository means anyone with read access to the repo has your production passwords. **Ansible Vault** encrypts those values with **AES-256** so the files can be committed safely.",
      "Vault is built into Ansible: the `ansible-vault` command creates and manages encrypted files, and `ansible-playbook` decrypts them in memory at runtime when you supply the vault password. Encrypted data never needs to be written to disk in clear text.",
      "You can encrypt a **whole file** (for example `group_vars/dbservers/vault.yml`) or a **single variable** inside a normal YAML file with `encrypt_string`.",
    ],
  },
  {
    type: "features",
    heading: "Vault concepts",
    items: [
      { icon: FiLock, title: "Encrypted files", text: "Any YAML vars file, or even a binary file used by `copy`, can be encrypted. It starts with the header `$ANSIBLE_VAULT;1.1;AES256`." },
      { icon: FiKey, title: "Vault password", text: "One password (or several, using vault IDs) unlocks the data. Supply it with `--ask-vault-pass` or `--vault-password-file`." },
      { icon: FiFileText, title: "Inline strings", text: "`ansible-vault encrypt_string` encrypts one value, so the rest of the file stays readable and diffable." },
      { icon: FiLayers, title: "Vault IDs", text: "Label secrets per environment, e.g. `dev` and `prod`, each with its own password: `--vault-id prod@prompt`." },
      { icon: FiEye, title: "no_log", text: "Vault protects data at rest. Add `no_log: true` to tasks so secrets are not printed in output or logs." },
      { icon: FiShield, title: "Rekey", text: "`ansible-vault rekey` changes the password of encrypted files, e.g. when a team member leaves." },
    ],
  },
  {
    type: "table",
    heading: "ansible-vault subcommands",
    columns: ["Command", "What it does"],
    rows: [
      ["ansible-vault create file.yml", "Create a new encrypted file and open it in `$EDITOR` (vi by default)."],
      ["ansible-vault edit file.yml", "Decrypt into a temp file, open the editor, re-encrypt on save."],
      ["ansible-vault view file.yml", "Show the decrypted content without changing the file."],
      ["ansible-vault encrypt file.yml", "Encrypt an existing plain-text file in place."],
      ["ansible-vault decrypt file.yml", "Permanently decrypt a file in place. Use with care."],
      ["ansible-vault rekey file.yml", "Change the vault password of an encrypted file."],
      ["ansible-vault encrypt_string", "Encrypt a single value and print it as a YAML `!vault` block."],
    ],
  },
  {
    type: "terminal",
    heading: "Working with Vault",
    text: "We store the MariaDB root password for `db1` in an encrypted file and use it from a playbook.",
    snippets: [
      {
        title: "Create an encrypted vars file",
        description: "`create` prompts for a new password and opens your editor. What you type is saved encrypted.",
        content: `[ansible@control project]$ mkdir -p group_vars/dbservers
[ansible@control project]$ ansible-vault create group_vars/dbservers/vault.yml
New Vault password:
Confirm New Vault password:

# (editor opens; enter the following and save)
vault_db_root_password: "R00t#Lab2026"
vault_app_db_password: "AppUs3r!pass"

[ansible@control project]$ cat group_vars/dbservers/vault.yml
$ANSIBLE_VAULT;1.1;AES256
38653439633865323764363262663038613939343165383236336461623036633839626537356166
6536316437656639336130393937646531333136393362300a346537396237306433626131663839
39316439653036373738626664653262383539373765363832313430386531363063646638336636
...`,
      },
      {
        title: "View, edit, encrypt and rekey",
        content: `[ansible@control project]$ ansible-vault view group_vars/dbservers/vault.yml
Vault password:
vault_db_root_password: "R00t#Lab2026"
vault_app_db_password: "AppUs3r!pass"

[ansible@control project]$ ansible-vault edit group_vars/dbservers/vault.yml
Vault password:

[ansible@control project]$ ansible-vault encrypt files/server.key
New Vault password:
Confirm New Vault password:
Encryption successful

[ansible@control project]$ ansible-vault rekey group_vars/dbservers/vault.yml
Vault password:
New Vault password:
Confirm New Vault password:
Rekey successful`,
      },
      {
        title: "Reference vault variables from a plain vars file",
        description: "A common convention: keep secrets in `vault.yml` with a `vault_` prefix, and map them in a readable `vars.yml`. You can then `grep` for where a variable is defined without decrypting anything.",
        label: "group_vars/dbservers/vars.yml",
        content: `---
db_port: 3306
db_root_password: "{{ vault_db_root_password }}"
app_db_password: "{{ vault_app_db_password }}"`,
      },
      {
        title: "Use the secret in a playbook",
        description: "`no_log: true` stops the password from appearing in output, even with `-v`.",
        label: "db.yml",
        content: `---
- name: Configure MariaDB
  hosts: dbservers
  become: true

  tasks:
    - name: Install MariaDB
      ansible.builtin.dnf:
        name: mariadb-server
        state: present

    - name: Start MariaDB
      ansible.builtin.service:
        name: mariadb
        state: started
        enabled: true

    - name: Write root client config
      ansible.builtin.copy:
        dest: /root/.my.cnf
        owner: root
        mode: "0600"
        content: |
          [client]
          user=root
          password={{ db_root_password }}
      no_log: true`,
      },
      {
        title: "Run with the vault password",
        description: "Without a password Ansible refuses to run. Use `--ask-vault-pass` interactively or `--vault-password-file` in automation.",
        content: `[ansible@control project]$ ansible-playbook db.yml
ERROR! Attempting to decrypt but no vault secrets found

[ansible@control project]$ ansible-playbook db.yml --ask-vault-pass
Vault password:

PLAY [Configure MariaDB] *******************************************************

TASK [Gathering Facts] *********************************************************
ok: [db1]

TASK [Install MariaDB] *********************************************************
changed: [db1]

TASK [Start MariaDB] ***********************************************************
changed: [db1]

TASK [Write root client config] ************************************************
changed: [db1]

PLAY RECAP *********************************************************************
db1                        : ok=4    changed=3    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0

[ansible@control project]$ echo 'MyVaultPass' > ~/.vault_pass && chmod 600 ~/.vault_pass
[ansible@control project]$ ansible-playbook db.yml --vault-password-file ~/.vault_pass`,
      },
      {
        title: "Encrypt a single value with encrypt_string",
        description: "Paste the output straight into any vars file. The rest of the file stays plain text.",
        content: `[ansible@control project]$ ansible-vault encrypt_string 'S3cretT0ken' --name 'api_token'
New Vault password:
Confirm New Vault password:
Encryption successful
api_token: !vault |
          $ANSIBLE_VAULT;1.1;AES256
          62313365396662343061393464336163383764373764613633653634306231386433626436623361
          6137383665343236303838646130653438346430323733330a613464656230353535666539323363
          35393535343233366137646238383963663462363461643066646166636134616365646166383033
          3735373562313432630a363365326638353438653338313761623234343366393263623766623662
          3138`,
      },
      {
        title: "Separate dev and prod secrets with vault IDs",
        description: "The label is stored in the file header (`1.2` format), so Ansible knows which password to try first.",
        content: `[ansible@control project]$ ansible-vault encrypt --vault-id prod@prompt group_vars/prod/vault.yml
New vault password (prod):
Confirm new vault password (prod):
Encryption successful
[ansible@control project]$ head -1 group_vars/prod/vault.yml
$ANSIBLE_VAULT;1.2;AES256;prod
[ansible@control project]$ ansible-playbook site.yml --vault-id dev@/home/ansible/.vault_pass_dev --vault-id prod@prompt
Vault password (prod):`,
      },
    ],
  },
  {
    type: "cards",
    heading: "Vault best practices",
    items: [
      { heading: "Storing secrets", points: ["Keep secrets in a dedicated `vault.yml`; keep normal vars readable in `vars.yml`.", "Prefix vault variables with `vault_` and reference them indirectly.", "Use separate vault IDs and passwords per environment.", "Commit encrypted files, never the password file."] },
      { heading: "Handling the password", points: ["Add `.vault_pass` to `.gitignore` and set it to mode `600`.", "In CI, inject the password from the pipeline's secret store.", "`--vault-password-file` can point to an executable script that fetches the password from a secret manager.", "Set `vault_password_file` in `ansible.cfg` so you don't have to type the flag every time."] },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Vault does not hide secrets at runtime",
    text: "Once decrypted, a secret is a normal variable. Running with `-vvv`, using `debug: var=...`, or a failing task can print it. Mark tasks that handle secrets with `no_log: true`, and remember that anyone who can run the playbook with the vault password can read every secret it uses.",
  },
  {
    type: "practice",
    items: [
      "Create `group_vars/dbservers/vault.yml` with `ansible-vault create` and add a `vault_db_root_password` variable.",
      "Map it in `vars.yml` and print its length with `debug: msg=\"{{ db_root_password | length }}\"` to prove it decrypts.",
      "Run the playbook once with `--ask-vault-pass` and once with `--vault-password-file`.",
      "Encrypt a single value with `encrypt_string` and use it in a play.",
      "Change the password with `ansible-vault rekey` and confirm the old password no longer works.",
    ],
    footer: "Next, make playbooks resilient with Error Handling.",
  },
];

export default function AnsibleVaultPage() {
  return <LessonTemplate course="ansible" slug="ansible-vault" blocks={blocks} />;
}
