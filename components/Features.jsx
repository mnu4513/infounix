import React from "react";
import { motion } from "framer-motion";
import { FiTerminal, FiServer, FiCheckSquare, FiAward, FiFileText, FiLayers } from "react-icons/fi";

const features = [
  { icon: FiTerminal, title: "Real commands, real output", text: "Every example shows the exact command and the output you should expect, so you can tell straight away when something is off." },
  { icon: FiServer, title: "Production scenarios", text: "Lessons come from day-to-day admin work: failed services, full filesystems, patching windows and change management." },
  { icon: FiCheckSquare, title: "Lab tasks every lesson", text: "Each lesson ends with practice tasks you can run on a VM, so the commands stick." },
  { icon: FiLayers, title: "Basics to enterprise", text: "Start with your first Linux commands and work up to ZFS, LDOMs, kernel zones and Ansible roles." },
  { icon: FiAward, title: "Exam practice", text: "Practice questions for Oracle Solaris, Oracle Linux, MySQL and more, to check what you know." },
  { icon: FiFileText, title: "Ready-to-use SOPs", text: "Step-by-step standard operating procedures for common production changes." },
];

const Features = () => (
  <section id="features" className="border-y border-slate-200 bg-white py-24 dark:border-slate-800 dark:bg-slate-900/30">
    <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:px-6 lg:grid-cols-[1fr,1.4fr] lg:px-8">
      <div>
        <p className="section-eyebrow">Why InfoUnix</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">
          Learn the way admins actually work
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
          Start from the basics and move on to production-grade troubleshooting. No theory-only slides: every topic is
          shown on a real system.
        </p>
        <motion.img
          src="/images/business.svg"
          alt=""
          className="mt-8 hidden w-full max-w-sm lg:block"
          animate={{ y: [-8, 8, -8] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {features.map(({ icon: Icon, title, text }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: (i % 2) * 0.08, duration: 0.4 }}
            className="card p-5 transition hover:-translate-y-1 hover:shadow-md"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-fuchsia-500 text-white shadow-lg shadow-sky-500/20">
              <Icon />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default Features;
