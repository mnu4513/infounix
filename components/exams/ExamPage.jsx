// components/exams/ExamPage.jsx
// Interactive practice-question page shared by every exam.
import React, { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { FiAlertTriangle, FiX, FiCheck, FiEye, FiEyeOff, FiRotateCcw, FiSearch } from "react-icons/fi";
import PageShell from "../common/PageShell";

const norm = (s) => String(s ?? "").replace(/\s+/g, " ").trim().toLowerCase();

function Content({ item }) {
  if (item.type === "command") {
    return (
      <pre className="max-w-full overflow-x-auto whitespace-pre rounded-xl bg-[#050816] p-3 font-mono text-xs text-emerald-300">
        <code>{item.value}</code>
      </pre>
    );
  }
  return <p className="whitespace-pre-line">{item.value}</p>;
}

function QuestionCard({ number, data, revealAll, onResult }) {
  const [selected, setSelected] = useState([]);
  const [shown, setShown] = useState(false);
  const isShown = shown || revealAll;

  const correct = useMemo(() => new Set(data.answer.map((a) => norm(a.value))), [data.answer]);
  const isCorrectOpt = (opt) => correct.has(norm(opt.value));
  const multi = data.answer.length > 1;
  // Answers that don't match an option text (e.g. explanations) are shown as text only.
  const answerMatchesOptions = data.options.some(isCorrectOpt);

  const toggle = (i) => {
    if (isShown) return;
    setSelected((s) => (multi ? (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]) : [i]));
  };

  const check = () => {
    setShown(true);
    if (selected.length && answerMatchesOptions) {
      const right =
        selected.length === data.answer.length && selected.every((i) => isCorrectOpt(data.options[i]));
      onResult(right);
    }
  };

  return (
    <article id={`q${number}`} className="card scroll-mt-24 p-5">
      <div className="space-y-2 text-sm text-slate-800 dark:text-slate-200">
        <p className="text-xs font-bold text-sky-600 dark:text-sky-400">
          Question {number}
          {multi && <span className="ml-2 font-medium text-slate-500">· choose {data.answer.length}</span>}
        </p>
        {data.question.map((item, i) => <Content key={i} item={item} />)}
      </div>

      <div className="mt-4 space-y-2">
        {data.options.map((opt, i) => {
          const sel = selected.includes(i);
          const good = isShown && answerMatchesOptions && isCorrectOpt(opt);
          const bad = isShown && sel && !isCorrectOpt(opt);
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(i)}
              aria-pressed={sel}
              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${
                good
                  ? "border-emerald-400 bg-emerald-50 dark:border-emerald-500/60 dark:bg-emerald-500/10"
                  : bad
                  ? "border-rose-400 bg-rose-50 dark:border-rose-500/60 dark:bg-rose-500/10"
                  : sel
                  ? "border-sky-400 bg-sky-50 dark:border-sky-500/60 dark:bg-sky-500/10"
                  : "border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-slate-600"
              } ${isShown ? "cursor-default" : ""}`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[10px] font-bold ${multi ? "rounded-md" : "rounded-full"} ${
                  good ? "bg-emerald-500 text-white" : bad ? "bg-rose-500 text-white" : sel ? "bg-sky-500 text-white" : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                }`}
              >
                {good ? <FiCheck /> : bad ? <FiX /> : String.fromCharCode(65 + i)}
              </span>
              <span className="min-w-0 flex-1 text-slate-800 dark:text-slate-200"><Content item={opt} /></span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!isShown ? (
          <button onClick={check} className="btn-primary px-4 py-2 text-xs">
            {selected.length ? "Check answer" : "Show answer"}
          </button>
        ) : (
          !revealAll && (
            <button onClick={() => { setShown(false); setSelected([]); }} className="btn-secondary px-4 py-2 text-xs">
              <FiRotateCcw /> Try again
            </button>
          )
        )}
      </div>

      {isShown && (
        <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50/60 p-3 text-sm dark:border-emerald-500/40 dark:bg-emerald-500/5">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Correct answer</p>
          <div className="mt-1.5 space-y-2 text-slate-800 dark:text-slate-200">
            {data.answer.map((a, i) => <Content key={i} item={a} />)}
          </div>
        </div>
      )}
    </article>
  );
}

export default function ExamPage({ exam, questions }) {
  const [showAlert, setShowAlert] = useState(true);
  const [revealAll, setRevealAll] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [query, setQuery] = useState("");
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setShowAlert(false), 10000);
    return () => clearTimeout(t);
  }, []);

  const onResult = (right) => setScore((s) => ({ right: s.right + (right ? 1 : 0), total: s.total + 1 }));

  const numbered = questions.map((q, i) => ({ ...q, number: i + 1 }));
  const visible = query
    ? numbered.filter((q) =>
        [...q.question, ...q.options].some((x) => norm(x.value).includes(norm(query)))
      )
    : numbered;

  const reset = () => {
    setScore({ right: 0, total: 0 });
    setRevealAll(false);
    setResetKey((k) => k + 1);
  };

  return (
    <>
      <Head>
        <title>{`${exam.name} Practice Questions | InfoUnix`}</title>
        <meta
          name="description"
          content={`${questions.length} ${exam.name} practice questions with answers, for learning and self-assessment. Not affiliated with Oracle.`}
        />
      </Head>

      <PageShell
        width="max-w-4xl"
        eyebrow={<Link href="/exams" className="hover:underline">Exam practice</Link>}
        title={exam.name}
        description={`${questions.length} practice questions. Pick an option and check it, or reveal the answer straight away.`}
      >
        {showAlert && (
          <div className="relative mb-6 flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 pr-10 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
            <FiAlertTriangle className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Disclaimer</p>
              <p className="mt-1 opacity-90">
                These questions and answers are shared for learning and practice only and may not be 100% correct.
                InfoUnix is not affiliated with Oracle and does not guarantee exam results.
              </p>
            </div>
            <button onClick={() => setShowAlert(false)} className="absolute right-3 top-3 opacity-70 hover:opacity-100" aria-label="Dismiss disclaimer">
              <FiX />
            </button>
          </div>
        )}

        <div className="sticky top-16 z-20 -mx-2 mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white/90 p-2 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
          <label className="relative min-w-[180px] flex-1">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions…"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs outline-none focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <span className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200" aria-live="polite">
            Score: {score.right} / {score.total}
          </span>
          <button onClick={() => setRevealAll((v) => !v)} className="btn-secondary px-3 py-2 text-xs">
            {revealAll ? <FiEyeOff /> : <FiEye />} {revealAll ? "Hide answers" : "Show all answers"}
          </button>
          <button onClick={reset} className="btn-secondary px-3 py-2 text-xs" aria-label="Reset progress">
            <FiRotateCcw />
          </button>
        </div>

        {query && (
          <p className="mb-4 text-xs text-slate-500">
            {visible.length} of {questions.length} questions match “{query}”.
          </p>
        )}

        <div key={resetKey} className="space-y-5">
          {visible.map((q) => (
            <QuestionCard key={q.number} number={q.number} data={q} revealAll={revealAll} onResult={onResult} />
          ))}
        </div>
      </PageShell>
    </>
  );
}
