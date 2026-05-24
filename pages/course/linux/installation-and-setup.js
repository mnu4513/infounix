// pages/course/linux/installation-and-setup.js

import React from "react";
import Head from "next/head";
import { motion } from "framer-motion";

import {
  FiDownload,
  FiMonitor,
  FiBox,
  FiHardDrive,
  FiArrowRight,
} from "react-icons/fi";

import LinuxLayout from "../../../components/linux/LinuxLayout";
import { linuxLessons } from "../../../components/linux/LinuxLessons";
import FeatureCard from "../../../components/linux/FeatureCard";
import BulletCard from "../../../components/linux/BulletCard";

const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { delay, duration: 0.5, ease: "easeOut" },
  },
});

export default function InstallationAndSetupPage() {
  const lesson =
    linuxLessons.find((l) => l.slug === "installation-and-setup") || {};

  return (
    <>
      <Head>
        <title>
          {lesson.title || "Installation and Setup"} | Linux Course | InfoUnix
        </title>

        <meta
          name="description"
          content={
            lesson.short ||
            "Step-by-step guide to setting up a Linux practice lab using VMware, downloading Linux ISO images, creating virtual machines and installing Linux."
          }
        />
      </Head>

      <LinuxLayout activeSlug="installation-and-setup">
        {/* HEADER */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={fadeUp(0)}
          className="mb-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
            Linux · Lesson 2
          </p>

          <h1 className="mt-1 bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-2xl font-semibold text-transparent md:text-3xl">
            {lesson.title || "Installation and Setup (VMware Lab)"}
          </h1>

          {lesson.short && (
            <p className="mt-1 max-w-2xl text-sm dark:text-slate-300">
              {lesson.short}
            </p>
          )}

          <div className="mt-3 h-px w-full bg-gradient-to-r from-[#ff5b5b] via-slate-700 to-transparent" />
        </motion.header>

        {/* VIDEO */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp(0.1)}
          className="mb-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80 shadow-lg shadow-slate-950/80"
        >
          {lesson.videoUrl ? (
            <div className="aspect-video w-full">
              <iframe
                src={lesson.videoUrl}
                title={lesson.title || "Installation and Setup"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : (
            <div className="flex aspect-video w-full items-center justify-center text-xs text-slate-400">
              Add the YouTube embed URL for this lesson in{" "}
              <code className="mx-1 rounded bg-slate-900 px-1">
                components/linux/LinuxLessons.js
              </code>
              .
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
          {/* Overview */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Objective of this lesson
            </h2>

            <p>
              In this lesson, we will create a complete{" "}
              <span className="text-sky-300">
                Linux practice lab using VMware
              </span>{" "}
              on your laptop or desktop so you can safely practice Linux
              administration without touching production systems.
            </p>

            <p>
              We will cover the full setup flow:
              <span className="font-semibold">
                {" "}
                installing VMware → downloading Linux ISO → creating VM →
                installing Linux
              </span>
              .
            </p>
          </section>

          {/* Requirements */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              System requirements for the lab
            </h2>

            <p>
              Before creating virtual machines, make sure your computer has
              enough resources for smooth Linux installation and practice.
            </p>

            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                icon={<FiMonitor className="text-lg" />}
                title="Host Machine"
                text="Windows or Linux laptop/desktop with virtualization enabled in BIOS (Intel VT-x / AMD-V)."
              />

              <FeatureCard
                icon={<FiHardDrive className="text-lg" />}
                title="CPU, RAM & Disk"
                text="Recommended: 4 CPU cores, minimum 8 GB RAM and at least 50–80 GB free disk space for virtual machines."
              />

              <FeatureCard
                icon={<FiBox className="text-lg" />}
                title="Software"
                text="VMware Workstation Pro / Player and a Linux ISO such as Ubuntu Server, Rocky Linux or Debian."
              />
            </div>
          </section>

          {/* Step 1 */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Step 1 – Install VMware Workstation / Player
            </h2>

            <p>
              VMware will act as the virtualization platform where we create and
              run our Linux virtual machines.
            </p>

            <BulletCard
              heading="Download & install VMware"
              points={[
                "Go to the VMware website and download VMware Workstation Pro or VMware Workstation Player.",
                "Choose the installer for your operating system (Windows or Linux).",
                "Run the installer and complete the setup using default options.",
                "Launch VMware after installation and verify it starts successfully.",
              ]}
            />

            <p>
              You may also use VirtualBox or other hypervisors, but this course
              demonstrations and screenshots will primarily use{" "}
              <span className="font-semibold">VMware</span>.
            </p>
          </section>

          {/* Step 2 */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Step 2 – Download Linux ISO
            </h2>

            <p>
              Next, we need a Linux installation ISO image which will be used to
              boot and install Linux inside the virtual machine.
            </p>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Recommended Linux distributions"
                points={[
                  "Ubuntu Server – beginner friendly and widely used.",
                  "Rocky Linux – enterprise RHEL-compatible distribution.",
                  "Debian – stable and lightweight Linux environment.",
                ]}
              />

              <BulletCard
                heading="Downloading the ISO"
                points={[
                  "Visit the official Linux distribution website.",
                  "Download the latest stable ISO image.",
                  "Prefer 64-bit x86 ISO for modern systems.",
                  "Store the ISO in a dedicated folder for easy access.",
                ]}
              />
            </div>

            <p className="text-xs text-slate-400">
              Example folder:
              <code className="ml-1 rounded bg-slate-900 px-1">
                D:\ISOs\Linux
              </code>
            </p>
          </section>

          {/* Step 3 */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Step 3 – Create a Linux virtual machine
            </h2>

            <p>
              We will now create a new VM and prepare the virtual hardware for
              Linux installation.
            </p>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="Basic VM setup"
                points={[
                  "Click 'Create a New Virtual Machine' inside VMware.",
                  "Choose 'Typical' configuration.",
                  "Select the downloaded Linux ISO image.",
                  "Choose Linux as the guest operating system.",
                ]}
              />

              <BulletCard
                heading="Hardware allocation"
                points={[
                  "Assign 2 virtual CPUs for better performance.",
                  "Allocate at least 2–4 GB RAM.",
                  "Create a virtual disk of 30–50 GB.",
                  "Use NAT networking initially for internet access.",
                ]}
              />
            </div>

            <p>
              After completing the wizard, your Linux VM should appear in the
              VMware dashboard.
            </p>
          </section>

          {/* Step 4 */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              Step 4 – Install Linux inside the VM
            </h2>

            <p>
              Once the VM is ready, we can boot from the ISO and begin the Linux
              installation process.
            </p>

            <BulletCard
              heading="Booting the installer"
              points={[
                "Power on the virtual machine.",
                "The VM should automatically boot using the attached ISO.",
                "Choose 'Install Linux' from the boot menu.",
                "Follow the installation wizard displayed on screen.",
              ]}
            />

            <BulletCard
              heading="Linux installation flow"
              points={[
                "Select language, keyboard layout and timezone.",
                "Configure disk partitioning (automatic partitioning is fine for beginners).",
                "Create a normal user account and password.",
                "Configure hostname and network settings.",
                "Complete the installation and reboot into Linux.",
              ]}
            />
          </section>

          {/* Terminal intro */}
          <section className="space-y-3">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-base font-semibold text-transparent">
              First boot after installation
            </h2>

            <p>
              After rebooting, you should successfully log in to your Linux
              system either through:
            </p>

            <div className="grid gap-3 md:grid-cols-2">
              <BulletCard
                heading="GUI Desktop (if installed)"
                points={[
                  "Login using graphical interface.",
                  "Explore terminal application.",
                  "Check system settings and networking.",
                ]}
              />

              <BulletCard
                heading="Terminal / Console"
                points={[
                  "Login using username and password.",
                  "Practice basic commands like pwd, ls and cd.",
                  "Verify internet connectivity and updates.",
                ]}
              />
            </div>
          </section>

          {/* Final */}
          <section className="space-y-3 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-4 shadow-lg shadow-emerald-900/40">
            <h2 className="bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-sm font-semibold text-transparent">
              What you should have after this lesson
            </h2>

            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] dark:text-emerald-50">
              <li>VMware installed and working properly.</li>

              <li>A Linux ISO downloaded and ready for use.</li>

              <li>A fully functional Linux virtual machine.</li>

              <li>
                Basic familiarity with Linux boot process and login experience.
              </li>
            </ul>

            <p className="mt-2 flex items-center gap-1 text-[12px] text-emerald-600">
              In the next lessons, we will start exploring Linux terminal
              commands, filesystem navigation, users, permissions and system
              administration fundamentals.
              <FiArrowRight className="text-xs" />
            </p>
          </section>
        </motion.div>
      </LinuxLayout>
    </>
  );
}