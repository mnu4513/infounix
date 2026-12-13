// pages/course/shell-scripting/system-monitoring.js
import React from "react";
import { FiActivity, FiCpu, FiHardDrive, FiAlertTriangle } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Project: a server health-check script",
    paragraphs: [
      "In this project you build `health_check.sh`, a script that checks the most important signs of server health in one run: **CPU load** compared with the number of cores, **memory** usage, **disk** usage for every filesystem with its own thresholds, **failed services** and the **top processes**. Each check prints `OK`, `WARN` or `CRIT`, in colour when you run it in a terminal.",
      "The script returns exit code `0` when everything is fine, `1` for warnings and `2` for critical problems, the same convention used by Nagios-style monitoring plugins. Run it by hand during an incident, or every few minutes from cron with an optional email alert.",
    ],
  },
  {
    type: "features",
    heading: "Where the data comes from",
    items: [
      { icon: FiCpu, title: "CPU load", text: "The 1-minute load from `/proc/loadavg` divided by `nproc`. A load of 4 on 4 cores is 100% of capacity." },
      { icon: FiActivity, title: "Memory", text: "`MemTotal` and `MemAvailable` from `/proc/meminfo`. Used % is based on **available**, so page cache is not counted as used." },
      { icon: FiHardDrive, title: "Disk", text: "`df --output=target,pcent` for each real filesystem; tmpfs and devtmpfs are excluded. Thresholds can be set per mount point." },
    ],
  },
  {
    type: "table",
    heading: "Default thresholds",
    text: "Tune these at the top of the script. A busy build server needs different limits from a quiet web server.",
    columns: ["Check", "WARN at", "CRIT at"],
    rows: [
      ["Load (% of cores)", "100%", "200%"],
      ["Memory used", "80%", "90%"],
      ["Disk used (default)", "80%", "90%"],
      ["Disk `/var`", "75%", "85%"],
      ["Disk `/boot`", "70%", "85%"],
      ["Failed systemd units", "1 or more", "-"],
    ],
  },
  {
    type: "terminal",
    heading: "The complete script",
    snippets: [
      {
        title: "health_check.sh",
        label: "/usr/local/bin/health_check.sh",
        content: `#!/bin/bash
# health_check.sh - server health report with OK / WARN / CRIT status
# Usage:  health_check.sh [-q]    -q = quiet, print only problems (for cron)
# Exit:   0 = all OK, 1 = warning, 2 = critical

set -euo pipefail
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin

# ---------- Thresholds ----------
LOAD_WARN=100        # load as % of CPU cores
LOAD_CRIT=200
MEM_WARN=80
MEM_CRIT=90
DISK_WARN=80         # default for every filesystem
DISK_CRIT=90
declare -A DISK_LIMITS=( ["/var"]="75:85" ["/boot"]="70:85" )

ALERT_EMAIL=""       # e.g. "admin@example.com" (needs the mail command)

# ---------- Setup ----------
QUIET=0
[[ "\${1:-}" == "-q" ]] && QUIET=1

HOST=$(hostname -s)
STATUS=0             # highest severity seen: 0 OK, 1 WARN, 2 CRIT
ALERTS=()

if [[ -t 1 ]]; then  # colours only when writing to a terminal
    GREEN=$'\\e[32m'; YELLOW=$'\\e[33m'; RED=$'\\e[31m'; RESET=$'\\e[0m'
else
    GREEN=""; YELLOW=""; RED=""; RESET=""
fi

# ---------- Functions ----------
# level_for VALUE WARN CRIT  ->  prints OK, WARN or CRIT
level_for() {
    local value=$1 warn=$2 crit=$3
    if (( value >= crit )); then
        echo CRIT
    elif (( value >= warn )); then
        echo WARN
    else
        echo OK
    fi
}

# report LEVEL MESSAGE
report() {
    local level=$1 color
    shift
    case $level in
        OK)   color=$GREEN ;;
        WARN) color=$YELLOW
              if (( STATUS < 1 )); then STATUS=1; fi
              ALERTS+=("WARN: $*") ;;
        CRIT) color=$RED
              STATUS=2
              ALERTS+=("CRIT: $*") ;;
    esac
    if [[ $level != OK || $QUIET -eq 0 ]]; then
        printf '%s[%-4s]%s %s\\n' "$color" "$level" "$RESET" "$*"
    fi
}

check_load() {
    local cores load1 load_pct
    cores=$(nproc)
    load1=$(cut -d ' ' -f1 /proc/loadavg)
    load_pct=$(awk -v l="$load1" -v c="$cores" 'BEGIN { printf "%d", l * 100 / c }')
    report "$(level_for "$load_pct" "$LOAD_WARN" "$LOAD_CRIT")" \\
        "Load $load1 on $cores cores ($load_pct% of capacity)"
}

check_memory() {
    local total avail used_pct
    read -r total avail < <(awk '/^MemTotal:/ {t=$2} /^MemAvailable:/ {a=$2} END {print t, a}' /proc/meminfo)
    used_pct=$(( (total - avail) * 100 / total ))
    report "$(level_for "$used_pct" "$MEM_WARN" "$MEM_CRIT")" \\
        "Memory $used_pct% used ($(( avail / 1024 )) MiB available of $(( total / 1024 )) MiB)"
}

check_disks() {
    local mount pct limits warn crit
    while read -r mount pct; do
        [[ $pct =~ ^[0-9]+$ ]] || continue      # skip filesystems that report "-"
        limits=\${DISK_LIMITS[$mount]:-"$DISK_WARN:$DISK_CRIT"}
        warn=\${limits%%:*}
        crit=\${limits##*:}
        report "$(level_for "$pct" "$warn" "$crit")" \\
            "Disk $mount $pct% used (warn $warn%, crit $crit%)"
    done < <(df --output=target,pcent -x tmpfs -x devtmpfs -x squashfs \\
             -x overlay -x efivarfs | tail -n +2 | tr -d '%')
}

check_services() {
    local failed
    failed=$(systemctl --failed --no-legend --plain | awk '{print $1}' | paste -sd ' ')
    if [[ -n "$failed" ]]; then
        report WARN "Failed units: $failed"
    else
        report OK "No failed systemd units"
    fi
}

show_top_processes() {
    local procs
    procs=$(ps -eo pid,user,%cpu,%mem,comm --sort=-%cpu)
    echo
    echo "Top 5 processes by CPU:"
    head -n 6 <<< "$procs"
}

send_alert() {
    local subject="[health] $HOST: $1"
    local body
    body=$(printf '%s\\n' "\${ALERTS[@]}")
    logger -t health_check "$subject - \${ALERTS[*]}"
    if [[ -n "$ALERT_EMAIL" ]] && command -v mail > /dev/null; then
        mail -s "$subject" "$ALERT_EMAIL" <<< "$body" || true
    fi
}

# ---------- Main ----------
if (( QUIET == 0 )); then
    echo "Health check for $HOST - $(date '+%F %T') - $(uptime -p)"
    echo "------------------------------------------------------------"
fi

check_load
check_memory
check_disks
check_services
(( QUIET == 0 )) && show_top_processes

case $STATUS in
    0) (( QUIET == 0 )) && echo && echo "\${GREEN}Overall: OK\${RESET}" ;;
    1) echo; echo "\${YELLOW}Overall: WARNING\${RESET}"; send_alert WARNING ;;
    2) echo; echo "\${RED}Overall: CRITICAL\${RESET}";  send_alert CRITICAL ;;
esac

exit "$STATUS"`,
      },
    ],
  },
  {
    type: "cards",
    heading: "How it works",
    items: [
      { heading: "Severity and exit code", points: ["`STATUS` only ever goes up: a later OK cannot hide an earlier CRIT.", "`report` collects every WARN and CRIT in the `ALERTS` array.", "`exit \"$STATUS\"` lets cron wrappers and monitoring tools act on the result.", "`[[ -t 1 ]]` turns colours off when output goes to a file, so logs stay clean."] },
      { heading: "Safe under set -euo pipefail", points: ["Bash cannot compare decimals, so `awk` converts the load to an integer percentage.", "`ps` output is saved in a variable before `head`, so `head` closing the pipe early cannot fail the script.", "`if (( ... )); then` is used instead of `(( ... )) && ...` inside functions, where a false test could become the function's exit status.", "`\${DISK_LIMITS[$mount]:-...}` falls back to the defaults without tripping `set -u`."] },
    ],
  },
  {
    type: "terminal",
    heading: "Running it",
    snippets: [
      {
        title: "Normal run",
        description: "On a terminal the `[OK]`, `[WARN]` and `[CRIT]` tags are green, yellow and red.",
        content: `[root@server1 ~]# install -m 755 health_check.sh /usr/local/bin/
[root@server1 ~]# health_check.sh
Health check for server1 - 2026-12-13 11:30:02 - up 12 days, 4 hours, 7 minutes
------------------------------------------------------------
[OK  ] Load 1.12 on 4 cores (28% of capacity)
[OK  ] Memory 46% used (4120 MiB available of 7678 MiB)
[WARN] Disk / 84% used (warn 80%, crit 90%)
[OK  ] Disk /boot 33% used (warn 70%, crit 85%)
[OK  ] Disk /app 19% used (warn 80%, crit 90%)
[OK  ] No failed systemd units

Top 5 processes by CPU:
    PID USER     %CPU %MEM COMMAND
   1340 mysql    12.1 16.0 mysqld
   4821 ok        6.4 11.6 java
   2211 apache    0.8  0.4 httpd
   1043 root      0.1  0.1 sshd
      1 root      0.0  0.2 systemd

Overall: WARNING
[root@server1 ~]# echo $?
1`,
      },
      {
        title: "A server in trouble",
        content: `[root@server2 ~]# health_check.sh -q
[CRIT] Load 9.84 on 4 cores (246% of capacity)
[CRIT] Memory 94% used (452 MiB available of 7678 MiB)
[WARN] Failed units: app.service

Overall: CRITICAL
[root@server2 ~]# echo $?
2
[root@server2 ~]# journalctl -t health_check -n 1 --no-pager
Dec 13 11:31:40 server2 health_check[7012]: [health] server2: CRITICAL - CRIT: Load 9.84 on 4 cores (246% of capacity) CRIT: Memory 94% used (452 MiB available of 7678 MiB) WARN: Failed units: app.service`,
      },
      {
        title: "Run it from cron every 10 minutes",
        description: "With `-q` the log only grows when something is wrong. Set `ALERT_EMAIL` in the script to get an email as well.",
        content: `[root@server1 ~]# cat /etc/cron.d/health-check
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin
*/10 * * * * root /usr/local/bin/health_check.sh -q >> /var/log/health_check.log 2>&1
[root@server1 ~]# tail -3 /var/log/health_check.log
[WARN] Disk / 84% used (warn 80%, crit 90%)

Overall: WARNING`,
      },
      {
        title: "Optional: a webhook alert",
        description: "Replace or extend `send_alert` to post to Slack, Teams or any chat tool that accepts an incoming webhook.",
        content: `WEBHOOK_URL="https://hooks.example.com/services/T000/B000/XXXX"

send_webhook() {
    local text="$HOST health: $1"
    curl -fsS -m 10 -X POST -H 'Content-Type: application/json' \\
         -d "{\\"text\\": \\"$text\\"}" "$WEBHOOK_URL" > /dev/null || true
}`,
      },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Avoid alert storms",
    text: "A check every 10 minutes sends 6 emails an hour for the same full disk. A simple fix is to store the last status in a file such as `/var/tmp/health_check.last` and only alert when it changes. For many servers, move to a real monitoring system (Prometheus, Zabbix, Nagios) and reuse the same checks there.",
  },
  {
    type: "callout",
    tone: "warning",
    title: "The script must not become the problem",
    text: "Keep checks cheap: no `du` over whole filesystems, no `find /` every few minutes. Use `timeout 10` around anything that can hang, such as `df` on a stale NFS mount.",
  },
  {
    type: "practice",
    items: [
      "Run the script on your VM and lower `DISK_WARN` until one filesystem shows `WARN`.",
      "Create CPU load with `yes > /dev/null &` (once per core) and watch the load check change.",
      "Add an inode check using `df --output=target,ipcent`.",
      "Schedule the script every 5 minutes with `-q` and confirm the log stays empty while all is OK.",
      "Store the last status in a file and send an alert only when the status changes.",
    ],
    footer: "Next, pull everything together with Best Practices.",
  },
];

export default function ShellSystemMonitoringPage() {
  return <LessonTemplate course="shell" slug="system-monitoring" blocks={blocks} />;
}
