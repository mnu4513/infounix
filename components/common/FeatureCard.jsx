import React from "react";
import { motion } from "framer-motion";

export default function FeatureCard({ icon, title, text }) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className="card group relative overflow-hidden p-4"
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-gradient-to-br from-fuchsia-500/30 via-sky-500/30 to-transparent opacity-50 blur-2xl transition group-hover:opacity-90" />
      <div className="relative flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-100 dark:bg-slate-900 dark:text-sky-300 dark:ring-slate-700">
          {icon}
        </div>
        <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-50">
          {title}
        </h3>
      </div>
      <p className="relative mt-2 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300">
        {text}
      </p>
    </motion.article>
  );
}
