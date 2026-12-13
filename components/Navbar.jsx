import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { FiMenu, FiX, FiChevronDown } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "./ThemeToggle";
import { COURSE_LIST } from "./common/courses";

const LINKS = [
  { href: "/course", label: "Courses", match: "/course" },
  { href: "/exams", label: "Exams", match: "/exams" },
  { href: "/sops", label: "SOPs", match: "/sops" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

const Navbar = () => {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [coursesOpen, setCoursesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = () => {
      setMobileOpen(false);
      setCoursesOpen(false);
    };
    router.events.on("routeChangeStart", close);
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      router.events.off("routeChangeStart", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [router.events]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  const isActive = (l) => l.match && router.pathname.startsWith(l.match);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-lg transition-colors ${
          scrolled
            ? "border-slate-200 bg-white/85 shadow-sm dark:border-slate-800 dark:bg-slate-950/85"
            : "border-transparent bg-white/60 dark:bg-slate-950/60"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="InfoUnix home">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 ring-1 ring-slate-700">
              <img src="/images/icon.png" alt="" className="w-6" />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                Info<span className="text-sky-500">Unix</span>
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">Linux · Solaris · DevOps</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 text-sm md:flex" aria-label="Main">
            {/* Courses dropdown */}
            <div className="relative" onMouseEnter={() => setCoursesOpen(true)} onMouseLeave={() => setCoursesOpen(false)}>
              <Link
                href="/course"
                aria-haspopup="true"
                aria-expanded={coursesOpen}
                onFocus={() => setCoursesOpen(true)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-medium transition ${
                  isActive(LINKS[0])
                    ? "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                Courses <FiChevronDown className={`text-xs transition ${coursesOpen ? "rotate-180" : ""}`} />
              </Link>
              <AnimatePresence>
                {coursesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-1/2 top-full w-80 -translate-x-1/2 pt-2"
                  >
                    <div className="card p-2 shadow-xl">
                      {COURSE_LIST.map((c) => (
                        <Link
                          key={c.key}
                          href={c.basePath}
                          onBlur={(e) => !e.currentTarget.parentElement.contains(e.relatedTarget) && setCoursesOpen(false)}
                          className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <span className={`h-9 w-1.5 shrink-0 rounded-full bg-gradient-to-b ${c.accent}`} />
                          <span>
                            <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">{c.name}</span>
                            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                              {c.lessons.length} lessons · {c.level}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {LINKS.slice(1).map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-3 py-1.5 font-medium transition ${
                  isActive(l)
                    ? "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200 md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              <FiMenu className="text-lg" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed inset-y-0 right-0 z-50 flex w-80 max-w-[85vw] flex-col bg-white shadow-2xl dark:bg-slate-950 md:hidden"
              role="dialog"
              aria-label="Menu"
            >
              <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
                <span className="text-sm font-semibold">Menu</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
                  aria-label="Close menu"
                >
                  <FiX />
                </button>
              </div>
              <div className="flex-1 space-y-1 overflow-y-auto p-4 text-sm">
                <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Courses</p>
                {COURSE_LIST.map((c) => (
                  <Link
                    key={c.key}
                    href={c.basePath}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <span className={`h-6 w-1.5 rounded-full bg-gradient-to-b ${c.accent}`} />
                    {c.name}
                  </Link>
                ))}
                <div className="my-3 h-px bg-slate-200 dark:bg-slate-800" />
                {LINKS.slice(1).map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl p-2 font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
