import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans, Instrument_Serif, Federo, Hanken_Grotesk, Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Splash } from "@/components/Splash";
import { VariantSwitcher } from "@/components/VariantSwitcher";
import { clerkAppearance } from "@/lib/clerkAppearance";
import { BOOT_SCRIPT, DEFAULT_VARIANT } from "@/lib/themes";
import "./globals.css";

// Only the default direction's fonts are preloaded; the browser fetches the
// others when a variant that uses them is switched on.
const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz", "SOFT", "WONK"], variable: "--f-fraunces" });
const instrumentSans = Instrument_Sans({ subsets: ["latin"], variable: "--f-instrument-sans" });
const federo = Federo({ subsets: ["latin"], weight: "400", variable: "--f-federo", preload: false });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-hanken", preload: false });
const instrumentSerif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--f-instrument-serif", preload: false });
const geist = Geist({ subsets: ["latin"], variable: "--f-geist", preload: false });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono", preload: false });

const fontVars = [fraunces, instrumentSans, federo, hanken, instrumentSerif, geist, mono].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: "BookWorm · Feed it your syllabus",
  description:
    "Upload your university syllabus and get a topic tree, structured notes, quizzes and a day-by-day plan up to your exam.",
  keywords: ["study", "AI", "syllabus", "engineering", "SPPU", "notes"],
  authors: [{ name: "Nikhil Chandwani" }],
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "BookWorm",
    description: "Feed it your syllabus. Get notes, quizzes and a study plan.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F1F2" },
    { media: "(prefers-color-scheme: dark)", color: "#16080D" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider afterSignOutUrl="/sign-in" appearance={clerkAppearance}>
      <html lang="en" data-variant={DEFAULT_VARIANT} className={fontVars} suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        </head>
        <body className="min-h-screen bg-page font-sans antialiased" suppressHydrationWarning>
          <ThemeProvider>
            <Splash />
            <a href="#main-content" className="skip-link">
              Skip to main content
            </a>
            {children}
            <VariantSwitcher />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
