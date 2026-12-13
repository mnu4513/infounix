import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { FiArrowRight, FiTerminal } from "react-icons/fi";
import { COURSE_LIST } from "./common/courses";

const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { delay, duration: 0.6, ease: "easeOut" } },
});

const terminalLines = [
  { p: "[root@node1 ~]#", c: "systemctl status httpd", color: "text-emerald-300" },
  { o: "● httpd.service - The Apache HTTP Server", color: "text-slate-400" },
  { o: "     Active: active (running) since Mon 09:12:44 IST", color: "text-emerald-400" },
  { p: "[root@node1 ~]#", c: "zpool status -x", color: "text-sky-300" },
  { o: "all pools are healthy", color: "text-emerald-400" },
  { p: "[ansible@control ~]$", c: "ansible-playbook site.yml", color: "text-fuchsia-300" },
  { o: "PLAY RECAP *********************************", color: "text-slate-400" },
  { o: "node1  : ok=6  changed=2  unreachable=0  failed=0", color: "text-amber-300" },
];

const Hero = () => {
  const totalLessons = COURSE_LIST.reduce((n, c) => n + c.lessons.length, 0);

  return (
    <section className="relative overflow-hidden pb-24 pt-14 md:pt-20">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 -top-32 h-80 w-80 rounded-full bg-fuchsia-400/25 blur-3xl dark:bg-fuchsia-500/20" />
        <div className="absolute right-0 top-10 h-80 w-80 rounded-full bg-sky-400/25 blur-3xl dark:bg-sky-500/20" />
        <div className="absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl dark:bg-emerald-500/15" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#64748b14_1px,transparent_1px),linear-gradient(to_bottom,#64748b14_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:px-6 lg:grid-cols-2 lg:px-8">
        <motion.div initial="hidden" animate="show" className="space-y-6">
          <motion.span
            variants={fadeUp(0)}
            className="inline-flex items-center gap-2 rounded-full border border-sky-300 bg-white/80 px-3 py-1 text-xs font-medium text-sky-700 shadow-sm backdrop-blur dark:border-sky-500/40 dark:bg-slate-900/70 dark:text-sky-200"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Hands-on guides from a real Unix admin
          </motion.span>

          <motion.h1
            variants={fadeUp(0.1)}
            className="text-balance text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 dark:text-white sm:text-5xl xl:text-[3.5rem]"
          >
            Master <span className="text-gradient">Linux, Solaris &amp; DevOps</span> with real production examples.
          </motion.h1>

          <motion.p variants={fadeUp(0.2)} className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            Practical tutorials, shell scripts and troubleshooting notes that match what you actually do on servers:
            services, storage, networking, automation and more.
          </motion.p>

          <motion.div variants={fadeUp(0.3)} className="flex flex-wrap items-center gap-3">
            <Link href="/course" className="btn-primary">
              Browse courses <FiArrowRight />
            </Link>
            <Link href="/course/linux/introduction-to-linux" className="btn-secondary">
              <FiTerminal /> Start with Linux basics
            </Link>
          </motion.div>

          <motion.dl variants={fadeUp(0.4)} className="grid max-w-md grid-cols-3 divide-x divide-slate-200 pt-2 dark:divide-slate-800">
            {[
              [COURSE_LIST.length, "courses"],
              [`${totalLessons}+`, "lessons"],
              ["100%", "free"],
            ].map(([n, label]) => (
              <div key={label} className="px-4 first:pl-0">
                <dt className="text-2xl font-bold text-slate-900 dark:text-white">{n}</dt>
                <dd className="text-sm text-slate-500 dark:text-slate-400">{label}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 50, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative"
        >
          <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-r from-sky-500/30 via-fuchsia-500/30 to-emerald-500/30 blur-2xl" />
          <motion.div
            animate={{ y: [-6, 6, -6] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="relative overflow-hidden rounded-3xl border border-slate-700 bg-[#050816] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2">terminal — bash</span>
              </div>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px]">infounix@prod</span>
            </div>
            <div className="space-y-1.5 p-5 font-mono text-[12px] sm:text-[13.5px]">
              {terminalLines.map((l, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 + i * 0.18 }}
                  className={l.o ? l.color : "text-slate-400"}
                >
                  {l.p ? (
                    <>
                      {l.p} <span className={l.color}>{l.c}</span>
                    </>
                  ) : (
                    l.o
                  )}
                </motion.p>
              ))}
              <p className="text-slate-400">
                [root@node1 ~]# <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-slate-300" />
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
