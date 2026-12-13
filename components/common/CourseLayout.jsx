// components/common/CourseLayout.jsx
// Shared layout for every course: sticky lesson sidebar with search,
// breadcrumb, mobile drawer and previous / next lesson navigation.

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { FiMenu, FiX, FiChevronLeft, FiChevronRight, FiSearch, FiBookOpen } from "react-icons/fi";
import Navbar from "../Navbar";
import Footer from "../Footer";
import { COURSES } from "./courses";

export default function CourseLayout({ course: courseKey, children }) {
  const course = COURSES[courseKey];
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const activeRef = useRef(null);

  // Derive the current lesson from the URL (works for static and dynamic routes).
  const currentSlug = useMemo(() => {
    const path = router.pathname.replace(/\/$/, "");
    if (!path.startsWith(course.basePath)) return null;
    return path.slice(course.basePath.length).replace(/^\//, "") || null;
  }, [router.pathname, course.basePath]);

  // De-duplicate by slug so a repeated entry never renders twice.
  const lessons = useMemo(() => {
    const seen = new Set();
    return course.lessons.filter((l) => l.slug && !seen.has(l.slug) && seen.add(l.slug));
  }, [course.lessons]);

  const index = lessons.findIndex((l) => l.slug === currentSlug);
  const current = index >= 0 ? lessons[index] : null;
  const prev = index > 0 ? lessons[index - 1] : index === 0 ? { title: "Course overview", overview: true } : null;
  const next = index >= 0 ? lessons[index + 1] : currentSlug ? null : lessons[0];

  const filtered = query
    ? lessons.filter((l) => l.title.toLowerCase().includes(query.toLowerCase()))
    : lessons;

  const hrefFor = (lesson) => (lesson.overview ? course.basePath : `${course.basePath}/${lesson.slug}`);

  useEffect(() => {
    const close = () => setSidebarOpen(false);
    router.events.on("routeChangeStart", close);
    return () => router.events.off("routeChangeStart", close);
  }, [router.events]);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [currentSlug]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setSidebarOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-50">
      <Navbar />

      <div className="relative mx-auto flex max-w-7xl gap-6 px-4 pb-14 pt-6 md:px-6 lg:px-8">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* SIDEBAR */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white p-4 transition-transform duration-300 dark:border-slate-800 dark:bg-slate-950
          lg:sticky lg:top-20 lg:z-0 lg:h-[calc(100vh-6rem)] lg:translate-x-0 lg:rounded-2xl lg:border lg:shadow-sm dark:lg:bg-slate-900/50
          ${sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"}`}
          aria-label={`${course.shortName} lessons`}
        >
          <div className="mb-3 flex items-start justify-between">
            <div>
              <Link href={course.basePath} className="text-sm font-semibold hover:text-sky-600 dark:hover:text-sky-300">
                {course.name}
              </Link>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{lessons.length} lessons</p>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 lg:hidden"
              aria-label="Close lessons"
            >
              <FiX />
            </button>
          </div>

          {current && (
            <div className="mb-3">
              <div className="mb-1 flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                <span>Progress</span>
                <span>
                  {index + 1} / {lessons.length}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${course.accent}`}
                  style={{ width: `${((index + 1) / lessons.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          <label className="relative mb-3 block">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter lessons…"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs outline-none placeholder:text-slate-400 focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900"
            />
          </label>

          <nav className="-mx-1 flex-1 space-y-0.5 overflow-y-auto px-1 pb-2 text-[13px]">
            {!query && (
              <Link
                href={course.basePath}
                className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition ${
                  !currentSlug
                    ? "bg-sky-50 font-semibold text-sky-700 ring-1 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
                }`}
              >
                <FiBookOpen className="h-6 w-6 shrink-0 p-1" />
                Course overview
              </Link>
            )}
            {filtered.map((lesson) => {
              const n = lessons.indexOf(lesson) + 1;
              const isActive = lesson.slug === currentSlug;
              return (
                <Link
                  key={lesson.slug}
                  ref={isActive ? activeRef : undefined}
                  href={hrefFor(lesson)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-start gap-2.5 rounded-xl px-2.5 py-2 transition ${
                    isActive
                      ? "bg-sky-50 font-semibold text-sky-700 ring-1 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                      isActive
                        ? `bg-gradient-to-br ${course.accent} text-white`
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {n}
                  </span>
                  <span className="pt-1 leading-snug">{lesson.title}</span>
                </Link>
              );
            })}
            {filtered.length === 0 && (
              <p className="px-2 py-4 text-center text-[11px] text-slate-400">No lessons match “{query}”.</p>
            )}
          </nav>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1">
          <div className="mb-5 flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 lg:hidden"
              aria-label="Open lessons"
            >
              <FiMenu /> Lessons
            </button>
            <nav aria-label="Breadcrumb" className="min-w-0 truncate text-xs text-slate-500 dark:text-slate-400">
              <Link href="/course" className="hover:text-sky-600 dark:hover:text-sky-300">Courses</Link>
              <span className="mx-1.5">/</span>
              <Link href={course.basePath} className="hover:text-sky-600 dark:hover:text-sky-300">{course.shortName}</Link>
              {current && (
                <>
                  <span className="mx-1.5">/</span>
                  <span className="text-slate-700 dark:text-slate-200">{current.title}</span>
                </>
              )}
            </nav>
          </div>

          <div className="card lesson-content px-4 py-6 sm:px-6 md:px-10 md:py-8">{children}</div>

          {(prev || next) && (
            <nav className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Lesson navigation">
              {prev ? (
                <Link href={hrefFor(prev)} className="card group flex items-center gap-3 p-4 transition hover:border-sky-400">
                  <FiChevronLeft className="shrink-0 text-lg text-slate-400 transition group-hover:-translate-x-1 group-hover:text-sky-500" />
                  <span className="min-w-0">
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">Previous</span>
                    <span className="block truncate text-sm font-semibold">{prev.title}</span>
                  </span>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              {next && (
                <Link href={hrefFor(next)} className="card group flex items-center justify-end gap-3 p-4 text-right transition hover:border-sky-400">
                  <span className="min-w-0">
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">{currentSlug ? "Next lesson" : "Start the course"}</span>
                    <span className="block truncate text-sm font-semibold">{next.title}</span>
                  </span>
                  <FiChevronRight className="shrink-0 text-lg text-slate-400 transition group-hover:translate-x-1 group-hover:text-sky-500" />
                </Link>
              )}
            </nav>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}
