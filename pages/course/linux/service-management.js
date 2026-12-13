// pages/course/linux/service-management.js
import React from "react";
import { FiSettings, FiFileText, FiRefreshCw, FiLayers } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "systemd and services",
    paragraphs: [
      "On RHEL 7 and later, **systemd** is PID 1. It starts services at boot, restarts them when they crash, tracks their processes in control groups and collects their logs in the **journal**.",
      "Everything systemd manages is a **unit**. A service such as `sshd.service` is one unit type; others include `.socket`, `.timer`, `.mount` and `.target`. You control units with `systemctl` and read their logs with `journalctl`. The old `service httpd start` and `chkconfig` commands still work on RHEL 9 but simply redirect to `systemctl`.",
    ],
  },
  {
    type: "features",
    heading: "Key concepts",
    cols: 2,
    items: [
      { icon: FiRefreshCw, title: "Start versus enable", text: "`start` runs a service **now**. `enable` makes it start **at boot**. They are independent: use `enable --now` to do both." },
      { icon: FiFileText, title: "Unit file locations", text: "Vendor units live in `/usr/lib/systemd/system/`. Your own units and overrides go in `/etc/systemd/system/`, which takes priority." },
      { icon: FiLayers, title: "Dependencies", text: "Units declare ordering (`After=`, `Before=`) and requirements (`Wants=`, `Requires=`), so systemd can start them in parallel safely." },
      { icon: FiSettings, title: "The journal", text: "stdout and stderr of every service are captured. `journalctl -u <unit>` shows them with timestamps." },
    ],
  },
  {
    type: "table",
    heading: "systemctl commands",
    columns: ["Command", "What it does"],
    rows: [
      ["systemctl start httpd", "Start the service now."],
      ["systemctl stop httpd", "Stop the service now."],
      ["systemctl restart httpd", "Stop then start. Drops active connections."],
      ["systemctl reload httpd", "Re-read the configuration without stopping, if the service supports it."],
      ["systemctl reload-or-restart httpd", "Reload if supported, otherwise restart."],
      ["systemctl enable --now httpd", "Enable at boot and start immediately."],
      ["systemctl disable httpd", "Do not start at boot (does not stop it now)."],
      ["systemctl mask httpd", "Link the unit to `/dev/null` so nothing can start it, not even manually. `unmask` reverses it."],
      ["systemctl status httpd", "State, main PID, memory, cgroup processes and the last log lines."],
      ["systemctl is-active / is-enabled / is-failed", "One-word answers with exit codes, ideal for scripts."],
      ["systemctl list-units --type=service", "Loaded services and their current state. Add `--all` to include inactive ones."],
      ["systemctl list-unit-files --type=service", "Every installed service and whether it is enabled."],
      ["systemctl --failed", "Only units that failed."],
      ["systemctl cat / edit httpd", "Show the unit file, or create an override drop-in."],
      ["systemctl daemon-reload", "Reload unit files after you change them on disk."],
    ],
  },
  {
    type: "terminal",
    heading: "Managing a service",
    text: "Install Apache first if you want to follow along: `dnf install -y httpd`.",
    snippets: [
      {
        title: "Start, enable and check a service",
        description: "`enable` creates a symlink in the `.wants` directory of `multi-user.target`.",
        content: `[root@localhost ~]# systemctl enable --now httpd
Created symlink /etc/systemd/system/multi-user.target.wants/httpd.service → /usr/lib/systemd/system/httpd.service.
[root@localhost ~]# systemctl status httpd
● httpd.service - The Apache HTTP Server
     Loaded: loaded (/usr/lib/systemd/system/httpd.service; enabled; preset: disabled)
     Active: active (running) since Sun 2026-12-13 12:01:15 IST; 4s ago
       Docs: man:httpd.service(8)
   Main PID: 5120 (httpd)
     Status: "Started, listening on: port 80"
      Tasks: 177 (limit: 22950)
     Memory: 25.6M
        CPU: 88ms
     CGroup: /system.slice/httpd.service
             ├─5120 /usr/sbin/httpd -DFOREGROUND
             ├─5121 /usr/sbin/httpd -DFOREGROUND
             └─5122 /usr/sbin/httpd -DFOREGROUND

Dec 13 12:01:15 localhost systemd[1]: Starting The Apache HTTP Server...
Dec 13 12:01:15 localhost httpd[5120]: Server configured, listening on: port 80
Dec 13 12:01:15 localhost systemd[1]: Started The Apache HTTP Server.`,
      },
      {
        title: "Quick checks for scripts",
        description: "These print one word and set the exit code, so they work directly in `if` statements.",
        content: `[root@localhost ~]# systemctl is-active httpd
active
[root@localhost ~]# systemctl is-enabled httpd
enabled
[root@localhost ~]# systemctl is-active cups
inactive
[root@localhost ~]# systemctl is-active --quiet httpd && echo "web is up"
web is up`,
      },
      {
        title: "List services and find failures",
        description: "Run `systemctl --failed` first whenever something is wrong after a reboot.",
        content: `[root@localhost ~]# systemctl list-units --type=service --state=running | head -5
  UNIT                     LOAD   ACTIVE SUB     DESCRIPTION
  auditd.service           loaded active running Security Auditing Service
  chronyd.service          loaded active running NTP client/server
  crond.service            loaded active running Command Scheduler
  firewalld.service        loaded active running firewalld - dynamic firewall daemon
[root@localhost ~]# systemctl --failed
  UNIT          LOAD   ACTIVE SUB    DESCRIPTION
● mysqld.service loaded failed failed MySQL 8.0 database server

LOAD   = Reflects whether the unit definition was properly loaded.
ACTIVE = The high-level unit activation state, i.e. generalization of SUB.
SUB    = The low-level unit activation state, values depend on unit type.
1 loaded units listed.`,
      },
      {
        title: "Mask a service so nothing can start it",
        description: "Useful when two services conflict, such as `iptables` and `firewalld`, or when a service must stay off for security reasons.",
        content: `[root@localhost ~]# systemctl mask --now cups
Created symlink /etc/systemd/system/cups.service → /dev/null.
[root@localhost ~]# systemctl start cups
Failed to start cups.service: Unit cups.service is masked.
[root@localhost ~]# systemctl unmask cups
Removed "/etc/systemd/system/cups.service".`,
      },
    ],
  },
  {
    type: "text",
    heading: "Anatomy of a unit file",
    paragraphs: [
      "A service unit is an INI-style text file with three sections. **[Unit]** describes it and its dependencies. **[Service]** says how to run it: `Type=`, `ExecStart=`, the user to run as and the restart policy. **[Install]** says which target pulls it in when you run `systemctl enable`; for normal services that is `WantedBy=multi-user.target`.",
      "Never edit files in `/usr/lib/systemd/system/` because package updates overwrite them. Use `systemctl edit <unit>` to create a drop-in override in `/etc/systemd/system/<unit>.d/override.conf`, or copy the whole unit to `/etc/systemd/system/`.",
    ],
  },
  {
    type: "terminal",
    heading: "Writing your own service",
    snippets: [
      {
        title: "Create a custom service unit",
        description: "This runs a small health-check script as the unprivileged user `ok` and restarts it if it crashes.",
        content: `[root@localhost ~]# cat /usr/local/bin/healthcheck.sh
#!/bin/bash
while true; do
    echo "$(date '+%F %T') load: $(cut -d' ' -f1 /proc/loadavg)"
    sleep 60
done
[root@localhost ~]# chmod 755 /usr/local/bin/healthcheck.sh
[root@localhost ~]# vi /etc/systemd/system/healthcheck.service
[root@localhost ~]# cat /etc/systemd/system/healthcheck.service
[Unit]
Description=Simple load health check
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=ok
ExecStart=/usr/local/bin/healthcheck.sh
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target`,
      },
      {
        title: "Reload systemd and start the new unit",
        description: "systemd caches unit files, so run `daemon-reload` after creating or changing one.",
        content: `[root@localhost ~]# systemctl daemon-reload
[root@localhost ~]# systemctl enable --now healthcheck
Created symlink /etc/systemd/system/multi-user.target.wants/healthcheck.service → /etc/systemd/system/healthcheck.service.
[root@localhost ~]# systemctl status healthcheck --no-pager
● healthcheck.service - Simple load health check
     Loaded: loaded (/etc/systemd/system/healthcheck.service; enabled; preset: disabled)
     Active: active (running) since Sun 2026-12-13 12:10:41 IST; 3s ago
   Main PID: 5301 (healthcheck.sh)
     CGroup: /system.slice/healthcheck.service
             ├─5301 /bin/bash /usr/local/bin/healthcheck.sh
             └─5303 sleep 60`,
      },
      {
        title: "Override a vendor unit with systemctl edit",
        description: "The drop-in only contains the settings you change. Here httpd is told to restart automatically.",
        content: `[root@localhost ~]# systemctl edit httpd
### Editing /etc/systemd/system/httpd.service.d/override.conf
[Service]
Restart=on-failure
RestartSec=3
[root@localhost ~]# systemctl cat httpd | tail -4
# /etc/systemd/system/httpd.service.d/override.conf
[Service]
Restart=on-failure
RestartSec=3
[root@localhost ~]# systemctl restart httpd`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Reading logs with journalctl",
    snippets: [
      {
        title: "Logs for one unit, live and by time",
        description: "`-u` filters by unit, `-f` follows new lines, `--since` and `--until` take dates or words like `today` and `1 hour ago`.",
        content: `[root@localhost ~]# journalctl -u healthcheck --since "10 min ago" --no-pager
Dec 13 12:10:41 localhost systemd[1]: Started Simple load health check.
Dec 13 12:10:41 localhost healthcheck.sh[5301]: 2026-12-13 12:10:41 load: 0.08
Dec 13 12:11:41 localhost healthcheck.sh[5301]: 2026-12-13 12:11:41 load: 0.05
[root@localhost ~]# journalctl -u httpd -f
Dec 13 12:14:02 localhost systemd[1]: Started The Apache HTTP Server.
^C
[root@localhost ~]# journalctl -u sshd --since "2026-12-13 09:00" --until "2026-12-13 10:00" | grep Failed
Dec 13 09:41:17 localhost sshd[3920]: Failed password for dom from 192.168.1.50 port 50122 ssh2`,
      },
      {
        title: "Logs from this boot and errors only",
        description: "`-b` limits to the current boot, `-b -1` to the previous one. `-p err` shows priority error and worse. `-x` adds explanations, `-e` jumps to the end.",
        content: `[root@localhost ~]# journalctl -b -p err --no-pager | tail -3
Dec 13 09:12:51 localhost mysqld[1420]: [ERROR] [MY-010273] [Server] Could not create unix socket lock file /var/lib/mysql/mysql.sock.lock.
Dec 13 09:12:51 localhost systemd[1]: mysqld.service: Main process exited, code=exited, status=1/FAILURE
Dec 13 09:12:51 localhost systemd[1]: Failed to start MySQL 8.0 database server.
[root@localhost ~]# journalctl --list-boots
IDX BOOT ID                          FIRST ENTRY                 LAST ENTRY
 -1 4b1c2e0d9f6a4e7b8c3d2a1f0e9d8c7b Sat 2026-12-12 08:30:02 IST Sat 2026-12-12 22:14:55 IST
  0 9a8b7c6d5e4f40318273645546372819 Sun 2026-12-13 09:12:30 IST Sun 2026-12-13 12:15:10 IST`,
      },
    ],
  },
  {
    type: "table",
    heading: "Troubleshooting a failed service",
    columns: ["Step", "Command and what to look for"],
    rows: [
      ["1. Status", "`systemctl status <unit> -l --no-pager`: exit code and last log lines."],
      ["2. Full log", "`journalctl -xeu <unit>`: the real error message is usually a few lines above the systemd failure line."],
      ["3. Config syntax", "Use the service's own checker: `httpd -t`, `sshd -t`, `nginx -t`, `named-checkconf`."],
      ["4. Port in use", "`ss -tlnp | grep :80` to see if another process already holds the port."],
      ["5. SELinux", "`ausearch -m avc -ts recent` for denials, e.g. a non-standard port or file context."],
      ["6. Unit file", "`systemctl cat <unit>` and `systemd-analyze verify <file>`. Did you run `daemon-reload`?"],
      ["7. Start limit", "`start request repeated too quickly` means it crashed in a loop. Fix the cause, then `systemctl reset-failed <unit>`."],
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Prefer reload over restart in production",
    text: "`systemctl reload` applies new configuration without dropping connections for services like httpd, nginx and sshd. Validate the config first (`httpd -t`), because a bad config with `restart` takes the service down.",
  },
  {
    type: "practice",
    items: [
      "Install httpd, then start and enable it in one command and confirm with `systemctl is-enabled httpd`.",
      "Run `systemctl list-unit-files --type=service --state=enabled` and identify three services you recognise.",
      "Mask `cups`, try to start it, then unmask it.",
      "Create `healthcheck.service` as shown, run `daemon-reload`, start it and follow its log with `journalctl -u healthcheck -f`.",
      "Add a `Restart=on-failure` drop-in to httpd with `systemctl edit`, then `kill -9` its main PID and watch it come back (a plain SIGTERM counts as a clean exit and is not restarted).",
      "Break `/etc/httpd/conf/httpd.conf` on purpose, try a restart and diagnose it using the troubleshooting table.",
    ],
    footer: "Next, learn how systemd targets replace SysV run levels in Run Levels and systemd Targets.",
  },
];

export default function LinuxServiceManagementPage() {
  return <LessonTemplate course="linux" slug="service-management" blocks={blocks} />;
}
