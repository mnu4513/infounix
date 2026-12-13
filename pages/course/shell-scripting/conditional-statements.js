import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiGitBranch,
  FiCheckCircle,
  FiAlertTriangle,
  FiArrowRight,
  FiCode,
} from "react-icons/fi";

import ShellLayout from "../../../components/shell/ShellLayout";
import ShellLessons from "../../../components/shell/ShellLessons";
import FeatureCard from "../../../components/solaris/FeatureCard";
import BulletCard from "../../../components/solaris/BulletCard";
import TerminalOutput from "../../../components/TerminalOutput";

const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay, duration: 0.5, ease: "easeOut" },
  },
});

/* ---------------- CONDITIONAL EXAMPLES ---------------- */

const conditionalExamples = [
  {
    id: "if-basic",
    title: "Basic if Statement",
    description:
      "Executes a block of code only if the condition is true.",
    content: `age=18

if [ $age -ge 18 ]; then
  echo "You are eligible to vote"
fi`,
  },
  {
    id: "if-else",
    title: "if-else Statement",
    description:
      "Executes one block if condition is true, otherwise another.",
    content: `age=15

if [ $age -ge 18 ]; then
  echo "You can vote"
else
  echo "You are not eligible to vote"
fi`,
  },
  {
    id: "elif",
    title: "if-elif-else Statement",
    description:
      "Used when checking multiple conditions.",
    content: `marks=75

if [ $marks -ge 90 ]; then
  echo "Grade A"
elif [ $marks -ge 60 ]; then
  echo "Grade B"
else
  echo "Grade C"
fi`,
  },
  {
    id: "string-compare",
    title: "String Comparison Example",
    description:
      "Compare strings using = or != operators.",
    content: `name="admin"

if [ "$name" = "admin" ]; then
  echo "Welcome Admin"
else
  echo "Access Denied"
fi`,
  },
  {
    id: "file-check",
    title: "File Check Example",
    description:
      "Check whether a file exists.",
    content: `file="test.txt"

if [ -f "$file" ]; then
  echo "File exists"
else
  echo "File not found"
fi`,
  },
];

/* ---------------- COMPARISON OPERATORS ---------------- */

const numericOperators = [
  ["-eq", "Equal to"],
  ["-ne", "Not equal to"],
  ["-gt", "Greater than"],
  ["-lt", "Less than"],
  ["-ge", "Greater than or equal to"],
  ["-le", "Less than or equal to"],
];

const stringOperators = [
  ["=", "Strings are equal"],
  ["!=", "Strings are not equal"],
  ["-z", "String is empty"],
  ["-n", "String is not empty"],
];

const fileOperators = [
  ["-f", "Check if file exists"],
  ["-d", "Check if directory exists"],
  ["-r", "Check read permission"],
  ["-w", "Check write permission"],
  ["-x", "Check execute permission"],
];

export default function ConditionalStatementsPage() {
  const lesson =
    ShellLessons.find((l) => l.slug === "conditional-statements") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Conditional Statements in Shell Scripting"} | Shell
          Scripting | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn conditional statements in shell scripting including if, elif, else, comparison operators, and real examples."
          }
        />
      </Head>

      <ShellLayout activeSlug="conditional-statements">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Shell Scripting · Lesson 8
          </p>

          <h1 className="mt-1 text-2xl font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent md:text-3xl">
            {lesson.title || "Conditional Statements"}
          </h1>

          {lesson.short && (
            <p className="mt-1 max-w-2xl text-sm dark:text-slate-300">
              {lesson.short}
            </p>
          )}

          <div className="mt-3 h-px w-full bg-gradient-to-r from-[#22c55e] via-slate-700 to-transparent" />
        </motion.header>

        {/* VIDEO */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp(0.1)}
          className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-950/80"
        >
          {lesson.videoUrl && !lesson.videoUrl.includes("YOUR_VIDEO_ID") ? (
            <div className="aspect-video w-full">
              <iframe
                src={lesson.videoUrl}
                title={lesson.title || "Conditional Statements"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2 px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
              <span aria-hidden="true">🎬</span> The video for this lesson is coming soon. The written guide below covers everything step by step.
            </div>
          )}
        </motion.div>

        {/* MAIN CONTENT */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp(0.15)}
          className="space-y-8 text-sm leading-relaxed dark:text-slate-200"
        >
          {/* WHAT IS CONDITIONAL */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              What is a Conditional Statement?
            </h2>

            <p>
              Conditional statements allow a script to make decisions based on
              conditions. Different blocks of code execute depending on whether
              a condition is true or false.
            </p>

            <p>
              In shell scripting, conditions are commonly written using
              <code className="mx-1">if</code>,
              <code className="mx-1">elif</code>, and
              <code className="mx-1">else</code>.
            </p>
          </section>

          {/* WHY CONDITIONAL */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Why Use Conditional Statements?
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiGitBranch className="text-lg" />}
                title="Decision Making"
                text="Control script flow based on conditions."
              />

              <FeatureCard
                icon={<FiCheckCircle className="text-lg" />}
                title="Automation"
                text="Scripts respond dynamically to user input and data."
              />

              <FeatureCard
                icon={<FiAlertTriangle className="text-lg" />}
                title="Error Handling"
                text="Handle success and failure conditions properly."
              />
            </div>
          </section>

          {/* SYNTAX */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Syntax of if, elif, else
            </h2>

            <TerminalOutput
              content={`if [ condition ]; then
  commands
elif [ another_condition ]; then
  commands
else
  commands
fi`}
              title="syntax"
              contextLabel="syntax"
              maxHeight="12rem"
            />
          </section>

          {/* COMPARISON OPERATORS */}
          <section className="space-y-6">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Comparison Operators
            </h2>

            {/* Numeric Operators */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-100">
                <FiCode />
                Numeric Comparison Operators
              </h3>

              <div className="overflow-hidden rounded-xl border border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-900 text-slate-300">
                    <tr>
                      <th className="px-4 py-3">Operator</th>
                      <th className="px-4 py-3">Meaning</th>
                    </tr>
                  </thead>

                  <tbody>
                    {numericOperators.map(([operator, meaning]) => (
                      <tr
                        key={operator}
                        className="border-t border-slate-800"
                      >
                        <td className="px-4 py-3 font-mono text-green-400">
                          {operator}
                        </td>

                        <td className="px-4 py-3 text-slate-300">
                          {meaning}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* String Operators */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-100">
                <FiCode />
                String Comparison Operators
              </h3>

              <div className="overflow-hidden rounded-xl border border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-900 text-slate-300">
                    <tr>
                      <th className="px-4 py-3">Operator</th>
                      <th className="px-4 py-3">Meaning</th>
                    </tr>
                  </thead>

                  <tbody>
                    {stringOperators.map(([operator, meaning]) => (
                      <tr
                        key={operator}
                        className="border-t border-slate-800"
                      >
                        <td className="px-4 py-3 font-mono text-pink-400">
                          {operator}
                        </td>

                        <td className="px-4 py-3 text-slate-300">
                          {meaning}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* File Operators */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-100">
                <FiCode />
                File Test Operators
              </h3>

              <div className="overflow-hidden rounded-xl border border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-900 text-slate-300">
                    <tr>
                      <th className="px-4 py-3">Operator</th>
                      <th className="px-4 py-3">Meaning</th>
                    </tr>
                  </thead>

                  <tbody>
                    {fileOperators.map(([operator, meaning]) => (
                      <tr
                        key={operator}
                        className="border-t border-slate-800"
                      >
                        <td className="px-4 py-3 font-mono text-cyan-400">
                          {operator}
                        </td>

                        <td className="px-4 py-3 text-slate-300">
                          {meaning}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* EXAMPLES */}
          <section className="space-y-5">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Examples
            </h2>

            {conditionalExamples.map((item, index) => (
              <div key={item.id} className="space-y-2">
                <h3 className="text-sm font-semibold dark:text-slate-100">
                  {index + 1}. {item.title}
                </h3>

                <p className="text-xs dark:text-slate-300">
                  {item.description}
                </p>

                <TerminalOutput
                  content={item.content}
                  title="terminal — bash"
                  contextLabel="if-else"
                  maxHeight="14rem"
                />
              </div>
            ))}
          </section>

          {/* BEST PRACTICES */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Best Practices
            </h2>

            <BulletCard
              heading="Follow These Rules"
              points={[
                "Always leave space after [ and before ].",
                "Use double quotes around variables.",
                "Indent code for readability.",
                "Use elif instead of multiple if statements.",
                "Use meaningful conditions.",
                "Test scripts with different inputs.",
              ]}
            />
          </section>

          {/* PRACTICE */}
          <section className="space-y-3 rounded-2xl border border-green-500/40 bg-green-500/10 p-4 shadow-lg shadow-green-900/40">
            <h2 className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practice Task – Conditional Logic
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-green-50">
              <li>Ask user for age and check eligibility.</li>
              <li>Check if a number is positive or negative.</li>
              <li>Check username and allow access.</li>
              <li>Check whether a file exists.</li>
              <li>Check if a string is empty.</li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-green-600">
              Next lesson: Loops (for, while, until)
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </ShellLayout>
    </>
  );
}