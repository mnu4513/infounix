// components/common/CourseCurriculum.jsx
// Numbered, clickable list of every lesson in a course (used on overview pages).
import React from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { COURSES } from "./courses";

export default function CourseCurriculum({ course: courseKey }) {
  const course = COURSES[courseKey];
  const seen = new Set();
  const lessons = course.lessons.filter((l) => l.slug && !seen.has(l.slug) && seen.add(l.slug));

  return (
    <section className="mt-10 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-gradient text-lg font-semibold">Course curriculum</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{lessons.length} lessons, best followed in order.</p>
        </div>
        <Link href={`${course.basePath}/${lessons[0].slug}`} className="btn-primary px-4 py-2 text-xs">
          Start lesson 1 <FiArrowRight />
        </Link>
      </div>
      <ol className="grid gap-2 sm:grid-cols-2">
        {lessons.map((l, i) => (
          <li key={l.slug}>
            <Link
              href={`${course.basePath}/${l.slug}`}
              className="group flex h-full items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 transition hover:border-sky-400 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-900"
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${course.accent} text-[11px] font-bold text-white`}>
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold text-slate-900 group-hover:text-sky-600 dark:text-slate-100 dark:group-hover:text-sky-300">
                  {l.title}
                </span>
                <span className="mt-0.5 line-clamp-2 block text-[11.5px] leading-snug text-slate-500 dark:text-slate-400">{l.short}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
