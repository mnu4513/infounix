// pages/course/shell-scripting/best-practices.js
import React from "react";
import { FiShield, FiCheckCircle, FiCode, FiTerminal } from "react-icons/fi";
import LessonTemplate from "@/components/common/LessonTemplate";

const blocks = [
  {
    type: "text",
    heading: "Writing scripts other people can trust",
    paragraphs: [
      "A script that runs once on your laptop only has to work. A script that runs on production servers every night also has to **fail safely**, be **readable** by the next admin, and handle odd input such as file names with spaces or an empty variable. Most shell disasters (a `rm -rf` in the wrong directory, a backup that silently stopped months ago) come from skipping a few simple habits.",
      "This lesson collects those habits: a standard script layout, strict mode and its caveats, quoting, tests, functions, exit codes, cleanup with `trap`, logging and **ShellCheck**. Use it as a checklist for every script you write.",
    ],
  },
  {
    type: "features",
    heading: "The four habits that matter most",
    cols: 2,
    items: [
      { icon: FiTerminal, title: "Pick your shell explicitly", text: "Start with `#!/bin/bash` (or `#!/usr/bin/env bash`). If you use bash features like `[[ ]]`, arrays or `local`, do not label the script `#!/bin/sh`." },
      { icon: FiShield, title: "Fail early", text: "`set -euo pipefail` stops the script on errors, unset variables and failed pipes instead of carrying on with bad data." },
      { icon: FiCode, title: "Quote every expansion", text: "Write `\"$file\"`, `\"$@\"` and `\"$(cmd)\"`. Unquoted variables are split on spaces and expanded as globs." },
      { icon: FiCheckCircle, title: "Lint with ShellCheck", text: "`shellcheck script.sh` finds quoting bugs, unsafe `cd`, useless `cat` and dozens of other problems before they reach a server." },
    ],
  },
  {
    type: "terminal",
    heading: "A standard script template",
    text: "Use the same layout for every script: header, strict mode, constants, functions, then a `main` function called at the bottom.",
    snippets: [
      {
        title: "archive_reports.sh",
        label: "archive_reports.sh",
        content: `#!/bin/bash
#
# archive_reports.sh - move reports older than N days into a tar.gz archive
#
# Usage:  archive_reports.sh [-n] [-d DAYS] SOURCE_DIR
#   -n        dry run, only show what would be archived
#   -d DAYS   age in days (default: 30)
# Exit:   0 success, 1 runtime error, 2 usage error
#
set -euo pipefail

readonly SCRIPT_NAME=\${0##*/}
readonly ARCHIVE_DIR="/srv/archive"
readonly LOG_FILE="/var/log/archive_reports.log"

DAYS=30
DRY_RUN=0
WORK_DIR=""

log() {
    printf '%s %s[%d]: %s\\n' "$(date '+%F %T')" "$SCRIPT_NAME" "$$" "$*" | tee -a "$LOG_FILE" >&2
}

die() {
    log "ERROR: $*"
    exit 1
}

usage() {
    echo "Usage: $SCRIPT_NAME [-n] [-d DAYS] SOURCE_DIR" >&2
    exit 2
}

cleanup() {
    [[ -n "$WORK_DIR" ]] && rm -rf -- "$WORK_DIR"
    return 0
}

main() {
    local opt src file_list count
    while getopts ":nd:h" opt; do
        case $opt in
            n) DRY_RUN=1 ;;
            d) DAYS=$OPTARG ;;
            *) usage ;;
        esac
    done
    shift $(( OPTIND - 1 ))

    (( $# == 1 )) || usage
    src=$1
    [[ -d "$src" ]] || die "Not a directory: $src"
    [[ "$DAYS" =~ ^[0-9]+$ ]] || die "DAYS must be a whole number, got: $DAYS"

    WORK_DIR=$(mktemp -d)
    trap cleanup EXIT
    file_list="$WORK_DIR/files.txt"

    find "$src" -type f -name '*.csv' -mtime +"$DAYS" > "$file_list"
    count=$(wc -l < "$file_list")
    if (( count == 0 )); then
        log "Nothing older than $DAYS days in $src"
        return 0
    fi

    if (( DRY_RUN )); then
        log "Dry run: would archive $count file(s)"
        cat "$file_list"
        return 0
    fi

    mkdir -p "$ARCHIVE_DIR"
    tar -czf "$ARCHIVE_DIR/reports-$(date +%F).tar.gz" -T "$file_list" --remove-files
    log "Archived $count file(s) from $src"
}

main "$@"`,
      },
    ],
  },
  {
    type: "cards",
    heading: "Naming and layout conventions",
    items: [
      { heading: "Names", points: ["Script files: lowercase with underscores and a `.sh` suffix, e.g. `archive_reports.sh`.", "Constants and exported variables: `UPPER_CASE`, marked `readonly`.", "Local variables and functions: `lower_case`, e.g. `check_disk`.", "Never reuse names like `PATH`, `HOME`, `USER` or `IFS` for your own data."] },
      { heading: "Layout", points: ["Shebang, then a header comment with purpose, usage and exit codes.", "`set -euo pipefail`, then constants and defaults.", "Small functions that each do one job; declare their variables `local`.", "A `main` function at the end called with `main \"$@\"`, so the whole file is parsed before anything runs."] },
    ],
  },
  {
    type: "terminal",
    heading: "Strict mode and its caveats",
    text: "`set -e` exits on a failing command, `-u` on an unset variable and `-o pipefail` makes a pipeline fail if any stage fails. It is a safety net, not a guarantee: know where it bites and where it does nothing.",
    snippets: [
      {
        title: "Places where set -e surprises you",
        content: `[ok@server1 ~]$ cat pitfalls.sh
#!/bin/bash
set -euo pipefail

count=0
(( count++ ))              # result is 0 -> exit status 1 -> script exits here
echo "never printed"
[ok@server1 ~]$ bash pitfalls.sh; echo "exit=$?"
exit=1

[ok@server1 ~]$ cat pitfalls2.sh
#!/bin/bash
set -euo pipefail
admins=$(grep -c '^admin' /etc/passwd)   # grep exits 1 when nothing matches
echo "admins: $admins"
[ok@server1 ~]$ bash pitfalls2.sh; echo "exit=$?"
exit=1

[ok@server1 ~]$ cat pitfalls3.sh
#!/bin/bash
set -euo pipefail
echo "Hello $NAME"
[ok@server1 ~]$ bash pitfalls3.sh
pitfalls3.sh: line 3: NAME: unbound variable`,
      },
      {
        title: "The fixes",
        description: "Make expected non-zero results explicit, give optional variables a default, and split `local` from the assignment so errors are not hidden.",
        content: `count=0
count=$(( count + 1 ))                         # arithmetic expansion never fails
admins=$(grep -c '^admin' /etc/passwd || true)  # 0 matches is fine here
echo "Hello \${NAME:-world}"                     # default for an optional variable

get_version() {
    local version                 # 'local v=$(cmd)' would hide cmd's failure
    version=$(rpm -q --qf '%{VERSION}' bash)
    echo "$version"
}

if ! grep -q '^ok:' /etc/passwd; then          # set -e is ignored inside if/while/&&/||,
    echo "user ok missing" >&2                  # so check the result yourself
    exit 1
fi`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Quoting and tests",
    snippets: [
      {
        title: "Why quotes matter",
        description: "Without quotes, a file name with a space becomes two arguments.",
        content: `[ok@server1 ~]$ file="monthly report.csv"
[ok@server1 ~]$ touch "$file"
[ok@server1 ~]$ rm $file
rm: cannot remove 'monthly': No such file or directory
rm: cannot remove 'report.csv': No such file or directory
[ok@server1 ~]$ rm -- "$file"
[ok@server1 ~]$ for arg in "$@"; do echo "[$arg]"; done   # "$@" keeps each argument intact`,
      },
      {
        title: "Prefer [[ ]] in bash",
        description: "`[[ ]]` does not word-split variables, supports `&&`, `||`, patterns and regex. Use `(( ))` for numbers.",
        content: `[ok@server1 ~]$ name=""
[ok@server1 ~]$ [ $name = "ok" ] && echo match
-bash: [: =: unary operator expected
[ok@server1 ~]$ [[ $name == "ok" ]] && echo match || echo "no match"
no match
[ok@server1 ~]$ host="web01.example.com"
[ok@server1 ~]$ [[ $host == web* && $host =~ \\.example\\.com$ ]] && echo "web server"
web server
[ok@server1 ~]$ used=91; (( used > 90 )) && echo "disk almost full"
disk almost full`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "Cleanup with trap",
    snippets: [
      {
        title: "Temporary files are always removed",
        description: "The `EXIT` trap runs on normal exit, on `exit 1` and after `set -e` stops the script. `INT` and `TERM` cover Ctrl+C and `kill`.",
        content: `[ok@server1 ~]$ cat trap_demo.sh
#!/bin/bash
set -euo pipefail
tmp=$(mktemp)
trap 'rm -f "$tmp"; echo "cleaned up $tmp"' EXIT
trap 'echo "interrupted"; exit 130' INT TERM

echo "working in $tmp"
sleep 30
[ok@server1 ~]$ bash trap_demo.sh
working in /tmp/tmp.k3Xq9LwB2e
^Cinterrupted
cleaned up /tmp/tmp.k3Xq9LwB2e
[ok@server1 ~]$ echo $?
130`,
      },
    ],
  },
  {
    type: "terminal",
    heading: "ShellCheck",
    text: "On RHEL 9 and Rocky 9 ShellCheck is in EPEL: `dnf install epel-release` (Rocky) then `dnf install ShellCheck`. Many editors can run it as you type.",
    snippets: [
      {
        title: "Checking a script with problems",
        content: `[ok@server1 ~]$ cat -n cleanup.sh
     1	#!/bin/bash
     2	DIR=/var/log/app
     3
     4	for f in $(ls $DIR/*.log); do
     5	  rm $f
     6	done
     7
     8	cd /tmp/work
     9	rm -rf ./*
[ok@server1 ~]$ shellcheck cleanup.sh

In cleanup.sh line 4:
for f in $(ls $DIR/*.log); do
         ^-----------------^ SC2045 (error): Iterating over ls output is fragile. Use globs.
              ^--^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
for f in $(ls "$DIR"/*.log); do


In cleanup.sh line 5:
  rm $f
     ^-- SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
  rm "$f"


In cleanup.sh line 8:
cd /tmp/work
^----------^ SC2164 (warning): Use 'cd ... || exit' or 'cd ... || return' in case cd fails.

Did you mean:
cd /tmp/work || exit

For more information:
  https://www.shellcheck.net/wiki/SC2045 -- Iterating over ls output is fragi...
  https://www.shellcheck.net/wiki/SC2164 -- Use 'cd ... || exit' or 'cd ... |...
  https://www.shellcheck.net/wiki/SC2086 -- Double quote to prevent globbing ...`,
      },
      {
        title: "The fixed script",
        description: "Line 8 was the dangerous one: if `/tmp/work` does not exist, `rm -rf ./*` runs in whatever directory you started in.",
        content: `[ok@server1 ~]$ cat cleanup.sh
#!/bin/bash
set -euo pipefail
readonly DIR=/var/log/app

for f in "$DIR"/*.log; do
    [[ -e "$f" ]] || continue      # glob matched nothing
    rm -- "$f"
done

cd /tmp/work || exit 1
rm -rf -- ./*
[ok@server1 ~]$ shellcheck cleanup.sh && echo "no issues"
no issues`,
      },
    ],
  },
  {
    type: "table",
    heading: "Exit codes worth knowing",
    columns: ["Code", "Meaning"],
    rows: [
      ["0", "Success."],
      ["1", "General error. Use it for runtime failures in your own scripts."],
      ["2", "Misuse: wrong options or arguments (bash builtins use it too)."],
      ["126", "Command found but not executable (missing `chmod +x`)."],
      ["127", "Command not found (typo or missing `PATH`)."],
      ["128 + N", "Killed by signal N: `130` is Ctrl+C (SIGINT), `137` is `kill -9`, `143` is SIGTERM."],
    ],
  },
  {
    type: "table",
    heading: "Do and don't",
    columns: ["Do", "Don't"],
    rows: [
      ["`#!/bin/bash` when you use bash features", "`#!/bin/sh` with `[[ ]]`, arrays or `local`"],
      ["`\"$var\"` and `\"$@\"`", "`$var` and `$*` unquoted"],
      ["`[[ -f \"$file\" ]]`, `(( n > 5 ))`", "`[ $file ]`, `[ $n -gt 5 ]` with unquoted variables"],
      ["`for f in \"$dir\"/*.log`", "`for f in $(ls $dir)`"],
      ["`while IFS= read -r line; do ...; done < file`", "`for line in $(cat file)`"],
      ["`cd \"$dir\" || exit 1`", "a bare `cd \"$dir\"` followed by `rm`"],
      ["`$(command)`", "backticks, which are hard to nest and read"],
      ["`local` variables inside functions", "globals that functions silently change"],
      ["`mktemp` plus `trap ... EXIT`", "fixed names like `/tmp/out.txt`"],
      ["Errors to stderr: `echo \"msg\" >&2`", "error messages mixed into normal output"],
      ["`readonly` for constants", "the same value hard-coded in five places"],
      ["Keep secrets in a `600` file or a vault and source them", "passwords in the script or on the command line"],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: "Guard destructive commands",
    text: "Before `rm -rf \"$dir/\"*`, make sure `$dir` is not empty: `rm -rf -- \"\${dir:?}\"/*` aborts with an error if `dir` is unset or empty instead of deleting from `/`. Add a `-n` dry-run option to any script that deletes or moves data, and test it on a copy first.",
  },
  {
    type: "callout",
    tone: "tip",
    title: "Run every script through bash -n and ShellCheck",
    text: "`bash -n script.sh` checks syntax without running anything, and `shellcheck` catches the bugs that syntax checks miss. Adding both to a Git pre-commit hook or CI pipeline keeps every script in the repository clean.",
  },
  {
    type: "practice",
    items: [
      "Take one of your earlier scripts and run `shellcheck` on it; fix every warning.",
      "Rewrite it using the template: header, `set -euo pipefail`, constants, functions and `main \"$@\"`.",
      "Add a `-n` dry-run option with `getopts` and a `usage` function that exits with code 2.",
      "Create a temporary directory with `mktemp -d` and remove it with a `trap ... EXIT`; press Ctrl+C to test it.",
      "Write a file name containing spaces and prove your script handles it correctly.",
    ],
    footer: "You have completed the Shell Scripting course. Revisit the projects and adapt them to your own servers.",
  },
];

export default function ShellBestPracticesPage() {
  return <LessonTemplate course="shell" slug="best-practices" blocks={blocks} />;
}
