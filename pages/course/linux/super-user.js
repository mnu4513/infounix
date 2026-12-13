// pages/course/linux/super-user.js
import React from "react";
import { FiShield, FiUsers, FiKey, FiFileText } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Root and the super user",
    paragraphs: [
      "**root** (UID `0`) is the super user. The kernel skips almost every permission check for UID 0, so root can read any file, kill any process and change any setting. That power is also the risk: one wrong command as root can destroy a server.",
      "Good practice is to log in as a normal user and raise privileges only when needed. Linux gives you two tools for this: `su`, which switches to another account (usually root) using **that account's** password, and `sudo`, which runs a single command as root using **your own** password, controlled by rules in `/etc/sudoers` and logged for auditing.",
    ],
  },
  {
    type: "features",
    heading: "Key concepts",
    items: [
      { icon: FiShield, title: "Least privilege", text: "Users get only the commands they need. sudo rules can be as narrow as a single command with fixed arguments." },
      { icon: FiUsers, title: "wheel group", text: "On RHEL, members of the `wheel` group may run any command with sudo. Adding a user to it is the standard way to create an admin." },
      { icon: FiFileText, title: "Audit trail", text: "Every sudo command is logged to `/var/log/secure` and the journal with the user, terminal, directory and full command." },
    ],
  },
  {
    type: "table",
    heading: "su versus sudo",
    columns: ["Command", "What it does"],
    rows: [
      ["su", "Becomes root but keeps your current environment (PATH, current directory). Asks for the **root** password."],
      ["su -", "Full login shell as root: loads root's profile, PATH and moves to `/root`. Use this form when you need su."],
      ["su - dom", "Switches to user `dom` with a login shell. No password needed when run by root."],
      ["sudo <command>", "Runs one command as root after asking for **your** password. Cached for 5 minutes by default."],
      ["sudo -i", "Opens an interactive root login shell through sudo (similar to `su -`, but uses your password and is logged)."],
      ["sudo -u dom <command>", "Runs a command as another user instead of root."],
      ["sudo -l", "Lists what the current user is allowed to run."],
      ["sudo -k", "Forgets the cached credentials, so the next sudo asks for the password again."],
    ],
  },
  {
    type: "terminal",
    heading: "Practical examples",
    text: "Lab users: `ok` (admin), `doc` (operator) and `dom` (regular user) on `localhost`.",
    snippets: [
      {
        title: "su versus su -",
        description: "Without the dash you stay in the same directory with your own environment. With the dash you get a clean root login shell.",
        content: `[ok@localhost ~]$ su
Password:
[root@localhost ok]# pwd
/home/ok
[root@localhost ok]# echo $PATH
/home/ok/.local/bin:/home/ok/bin:/usr/local/bin:/usr/bin
[root@localhost ok]# exit
exit
[ok@localhost ~]$ su -
Password:
[root@localhost ~]# pwd
/root
[root@localhost ~]# echo $PATH
/root/.local/bin:/root/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin`,
      },
      {
        title: "Make a user an admin with the wheel group",
        description: "The default `/etc/sudoers` on RHEL 9 already contains `%wheel ALL=(ALL) ALL`. The user must log in again for the new group to apply.",
        content: `[root@localhost ~]# grep '^%wheel' /etc/sudoers
%wheel	ALL=(ALL)	ALL
[root@localhost ~]# usermod -aG wheel ok
[root@localhost ~]# id ok
uid=1000(ok) gid=1000(ok) groups=1000(ok),10(wheel)
[root@localhost ~]# su - ok
[ok@localhost ~]$ sudo whoami

We trust you have received the usual lecture from the local System
Administrator. It usually boils down to these three things:

    #1) Respect the privacy of others.
    #2) Think before you type.
    #3) With great power comes great responsibility.

[sudo] password for ok:
root`,
      },
      {
        title: "A user without sudo rights",
        description: "The attempt is refused and recorded, so the admin can see who tried.",
        content: `[dom@localhost ~]$ sudo systemctl restart httpd
[sudo] password for dom:
dom is not in the sudoers file.  This incident will be reported.`,
      },
      {
        title: "Grant limited access with a drop-in file",
        description: "Put custom rules in `/etc/sudoers.d/` instead of editing the main file. Always edit with `visudo -f`, which checks syntax before saving.",
        content: `[root@localhost ~]# visudo -f /etc/sudoers.d/webops
[root@localhost ~]# cat /etc/sudoers.d/webops
# Web operators may manage httpd only
Cmnd_Alias WEB_CMDS = /usr/bin/systemctl start httpd, \\
                      /usr/bin/systemctl stop httpd, \\
                      /usr/bin/systemctl restart httpd, \\
                      /usr/bin/systemctl status httpd
doc   ALL=(root)  WEB_CMDS
[root@localhost ~]# chmod 440 /etc/sudoers.d/webops
[root@localhost ~]# visudo -c
/etc/sudoers: parsed OK
/etc/sudoers.d/webops: parsed OK`,
      },
      {
        title: "Check what a user may run with sudo -l",
        description: "Users can check their own rights; root can check anyone's with `-U`.",
        content: `[doc@localhost ~]$ sudo -l
[sudo] password for doc:
Matching Defaults entries for doc on localhost:
    !visiblepw, always_set_home, match_group_by_gid, always_query_group_plugin,
    env_reset, secure_path=/usr/local/sbin\\:/usr/local/bin\\:/usr/sbin\\:/usr/bin

User doc may run the following commands on localhost:
    (root) /usr/bin/systemctl start httpd, /usr/bin/systemctl stop httpd,
        /usr/bin/systemctl restart httpd, /usr/bin/systemctl status httpd
[doc@localhost ~]$ sudo systemctl restart httpd
[doc@localhost ~]$ sudo systemctl restart sshd
Sorry, user doc is not allowed to execute '/usr/bin/systemctl restart sshd' as root on localhost.`,
      },
      {
        title: "Passwordless sudo for an automation account",
        description: "`NOPASSWD:` skips the password prompt. Use it only for service accounts with narrow rules, such as a backup or Ansible user.",
        content: `[root@localhost ~]# cat /etc/sudoers.d/backup
backup  ALL=(root)  NOPASSWD: /usr/bin/tar, /usr/bin/rsync
[root@localhost ~]# su - backup -c "sudo -n tar -czf /backup/etc.tar.gz /etc"
tar: Removing leading \`/' from member names`,
      },
      {
        title: "Audit sudo activity in /var/log/secure",
        description: "Each line shows who ran what, from which terminal and directory. Failed attempts show up too.",
        content: `[root@localhost ~]# grep sudo /var/log/secure | tail -4
Dec 13 10:41:07 localhost sudo[4821]:       ok : TTY=pts/0 ; PWD=/home/ok ; USER=root ; COMMAND=/usr/bin/whoami
Dec 13 10:44:19 localhost sudo[4890]:      dom : user NOT in sudoers ; TTY=pts/1 ; PWD=/home/dom ; USER=root ; COMMAND=/usr/bin/systemctl restart httpd
Dec 13 10:52:33 localhost sudo[4977]:      doc : TTY=pts/2 ; PWD=/home/doc ; USER=root ; COMMAND=/usr/bin/systemctl restart httpd
Dec 13 10:52:41 localhost sudo[4983]:      doc : command not allowed ; TTY=pts/2 ; PWD=/home/doc ; USER=root ; COMMAND=/usr/bin/systemctl restart sshd`,
      },
    ],
  },
  {
    type: "cards",
    heading: "Reading a sudoers rule",
    text: "Every rule follows the pattern `who  where=(as_whom)  what`.",
    items: [
      {
        heading: "Rule syntax",
        points: [
          "`ok ALL=(ALL) ALL`: user ok, on any host, as any user, any command.",
          "`%wheel ALL=(ALL) ALL`: a `%` prefix means a group.",
          "`doc ALL=(root) /usr/bin/systemctl restart httpd`: one exact command.",
          "`backup ALL=(root) NOPASSWD: /usr/bin/rsync`: no password prompt.",
        ],
      },
      {
        heading: "Aliases",
        points: [
          "`User_Alias ADMINS = ok, doc` groups users.",
          "`Cmnd_Alias NET = /usr/bin/nmcli, /usr/sbin/ip` groups commands.",
          "`Host_Alias WEB = web1, web2` groups hosts for shared sudoers files.",
          "Alias names must be UPPERCASE.",
        ],
      },
      {
        heading: "Safe editing",
        points: [
          "Always use `visudo` or `visudo -f <file>`, never a plain editor.",
          "Drop-in files in `/etc/sudoers.d/` must not contain `.` or end in `~`, or they are ignored.",
          "Keep drop-in files at mode `0440`, owned by root.",
          "Run `visudo -c` after changes to validate everything.",
        ],
      },
      {
        heading: "Rules to avoid",
        points: [
          "`ALL` with `NOPASSWD` for human users.",
          "Allowing editors, shells or `less`: they can spawn a root shell.",
          "Wildcards in arguments, e.g. `/usr/bin/cat /var/log/*`, which can match `../../etc/shadow`.",
          "Commands in user-writable directories.",
        ],
      },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "A broken sudoers file locks out every admin",
    text: "If `/etc/sudoers` has a syntax error, sudo refuses to run for everyone. `visudo` prevents this by checking syntax before saving. Keep a root session open while testing new rules. If you are already locked out, use `su -` with the root password, or boot into rescue mode and fix the file.",
  },
  {
    type: "callout",
    tone: "tip",
    title: "Use full paths in sudo rules",
    text: "Commands in sudoers must be absolute paths. Find them with `command -v systemctl`. On RHEL 9 most tools live in `/usr/bin` and `/usr/sbin`, which are no longer separate from `/bin` and `/sbin`.",
  },
  {
    type: "practice",
    items: [
      "Log in as `ok`, run `su` and then `su -`, and compare `pwd` and `echo $PATH` in each.",
      "Add `ok` to the `wheel` group and confirm with `sudo id`.",
      "Create `/etc/sudoers.d/webops` with `visudo -f` so that `doc` can only restart and check `httpd`.",
      "Log in as `doc`, run `sudo -l` and try a command that is not allowed.",
      "Find the denied attempt in `/var/log/secure`.",
      "Run `visudo -c` and confirm every file parses OK.",
    ],
    footer: "Next, learn how inodes, hard links and soft links work in Hard Links and Soft Links.",
  },
];

export default function LinuxSuperUserPage() {
  return <LessonTemplate course="linux" slug="super-user" blocks={blocks} />;
}
