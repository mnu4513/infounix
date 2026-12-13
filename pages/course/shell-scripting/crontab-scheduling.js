// pages/course/shell-scripting/crontab-scheduling.js
import React from "react";
import { FiClock, FiLock, FiFileText, FiCheckCircle } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Scheduling your scripts with cron",
    paragraphs: [
      "Once a script works, the next step is to run it automatically: a cleanup every night, a health check every five minutes, a report every Monday. On Linux that job belongs to **cron**. The crontab syntax itself is covered in the Linux course lesson on cron jobs; this lesson is about writing scripts that **behave correctly when cron runs them**.",
      "cron runs your script with no terminal, a minimal environment, `/bin/sh` as the default shell and nobody watching the output. A script that works perfectly when you type `./script.sh` can fail silently under cron. Making a script **cron-safe** means removing every assumption about the interactive shell.",
    ],
  },
  {
    type: "table",
    heading: "Quick crontab recap",
    columns: ["Entry", "Meaning"],
    rows: [
      ["`*/5 * * * * /home/ok/bin/check.sh`", "Every 5 minutes."],
      ["`30 1 * * * /usr/local/sbin/cleanup.sh`", "Every day at 01:30."],
      ["`0 8 * * 1 /home/ok/bin/weekly_report.sh`", "Mondays at 08:00."],
      ["`@reboot /home/ok/bin/start_agent.sh`", "Once when the server boots."],
      ["`crontab -e` / `crontab -l`", "Edit or list your own crontab."],
    ],
  },
  {
    type: "features",
    heading: "Four rules for cron-safe scripts",
    cols: 2,
    items: [
      { icon: FiFileText, title: "Absolute paths and PATH", text: "cron's `PATH` is only `/usr/bin:/bin`. Set `PATH` at the top of the script and use absolute paths for files. Never rely on the current directory." },
      { icon: FiLock, title: "Prevent overlapping runs", text: "If a run takes longer than the interval, two copies start fighting. `flock -n` on a lock file makes the second copy exit immediately." },
      { icon: FiClock, title: "Log everything", text: "Write timestamped messages to a log file and redirect the job's stdout and stderr in the crontab with `>> file 2>&1`." },
      { icon: FiCheckCircle, title: "Meaningful exit codes", text: "Exit `0` on success and non-zero on failure. cron itself ignores the code, so log it or trigger an alert when it is not zero." },
    ],
  },
  {
    type: "terminal",
    heading: "A complete cron-ready script",
    text: "This script compresses application logs older than one day and deletes archives older than 14 days. It is designed to run nightly as root.",
    snippets: [
      {
        title: "rotate_app_logs.sh",
        label: "/usr/local/sbin/rotate_app_logs.sh",
        content: `#!/bin/bash
# rotate_app_logs.sh - compress old app logs and delete old archives
# Schedule: daily 01:30 via /etc/cron.d/rotate-app-logs

set -euo pipefail

# 1. Fixed environment: never trust the caller's PATH or directory
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin
umask 027
cd /

# 2. Configuration
readonly LOG_DIR="/var/log/app"
readonly KEEP_DAYS=14
readonly LOCK_FILE="/run/lock/rotate_app_logs.lock"
readonly SCRIPT_LOG="/var/log/rotate_app_logs.log"

log() {
    echo "$(date '+%F %T') [$$] $*" >> "$SCRIPT_LOG"
}

# 3. Only one copy at a time: open the lock file on fd 9 and try to lock it
exec 9> "$LOCK_FILE"
if ! flock -n 9; then
    log "Another instance is already running, exiting"
    exit 1
fi

# 4. Sanity checks before doing any work
if [[ ! -d "$LOG_DIR" ]]; then
    log "ERROR: $LOG_DIR does not exist"
    exit 2
fi

log "Start"

to_compress=$(find "$LOG_DIR" -type f -name '*.log' -mtime +0 | wc -l)
find "$LOG_DIR" -type f -name '*.log' -mtime +0 -exec gzip -f {} +

to_delete=$(find "$LOG_DIR" -type f -name '*.log.gz' -mtime +"$KEEP_DAYS" | wc -l)
find "$LOG_DIR" -type f -name '*.log.gz' -mtime +"$KEEP_DAYS" -delete

log "Compressed $to_compress file(s), deleted $to_delete archive(s)"
log "Done"
exit 0`,
      },
      {
        title: "Install it and add the cron entry",
        description: "A file in `/etc/cron.d/` has a **user** column before the command. The redirect catches anything the script prints, including errors from `set -e`.",
        content: `[root@server1 ~]# install -m 750 -o root -g root rotate_app_logs.sh /usr/local/sbin/
[root@server1 ~]# bash -n /usr/local/sbin/rotate_app_logs.sh && echo "syntax OK"
syntax OK
[root@server1 ~]# cat > /etc/cron.d/rotate-app-logs <<'EOF'
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin
MAILTO=root
# m  h  dom mon dow user command
30   1  *   *   *   root /usr/local/sbin/rotate_app_logs.sh >> /var/log/rotate_app_logs.cron.log 2>&1
EOF
[root@server1 ~]# chmod 644 /etc/cron.d/rotate-app-logs`,
      },
      {
        title: "The same job in a user crontab",
        description: "User crontabs have no user column. Note the escaped `\\%`: an unescaped `%` in a crontab line is turned into a newline.",
        content: `[ok@server1 ~]$ crontab -l
PATH=/home/ok/bin:/usr/local/bin:/usr/bin:/bin
# m  h  dom mon dow  command
30   1  *   *   *    /home/ok/bin/rotate_app_logs.sh >> /home/ok/logs/rotate.log 2>&1
0    7  *   *   1-5  /home/ok/bin/report.sh > /home/ok/reports/report-$(date +\\%F).txt 2>&1`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Testing before you trust it",
    snippets: [
      {
        title: "Run it the way cron does",
        description: "`env -i` starts with an empty environment, which is close to what cron gives you. If it works like this, it will work in cron.",
        content: `[root@server1 ~]# env -i SHELL=/bin/sh PATH=/usr/bin:/bin HOME=/root /usr/local/sbin/rotate_app_logs.sh
[root@server1 ~]# echo $?
0
[root@server1 ~]# tail -3 /var/log/rotate_app_logs.log
2026-12-13 10:58:02 [6120] Start
2026-12-13 10:58:02 [6120] Compressed 6 file(s), deleted 2 archive(s)
2026-12-13 10:58:02 [6120] Done`,
      },
      {
        title: "Check the lock works",
        description: "Hold the lock in one terminal and run the script in another. The second copy exits with code 1.",
        content: `[root@server1 ~]# flock /run/lock/rotate_app_logs.lock sleep 60 &
[1] 6188
[root@server1 ~]# /usr/local/sbin/rotate_app_logs.sh; echo "exit=$?"
exit=1
[root@server1 ~]# tail -1 /var/log/rotate_app_logs.log
2026-12-13 10:59:14 [6191] Another instance is already running, exiting`,
      },
      {
        title: "Confirm cron started it",
        description: "`/var/log/cron` proves cron launched the job; your own log proves what it did.",
        content: `[root@server1 ~]# grep rotate_app_logs /var/log/cron | tail -2
Dec 14 01:30:01 server1 CROND[8840]: (root) CMD (/usr/local/sbin/rotate_app_logs.sh >> /var/log/rotate_app_logs.cron.log 2>&1)
Dec 14 01:30:02 server1 CROND[8839]: (root) CMDEND (/usr/local/sbin/rotate_app_logs.sh >> /var/log/rotate_app_logs.cron.log 2>&1)`,
      },
      {
        title: "Lock and alert directly from the crontab",
        description: "If you cannot change a script, wrap it: `flock -n` prevents overlap and `logger` writes failures to the system journal.",
        content: `*/5 * * * * /usr/bin/flock -n /tmp/sync.lock /home/ok/bin/sync.sh >> /home/ok/logs/sync.log 2>&1 || /usr/bin/logger -t sync.sh "failed with exit code $?"

[ok@server1 ~]$ journalctl -t sync.sh --since today
Dec 13 11:05:01 server1 sync.sh[6402]: failed with exit code 1`,
      },
    ],
  },
  {
    type: "table",
    heading: "Cron-safe checklist",
    columns: ["Problem", "Fix"],
    rows: [
      ["`command not found` only in cron", "Set `PATH=` in the script or crontab, or use full paths like `/usr/sbin/ip`."],
      ["Script uses relative paths", "`cd` to a known directory or use absolute paths for every file."],
      ["Bash syntax fails (`[[`, arrays)", "Start with `#!/bin/bash` and make the script executable, or call it as `/bin/bash script.sh`."],
      ["Two runs overlap", "Use `flock -n` on a lock file."],
      ["No idea why it failed", "Log with timestamps and redirect `>> log 2>&1`."],
      ["Job silently fails every night", "Return non-zero exit codes and send an alert (`logger`, mail, webhook) on failure."],
      ["`%` breaks the line", "Escape it as `\\%` inside the crontab, or move the command into the script."],
      ["Needs a variable from `.bashrc`", "cron does not read it. Define the variable in the script or source a config file explicitly."],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Edit with crontab -e, not the spool file",
    text: "Never edit `/var/spool/cron/<user>` directly: `crontab -e` validates the file and tells crond to reload it. For system jobs, files in `/etc/cron.d/` must be owned by root, must not be group or world writable, and their names must not contain a dot.",
  },
  {
    type: "practice",
    items: [
      "Write a script that appends `date` and `uptime` to a log file and schedule it every 2 minutes.",
      "Run the script with `env -i PATH=/usr/bin:/bin` and fix anything that breaks.",
      "Add `flock -n` locking and prove that a second copy exits while the first is running.",
      "Add a crontab entry that writes output to a dated file using an escaped `\\%`.",
      "Make the script exit with code 3 on purpose and send the failure to the journal with `logger`.",
    ],
    footer: "Next, use these techniques to build a real backup script in Backup Automation.",
  },
];

export default function ShellCrontabSchedulingPage() {
  return <LessonTemplate course="shell" slug="crontab-scheduling" blocks={blocks} />;
}
