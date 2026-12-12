import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WormMark } from "@/components/Logo";
import { WormBar } from "@/components/Worm";
import { BookLoader } from "@/components/BookLoaders";
import { ApplyLoader, ApplyVariant } from "@/components/VariantSwitcher";
import { Button } from "@/components/ui/button";
import { LOADERS, VARIANTS } from "@/lib/themes";

export const metadata = { title: "Design lab · BookWorm", robots: { index: false } };

/** The five directions side by side. Remove together with VariantSwitcher once one is picked. */
export default function DesignLabPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-[1360px] px-4 pb-24 pt-32 outline-none sm:px-8 lg:pt-40">
        <h1 className="d1 max-w-[11ch]">Same book, five covers.</h1>
        <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-ink-2">
          Each direction has its own palette and fonts, in light and dark. Choose one and the whole site
          switches, then use the small bar in the corner to mix colours and fonts on any page.
        </p>

        {VARIANTS.map((v) => (
          <section key={v.id} className="mt-20">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
              <div>
                <h2 className="d2">{v.name}</h2>
                <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-ink-2">{v.idea}</p>
              </div>
              <ApplyVariant id={v.id} type={v.type} />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Specimen id={v.id} type={v.type} mode="light" />
              <Specimen id={v.id} type={v.type} mode="dark" />
            </div>

            <dl className="mt-6 grid gap-x-10 gap-y-4 text-[15px] leading-relaxed sm:grid-cols-2 lg:grid-cols-4">
              {[["Type", v.fonts], ["Odd one out", v.oddOneOut], ["Best at", v.bestAt], ["Watch out for", v.risk]].map(([term, text]) => (
                <div key={term}>
                  <dt className="font-semibold">{term}</dt>
                  <dd className="text-ink-2">{text}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}

        <section className="mt-28">
          <h2 className="d2">While your PDF uploads</h2>
          <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-ink-2">
            Four loading screens. The one you choose also plays while notes, quizzes and plans are made.
          </p>
          <div className="mt-8 grid gap-x-4 gap-y-10 md:grid-cols-2">
            {LOADERS.map((l) => (
              <div key={l.id}>
                <div className="rounded-sheet bg-cloth px-5 py-10"><BookLoader id={l.id} /></div>
                <div className="mt-5 flex items-start justify-between gap-5">
                  <div>
                    <h3 className="d4">{l.name}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{l.idea}</p>
                  </div>
                  <ApplyLoader id={l.id} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Specimen({ id, type, mode }: { id: string; type: string; mode: "light" | "dark" }) {
  return (
    <div data-variant={id} data-type={type} className={`${mode} overflow-hidden rounded-sheet border border-border bg-page font-sans text-ink`}>
      <div className="p-6 sm:p-9">
        <p className="d2 max-w-[12ch]">
          Eat the <span className="marker" data-on="true">syllabus</span> one page at a time.
        </p>
        <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-ink-2">
          Paging splits a program into equal blocks, so it can sit anywhere in memory without leaving holes between.
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Button tabIndex={-1}>Primary</Button>
          <Button tabIndex={-1} variant="accent">Odd one out</Button>
          <Button tabIndex={-1} variant="outline">Outline</Button>
        </div>
      </div>
      <div className="relative m-3 mt-0 overflow-hidden rounded-box bg-cloth p-6 text-cloth-fg">
        <WormMark className="absolute -right-2 -top-3 h-28 w-28" />
        <p className="d3 max-w-[12ch]">6 questions to go today.</p>
        <WormBar value={40} label="Sample goal" tone="bg-accent" className="mt-8" />
      </div>
      <div aria-hidden="true" className="flex h-9">
        {["bg-ink", "bg-primary", "bg-accent", "bg-good", "bg-warn", "bg-bad", "bg-border", "bg-muted", "bg-surface"].map((c) => (
          <span key={c} className={`flex-1 ${c}`} />
        ))}
      </div>
    </div>
  );
}
