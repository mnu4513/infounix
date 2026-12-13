import React from "react";
import { motion } from "framer-motion";

export default function BulletCard({ heading, points }) {
  return (
    <motion.article whileHover={{ y: -3 }} className="card p-4 text-[12.5px]">
      <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-50">
        {heading}
      </h3>
      <ul className="mt-2 space-y-1.5">
        {points.map((p, i) => (
          <li key={i} className="flex gap-2 text-slate-600 dark:text-slate-300">
            <span className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-sky-400 to-emerald-400" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </motion.article>
  );
}
