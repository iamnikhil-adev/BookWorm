import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { CTA } from "@/components/CTA";
import { Stack } from "@/components/LandingStack";
import { WordReveal } from "@/components/LandingMotion";

const UNIVERSITIES = ["SPPU", "Mumbai University", "VTU", "GTU", "Anna University"];

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <Hero />

        <section aria-label="Universities BookWorm works with" className="overflow-hidden border-y border-border py-7">
          <p className="sr-only">Works with {UNIVERSITIES.join(", ")} and more.</p>
          <div className="marquee flex w-max" aria-hidden="true">
            {Array.from({ length: 6 }, () => UNIVERSITIES).flat().map((u, i) => (
              <span key={i} className="d3 flex items-center whitespace-nowrap">
                {u}
                <span className="mx-8 h-3 w-3 rounded-full bg-accent ring-1 ring-ink/15" />
              </span>
            ))}
          </div>
        </section>

        <section className="px-5 py-28 sm:px-8 lg:py-44">
          <WordReveal
            className="d2 mx-auto max-w-[21ch] !leading-[1.12] lg:max-w-[24ch]"
            text="Six subjects. Thirty units. One PDF nobody ever explains. You shouldn’t need a week just to work out what to study first."
          />
        </section>

        <Stack />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
