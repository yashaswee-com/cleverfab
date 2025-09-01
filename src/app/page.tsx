"use client";

import { CleverFAB, CleverFABProvider, widgetConfigExample } from "@/index";
import { config } from "./config";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <CleverFABProvider config={widgetConfigExample}>
          <CleverFAB />
        </CleverFABProvider>
      </div>
    </main>
  );
}
