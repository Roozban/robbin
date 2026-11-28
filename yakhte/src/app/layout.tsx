import type { Metadata } from "next";
import localFont from "next/font/local";

import { DemoSessionGate } from "@/components/demo-session-gate";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { strings } from "@/lib/strings";

import "./globals.css";

/**
 * The font file lives in the repository and is served by this app.
 *
 * Deliberately NOT next/font/google: that downloads from Google at build
 * time, and this project is built and run where international connectivity
 * is unreliable. Nothing here reaches out to a foreign host, at build time
 * or at runtime.
 */
const inter = localFont({
  src: "../fonts/Inter-latin.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: strings.app.name,
  description: strings.app.tagline,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="bg-background text-foreground flex min-h-full flex-col">
        <TooltipProvider delayDuration={300}>
          <DemoSessionGate>{children}</DemoSessionGate>
        </TooltipProvider>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
