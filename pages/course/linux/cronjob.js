// pages/course/linux/cronjob.js
import React from "react";
import { FiClock, FiCalendar, FiFileText } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is cron?",
    paragraphs: [
      "**cron** runs commands automatically on a schedule: log cleanup every night, a backup every Sunday, a health check every five minutes. On RHEL 9 the daemon is `crond` (package `cronie`) and it is enabled by default. It wakes up every minute and runs any job whose time matches.",
      "Each user has a personal **crontab** managed with the `crontab` command. There are also system-wide schedules in `/etc/crontab`, `/etc/cron.d/` and the `/etc/cron.{hourly,daily,weekly,monthly}` directories. For a job that runs only **once** at a later time, use `at` instead.",
    ],
  },
  {
    type: "features",
    heading: "Scheduling tools",
    items: [
      { icon: FiClock, title: "crontab", text: "Per-user recurring jobs. Stored in `/var/spool/cron/<user>`, but always edit them with `crontab -e`, never directly." },
      { icon: FiCalendar, title: "anacron", text: "Runs `cron.daily`, `cron.weekly` and `cron.monthly` and catches up on runs missed while the machine was off. Configured in `/etc/anacrontab`." },
      { icon: FiFileText, title: "at", text: "One-time jobs: `at 22:00` or `at now + 30 minutes`. Requires the `atd` service." },
    ],
  },
  {
    type: "table",
    heading: "The five time fields",
    text: "A crontab line is `minute hour day-of-month month day-of-week command`. `*` means every value, `,` separates a list, `-` gives a range and `/` a step.",
    columns: ["Field", "Allowed values", "Example"],
    rows: [
      ["Minute", "0-59", "`*/15` = every 15 minutes"],
      ["Hour", "0-23", "`9-17` = 9 AM to 5 PM"],
      ["Day of month", "1-31", "`1,15` = 1st and 15th"],
      ["Month", "1-12 or jan-dec", "`*` = every month"],
      ["Day of week", "0-7 or sun-sat (0 and 7 are Sunday)", "`1-5` = Monday to Friday"],
    ],
  },
  {
    type: "table",
    heading: "Schedule examples",
    columns: ["Entry", "Runs"],
    rows: [
      ["`*/5 * * * *`", "Every 5 minutes."],
      ["`0 * * * *`", "At the start of every hour."],
      ["`30 2 * * *`", "Every day at 02:30."],
      ["`0 9 * * 1-5`", "09:00 Monday to Friday."],
      ["`0 0 1 * *`", "Midnight on the first day of each month."],
      ["`0 22 * * 0`", "Sundays at 22:00."],
      ["`0 */6 * * *`", "Every 6 hours (00:00, 06:00, 12:00, 18:00)."],
      ["`@reboot`", "Once, when crond starts after boot."],
      ["`@daily` / `@hourly` / `@weekly`", "Same as `0 0 * * *`, `0 * * * *` and `0 0 * * 0`."],
    ],
  },
  {
    type: "callout",
    tone: "info",
    title: "Day-of-month and day-of-week are OR-ed",
    text: "If both fields are restricted, the job runs when **either** matches. `0 0 13 * 5` runs on every 13th **and** on every Friday, not only on Friday the 13th.",
  },
  {
    type: "terminal",
    heading: "Managing crontabs",
    snippets: [
      {
        title: "Check that crond is running",
        content: `[root@server1 ~]# systemctl status crond
● crond.service - Command Scheduler
     Loaded: loaded (/usr/lib/systemd/system/crond.service; enabled; preset: enabled)
     Active: active (running) since Sun 2026-12-13 08:01:12 IST; 2h 14min ago
   Main PID: 1102 (crond)`,
      },
      {
        title: "Create, list and remove a user crontab",
        description: "`crontab -e` opens your crontab in `$EDITOR` (vi by default) and installs it when you save. `-l` lists it and `-r` deletes the whole crontab without asking.",
        content: `[ok@server1 ~]$ crontab -e
# m  h  dom mon dow  command
*/10 *  *   *   *    /home/ok/bin/check_site.sh >> /home/ok/logs/check_site.log 2>&1
30   2  *   *   *    /usr/bin/find /home/ok/tmp -type f -mtime +7 -delete
crontab: installing new crontab
[ok@server1 ~]$ crontab -l
# m  h  dom mon dow  command
*/10 *  *   *   *    /home/ok/bin/check_site.sh >> /home/ok/logs/check_site.log 2>&1
30   2  *   *   *    /usr/bin/find /home/ok/tmp -type f -mtime +7 -delete
[ok@server1 ~]$ crontab -r
[ok@server1 ~]$ crontab -l
no crontab for ok`,
      },
      {
        title: "Manage another user's crontab as root",
        content: `[root@server1 ~]# crontab -u doc -l
0 7 * * 1-5 /home/doc/bin/report.sh
[root@server1 ~]# crontab -u doc -e
[root@server1 ~]# ls -l /var/spool/cron/
-rw-------. 1 doc root 36 Dec 13 10:22 doc
-rw-------. 1 ok  root 92 Dec 13 10:18 ok`,
      },
      {
        title: "System cron files",
        description: "Files in `/etc/crontab` and `/etc/cron.d/` have an extra **user** field before the command. Scripts dropped into `/etc/cron.daily/` must be executable and have no dot in the name.",
        content: `[root@server1 ~]# cat /etc/cron.d/app-cleanup
SHELL=/bin/bash
PATH=/sbin:/bin:/usr/sbin:/usr/bin
MAILTO=root
# m  h dom mon dow user  command
15   1  *   *   *  root  /usr/local/sbin/app-cleanup.sh >> /var/log/app-cleanup.log 2>&1
[root@server1 ~]# ls /etc/cron.daily/
logrotate  man-db.cron
[root@server1 ~]# cat /etc/cron.d/0hourly
SHELL=/bin/bash
PATH=/sbin:/bin:/usr/sbin:/usr/bin
MAILTO=root
01 * * * * root run-parts /etc/cron.hourly`,
      },
      {
        title: "Check that a job ran: /var/log/cron",
        description: "crond logs every job it starts. It does not log whether the job succeeded; that is what your own log file is for.",
        content: `[root@server1 ~]# tail -4 /var/log/cron
Dec 13 10:20:01 server1 CROND[4821]: (ok) CMD (/home/ok/bin/check_site.sh >> /home/ok/logs/check_site.log 2>&1)
Dec 13 10:20:01 server1 CROND[4820]: (ok) CMDEND (/home/ok/bin/check_site.sh >> /home/ok/logs/check_site.log 2>&1)
Dec 13 10:22:14 server1 crontab[4870]: (root) REPLACE (doc)
Dec 13 10:23:01 server1 crond[1102]: (doc) RELOAD (/var/spool/cron/doc)
[root@server1 ~]# journalctl -u crond --since "1 hour ago" | tail -2`,
      },
      {
        title: "One-time jobs with at",
        content: `[root@server1 ~]# dnf install -y at; systemctl enable --now atd
[root@server1 ~]# at 23:30
warning: commands will be executed using /bin/sh
at> /usr/local/sbin/app-restart.sh >> /var/log/app-restart.log 2>&1
at> <EOT>
job 3 at Sun Dec 13 23:30:00 2026
[root@server1 ~]# echo "systemctl reboot" | at now + 2 hours
job 4 at Mon Dec 14 00:25:00 2026
[root@server1 ~]# atq
3	Sun Dec 13 23:30:00 2026 a root
4	Mon Dec 14 00:25:00 2026 a root
[root@server1 ~]# atrm 4`,
      },
    ],
  },
  {
    type: "cards",
    heading: "Why cron jobs fail",
    text: "A script that works in your terminal often fails in cron. These are the usual reasons.",
    items: [
      { heading: "Environment differences", points: ["cron uses a minimal `PATH` (`/usr/bin:/bin`), so commands in `/usr/sbin` or `/usr/local/bin` are not found.", "Your `.bashrc` and `.bash_profile` are not read.", "Use absolute paths, or set `PATH=` at the top of the crontab.", "The default shell is `/bin/sh`; set `SHELL=/bin/bash` if needed."] },
      { heading: "Syntax and permissions", points: ["`%` is special in crontab (newline); escape it as `\\%`, for example in `date +\\%F`.", "The script is not executable: `chmod +x`.", "The user is blocked by `/etc/cron.deny` or not listed in `/etc/cron.allow`.", "Output is lost: always redirect with `>> /path/job.log 2>&1`."] },
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Capture output, always",
    text: "Without redirection, cron tries to email the output to the user (`MAILTO`), and on most servers that mail goes nowhere. Append `>> /var/log/myjob.log 2>&1` to every job so both stdout and stderr end up in a file you can read.",
  },
  {
    type: "practice",
    items: [
      "Add a job that writes `date` to `/tmp/cron-test.log` every minute; confirm it in `/var/log/cron`.",
      "Write the crontab line for 18:45 every weekday and for midnight on the 1st of every month.",
      "Create a file in `/etc/cron.d/` that runs a script as root daily at 01:15 and logs its output.",
      "Schedule a one-time job with `at now + 5 minutes`, list it with `atq` and remove it with `atrm`.",
      "Write a job that calls a command from `/usr/sbin` without a full path and see it fail; then fix it with `PATH=`.",
    ],
    footer: "Next, learn to watch CPU, memory, disk and logs in System Monitoring.",
  },
];

export default function LinuxCronjobPage() {
  return <LessonTemplate course="linux" slug="cronjob" blocks={blocks} />;
}
