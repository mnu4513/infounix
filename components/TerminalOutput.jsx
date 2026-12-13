// components/TerminalOutput.jsx
import React, { useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";

// "[user@host ~]# cmd" or "[user@host ~]$ cmd"
const BRACKET_PROMPT = /^(\[[^\]]+\]\s*[#$])\s*(.*)$/;
// "root@host:~# cmd" (Solaris / Ubuntu style) and "{op}@host # cmd" (SOP style)
const HOST_PROMPT = /^([^\s@]+@[\w.-]+(?::[^\s#$]*)?\s?[#$])\s*(.*)$/;
// Bare "# cmd" or "$ cmd", only when followed by a real command,
// so script comments such as "# backup.sh - ..." are not mistaken for prompts.
const BARE_PROMPT =
  /^([#$])\s+((?:zpool|zfs|svcs|svcadm|ldm|zoneadm|zonecfg|zlogin|pkg|beadm|df|du|ls|cat|ps|format|ipadm|dladm|ifconfig|init|shutdown|cd|mkdir|rm|cp|mv|chmod|chown|echo|grep|tail|head|systemctl|sudo|ansible|ansible-playbook|bash|sh|vi|uname|hostname|whoami|id)\b.*)$/;

/**
 * Returns a prompt parser for one block. Bare "# cmd" prompts are only
 * recognised when every "#" line in the block looks like a command; otherwise
 * the block is a script and those lines are comments.
 */
function makeParser(lines) {
  const hashLines = lines.map((l) => l.trim()).filter((l) => /^#\s/.test(l));
  const bareOk = hashLines.length > 0 && hashLines.every((l) => BARE_PROMPT.test(l));
  return (line) => {
    const m =
      line.match(BRACKET_PROMPT) ||
      line.match(HOST_PROMPT) ||
      (bareOk || line.startsWith("$") ? line.match(BARE_PROMPT) : null);
    return m ? { prompt: m[1], cmd: m[2] } : null;
  };
}

// Output that reports a problem. "failed=0" or "0 errors" means success, so skip those.
const isErrorLine = (l) =>
  /\b(error|errors|failed|fatal|denied|cannot|no such file)\b/i.test(l) &&
  !/\bfailed=0\b|\b0 errors\b|\berrors?:\s*0\b|\bno known data errors\b/i.test(l);

const isSuccessLine = (l) =>
  l.startsWith("✔") || /^\s*active:/i.test(l) || /\bsuccess(ful|fully)?\b/i.test(l);

// Script comment, but not a shebang ("#!/bin/bash").
const isComment = (l) => /^\s*#(\s|$)/.test(l) && !l.trimStart().startsWith("#!");

/**
 * Text placed on the clipboard: only the commands (without prompts) when the
 * block shows a session, so readers can paste straight into their own shell.
 * Here-documents and backslash continuations are kept with their command.
 * Blocks without prompts (scripts, config files) are copied as they are.
 */
function textToCopy(lines, parsePrompt) {
  if (!lines.some((l) => parsePrompt(l.trimEnd()))) return lines.join("\n");

  const out = [];
  let heredocEnd = null;
  let continued = false;
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (heredocEnd !== null) {
      out.push(line);
      if (line.trim() === heredocEnd) heredocEnd = null;
      continue;
    }
    if (continued) {
      out.push(line);
      continued = line.endsWith("\\");
      continue;
    }
    const p = parsePrompt(line);
    if (!p || !p.cmd) continue;
    out.push(p.cmd);
    const hd = p.cmd.match(/<<-?\s*['"]?(\w+)['"]?/);
    if (hd) heredocEnd = hd[1];
    continued = p.cmd.endsWith("\\");
  }
  return out.join("\n");
}

async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers or contexts without the async clipboard API.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

const TerminalOutput = ({
  content,
  title = "terminal — bash",
  contextLabel = "infounix@prod",
  maxHeight = "20rem",
}) => {
  const lines = content.trimEnd().split("\n");
  const [copied, setCopied] = useState(false);
  const parsePrompt = makeParser(lines);
  const hasPrompts = lines.some((l) => parsePrompt(l.trimEnd()));

  const handleCopy = async () => {
    if (await writeClipboard(textToCopy(lines, parsePrompt))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="relative mb-6">
      {/* Glow ring */}
      <div className="pointer-events-none absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-sky-500/40 via-fuchsia-500/40 to-emerald-500/40 opacity-60 blur-lg" />

      {/* Terminal card */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/95 shadow-xl shadow-slate-950/80">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/90 px-4 py-2 text-[11px] text-slate-400">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-2.5 w-2.5 shrink-0 rounded-full bg-red-500" />
            <span className="flex h-2.5 w-2.5 shrink-0 rounded-full bg-yellow-400" />
            <span className="flex h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400" />
            <span className="ml-2 truncate text-slate-400">{title}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-full bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300 sm:inline">
              {contextLabel}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                copied
                  ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:border-sky-500/60 hover:text-white"
              }`}
              aria-label={hasPrompts ? "Copy commands" : "Copy to clipboard"}
              title={hasPrompts ? "Copy the commands (without prompts)" : "Copy to clipboard"}
            >
              {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
              <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          className="overflow-auto bg-[#050816] px-4 py-3 text-xs font-mono text-slate-100"
          style={{
            maxHeight,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          {lines.map((line, index) => {
            const trimmed = line.trimEnd();

            // Empty line
            if (trimmed === "") {
              return <div key={index}>&nbsp;</div>;
            }

            // Prompt + command
            const p = parsePrompt(trimmed);
            if (p) {
              return (
                <div key={index}>
                  <span className="text-slate-400 font-semibold">
                    {p.prompt}{" "}
                  </span>
                  <span className="text-emerald-300">{p.cmd}</span>
                </div>
              );
            }

            // Script comments
            if (isComment(trimmed)) {
              return (
                <div key={index} className="text-slate-500 italic">
                  {trimmed}
                </div>
              );
            }

            // Lines that look like FTP/shell commands without prompt
            if (
              trimmed.startsWith("/>") ||
              trimmed.startsWith("ftp") ||
              trimmed.startsWith("lftp") ||
              trimmed.startsWith("sftp")
            ) {
              return (
                <div key={index} className="text-sky-300">
                  {trimmed}
                </div>
              );
            }

            // Status colours only make sense for command output, not for script source.
            if (hasPrompts && isErrorLine(trimmed)) {
              return (
                <div key={index} className="text-rose-400">
                  {trimmed}
                </div>
              );
            }

            if (isSuccessLine(trimmed)) {
              return (
                <div key={index} className="text-emerald-400">
                  {trimmed}
                </div>
              );
            }

            // Default output line
            return (
              <div key={index} className="text-slate-200">
                {trimmed}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TerminalOutput;
