import React from "react";
import Link from "next/link";
import { FiMail } from "react-icons/fi";
import { COURSE_LIST } from "./common/courses";

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white text-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4 md:px-6 lg:px-8">
        <div className="md:col-span-2">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 ring-1 ring-slate-700">
              <img src="/images/icon.png" alt="" className="w-6" />
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              Info<span className="text-sky-500">Unix</span>
            </span>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Practical Linux, Solaris, shell scripting and Ansible tutorials, with real commands and real output from
            production-style labs.
          </p>
          <div className="mt-4 flex gap-2">
            <a
              href="mailto:admin@infounix.com"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-slate-600 hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:text-slate-300"
              aria-label="Email InfoUnix"
            >
              <FiMail />
            </a>
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Courses</p>
          <ul className="space-y-2 text-sm">
            {COURSE_LIST.map((c) => (
              <li key={c.key}>
                <Link href={c.basePath} className="text-slate-600 hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-300">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Resources</p>
          <ul className="space-y-2 text-sm">
            {[
              ["/exams", "Exam practice"],
              ["/sops", "SOPs"],
              ["/#about", "About"],
              ["/#contact", "Contact"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-slate-600 hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-300">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-800">
        <p className="mx-auto max-w-7xl px-4 py-4 text-[12px] text-slate-500 dark:text-slate-400 md:px-6 lg:px-8">
          © {new Date().getFullYear()} InfoUnix. Built by a Unix admin. Not affiliated with Oracle, Red Hat or Canonical.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
