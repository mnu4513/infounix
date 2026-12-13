// pages/course/shell-scripting/backup-automation.js
import React from "react";
import { FiArchive, FiSave, FiRefreshCw, FiShield } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Project: an automated backup script",
    paragraphs: [
      "In this project you build `backup.sh`, a script that archives important directories into a **date-stamped** `.tar.gz` file, verifies the archive, deletes backups older than a retention period and logs every step. It then runs every night from cron.",
      "It uses almost everything from the earlier lessons: variables, arrays, functions, conditionals, exit codes, traps and I/O redirection. The goal is a script you could actually put on a server: it **stops on errors**, never leaves a half-written archive behind and tells you clearly what happened.",
    ],
  },
  {
    type: "features",
    heading: "What the script does",
    cols: 2,
    items: [
      { icon: FiShield, title: "Checks before it starts", text: "Runs as root, makes sure every source exists and that the backup disk has enough free space." },
      { icon: FiArchive, title: "Creates a verified archive", text: "Writes to a `.part` file, tests it with `tar -tzf`, then renames it and stores a SHA-256 checksum." },
      { icon: FiRefreshCw, title: "Applies retention", text: "Deletes archives older than `RETENTION_DAYS` with `find -mtime +N -delete`, so the disk never fills up." },
      { icon: FiSave, title: "Logs and alerts", text: "Every message is timestamped in `/var/log/backup.log`. On failure it exits non-zero and can send an email." },
    ],
  },
  {
    type: "table",
    heading: "Configuration variables",
    text: "All settings live at the top of the script so you can change them without touching the logic.",
    columns: ["Variable", "Example", "Purpose"],
    rows: [
      ["SOURCES", "`(/etc /home /var/www)`", "Bash array of directories to back up."],
      ["BACKUP_DIR", "`/backup`", "Where archives are stored. Ideally a separate disk or NFS mount."],
      ["RETENTION_DAYS", "`7`", "Archives older than this many days are deleted."],
      ["MIN_FREE_MB", "`1024`", "Abort if less than this much space is free on the backup disk."],
      ["LOG_FILE", "`/var/log/backup.log`", "Timestamped log of every run."],
      ["ALERT_EMAIL", "`\"\"` or `admin@example.com`", "If set, a failure email is sent (needs a working `mail` command)."],
    ],
  },
  {
    type: "terminal",
    heading: "The complete script",
    snippets: [
      {
        title: "backup.sh",
        label: "/usr/local/sbin/backup.sh",
        content: `#!/bin/bash
# backup.sh - date-stamped tar.gz backups with verification and retention
# Usage: backup.sh            (run as root, usually from cron)

set -euo pipefail
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin

# ---------- Configuration ----------
SOURCES=(/etc /home /var/www)
BACKUP_DIR="/backup"
RETENTION_DAYS=7
MIN_FREE_MB=1024
LOG_FILE="/var/log/backup.log"
ALERT_EMAIL=""                      # e.g. "admin@example.com"

# ---------- Derived values ----------
HOST=$(hostname -s)
STAMP=$(date +%Y%m%d_%H%M%S)
ARCHIVE="$BACKUP_DIR/$HOST-$STAMP.tar.gz"
TMP_ARCHIVE=""

# ---------- Functions ----------
log() {
    local level=$1
    shift
    echo "$(date '+%F %T') [$level] $*" | tee -a "$LOG_FILE"
}

fail() {
    log ERROR "$*"
    if [[ -n "$ALERT_EMAIL" ]]; then
        echo "$*" | mail -s "Backup FAILED on $HOST" "$ALERT_EMAIL" || true
    fi
    exit 1
}

cleanup() {
    # Remove a half-written archive if the script stops early
    if [[ -n "$TMP_ARCHIVE" && -f "$TMP_ARCHIVE" ]]; then
        rm -f "$TMP_ARCHIVE"
        log WARN "Removed incomplete file $TMP_ARCHIVE"
    fi
}
trap cleanup EXIT

# ---------- Pre-checks ----------
[[ $EUID -eq 0 ]] || fail "This script must be run as root"

mkdir -p "$BACKUP_DIR"
[[ -w "$BACKUP_DIR" ]] || fail "$BACKUP_DIR is not writable"

for src in "\${SOURCES[@]}"; do
    [[ -e "$src" ]] || fail "Source $src not found"
done

free_mb=$(df -Pm "$BACKUP_DIR" | awk 'NR==2 {print $4}')
(( free_mb >= MIN_FREE_MB )) || fail "Only $free_mb MB free in $BACKUP_DIR (need $MIN_FREE_MB)"

# ---------- Backup ----------
log INFO "Backup started on $HOST"
log INFO "Sources: \${SOURCES[*]}"
log INFO "Creating $ARCHIVE"

TMP_ARCHIVE="$ARCHIVE.part"
rc=0
# -C / with relative paths stores etc/..., home/... (no leading slash)
tar -czf "$TMP_ARCHIVE" -C / "\${SOURCES[@]#/}" 2>> "$LOG_FILE" || rc=$?

if (( rc > 1 )); then
    fail "tar failed with exit code $rc (see $LOG_FILE)"
elif (( rc == 1 )); then
    log WARN "Some files changed while they were being archived"
fi

tar -tzf "$TMP_ARCHIVE" > /dev/null || fail "Archive verification failed"
mv "$TMP_ARCHIVE" "$ARCHIVE"
TMP_ARCHIVE=""

( cd "$BACKUP_DIR" && sha256sum "$(basename "$ARCHIVE")" > "$ARCHIVE.sha256" )
size=$(du -h "$ARCHIVE" | cut -f1)
log INFO "Archive verified: $size"

# ---------- Retention ----------
log INFO "Removing backups older than $RETENTION_DAYS days"
deleted=$(find "$BACKUP_DIR" -maxdepth 1 -type f -name "$HOST-*.tar.gz*" \\
          -mtime +"$RETENTION_DAYS" -print -delete | wc -l)
log INFO "Deleted $deleted old file(s)"

log INFO "Backup finished in $SECONDS seconds"
exit 0`,
      },
    ],
  },
  {
    type: "cards",
    heading: "Details worth understanding",
    items: [
      { heading: "Error handling", points: ["`set -euo pipefail` stops on any failed command, unset variable or failed pipe stage.", "`tar ... || rc=$?` captures tar's exit code without triggering `set -e`.", "tar exit code `1` means files changed during the backup (a warning); `2` is a fatal error.", "`trap cleanup EXIT` runs on every exit, so no `.part` file is left behind."] },
      { heading: "Paths and retention", points: ["`\"\${SOURCES[@]#/}\"` strips the leading `/` from each source, which avoids tar's warning and makes restores to another directory easy.", "`find -mtime +7` matches files modified more than 7 full days ago.", "`-maxdepth 1` and the `$HOST-*` pattern make sure only this script's files are deleted.", "`$SECONDS` is a bash built-in counting seconds since the script started."] },
    ],
  },
  {
    type: "terminal",
    heading: "Running and scheduling it",
    snippets: [
      {
        title: "Install and run manually",
        content: `[root@server1 ~]# install -m 700 backup.sh /usr/local/sbin/backup.sh
[root@server1 ~]# /usr/local/sbin/backup.sh
2026-12-13 11:02:10 [INFO] Backup started on server1
2026-12-13 11:02:10 [INFO] Sources: /etc /home /var/www
2026-12-13 11:02:10 [INFO] Creating /backup/server1-20261213_110210.tar.gz
2026-12-13 11:02:31 [INFO] Archive verified: 412M
2026-12-13 11:02:31 [INFO] Removing backups older than 7 days
2026-12-13 11:02:31 [INFO] Deleted 2 old file(s)
2026-12-13 11:02:31 [INFO] Backup finished in 21 seconds
[root@server1 ~]# echo $?
0
[root@server1 ~]# ls -lh /backup
-rw-r--r--. 1 root root 409M Dec 12 02:00 server1-20261212_020001.tar.gz
-rw-r--r--. 1 root root   97 Dec 12 02:00 server1-20261212_020001.tar.gz.sha256
-rw-r--r--. 1 root root 412M Dec 13 11:02 server1-20261213_110210.tar.gz
-rw-r--r--. 1 root root   97 Dec 13 11:02 server1-20261213_110210.tar.gz.sha256`,
      },
      {
        title: "What a failure looks like",
        description: "The script stops before doing any work and returns exit code 1, which cron or a monitoring tool can act on.",
        content: `[root@server1 ~]# /usr/local/sbin/backup.sh
2026-12-13 11:05:44 [ERROR] Only 612 MB free in /backup (need 1024)
[root@server1 ~]# echo $?
1
[ok@server1 ~]$ /usr/local/sbin/backup.sh
-bash: /usr/local/sbin/backup.sh: Permission denied`,
      },
      {
        title: "Schedule it nightly",
        description: "stdout goes to `/dev/null` because `log` already writes to the log file; stderr is appended to the same log so unexpected errors are not lost.",
        content: `[root@server1 ~]# crontab -e
# m h dom mon dow  command
0   2  *   *   *   /usr/local/sbin/backup.sh > /dev/null 2>> /var/log/backup.log
[root@server1 ~]# crontab -l
0   2  *   *   *   /usr/local/sbin/backup.sh > /dev/null 2>> /var/log/backup.log`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Restoring from a backup",
    text: "A backup you have never restored is only a hope. Practise these steps regularly.",
    snippets: [
      {
        title: "Verify, list and restore a single file",
        description: "Restore into a scratch directory first, compare, and only then copy the file back into place.",
        content: `[root@server1 ~]# cd /backup && sha256sum -c server1-20261213_110210.tar.gz.sha256
server1-20261213_110210.tar.gz: OK
[root@server1 backup]# tar -tzf server1-20261213_110210.tar.gz | grep 'etc/ssh/sshd_config$'
etc/ssh/sshd_config
[root@server1 backup]# mkdir -p /tmp/restore
[root@server1 backup]# tar -xzf server1-20261213_110210.tar.gz -C /tmp/restore etc/ssh/sshd_config
[root@server1 backup]# diff /tmp/restore/etc/ssh/sshd_config /etc/ssh/sshd_config
22c22
< PermitRootLogin no
---
> PermitRootLogin yes
[root@server1 backup]# cp -a /tmp/restore/etc/ssh/sshd_config /etc/ssh/sshd_config
[root@server1 backup]# restorecon -v /etc/ssh/sshd_config; sshd -t && systemctl reload sshd`,
      },
      {
        title: "Restore a whole directory",
        description: "`-C /` puts paths back where they came from. `-p` keeps permissions (default for root).",
        content: `[root@server1 ~]# tar -xzpf /backup/server1-20261213_110210.tar.gz -C / var/www
[root@server1 ~]# restorecon -R /var/www
[root@server1 ~]# ls /var/www/html | head -3
index.html
css
images`,
      },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Know what tar cannot do",
    text: "Archiving a running database's data directory gives an inconsistent copy. Dump it first (for example `mysqldump --single-transaction` or `pg_dump`) and back up the dump file. Also keep at least one copy **off the server**, for example with `rsync -a /backup/ backup@nas:/srv/backups/server1/`, because a backup on the same disk dies with the disk.",
  },
  {
    type: "practice",
    items: [
      "Create `/backup`, copy the script, set `SOURCES=(/etc /home)` and run it.",
      "Run it again with `MIN_FREE_MB` set higher than your free space and check the exit code.",
      "Use `touch -d '10 days ago'` on an old archive and confirm the retention step deletes it.",
      "Restore `/etc/hosts` from the archive into `/tmp/restore` and compare it with `diff`.",
      "Schedule the script for 02:00 daily and check `/var/log/backup.log` the next day.",
    ],
    footer: "Next, build a server health-check script in System Monitoring Project.",
  },
];

export default function ShellBackupAutomationPage() {
  return <LessonTemplate course="shell" slug="backup-automation" blocks={blocks} />;
}
