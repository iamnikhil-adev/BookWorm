import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

/** Shell for the plain reading pages: contact, privacy, terms. */
export function InfoPage({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main id="main-content" className="mx-auto min-h-[70vh] max-w-[1300px] px-5 pb-28 pt-36 sm:px-8 lg:pt-44">
        <div className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <header className="lg:sticky lg:top-32 lg:self-start">
            <h1 className="d2">{title}</h1>
            {intro && <p className="mt-5 max-w-sm text-[17px] leading-relaxed text-ink-2">{intro}</p>}
          </header>
          <div className="max-w-[66ch]">{children}</div>
        </div>
      </main>
      <Footer />
    </>
  );
}
