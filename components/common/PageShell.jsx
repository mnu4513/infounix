// components/common/PageShell.jsx
// Standard page frame: navbar, page header, content and footer.
import React from "react";
import Navbar from "../Navbar";
import Footer from "../Footer";

export default function PageShell({ eyebrow, title, description, children, width = "max-w-6xl", actions }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="relative flex-1">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 overflow-hidden">
          <div className="absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/15" />
          <div className="absolute -top-24 right-1/4 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-3xl dark:bg-fuchsia-500/10" />
        </div>
        <div className={`mx-auto ${width} px-4 pb-16 pt-10 md:px-6 lg:px-8`}>
          {(title || eyebrow) && (
            <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
                {title && <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">{title}</h1>}
                {description && <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">{description}</p>}
              </div>
              {actions}
            </header>
          )}
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
