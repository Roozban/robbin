import type { Metadata } from "next";
import localFont from "next/font/local";

import { DemoSessionGate } from "@/components/demo-session-gate";
import { YakhteBar } from "@/components/yakhte-bar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/lib/i18n";
import { en } from "@/lib/strings";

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

const vazir = localFont({
  src: [
    { path: "../fonts/vazirmatn-arabic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/vazirmatn-arabic-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../fonts/vazirmatn-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/vazirmatn-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-vazir",
  display: "swap",
});

export const metadata: Metadata = {
  title: en.app.name,
  description: en.app.tagline,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr" className={`${inter.variable} ${vazir.variable} h-full antialiased`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('raabin.demo.session'))document.documentElement.dataset.session='1'}catch(e){}",
          }}
        />
      </head>
      <body className="bg-background text-foreground flex h-dvh flex-col">
        <LanguageProvider>
          <TooltipProvider delayDuration={300}>
            <YakhteBar />
            <div className="flex min-h-0 flex-1 flex-col">
              <DemoSessionGate>{children}</DemoSessionGate>
            </div>
          </TooltipProvider>
        </LanguageProvider>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
