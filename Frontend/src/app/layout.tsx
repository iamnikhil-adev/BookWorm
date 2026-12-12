import type { Metadata, Viewport } from "next";
import { Figtree, Geist_Mono, Yeseva_One } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Splash } from "@/components/Splash";
import { clerkAppearance } from "@/lib/clerkAppearance";
import "./globals.css";

const display = Yeseva_One({ subsets: ["latin"], weight: "400", variable: "--font-display" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono", preload: false });

/** Runs before first paint, so a splash this session has already seen never flashes. */
const BOOT_SCRIPT = `try{
if(sessionStorage.getItem("bw-splash"))document.documentElement.dataset.splash="off";
else sessionStorage.setItem("bw-splash","1");
}catch(e){document.documentElement.dataset.splash="off"}`;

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
    { media: "(prefers-color-scheme: light)", color: "#F7F3FF" },
    { media: "(prefers-color-scheme: dark)", color: "#130E21" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider afterSignOutUrl="/sign-in" appearance={clerkAppearance}>
      <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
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
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
