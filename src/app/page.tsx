"use client";

import { CleverFAB, CleverFABProvider } from "@/index";
import { config } from "../examples/config";

const features = [
  ["Drop-in React component", "Add one provider and one widget."],
  ["Secure server adapter", "Keep provider keys outside the browser."],
  ["Extensible behavior", "Add providers, widgets, and transports."],
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-20 text-white">
      <section className="mx-auto max-w-5xl">
        <p className="mb-4 font-mono text-sm uppercase tracking-[0.25em] text-blue-300">
          React chat widget
        </p>
        <h1 className="max-w-4xl text-5xl font-semibold tracking-tight sm:text-7xl">
          Turn product questions into useful conversations.
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300">
          CleverFAB is a configurable floating assistant for React and Next.js.
          Try the widget in the lower-right corner without configuring an API
          key.
        </p>

        <div className="mt-10 flex flex-wrap gap-3 text-sm">
          <span className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2">
            No-key UI preview
          </span>
          <span className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2">
            TypeScript
          </span>
          <span className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2">
            Server-side credentials
          </span>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {features.map(([title, description]) => (
            <article
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
              key={title}
            >
              <h2 className="font-medium">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                {description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-blue-400/20 bg-blue-500/10 p-6">
          <h2 className="font-medium text-blue-100">Preview behavior</h2>
          <p className="mt-2 text-sm leading-6 text-blue-100/70">
            Messages work immediately in preview mode. Add a server-only
            GOOGLE_API_KEY to switch the same endpoint to Gemini responses.
          </p>
        </div>
      </section>

      <CleverFABProvider config={config}>
        <CleverFAB />
      </CleverFABProvider>
    </main>
  );
}
