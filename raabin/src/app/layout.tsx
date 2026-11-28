import type { Metadata } from "next";
import localFont from "next/font/local";

import { DocumentTitle } from "@/components/site/document-title";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/lib/i18n";
import { SocialPreviewProvider } from "@/lib/social-preview";
import { en } from "@/lib/strings";

import "./globals.css";

/**
 * The Latin face is the same file Yaakhté serves, copied into this repo.
 *
 * Deliberately NOT next/font/google: that downloads from Google at build
 * time, and this project is built and deployed where international
 * connectivity is unreliable. Nothing here reaches a foreign host, at
 * build time or at runtime.
 *
 * The Persian face is a system stack - see --font-persian in globals.css
 * and the note there about self-hosting Vazirmatn before launch.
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
  title: {
    default: en.app.name,
    template: `%s - ${en.app.short}`,
  },
  description: en.app.tagline,
};

/**
 * `lang` and `dir` start as English and are flipped on the client by
 * LanguageProvider. They have to be static here: this is a static export,
 * so there is no request to read a locale from.
 */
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
      <body className="bg-background text-foreground flex min-h-full flex-col">
        <LanguageProvider>
          <SocialPreviewProvider>
            <TooltipProvider delayDuration={300}>
              <DocumentTitle />
              <SiteHeader />
              <main id="content" tabIndex={-1} className="flex-1 outline-none">
                {children}
              </main>
              <SiteFooter />
            </TooltipProvider>
          </SocialPreviewProvider>
        </LanguageProvider>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
