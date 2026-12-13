import React from "react";
import Head from "next/head";
import Link from "next/link";
import { FiArrowRight, FiFileText } from "react-icons/fi";
import PageShell from "@/components/common/PageShell";

const SOPS = [
  {
    slug: "cluster-disk",
    name: "Disk Replacement for Kernel Zone under Solaris Cluster",
    area: "Solaris Cluster · Kernel Zones",
    summary: "Replace or expand a disk assigned to a kernel zone in a Solaris Cluster: SAN rescan, DID devices, ZFS pool replacement and cluster sync.",
  },
  {
    slug: "electron-migration-prep",
    name: "Kernel Zone Electron Migration Preparation (Without IP Change)",
    area: "Solaris Cluster · Kernel Zones",
    summary: "Prepare a kernel zone for Electron migration from the CADIX environment: ESO menu navigation, prerequisite validation and virtual host movement.",
  },
];

export default function SopIndex() {
  return (
    <>
      <Head>
        <title>Standard Operating Procedures | InfoUnix</title>
        <meta name="description" content="Step-by-step standard operating procedures for common Unix and Solaris production changes." />
      </Head>
      <PageShell
        eyebrow="SOPs"
        title="Standard Operating Procedures"
        description="Step-by-step runbooks for common production changes, written the way you would follow them in a change window."
      >
        <div className="grid gap-5 md:grid-cols-2">
          {SOPS.map((s) => (
            <Link key={s.slug} href={`/sops/${s.slug}`} className="card group flex gap-4 p-5 transition hover:-translate-y-1 hover:border-sky-400">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500 text-white">
                <FiFileText />
              </span>
              <span className="flex flex-col">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">{s.area}</span>
                <span className="mt-1 font-semibold text-slate-900 group-hover:text-sky-600 dark:text-white dark:group-hover:text-sky-300">{s.name}</span>
                <span className="mt-2 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">{s.summary}</span>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-sky-600 dark:text-sky-400">
                  Open SOP <FiArrowRight className="transition group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </PageShell>
    </>
  );
}
