import type { Metadata, Viewport } from "next";
import { Caprasimo, DM_Sans, Figtree, Fredoka, Gabriela, Geist_Mono, Karla, Kiwi_Maru, Nunito, Yeseva_One } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Splash } from "@/components/Splash";
import { VariantSwitcher } from "@/components/VariantSwitcher";
import { clerkAppearance } from "@/lib/clerkAppearance";
import { BOOT_SCRIPT, DEFAULTS } from "@/lib/themes";
import "./globals.css";

// Only the default direction's fonts are preloaded; the browser fetches the
// others when a variant that uses them is switched on.
const gabriela = Gabriela({ subsets: ["latin"], weight: "400", variable: "--f-gabriela" });
const nunito = Nunito({ subsets: ["latin"], variable: "--f-nunito" });
const yeseva = Yeseva_One({ subsets: ["latin"], weight: "400", variable: "--f-yeseva", preload: false });
const figtree = Figtree({ subsets: ["latin"], variable: "--f-figtree", preload: false });
const caprasimo = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--f-caprasimo", preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--f-dm-sans", preload: false });
const kiwi = Kiwi_Maru({ subsets: ["latin"], weight: "500", variable: "--f-kiwi", preload: false });
const karla = Karla({ subsets: ["latin"], variable: "--f-karla", preload: false });
const fredoka = Fredoka({ subsets: ["latin"], variable: "--f-fredoka", preload: false });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono", preload: false });

const fontVars = [gabriela, nunito, yeseva, figtree, caprasimo, dmSans, kiwi, karla, fredoka, mono].map((f) => f.variable).join(" ");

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
    { media: "(prefers-color-scheme: light)", color: "#FFF3F6" },
    { media: "(prefers-color-scheme: dark)", color: "#1C0F13" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider afterSignOutUrl="/sign-in" appearance={clerkAppearance}>
      <html lang="en" data-variant={DEFAULTS.variant} data-type={DEFAULTS.type} className={fontVars} suppressHydrationWarning>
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
