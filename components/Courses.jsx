import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowRight, FiBookOpen } from "react-icons/fi";
import { COURSE_LIST } from "./common/courses";

export const CourseCard = ({ course, index = 0 }) => (
  <motion.article
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ delay: index * 0.08, duration: 0.45 }}
    whileHover={{ y: -6 }}
    className="card group relative flex flex-col overflow-hidden p-6"
  >
    <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${course.accent}`} />
    <div className={`pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br ${course.accent} opacity-10 blur-2xl transition group-hover:opacity-25`} />
    <div className="flex items-center justify-between text-xs">
      <span className="font-medium text-slate-500 dark:text-slate-400">{course.level}</span>
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        <FiBookOpen className="text-[11px]" /> {course.lessons.length} lessons
      </span>
    </div>
    <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{course.name}</h3>
    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{course.description}</p>
    <div className="mt-4 flex flex-wrap gap-1.5">
      {course.tags.map((t) => (
        <span key={t} className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          {t}
        </span>
      ))}
    </div>
    <Link
      href={course.basePath}
      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 after:absolute after:inset-0 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300"
    >
      Start course <FiArrowRight className="transition group-hover:translate-x-1" />
    </Link>
  </motion.article>
);

const Courses = () => (
  <section id="courses" className="py-24">
    <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-eyebrow">Courses</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">Structured paths, basics to production</h2>
          <p className="mt-3 max-w-xl text-base text-slate-600 dark:text-slate-400">
            Every lesson has concepts, real commands with output, best practices and lab tasks.
          </p>
        </div>
        <Link href="/course" className="btn-secondary">
          All courses <FiArrowRight />
        </Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {COURSE_LIST.map((c, i) => (
          <CourseCard key={c.key} course={c} index={i} />
        ))}
      </div>
    </div>
  </section>
);

export default Courses;
