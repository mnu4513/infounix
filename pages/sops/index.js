import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

const sops = [
  { slug: "cluster-disk", name: "Space Addition -- Cluster Node" },
  { slug: "electron-migration-prep", name: "Electron Migration Preparation Without IP Change" },
  { slug: "oci-foundations", name: "Oracle Cloud Infrastructure Foundations" },
  // add more here
];

export default function SopIndex() {
  return (
<>
<Navbar/>
    <main className="min-h-screen bg-slate-950 text-slate-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-semibold">SOPs</h1>
        <p className="mt-2 text-sm text-slate-400">
          Standard Operating Procedures and guides.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {sops.map((e) => (
            <Link
              key={e.slug}
              href={`/sops/${e.slug}`}
              className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-sm hover:border-sky-500 hover:text-sky-200"
            >
              {e.name}
            </Link>
          ))}
        </div>
      </div>
    </main>
</>
  );
}
