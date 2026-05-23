// components/shell/shellLessons.js

const ShellLessons = [{
    id: "shell-intro",
    slug: "shell-intro",
    title: "Introduction to Shell Scripting",
    short:
      "Understand what is a shell and what is shell scripting in Linux. Learn why shell scripts are used for automation and administration. Run your first script safely with correct permissions. Overview of bash, sh and real world use cases.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "linux-shell",
    slug: "linux-shell",
    title: "Linux Shell Basics",
    short:
      "Learn Linux terminal and shell environment from scratch. Understand bash prompt, commands and execution flow. Difference between interactive and non-interactive shell. Foundation for becoming Linux and DevOps engineer.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "shebang",
    slug: "shebang",
    title: "Shebang",
    short:
      "Understand the role of shebang (#!) in shell scripts. Learn how interpreter path works in Linux. Difference between bash, sh and other interpreters. Best practices for portable scripts.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "first-script",
    slug: "first-script",
    title: "First Basic Script",
    short:
      "Create your first shell script step by step. Set executable permission using chmod. Run script in different ways. Common beginner mistakes and solutions.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "comments-in-shell",
    slug: "comments-in-shell",
    title: "Comments",
    short:
      "Use comments to document shell scripts properly. Single line and multi line comment techniques. Writing readable production scripts. Industry standard documentation style.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "variables",
    slug: "variables",
    title: "Variables",
    short:
      "Understand variables in shell scripting. System and user defined variables. Rules for naming variables. Using variables in real automation scripts.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "user-input",
    slug: "user-input",
    title: "User Input",
    short:
      "Take input from user using read command. Create interactive shell scripts. Validate user input. Build dynamic scripts based on user response.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "conditional-statements",
    slug: "conditional-statements",
    title: "Conditional Statements",
    short:
      "Use if else conditions in shell scripting. Compare numbers and strings. Test command and operators. Build decision making logic like real projects.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "loops-introduction",
    slug: "loops-introduction",
    title: "Loops in Shell Scripting",
    short:
      "Introduction to looping concepts in shell. Automate repetitive tasks. Understand iteration logic. Foundation for automation projects.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "for-loop",
    slug: "for-loop",
    title: "For Loop",
    short:
      "Master for loop in bash scripting. Iterate over files and values. Real examples like log cleanup. Most used loop in automation.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "while-loop",
    slug: "while-loop",
    title: "While Loop",
    short:
      "Use while loop for condition based execution. Read files line by line. Monitor services using loops. Practical admin scenarios.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "until-loop",
    slug: "until-loop",
    title: "Until Loop",
    short:
      "Understand until loop behavior in shell scripting. Difference between while and until. Retry mechanism using until. Production use cases.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "case-statement",
    slug: "case-statement",
    title: "Case Statement",
    short:
      "Implement menu driven scripts using case statement. Pattern matching in bash. Replace multiple if conditions. Professional script design.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "functions",
    slug: "functions",
    title: "Function in Shell Scripting",
    short:
      "Create reusable functions in shell scripts. Modular programming concept. Reduce duplicate code. Industry standard scripting method.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "function-arguments",
    slug: "function-arguments",
    title: "Function Arguments",
    short:
      "Pass arguments to shell functions. Access parameters inside function. Build dynamic reusable code. Real automation examples.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "script-arguments",
    slug: "script-arguments",
    title: "Script Arguments",
    short:
      "Pass arguments to shell script from command line. Use $1 $2 and special variables. Create flexible admin scripts. Production style usage.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "exit-status",
    slug: "exit-status",
    title: "Exit Status",
    short:
      "Understand exit status in Linux commands. Use $? in scripts. Error handling technique. Build reliable automation scripts.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "debugging-and-traps",
    slug: "debugging-and-traps",
    title: "Debugging and Traps",
    short:
      "Debug shell scripts using bash options. Use set -x and set -e. Handle signals with trap. Professional troubleshooting methods.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "io-redirection",
    slug: "io-redirection",
    title: "I/O Redirection",
    short:
      "Input output redirection in Linux shell. Use > >> and pipes. Redirect errors and logs. Important concept for automation.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "crontab-scheduling",
    slug: "crontab-scheduling",
    title: "Crontab Scheduling",
    short:
      "Schedule shell scripts using cron jobs. Automate daily tasks. Crontab syntax explained. Real server automation examples.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "backup-automation",
    slug: "backup-automation",
    title: "Backup Automation",
    short:
      "Create real backup automation script. Compress and rotate backups. Add logging and alerts. Production ready project.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "system-monitoring",
    slug: "system-monitoring",
    title: "System Monitoring Project",
    short:
      "Build system monitoring using shell script. CPU memory disk alerts. Email notification integration. DevOps level project.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  },

  {
    id: "best-practices",
    slug: "best-practices",
    title: "Best Practices",
    short:
      "Shell scripting best practices and coding standards. Error handling and logging. Writing secure scripts. Interview and industry tips.",
    videoUrl: "https://www.youtube.com/embed/YOUR_INTRO_VIDEO_ID",
  }  
];

export default ShellLessons;