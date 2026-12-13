import React from "react";
import Head from "next/head";
import PageShell from "@/components/common/PageShell";
import { CourseCard } from "@/components/Courses";
import { COURSE_LIST } from "@/components/common/courses";

export default function CoursesIndex() {
  const total = COURSE_LIST.reduce((n, c) => n + c.lessons.length, 0);
  return (
    <>
      <Head>
        <title>All Courses | InfoUnix</title>
        <meta name="description" content="Free Linux, Shell Scripting, Solaris 11 and Ansible courses with real commands and outputs." />
      </Head>
      <PageShell
        eyebrow="Courses"
        title="All courses"
        description={`${COURSE_LIST.length} courses and ${total} lessons. Pick a path, or follow them in order: Linux → Shell Scripting → Ansible, with Solaris for enterprise Unix.`}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {COURSE_LIST.map((c, i) => (
            <CourseCard key={c.key} course={c} index={i} />
          ))}
        </div>
      </PageShell>
    </>
  );
}
