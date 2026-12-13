import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import { COURSES } from "./common/courses";

// Hand-picked lessons shown on the home page: [courseKey, lessonSlug]
const PICKS = [
  ["linux", "grep-command"],
  ["solaris", "zfs-snapshot"],
  ["shell", "for-loop"],
  ["solaris", "ldoms-live-migration"],
  ["linux", "user-management"],
  ["ansible", "intro-to-ansible"],
];

const BlogPreview = () => {
  const posts = PICKS.map(([key, slug]) => {
    const course = COURSES[key];
    const lesson = course.lessons.find((l) => l.slug === slug);
    return lesson && { course, lesson, href: `${course.basePath}/${slug}` };
  }).filter(Boolean);

  return (
    <section id="blog" className="py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <div className="mb-12">
          <p className="section-eyebrow">Popular lessons</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">Jump straight in</h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">Deep dives, troubleshooting notes and step-by-step guides.</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map(({ course, lesson, href }, i) => (
            <motion.article
              key={href}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: (i % 3) * 0.08, duration: 0.4 }}
              whileHover={{ y: -5 }}
              className="card group relative flex flex-col p-5"
            >
              <span className={`inline-flex w-fit items-center rounded-full bg-gradient-to-r ${course.accent} px-2.5 py-0.5 text-[11px] font-semibold text-white`}>
                {course.shortName}
              </span>
              <h3 className="mt-3 font-semibold text-slate-900 group-hover:text-sky-700 dark:text-white dark:group-hover:text-sky-300">
                <Link href={href} className="after:absolute after:inset-0">{lesson.title}</Link>
              </h3>
              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{lesson.short}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-700 dark:text-sky-400">
                Read lesson <FiArrowRight className="transition group-hover:translate-x-1" />
              </span>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogPreview;
