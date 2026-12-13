import { motion } from "framer-motion";
import Head from "next/head";
import TerminalOutput from "../../components/TerminalOutput";
import PageShell from "../../components/common/PageShell";

export default function ElectronMigration() {
  return (
    <PageShell width="max-w-5xl">
      <Head>
        <title>Kernel Zone Electron Migration Preparation | SOP | InfoUnix</title>
      </Head>
    <div className="text-gray-800 dark:text-gray-300">

      {/* Header */}
      <header className="text-center mb-10">
        <p className="text-xs uppercase tracking-[0.25em] text-gray-500 dark:text-gray-400">
          Solaris Cluster · Kernel Zone Administration
        </p>

        <h1 className="mt-2 text-3xl font-bold bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 bg-clip-text text-transparent">
          Kernel Zone Electron Migration
        </h1>

        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          Standard Operating Procedure for performing Kernel Zone Electron Migration from CADIX environment,
          including ESO menu navigation, prerequisite validation, and virtual host movement.
        </p>

        <div className="mt-5 h-px w-full bg-gradient-to-r from-indigo-500 via-gray-500 to-transparent" />
      </header>

      {/* Steps */}
      <div className="space-y-8">

        {/* Step 1 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            1. Login to CADIX Server
          </h2>

          <p className="mb-3">
            Electron migration operations must be initiated from the CADIX server environment.
          </p>

          <TerminalOutput
            content={`> f cadix
> 0
$ op ksh
# bash
# export LS_LANG=en`}
          />
        </motion.section>

        {/* Step 2 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            2. Launch ESO Menu
          </h2>

          <TerminalOutput content={`# eso_001.sh`} />
        </motion.section>

        {/* Step 3 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            3. Navigate ESO Menu
          </h2>

          <ul className="list-disc pl-6 space-y-2">
            <li>Select <b>System Tools</b></li>
            <li>Select <b>Migration</b></li>
            <li>Select <b>Electron Menu</b></li>
          </ul>
        </motion.section>

        {/* Step 4 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            4. Electron Menu Options
          </h2>

          <ul className="list-disc pl-6 space-y-2">
            <li>Check hot migration prerequisites</li>
            <li>Check hot migration prerequisites with IP change</li>
            <li>Move virtual host</li>
            <li>Move virtual host with IP change</li>
          </ul>
        </motion.section>

        {/* Step 5 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            5. Perform Prerequisite Check
          </h2>

          <p className="mb-3">
            Always execute <b>hot migration prerequisite check</b> before initiating migration.
          </p>

          <p className="text-yellow-600 dark:text-yellow-300 mb-3">
            ⚠️ Use IP-change options only if explicitly approved in Change Management.
          </p>
        </motion.section>

        {/* Step 6 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            6. Provide Migration Details
          </h2>

          <ul className="list-disc pl-6 space-y-2">
            <li>Enter <b>Virtual Host Name</b></li>
            <li>Enter <b>Target Hypervisor</b></li>
            <li>Refer Change Management → Justification tab</li>
          </ul>
        </motion.section>

        {/* Step 7 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            7. Prerequisite Execution Result
          </h2>

          <p className="mb-3">
            Wait for prerequisite validation to complete.
          </p>

          <p className="text-red-500 mb-2">
            ❌ Failure → Fix issues and rerun check
          </p>

          <p className="text-green-600 mb-3">
            ✅ Success → Proceed to migration approval
          </p>

          <TerminalOutput
            content={`*** SUMMARY ***
Hardware models are compatible!
CPUs are compatible.
A migration with interruption is possible for <virtual_host> from <source_hypervisor> to <target_hypervisor>.`}
          />
        </motion.section>

        {/* Step 8 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            8. Update Change Management
          </h2>

          <ul className="list-disc pl-6 space-y-2">
            <li>Copy prerequisite summary</li>
            <li>Open Change Task → LIVE MIGRATION OR NOT</li>
            <li>Update description and save</li>
          </ul>
        </motion.section>

        {/* Step 9 */}
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-indigo-500 mb-3">
            9. Change Leader Verification
          </h2>

          <p>
            Ensure the assigned Change Leader validates and approves the migration
            based on Assignment Group responsibility.
          </p>
        </motion.section>

      </div>

      {/* Footer */}
      <section className="mt-10 rounded-2xl border border-green-400 bg-green-50 dark:bg-green-950 p-6 shadow-lg">
        <h2 className="text-xl font-semibold text-green-700 dark:text-green-300">
          ✅ Migration Preparation Completed
        </h2>

        <p className="mt-3 text-green-800 dark:text-green-200">
          The system is now ready for Kernel Zone Electron Migration execution.
        </p>
      </section>

    </div>
    </PageShell>
  );
}
