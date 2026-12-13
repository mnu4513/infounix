// pages/course/linux/process-management.js
import React from "react";
import { FiCpu, FiActivity, FiZap, FiLayers } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "What is a process?",
    paragraphs: [
      "A **process** is a running instance of a program. Each one has a unique **PID** (process ID), a parent (**PPID**), an owner, a state, a priority and its own memory. The first process, `systemd`, has PID `1` and is the ancestor of everything else.",
      "As an admin you need to answer three questions quickly: what is running, what is using the CPU or memory, and how do I stop or slow down the process causing trouble. This lesson covers the tools for each.",
    ],
  },
  {
    type: "features",
    heading: "Key concepts",
    cols: 2,
    items: [
      { icon: FiActivity, title: "Process states", text: "`R` running, `S` sleeping (waiting), `D` uninterruptible I/O wait, `T` stopped, `Z` zombie (finished but not yet reaped by its parent)." },
      { icon: FiZap, title: "Signals", text: "Processes are controlled with signals. `kill` sends them; the default is `SIGTERM` (15), a polite request to exit." },
      { icon: FiCpu, title: "Nice values", text: "Scheduling priority from `-20` (highest) to `19` (lowest). Default is `0`. Only root can lower a nice value." },
      { icon: FiLayers, title: "Jobs", text: "Commands started from your shell can run in the foreground or background and be moved between them with `bg` and `fg`." },
    ],
  },
  {
    type: "terminal",
    heading: "Viewing processes",
    snippets: [
      {
        title: "List all processes with ps aux",
        description: "BSD-style output with CPU and memory percentages. `VSZ` and `RSS` are virtual and resident memory in KiB.",
        content: `[root@localhost ~]# ps aux | head -6
USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
root           1  0.0  0.4 174520 17820 ?        Ss   09:12   0:02 /usr/lib/systemd/systemd rhgb --switched-root --system --deserialize 31
root           2  0.0  0.0      0     0 ?        S    09:12   0:00 [kthreadd]
root           3  0.0  0.0      0     0 ?        I<   09:12   0:00 [rcu_gp]
root         812  0.0  0.1  19856  6024 ?        Ss   09:12   0:00 /usr/lib/systemd/systemd-logind
root        1043  0.0  0.2  16112  9216 ?        Ss   09:12   0:00 sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups`,
      },
      {
        title: "Full format with ps -ef and custom columns",
        description: "`-ef` shows the parent PID. `-o` picks columns and `--sort` orders them, which is the fastest way to find the top memory or CPU users.",
        content: `[root@localhost ~]# ps -ef | grep [h]ttpd
root        2201       1  0 10:05 ?        00:00:00 /usr/sbin/httpd -DFOREGROUND
apache      2202    2201  0 10:05 ?        00:00:00 /usr/sbin/httpd -DFOREGROUND
apache      2203    2201  0 10:05 ?        00:00:01 /usr/sbin/httpd -DFOREGROUND
[root@localhost ~]# ps -eo pid,ppid,user,ni,%cpu,%mem,cmd --sort=-%mem | head -4
    PID    PPID USER      NI %CPU %MEM CMD
   3120       1 mysql      0  1.2 11.4 /usr/libexec/mysqld --basedir=/usr
   1388    1201 root       0  0.3  3.1 /usr/bin/gnome-shell
   2203    2201 apache     0  0.0  0.6 /usr/sbin/httpd -DFOREGROUND
[root@localhost ~]# pstree -p 2201
httpd(2201)─┬─httpd(2202)
            ├─httpd(2203)
            └─httpd(2204)`,
      },
      {
        title: "Live view with top",
        description: "The header shows uptime, load average, task states, CPU breakdown and memory. Press keys inside top to change the view.",
        content: `[root@localhost ~]# top
top - 11:42:10 up  2:30,  2 users,  load average: 1.04, 0.62, 0.31
Tasks: 213 total,   2 running, 211 sleeping,   0 stopped,   0 zombie
%Cpu(s): 48.2 us,  1.3 sy,  0.0 ni, 50.1 id,  0.2 wa,  0.0 hi,  0.2 si,  0.0 st
MiB Mem :   3627.4 total,   1402.8 free,   1190.5 used,   1286.6 buff/cache
MiB Swap:   2048.0 total,   2048.0 free,      0.0 used.   2436.9 avail Mem

    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
   4410 dom       20   0  222184   3584   3200 R  99.7   0.1   1:12.40 sha256sum
   3120 mysql     20   0 1734212 412300  32100 S   1.3  11.1   0:45.02 mysqld
      1 root      20   0  174520  17820  10544 S   0.0   0.5   0:02.11 systemd`,
      },
      {
        title: "Find processes by name with pgrep",
        description: "`pgrep` prints matching PIDs without the noise of `ps | grep`. `-l` adds the name, `-u` filters by user, `-a` shows the full command line.",
        content: `[root@localhost ~]# pgrep sshd
1043
4012
[root@localhost ~]# pgrep -l -u apache httpd
2202 httpd
2203 httpd
2204 httpd
[root@localhost ~]# pgrep -a sha256sum
4410 sha256sum /dev/zero`,
      },
      {
        title: "Inspect a process in /proc/<pid>",
        description: "Every process has a directory under `/proc` with its command line, environment, open files and memory details.",
        content: `[root@localhost ~]# cat /proc/4410/cmdline | tr '\\0' ' '; echo
sha256sum /dev/zero
[root@localhost ~]# grep -E 'State|PPid|Uid|VmRSS' /proc/4410/status
State:	R (running)
PPid:	4388
Uid:	1002	1002	1002	1002
VmRSS:	    3584 kB
[root@localhost ~]# ls -l /proc/4410/cwd /proc/4410/exe
lrwxrwxrwx. 1 dom dom 0 Dec 13 11:43 /proc/4410/cwd -> /home/dom
lrwxrwxrwx. 1 dom dom 0 Dec 13 11:43 /proc/4410/exe -> /usr/bin/sha256sum
[root@localhost ~]# ls /proc/4410/fd
0  1  2  3`,
      },
    ],
  },
  {
    type: "table",
    heading: "Useful keys inside top",
    columns: ["Key", "Action"],
    rows: [
      ["P", "Sort by CPU usage (default)."],
      ["M", "Sort by memory usage."],
      ["T", "Sort by cumulative CPU time."],
      ["k", "Kill a process: enter the PID, then the signal (default 15)."],
      ["r", "Renice a process: enter the PID, then the new nice value."],
      ["u", "Show only one user's processes."],
      ["1", "Toggle per-CPU lines in the header."],
      ["c", "Toggle full command line."],
      ["q", "Quit. Run `top -b -n 1` for a one-shot, script-friendly snapshot."],
    ],
  },
  {
    type: "table",
    heading: "Common signals",
    text: "List them all with `kill -l`. Send by number or name: `kill -15 <pid>`, `kill -TERM <pid>` and `kill -s SIGTERM <pid>` are the same.",
    columns: ["Signal", "Number", "Meaning"],
    rows: [
      ["SIGHUP", "1", "Hang up. Many daemons reload their configuration on HUP."],
      ["SIGINT", "2", "Interrupt, the same as pressing `Ctrl+C`."],
      ["SIGQUIT", "3", "Quit and dump core (`Ctrl+\\`)."],
      ["SIGKILL", "9", "Kill immediately. **Cannot be caught or ignored**; the process gets no chance to clean up."],
      ["SIGTERM", "15", "Polite request to terminate. The default for `kill`. Always try this first."],
      ["SIGCONT", "18", "Continue a stopped process."],
      ["SIGSTOP", "19", "Pause a process. Cannot be caught."],
      ["SIGTSTP", "20", "Terminal stop, the same as pressing `Ctrl+Z`."],
    ],
  },
  {
    type: "terminal",
    heading: "Controlling processes",
    snippets: [
      {
        title: "Stop a process with kill",
        description: "Send SIGTERM first and give the process a few seconds. Use SIGKILL only if it does not exit.",
        content: `[root@localhost ~]# kill 4410
[root@localhost ~]# ps -p 4410
    PID TTY          TIME CMD
[root@localhost ~]# sleep 600 &
[1] 4522
[root@localhost ~]# kill -9 4522
[1]+  Killed                  sleep 600`,
      },
      {
        title: "Kill by name or user with pkill and killall",
        description: "`pkill` matches like `pgrep`. Check with `pgrep` first so you know exactly what will be hit.",
        content: `[root@localhost ~]# pgrep -u dom -l
4388 bash
4601 sha256sum
4602 sha256sum
[root@localhost ~]# pkill -u dom sha256sum
[root@localhost ~]# pkill -HUP rsyslogd
[root@localhost ~]# pkill -KILL -u dom
[root@localhost ~]# pgrep -u dom
[root@localhost ~]# killall -TERM httpd`,
      },
      {
        title: "Start with a lower priority using nice, change it with renice",
        description: "A higher nice value means the process yields CPU to others. Regular users can only increase their nice value; root can set any value.",
        content: `[root@localhost ~]# nice -n 10 tar -czf /backup/home.tar.gz /home &
[1] 4710
[root@localhost ~]# ps -o pid,ni,cmd -p 4710
    PID  NI CMD
   4710  10 tar -czf /backup/home.tar.gz /home
[root@localhost ~]# renice -n 19 -p 4710
4710 (process ID) old priority 10, new priority 19
[root@localhost ~]# renice -n -5 -u mysql
27 (user ID) old priority 0, new priority -5
[dom@localhost ~]$ renice -n 0 -p 4801
renice: failed to set priority for 4801 (process ID): Permission denied`,
      },
      {
        title: "Background jobs with &, Ctrl+Z, bg, fg and jobs",
        description: "Jobs belong to the current shell. `%1` refers to job number 1.",
        content: `[ok@localhost ~]$ sleep 300 &
[1] 4830
[ok@localhost ~]$ find / -name "*.conf" > /tmp/conf.txt 2>/dev/null
^Z
[2]+  Stopped                 find / -name "*.conf" > /tmp/conf.txt 2> /dev/null
[ok@localhost ~]$ jobs -l
[1]-  4830 Running                 sleep 300 &
[2]+  4835 Stopped                 find / -name "*.conf" > /tmp/conf.txt 2> /dev/null
[ok@localhost ~]$ bg %2
[2]+ find / -name "*.conf" > /tmp/conf.txt 2> /dev/null &
[ok@localhost ~]$ fg %1
sleep 300
^C`,
      },
      {
        title: "Keep a job running after logout with nohup",
        description: "Background jobs normally receive SIGHUP when you log out. `nohup` makes the command ignore it and, unless you redirect output yourself, writes to `nohup.out`. For long-term services, use a systemd unit instead.",
        content: `[ok@localhost ~]$ nohup ./long-report.sh > report.log 2>&1 &
[1] 4902
[ok@localhost ~]$ exit
# ... log in again later ...
[ok@localhost ~]$ pgrep -a long-report
4902 /bin/bash ./long-report.sh
[ok@localhost ~]$ tail -1 report.log
Processed 18000 of 52000 records`,
      },
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "kill -9 is a last resort",
    text: "SIGKILL gives the process no chance to flush buffers, remove lock files or close database transactions. Send SIGTERM, wait, then escalate. A process in state `D` (waiting on disk or NFS) will not die even with `-9` until the I/O completes. Zombies (`Z`) are already dead: kill or fix their **parent** instead.",
  },
  {
    type: "cards",
    heading: "Quick troubleshooting",
    items: [
      { heading: "Server is slow", points: ["`uptime` for load average against the CPU count from `nproc`.", "`top`, press `P` then `M`.", "`ps -eo pid,user,%cpu,%mem,cmd --sort=-%cpu | head`."] },
      { heading: "Cannot unmount or delete", points: ["`lsof +D /mnt/data` or `fuser -vm /mnt/data` shows who holds files.", "Deleted but still open files: `lsof +L1`.", "Stop the process, then retry."] },
    ],
  },
  {
    type: "practice",
    items: [
      "Show the top 5 memory users with `ps -eo pid,user,%mem,cmd --sort=-%mem | head -6`.",
      "Start `sha256sum /dev/zero &` as `dom`, find it with `pgrep -a`, and watch it in `top`.",
      "In top, press `r` to renice it to 15, then press `k` to send SIGTERM.",
      "Start `sleep 500`, suspend it with `Ctrl+Z`, move it to the background with `bg` and back with `fg`.",
      "Run a backup with `nice -n 19` and confirm the NI column with `ps -o pid,ni,cmd`.",
      "Read `/proc/<pid>/status` for your shell (`echo $$` gives its PID).",
    ],
    footer: "Next, learn how systemd starts and supervises services in Service Management with systemd.",
  },
];

export default function LinuxProcessManagementPage() {
  return <LessonTemplate course="linux" slug="process-management" blocks={blocks} />;
}
