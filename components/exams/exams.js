// components/exams/exams.js
// Exam practice catalogue. `data` is the file name in data/exam/.

export const EXAMS = {
  solaris: {
    slug: "solaris",
    name: "Oracle Solaris 11 System Administration",
    short: "Solaris 11",
    data: "Solaris",
    topics: ["IPS packages", "SMF", "ZFS", "Zones", "Networking"],
  },
  "oracle-linux": {
    slug: "oracle-linux",
    name: "Oracle Linux System Administration",
    short: "Oracle Linux",
    data: "OralceLinux",
    topics: ["Storage", "Networking", "Performance", "Users", "Boot"],
  },
  "oracle-vm": {
    slug: "oracle-vm",
    name: "Oracle VM Server for x86",
    short: "Oracle VM",
    data: "OracleVM",
    topics: ["VM Manager", "Server pools", "Networking", "Storage repositories"],
  },
  "oracle-database": {
    slug: "oracle-database",
    name: "Oracle Database Administration",
    short: "Oracle Database",
    data: "OracleDatabase",
    topics: ["SQL", "Architecture", "Backup & recovery", "Users & security"],
  },
  mysql: {
    slug: "mysql",
    name: "MySQL Database Administration",
    short: "MySQL",
    data: "Mysql",
    topics: ["Installation", "Security", "Replication", "Backup", "Performance"],
  },
  exadata: {
    slug: "exadata",
    name: "Oracle Exadata Database Machine",
    short: "Exadata",
    data: "Exadata",
    topics: ["Storage cells", "Smart Scan", "Patching", "Monitoring"],
  },
};

export const EXAM_LIST = Object.values(EXAMS);
