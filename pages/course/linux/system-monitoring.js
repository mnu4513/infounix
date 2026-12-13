// pages/course/linux/system-monitoring.js
import React from "react";
import { FiActivity, FiCpu, FiHardDrive, FiBarChart2 } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Why monitor?",
    paragraphs: [
      "When users say \"the server is slow\", you need to find out **which resource** is the bottleneck: CPU, memory, disk I/O, disk space or network. Linux ships with everything you need to answer that from the command line.",
      "A good habit is to check in a fixed order: **load and CPU** (`uptime`, `top`), **memory** (`free`, `vmstat`), **disk I/O** (`iostat`), **disk space** (`df`, `du`), **network** (`ss`), and finally **logs** (`journalctl`, `/var/log/messages`). Most of these tools are installed by default; `iostat` and `sar` come from the `sysstat` package.",
    ],
  },
  {
    type: "features",
    heading: "What to watch",
    cols: 2,
    items: [
      { icon: FiCpu, title: "CPU and load", text: "Load average counts processes that are running **or waiting** (including uninterruptible disk wait). Compare it with the number of CPUs from `nproc`." },
      { icon: FiActivity, title: "Memory", text: "Look at **available**, not free. Linux uses spare RAM for cache, which is returned to applications when they need it." },
      { icon: FiHardDrive, title: "Disk I/O and space", text: "High `%util` and `await` in `iostat` mean a busy disk. `df -h` shows space and `df -i` shows inodes; either one at 100% stops writes." },
      { icon: FiBarChart2, title: "History", text: "`sar` records CPU, memory and I/O every 10 minutes, so you can see what happened at 3 AM when nobody was watching." },
    ],
  },
  {
    type: "terminal",
    heading: "CPU, load and processes",
    snippets: [
      {
        title: "uptime and load average",
        description: "The three numbers are the 1, 5 and 15 minute averages. On this 4-CPU server a load of 3.9 means the CPUs are almost fully busy; 8 would mean processes are queuing.",
        content: `[root@server1 ~]# uptime
 10:41:07 up 12 days,  3:18,  2 users,  load average: 3.92, 2.71, 1.40
[root@server1 ~]# nproc
4`,
      },
      {
        title: "top",
        description: "Press `P` to sort by CPU, `M` by memory, `1` to show each CPU, `k` to kill a process and `q` to quit. In the `%Cpu` line, high `us` is application work, high `sy` is kernel work and high `wa` is waiting for disk.",
        content: `[root@server1 ~]# top
top - 10:41:12 up 12 days,  3:18,  2 users,  load average: 3.92, 2.71, 1.40
Tasks: 213 total,   5 running, 208 sleeping,   0 stopped,   0 zombie
%Cpu(s): 82.4 us,  6.1 sy,  0.0 ni,  9.8 id,  1.2 wa,  0.0 hi,  0.5 si,  0.0 st
MiB Mem :   7678.4 total,    412.6 free,   5120.3 used,   2425.7 buff/cache
MiB Swap:   2048.0 total,   1980.2 free,     67.8 used.   2558.1 avail Mem

    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
   4821 ok        20   0 1854220 912340  18240 R 198.7  11.6  14:22.05 java
   5102 doc       20   0  228416  10240   3584 R  96.3   0.1   3:10.44 gzip
   1340 mysql     20   0 2612480   1.2g  38912 S  12.0  16.0 120:41.30 mysqld
      1 root      20   0  174212  17920  10496 S   0.0   0.2   0:12.88 systemd`,
      },
      {
        title: "Top consumers without the interactive screen",
        content: `[root@server1 ~]# ps -eo pid,user,%cpu,%mem,cmd --sort=-%cpu | head -4
    PID USER     %CPU %MEM CMD
   4821 ok        195 11.6 java -jar /opt/app/app.jar
   5102 doc      96.1  0.1 gzip -9 /data/export.csv
   1340 mysql    12.0 16.0 /usr/libexec/mysqld --basedir=/usr`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Memory and I/O",
    snippets: [
      {
        title: "free -h",
        description: "`available` is the realistic amount of memory applications can still get. Here 2.5 GiB is available even though only 412 MiB is free.",
        content: `[root@server1 ~]# free -h
               total        used        free      shared  buff/cache   available
Mem:           7.5Gi       5.0Gi       412Mi        96Mi       2.4Gi       2.5Gi
Swap:          2.0Gi        67Mi       1.9Gi`,
      },
      {
        title: "vmstat 1 5",
        description: "Five samples one second apart (the first line is the average since boot). `r` = runnable processes, `b` = blocked on I/O, `si`/`so` = swap in/out, `wa` = I/O wait.",
        content: `[root@server1 ~]# vmstat 1 5
procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 4  0  69420 422512   4120 2479660    0    0    12    40  310  520 18  3 78  1  0
 5  0  69420 420180   4120 2479704    0    0     0    28 2410 3122 83  6 11  0  0
 4  1  69420 418900   4120 2479812    0    0     0  1840 2388 3010 81  6 10  3  0
 5  0  69420 417320   4120 2479900    0    0     0    16 2452 3170 84  5 11  0  0
 4  0  69420 416744   4120 2480012    0    0     0    20 2398 3088 82  6 12  0  0`,
      },
      {
        title: "iostat -xz (sysstat)",
        description: "`-x` extended stats, `-z` hides idle devices. Watch `r_await`/`w_await` (ms per request) and `%util`. A disk near 100% util with high await is saturated.",
        content: `[root@server1 ~]# dnf install -y sysstat; systemctl enable --now sysstat
[root@server1 ~]# iostat -xz 2 2
avg-cpu:  %user   %nice %system %iowait  %steal   %idle
          12.40    0.00    4.10   38.70    0.00   44.80

Device            r/s     rkB/s   r_await     w/s     wkB/s   w_await  aqu-sz  %util
dm-0             2.00     16.00      1.20  410.50  52544.00     48.90   20.10  99.60
sda              2.00     16.00      1.10  205.30  52544.00     45.70   9.40   99.40`,
      },
      {
        title: "sar: historical data",
        description: "With `sysstat` enabled, data is collected every 10 minutes into `/var/log/sa/`. `-u` CPU, `-r` memory, `-d` disks, `-q` load. Use `-f /var/log/sa/saDD` for an older day.",
        content: `[root@server1 ~]# sar -u -s 02:00:00 -e 03:30:00
Linux 5.14.0-503.21.1.el9_5.x86_64 (server1)   12/13/2026   _x86_64_   (4 CPU)

02:00:01 AM  CPU     %user     %nice   %system   %iowait    %steal     %idle
02:10:01 AM  all      3.12      0.00      1.04      0.40      0.00     95.44
02:20:01 AM  all     41.88      0.00      9.70     35.12      0.00     13.30
02:30:01 AM  all     44.02      0.00     10.11     33.90      0.00     11.97
02:40:01 AM  all      4.20      0.00      1.30      0.52      0.00     93.98
Average:     all     23.31      0.00      5.54     17.49      0.00     53.66`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Disk space, network and logs",
    snippets: [
      {
        title: "df -h, df -i and du -sh",
        description: "Find the full filesystem with `df`, then the large directory with `du`. `-x` keeps `du` on one filesystem.",
        content: `[root@server1 ~]# df -h
Filesystem                Size  Used Avail Use% Mounted on
/dev/mapper/rhel-root      17G   16G  1.0G  95% /
/dev/sda1                 960M  312M  649M  33% /boot
/dev/mapper/datavg-applv  6.0G  1.1G  4.9G  19% /app
[root@server1 ~]# df -i /
Filesystem              Inodes  IUsed   IFree IUse% Mounted on
/dev/mapper/rhel-root  8910848 212044 8698804    3% /
[root@server1 ~]# du -xh --max-depth=1 /var 2>/dev/null | sort -rh | head -4
9.1G	/var
8.2G	/var/log
640M	/var/cache
210M	/var/lib
[root@server1 ~]# du -sh /var/log/* | sort -rh | head -2
7.9G	/var/log/app
180M	/var/log/journal`,
      },
      {
        title: "ss: sockets and connections",
        description: "`-t` TCP, `-u` UDP, `-l` listening, `-n` numeric, `-p` process. `ss -s` gives a quick summary.",
        content: `[root@server1 ~]# ss -tlnp
State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
LISTEN 0      128          0.0.0.0:22         0.0.0.0:*     users:(("sshd",pid=1043,fd=3))
LISTEN 0      511          0.0.0.0:80         0.0.0.0:*     users:(("httpd",pid=2211,fd=4))
LISTEN 0      80                 *:3306             *:*     users:(("mysqld",pid=1340,fd=21))
[root@server1 ~]# ss -s
Total: 412
TCP:   96 (estab 61, closed 18, orphaned 0, timewait 17)`,
      },
      {
        title: "Logs: journalctl and /var/log/messages",
        description: "`-p err` shows priority error and worse, `-b` limits to the current boot, `-u` filters by unit and `-f` follows live.",
        content: `[root@server1 ~]# journalctl -p err -b --no-pager | tail -3
Dec 13 02:19:44 server1 kernel: Out of memory: Killed process 3920 (java) total-vm:4123456kB, anon-rss:3012340kB
Dec 13 09:02:10 server1 systemd[1]: app.service: Failed with result 'exit-code'.
Dec 13 09:02:10 server1 systemd[1]: Failed to start App Server.
[root@server1 ~]# journalctl -u httpd --since "30 min ago"
[root@server1 ~]# grep -i error /var/log/messages | tail -2
Dec 13 09:02:10 server1 systemd[1]: Failed to start App Server.
Dec 13 10:12:33 server1 rsyslogd[988]: imjournal: journal files changed, reloading...`,
      },
    ],
  },
  {
    type: "table",
    heading: "Spotting the bottleneck",
    columns: ["Symptom", "What you see", "Next step"],
    rows: [
      ["CPU bound", "Load above `nproc`, high `us` or `sy` in top, `r` column high in vmstat.", "Find the process with `top` (sort `P`); tune, renice or add CPUs."],
      ["Memory pressure", "Low `available`, non-zero `si`/`so`, OOM killer messages in the journal.", "Sort `top` by `M`; fix the leak, limit the service or add RAM."],
      ["Disk I/O bound", "High `wa` in top, `b` column in vmstat, `%util` near 100 in iostat.", "Use `iotop` or `pidstat -d 1` to find the writer; move or schedule the job."],
      ["Disk full", "`df -h` at 100%, \"No space left on device\" errors.", "`du -xh` to find large files; rotate or delete logs; extend the LV."],
      ["Inodes exhausted", "`df -i` at 100% while `df -h` shows free space.", "Find directories with millions of small files and clean them up."],
      ["Network", "Many connections in `ss`, retransmits, slow responses.", "`ss -s`, `ip -s link`, check the application and upstream services."],
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Deleted but still open files",
    text: "If `df` says the disk is full but `du` cannot find the space, a process is still holding a deleted file open (often a log). Find it with `lsof +L1` and restart that process, or truncate the file through `/proc/<pid>/fd/<n>`.",
  },
  {
    type: "practice",
    items: [
      "Compare the load average from `uptime` with the output of `nproc` on your VM.",
      "Run `vmstat 1 5` while compressing a large file with `gzip` and watch the `us` and `wa` columns.",
      "Install `sysstat`, enable it and run `iostat -xz 2 3`.",
      "Find the five largest directories under `/var` with `du` and `sort -rh`.",
      "List all listening TCP ports with their processes, then show today's error-level journal messages.",
    ],
    footer: "Next, prepare for real interviews in Linux Interview Preparation.",
  },
];

export default function LinuxSystemMonitoringPage() {
  return <LessonTemplate course="linux" slug="system-monitoring" blocks={blocks} />;
}
