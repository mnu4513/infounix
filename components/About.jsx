import React from "react";
import { FiCheck } from "react-icons/fi";

const points = [
  "Written from the point of view of a working Unix/Linux administrator.",
  "Lessons follow a lab you can build yourself on a couple of VMs.",
  "Covers both open-source Linux and enterprise Solaris on SPARC.",
  "Free to read, with no sign-up needed.",
];

const About = () => (
  <section id="about" className="border-y border-slate-200 bg-white py-24 dark:border-slate-800 dark:bg-slate-900/30">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 md:px-6 lg:grid-cols-2 lg:px-8">
      <div>
        <p className="section-eyebrow">About us</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">Built by a Unix admin, for Unix admins</h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
          InfoUnix grew out of notes from supporting Linux and Solaris servers in production. Those notes became
          tutorials, and the tutorials became structured courses.
        </p>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">
          The goal is simple: help beginners get their first admin job, and help working admins handle real incidents
          with confidence.
        </p>
      </div>
      <ul className="grid content-center gap-3">
        {points.map((p) => (
          <li key={p} className="card flex items-start gap-3 p-4 text-[15px] text-slate-700 dark:text-slate-300">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
              <FiCheck className="text-xs" />
            </span>
            {p}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default About;
