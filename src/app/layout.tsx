import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CleverFAB - React AI chat widget",
  description:
    "A configurable floating AI assistant for React and Next.js applications",
  keywords: [
    "chatbot",
    "portfolio",
    "gemini",
    "voice-input",
    "react",
    "nextjs",
  ],
  authors: [{ name: "Yashaswee Kesharwani" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
