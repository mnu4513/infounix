import React from "react";
import Head from "next/head";
import Link from "next/link";
import { FiArrowRight, FiHelpCircle } from "react-icons/fi";
import PageShell from "@/components/common/PageShell";
import { EXAM_LIST } from "@/components/exams/exams";

export default function ExamsIndex({ counts }) {
  return (
    <>
      <Head>
        <title>Exam Practice Questions | InfoUnix</title>
        <meta name="description" content="Practice questions with answers for Oracle Solaris, Oracle Linux, Oracle VM, Oracle Database, MySQL and Exadata." />
      </Head>
      <PageShell
        eyebrow="Exam practice"
        title="Certification practice questions"
        description="Test what you know with interactive practice questions. Pick an answer, check it and keep score."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EXAM_LIST.map((e) => (
            <Link key={e.slug} href={`/exams/${e.slug}`} className="card group flex flex-col p-5 transition hover:-translate-y-1 hover:border-sky-400">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-fuchsia-500 text-white">
                  <FiHelpCircle />
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {counts[e.slug]} questions
                </span>
              </div>
              <h2 className="mt-4 font-semibold text-slate-900 group-hover:text-sky-600 dark:text-white dark:group-hover:text-sky-300">{e.name}</h2>
              <div className="mt-3 flex flex-1 flex-wrap content-start gap-1.5">
                {e.topics.map((t) => (
                  <span key={t} className="rounded-full border border-slate-200 px-2 py-0.5 text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">{t}</span>
                ))}
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-600 dark:text-sky-400">
                Start practising <FiArrowRight className="transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-xs text-slate-500 dark:text-slate-400">
          Questions are for learning and self-assessment only. InfoUnix is not affiliated with Oracle.
        </p>
      </PageShell>
    </>
  );
}

// Count questions at build time so the data files stay out of this page's bundle.
export async function getStaticProps() {
  const counts = {};
  for (const e of EXAM_LIST) {
    const mod = await import(`../../data/exam/${e.data}.js`);
    counts[e.slug] = mod.default.length;
  }
  return { props: { counts } };
}
