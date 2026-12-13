import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import {
  FiDatabase,
  FiEdit,
  FiRepeat,
  FiLayers,
  FiArrowRight,
  FiGlobe,
  FiLock,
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

/* ---------------- VARIABLE EXAMPLES ---------------- */

const variableExamples = [
  {
    id: "define-variable",
    title: "Defining a Variable",
    description:
      "Variables are created by assigning a value without spaces around '='.",
    content: `name="Linux"
echo $name`,
  },
  {
    id: "numeric-variable",
    title: "Numeric Variable Example",
    description:
      "Variables can store numbers and be used in calculations.",
    content: `num=10
echo $num

sum=$((num + 5))
echo $sum`,
  },
  {
    id: "overwrite-variable",
    title: "Updating a Variable",
    description:
      "Variables can be reassigned with new values.",
    content: `course="Shell"
echo $course

course="Linux"
echo $course`,
  },
  {
    id: "command-variable",
    title: "Store Command Output",
    description:
      "Variables can also store the output of commands.",
    content: `today=$(date)
echo $today`,
  },
];

/* ---------------- VARIABLE TYPES ---------------- */

const variableTypes = [
  {
    id: "local-variable",
    title: "Local Variables",
    icon: <FiEdit className="text-lg" />,
    description:
      "Local variables are available only inside the current shell or script where they are created.",
    points: [
      "Accessible only in the current session/script.",
      "Not shared with child processes.",
      "Used for temporary data inside scripts.",
    ],
    example: `name="Rahul"
course="Linux"

echo $name
echo $course`,
  },
  {
    id: "environment-variable",
    title: "Environment Variables",
    icon: <FiGlobe className="text-lg" />,
    description:
      "Environment variables are shared with child processes and system programs.",
    points: [
      "Created using the export command.",
      "Accessible by child shells and applications.",
      "Common examples: PATH, HOME, USER.",
    ],
    example: `export CITY="Delhi"

echo $CITY

env | grep CITY`,
  },
  {
    id: "readonly-variable",
    title: "Read-only (Constant) Variables",
    icon: <FiLock className="text-lg" />,
    description:
      "Read-only variables cannot be modified after assignment.",
    points: [
      "Created using readonly.",
      "Acts like a constant variable.",
      "Useful for fixed values.",
    ],
    example: `readonly PI=3.14

echo $PI

PI=3.1415
# Error: readonly variable`,
  },
];

export default function VariablesPage() {
  const lesson =
    ShellLessons.find((l) => l.slug === "variables") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Variables in Shell Scripting"} | Shell Scripting |
          InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Learn variables in shell scripting including local variables, environment variables, constants, declaration, usage, and best practices."
          }
        />
      </Head>

      <ShellLayout activeSlug="variables">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Shell Scripting · Lesson 6
          </p>

          <h1 className="mt-1 bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-2xl font-semibold text-transparent md:text-3xl">
            {lesson.title || "Variables in Shell Scripting"}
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
                title={lesson.title || "Variables in Shell Scripting"}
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
          {/* WHAT ARE VARIABLES */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              What Are Variables?
            </h2>

            <p>
              Variables are named containers used to store data in shell
              scripting. They allow scripts to save values and reuse them
              whenever needed.
            </p>

            <p>
              A variable can store:
            </p>

            <ul className="list-disc pl-5 dark:text-slate-300">
              <li>Text values</li>
              <li>Numbers</li>
              <li>Command output</li>
              <li>File paths</li>
              <li>User input</li>
            </ul>

            <p>
              Shell variables are dynamically created and do not require a
              specific data type declaration.
            </p>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-xs text-slate-400">
                Syntax:
              </p>

              <code className="mt-1 block text-sm text-green-400">
                variable_name=value
              </code>

              <p className="mt-3 text-xs text-amber-400">
                Important: Do not use spaces around the "=" operator.
              </p>
            </div>
          </section>

          {/* WHY VARIABLES */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Why Use Variables?
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiDatabase className="text-lg" />}
                title="Store Data"
                text="Store values that can be reused throughout the script."
              />

              <FeatureCard
                icon={<FiRepeat className="text-lg" />}
                title="Avoid Repetition"
                text="Change a value once and reuse it everywhere."
              />

              <FeatureCard
                icon={<FiLayers className="text-lg" />}
                title="Dynamic Behavior"
                text="Scripts behave dynamically based on variable values."
              />
            </div>
          </section>

          {/* TYPES OF VARIABLES */}
          <section className="space-y-5">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Types of Variables
            </h2>

            <p>
              Shell scripting mainly uses three types of variables:
            </p>

            <div className="space-y-6">
              {variableTypes.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 shadow-lg shadow-slate-950/50"
                >
                  <div className="mb-3 flex items-center gap-2">
                    <div className="rounded-lg bg-slate-900 p-2 text-sky-400">
                      {item.icon}
                    </div>

                    <h3 className="text-sm font-semibold text-slate-100">
                      {item.title}
                    </h3>
                  </div>

                  <p className="text-sm dark:text-slate-300">
                    {item.description}
                  </p>

                  <ul className="mt-3 list-disc space-y-1 pl-5 text-[13px] dark:text-slate-300">
                    {item.points.map((point, index) => (
                      <li key={index}>{point}</li>
                    ))}
                  </ul>

                  <div className="mt-4">
                    <TerminalOutput
                      content={item.example}
                      title="terminal — bash"
                      contextLabel={item.id}
                      maxHeight="14rem"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* VARIABLE EXAMPLES */}
          <section className="space-y-5">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Common Variable Examples
            </h2>

            {variableExamples.map((item, index) => (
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
                  contextLabel="variables"
                  maxHeight="14rem"
                />
              </div>
            ))}
          </section>

          {/* ACCESSING VARIABLES */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Accessing Variables
            </h2>

            <p>
              To access the value of a variable, use the <code>$</code> symbol
              before the variable name.
            </p>

            <TerminalOutput
              content={`language="Shell Scripting"

echo $language`}
              title="terminal — bash"
              contextLabel="access-variable"
              maxHeight="12rem"
            />
          </section>

          {/* BEST PRACTICES */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Best Practices
            </h2>

            <BulletCard
              heading="Good Practices"
              points={[
                "Use meaningful variable names.",
                "Avoid spaces around '='.",
                "Use uppercase names for constants.",
                "Quote variables to prevent word splitting.",
                "Use export only when child processes need access.",
                "Keep variable names simple and readable.",
              ]}
            />
          </section>

          {/* COMMON MISTAKES */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-red-400 via-orange-400 to-yellow-400 bg-clip-text text-base font-semibold text-transparent">
              Common Mistakes
            </h2>

            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
              <ul className="list-disc space-y-2 pl-5 text-[13px] dark:text-red-50">
                <li>
                  Using spaces around "=":
                  <code className="ml-1 text-red-300">
                    name = "Linux"
                  </code>
                </li>

                <li>
                  Forgetting the <code>$</code> while reading variable values.
                </li>

                <li>
                  Overwriting important environment variables accidentally.
                </li>

                <li>
                  Not quoting variables containing spaces.
                </li>
              </ul>
            </div>
          </section>

          {/* PRACTICE */}
          <section className="space-y-3 rounded-2xl border border-green-500/40 bg-green-500/10 p-4 shadow-lg shadow-green-900/40">
            <h2 className="text-sm font-semibold bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent">
              Practice Task – Variables
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-green-50">
              <li>
                Create a variable named <code>name</code> and print it.
              </li>

              <li>
                Create a variable <code>age</code> and update its value.
              </li>

              <li>
                Store the output of the <code>date</code> command inside a
                variable.
              </li>

              <li>
                Create a constant variable using <code>readonly</code>.
              </li>

              <li>
                Export a variable and verify it using <code>env</code>.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-green-600">
              Next lesson: User Input (read command)
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </ShellLayout>
    </>
  );
}