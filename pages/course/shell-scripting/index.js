// pages/course/shell-scripting/index.js

import React from "react";
import Head from "next/head";
import ShellLayout from "../../../components/shell/ShellLayout";
import CourseCurriculum from "../../../components/common/CourseCurriculum";

export default function ShellOverviewPage() {
  return (
    <>
      <Head>
        <title>Shell Scripting Course | InfoUnix</title>
        <meta
          name="description"
          content="Learn Bash shell scripting from scratch: variables, conditions, loops, functions, error handling, cron scheduling and real admin automation scripts."
        />
      </Head>

      <ShellLayout>
        <header className="mb-6">
          <p className="section-eyebrow">Course overview</p>
          <h1 className="text-gradient mt-1 text-2xl font-bold md:text-3xl">Shell Scripting Course</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">(Bash Shell Scripting for Beginners to Intermediate)</p>
          <hr className="mt-4 border-slate-200 dark:border-slate-800" />
        </header>

        <div className="space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          <section>
            <p>
              Shell scripting turns the commands you already type every day into reusable, reliable automation. In this
              course you will learn Bash scripting step by step, starting with your first script and finishing with
              real admin tools for backups, monitoring and scheduled jobs.
            </p>
            <p className="mt-3">
              Every lesson explains the concept in simple terms, shows the script and its real output, and ends with
              practice tasks you can run on your own Linux machine.
            </p>
          </section>

          <hr className="border-slate-200 dark:border-slate-800" />

          <section>
            <h2 className="text-gradient text-lg font-semibold">Prerequisites</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Basic Linux command-line knowledge (navigating directories, working with files).</li>
              <li>Access to any Linux system or VM with Bash (RHEL, Rocky, Ubuntu and similar all work).</li>
              <li>Comfort editing files with vi, nano or any text editor.</li>
            </ul>
          </section>

          <hr className="border-slate-200 dark:border-slate-800" />

          <section>
            <h2 className="text-gradient text-lg font-semibold">Who should enroll?</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Linux and Unix administrators who want to automate repetitive tasks.</li>
              <li>Students preparing for system administration or DevOps roles.</li>
              <li>Support engineers who need quick health-check and log-analysis scripts.</li>
            </ul>
          </section>

          <hr className="border-slate-200 dark:border-slate-800" />

          <section>
            <h2 className="text-gradient text-lg font-semibold">Course format</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Concept explanations in simple Hindi with real-world examples.</li>
              <li>Live terminal demos showing every script and its output.</li>
              <li>Hands-on projects: backup automation, system monitoring and cron scheduling.</li>
            </ul>
          </section>
        </div>

        <CourseCurriculum course="shell" />
      </ShellLayout>
    </>
  );
}
