// components/common/LessonTemplate.jsx
// Data-driven lesson page. A lesson file only describes its content:
//
// <LessonTemplate course="linux" slug="ssh" blocks={[...]} />
//
// Block types (rendered in order):
//   { type: "text",     heading, paragraphs: [string] }
//   { type: "features", heading, items: [{ icon, title, text }] }          (icon = react-icons component)
//   { type: "cards",    heading, text?, cols?: 2|3, items: [{ heading, points: [string] }] }
//   { type: "terminal", heading, text?, snippets: [{ title, description?, content, label? }] }
//   { type: "table",    heading, text?, columns: [string], rows: [[string]] }
//   { type: "callout",  tone: "tip" | "warning" | "info", title, text }
//   { type: "steps",    heading, text?, items: [{ title, text }] }
//   { type: "qa",       heading, items: [{ q, a }] }
//   { type: "practice", heading?, items: [string], footer? }
//
// Strings support `inline code` and **bold**.

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import { FiArrowRight, FiAlertTriangle, FiInfo, FiZap, FiPlayCircle, FiChevronDown } from "react-icons/fi";
import CourseLayout from "./CourseLayout";
import FeatureCard from "./FeatureCard";
import BulletCard from "./BulletCard";
import TerminalOutput from "../TerminalOutput";
import { COURSES, hasVideo } from "./courses";

const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { delay, duration: 0.45, ease: "easeOut" } },
});

/** Render `code` and **bold** inside a plain string. */
export function rich(text) {
  if (typeof text !== "string") return text;
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="font-semibold text-slate-900 dark:text-slate-50">{part.slice(2, -2)}</strong>;
    return part;
  });
}

const H2 = ({ children }) => <h2 className="text-gradient text-lg font-semibold">{children}</h2>;

const gridCols = { 1: "", 2: "md:grid-cols-2", 3: "md:grid-cols-3" };

function Block({ block, contextLabel }) {
  switch (block.type) {
    case "text":
      return (
        <section className="space-y-3">
          {block.heading && <H2>{block.heading}</H2>}
          {block.paragraphs.map((p, i) => <p key={i}>{rich(p)}</p>)}
        </section>
      );

    case "features":
      return (
        <section className="space-y-3">
          {block.heading && <H2>{block.heading}</H2>}
          <div className={`grid gap-4 ${gridCols[block.cols || 3]}`}>
            {block.items.map(({ icon: Icon, title, text }) => (
              <FeatureCard key={title} icon={Icon ? <Icon className="text-lg" /> : null} title={title} text={rich(text)} />
            ))}
          </div>
        </section>
      );

    case "cards":
      return (
        <section className="space-y-3">
          {block.heading && <H2>{block.heading}</H2>}
          {block.text && <p>{rich(block.text)}</p>}
          <div className={`grid gap-3 ${gridCols[block.cols || 2]}`}>
            {block.items.map((c) => (
              <BulletCard key={c.heading} heading={c.heading} points={c.points.map(rich)} />
            ))}
          </div>
        </section>
      );

    case "terminal":
      return (
        <section className="space-y-5">
          {block.heading && <H2>{block.heading}</H2>}
          {block.text && <p>{rich(block.text)}</p>}
          {block.snippets.map((s, i) => (
            <div key={s.title} className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {i + 1}. {s.title}
              </h3>
              {s.description && <p className="text-[13px] text-slate-600 dark:text-slate-300">{rich(s.description)}</p>}
              <TerminalOutput content={s.content} title={s.label || "terminal — bash"} contextLabel={contextLabel} maxHeight="22rem" />
            </div>
          ))}
        </section>
      );

    case "table":
      return (
        <section className="space-y-3">
          {block.heading && <H2>{block.heading}</H2>}
          {block.text && <p>{rich(block.text)}</p>}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full min-w-[480px] text-left text-[13px]">
              <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600 dark:bg-slate-900 dark:text-slate-400">
                <tr>{block.columns.map((c) => <th key={c} className="px-4 py-2.5 font-semibold">{c}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {block.rows.map((row, i) => (
                  <tr key={i} className="bg-white even:bg-slate-50 dark:bg-slate-950/40 dark:even:bg-slate-900/40">
                    {row.map((cell, j) => (
                      <td key={j} className={`px-4 py-2.5 align-top ${j === 0 ? "font-mono text-[12px] text-fuchsia-700 dark:text-fuchsia-300" : "text-slate-700 dark:text-slate-300"}`}>
                        {j === 0 ? cell : rich(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );

    case "callout": {
      const tones = {
        tip: { Icon: FiZap, cls: "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-100" },
        warning: { Icon: FiAlertTriangle, cls: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100" },
        info: { Icon: FiInfo, cls: "border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-500/40 dark:bg-sky-500/10 dark:text-sky-100" },
      };
      const { Icon, cls } = tones[block.tone] || tones.info;
      return (
        <aside className={`flex gap-3 rounded-2xl border p-4 text-[13px] ${cls}`}>
          <Icon className="mt-0.5 shrink-0 text-base" />
          <div>
            {block.title && <p className="font-semibold">{block.title}</p>}
            <p className="mt-0.5 opacity-90">{rich(block.text)}</p>
          </div>
        </aside>
      );
    }

    case "steps":
      return (
        <section className="space-y-3">
          {block.heading && <H2>{block.heading}</H2>}
          {block.text && <p>{rich(block.text)}</p>}
          <ol className="relative space-y-4 border-l border-slate-200 pl-6 dark:border-slate-800">
            {block.items.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="absolute -left-[37px] flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-fuchsia-500 text-[11px] font-bold text-white">
                  {i + 1}
                </span>
                <p className="font-semibold text-slate-900 dark:text-slate-100">{s.title}</p>
                <p className="mt-0.5 text-slate-600 dark:text-slate-300">{rich(s.text)}</p>
              </li>
            ))}
          </ol>
        </section>
      );

    case "qa":
      return (
        <section className="space-y-3">
          {block.heading && <H2>{block.heading}</H2>}
          <div className="space-y-2">
            {block.items.map((item, i) => (
              <details key={i} className="card group p-0 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-start justify-between gap-3 px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                  <span>
                    <span className="mr-2 text-sky-600 dark:text-sky-400">Q{i + 1}.</span>
                    {rich(item.q)}
                  </span>
                  <FiChevronDown className="mt-1 shrink-0 transition group-open:rotate-180" />
                </summary>
                <div className="border-t border-slate-200 px-4 py-3 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  {Array.isArray(item.a) ? item.a.map((p, j) => <p key={j} className="mt-1 first:mt-0">{rich(p)}</p>) : rich(item.a)}
                </div>
              </details>
            ))}
          </div>
        </section>
      );

    case "practice":
      return (
        <section className="space-y-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-500/40 dark:bg-emerald-500/10">
          <h2 className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            {block.heading || "Practice tasks for your lab"}
          </h2>
          <ul className="list-disc space-y-1 pl-5 text-[13px] text-emerald-900 dark:text-emerald-50">
            {block.items.map((t, i) => <li key={i}>{rich(t)}</li>)}
          </ul>
          {block.footer && (
            <p className="flex items-center gap-1 text-[12px] text-emerald-700 dark:text-emerald-300">
              {rich(block.footer)} <FiArrowRight className="text-xs" />
            </p>
          )}
        </section>
      );

    default:
      return null;
  }
}

export default function LessonTemplate({ course: courseKey, slug, blocks, description }) {
  const course = COURSES[courseKey];
  const lesson = course.lessons.find((l) => l.slug === slug) || { title: slug };
  const contextLabel = `${course.key}-${slug}`.slice(0, 28);

  return (
    <>
      <Head>
        <title>{`${lesson.title} | ${course.shortName} Course | InfoUnix`}</title>
        <meta name="description" content={description || lesson.short} />
      </Head>

      <CourseLayout course={courseKey}>
        <motion.header initial="hidden" animate="visible" variants={fadeUp(0)} className="mb-6">
          <p className="section-eyebrow">{course.shortName} · Lesson</p>
          <h1 className="text-gradient mt-1 text-2xl font-bold md:text-3xl">{lesson.title}</h1>
          {lesson.short && <p className="mt-2 max-w-3xl text-sm text-slate-600 dark:text-slate-300">{lesson.short}</p>}
          <div className="mt-4 h-px w-full bg-gradient-to-r from-sky-500 via-fuchsia-500/50 to-transparent" />
        </motion.header>

        {hasVideo(lesson.videoUrl) ? (
          <motion.div initial="hidden" animate="visible" variants={fadeUp(0.05)} className="mb-8 overflow-hidden rounded-2xl border border-slate-200 shadow-lg dark:border-slate-800">
            <div className="aspect-video w-full">
              <iframe
                src={lesson.videoUrl}
                title={lesson.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </motion.div>
        ) : (
          <div className="mb-8 flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
            <FiPlayCircle className="shrink-0 text-lg text-sky-500" />
            The video for this lesson is coming soon. The written guide below covers everything step by step.
          </div>
        )}

        <motion.div initial="hidden" animate="visible" variants={fadeUp(0.1)} className="space-y-9 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          {blocks.map((block, i) => <Block key={i} block={block} contextLabel={contextLabel} />)}
        </motion.div>
      </CourseLayout>
    </>
  );
}
