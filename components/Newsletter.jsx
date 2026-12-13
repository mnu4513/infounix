import React, { useState } from "react";
import { FiMail, FiSend } from "react-icons/fi";

const EMAIL = "admin@infounix.com";

// No backend yet: the form opens the visitor's email client with the message filled in.
const Newsletter = () => {
  const [form, setForm] = useState({ name: "", topic: "Tutorial request", message: "" });
  const [error, setError] = useState("");

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.message.trim().length < 10) {
      setError("Please add your name and a message of at least 10 characters.");
      return;
    }
    setError("");
    const subject = encodeURIComponent(`[InfoUnix] ${form.topic} from ${form.name.trim()}`);
    const body = encodeURIComponent(form.message.trim());
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  };

  const input =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

  return (
    <section id="contact" className="py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <div className="relative grid gap-10 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 p-8 text-white shadow-2xl md:grid-cols-2 md:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-sky-500/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />

          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">Contact us</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Have a question or a topic request?</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Stuck on a production issue, preparing for an interview, or want a topic covered? Send a message. It might
              turn into the next InfoUnix tutorial.
            </p>
            <a href={`mailto:${EMAIL}`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 font-mono text-sm text-sky-200 ring-1 ring-white/15 transition hover:bg-white/15">
              <FiMail /> {EMAIL}
            </a>
          </div>

          <form onSubmit={handleSubmit} className="relative space-y-3 rounded-2xl bg-white p-5 text-slate-900 shadow-xl dark:bg-slate-950 dark:text-slate-100" noValidate>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium">
                Name
                <input className={`${input} mt-1`} value={form.name} onChange={update("name")} placeholder="Your name" autoComplete="name" />
              </label>
              <label className="block text-xs font-medium">
                Topic
                <select className={`${input} mt-1`} value={form.topic} onChange={update("topic")}>
                  <option>Tutorial request</option>
                  <option>Production issue</option>
                  <option>Interview help</option>
                  <option>Feedback</option>
                </select>
              </label>
            </div>
            <label className="block text-xs font-medium">
              Message
              <textarea className={`${input} mt-1 min-h-[110px] resize-y`} value={form.message} onChange={update("message")} placeholder="Describe your question or the topic you'd like covered…" />
            </label>
            {error && <p className="text-xs text-rose-600 dark:text-rose-400" role="alert">{error}</p>}
            <button type="submit" className="btn-primary w-full">
              <FiSend /> Send message
            </button>
            <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">Opens your email app with the message ready to send.</p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
