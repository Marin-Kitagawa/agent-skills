import type { Metadata, Viewport } from "next";
import { Geist_Mono, Wix_Madefor_Text } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AnalyticsScript } from "@/components/analytics-script";
import { NavProgress } from "@/components/nav-progress";
import { PointerMode } from "@/components/pointer-mode";
import { LanguageHint } from "@/components/language-hint";
import { Scrollbars } from "@/components/ui/scroll-area";
import { Toaster } from "@/components/ui/sonner";
import { Hints } from "@/components/hints";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HOME_DESCRIPTION } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// `subsets` names the files to preload. The browser loads those of other scripts on the pages that use them.
const sans = Wix_Madefor_Text({ variable: "--font-face-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-face-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL + "/"),
  title: { default: "Kubai Icons", template: "%s – Kubai Icons" },
  description: HOME_DESCRIPTION,
};
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <ThemeProvider>
          <TooltipProvider>
            <NavProgress />
            <SiteHeader />
            {/* At least a screen tall, so the footer never shows half-cut in the first view. */}
            <main className="min-h-[calc(100svh-var(--header))] flex-1">{children}</main>
            <SiteFooter />
            {/* Clear of the collection bar, which sits at the same place. */}
            <Toaster position="bottom-center" offset={{ bottom: 84 }} mobileOffset={{ bottom: 84 }} />
            <Hints />
          </TooltipProvider>
        </ThemeProvider>
        <PointerMode />
        <Scrollbars />
        <LanguageHint />
        <AnalyticsScript />
      </body>
    </html>
  );
}
