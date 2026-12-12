"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULTS, LAB_KEY, TYPES, VARIANTS, storageKey, type Choices, type LoaderId, type TypeId, type VariantId } from "@/lib/themes";

const CHANGED = "bw:variant";

export function choose(next: Partial<Choices>) {
  for (const [k, v] of Object.entries(next)) {
    document.documentElement.dataset[k] = v;
    localStorage.setItem(storageKey(k as keyof Choices), v);
  }
  localStorage.setItem(LAB_KEY, "1");
  window.dispatchEvent(new Event(CHANGED));
}

/** The active choice, kept in step across every switcher on the page. */
export function useChoice<K extends keyof Choices>(key: K): Choices[K] {
  const [id, setId] = useState<Choices[K]>(DEFAULTS[key]);
  useEffect(() => {
    const read = () => setId((document.documentElement.dataset[key] as Choices[K]) ?? DEFAULTS[key]);
    read();
    window.addEventListener(CHANGED, read);
    return () => window.removeEventListener(CHANGED, read);
  }, [key]);
  return id;
}

/** Applies a palette together with the fonts it was designed with. */
export function ApplyVariant({ id, type }: { id: VariantId; type: TypeId }) {
  const variant = useChoice("variant");
  const active = useChoice("type") === type && variant === id;
  return (
    <Button size="lg" variant={active ? "outline" : "default"} onClick={() => choose({ variant: id, type })} aria-pressed={active}>
      {active ? "In use" : "Try it on the whole site"}
    </Button>
  );
}

export function ApplyLoader({ id }: { id: LoaderId }) {
  const active = useChoice("loader") === id;
  return (
    <Button variant={active ? "outline" : "default"} onClick={() => choose({ loader: id })} aria-pressed={active}>
      {active ? "In use" : "Use this one"}
    </Button>
  );
}

/**
 * Floating palette switcher for comparing the directions on real pages. Only
 * appears in a browser that has used /design-lab, so visitors never see it.
 * Delete this, /design-lab and the losing token blocks once a direction wins.
 */
export function VariantSwitcher() {
  const active = useChoice("variant");
  const type = useChoice("type");
  const [on, setOn] = useState(false);

  useEffect(() => {
    const read = () => setOn(localStorage.getItem(LAB_KEY) === "1");
    read();
    window.addEventListener(CHANGED, read);
    return () => window.removeEventListener(CHANGED, read);
  }, []);

  if (!on) return null;

  const close = () => {
    localStorage.removeItem(LAB_KEY);
    setOn(false);
  };

  return (
    <div
      role="group"
      aria-label="Design direction"
      className="fixed bottom-20 right-3 z-[90] flex items-center gap-1 rounded-full bg-ink p-1.5 text-page shadow-float lg:bottom-4 lg:right-4"
    >
      {VARIANTS.map((v) => (
        <button
          key={v.id}
          type="button"
          onClick={() => choose({ variant: v.id })}
          aria-pressed={active === v.id}
          aria-label={v.name}
          className={`flex h-9 items-center gap-2 rounded-full px-2.5 text-[13px] font-medium transition-colors ${
            active === v.id ? "bg-page text-ink" : "hover:bg-page/15"
          }`}
        >
          <span data-variant={v.id} className="flex h-4 w-4 overflow-hidden rounded-full">
            <span className="w-1/2 bg-cloth" />
            <span className="w-1/2 bg-accent" />
          </span>
          <span className="hidden xl:inline">{v.name}</span>
        </button>
      ))}
      <select
        aria-label="Fonts"
        value={type}
        onChange={(e) => choose({ type: e.target.value as TypeId })}
        className="h-9 cursor-pointer rounded-full bg-ink px-2 text-[13px] font-medium text-page"
      >
        {TYPES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
      <Link href="/design-lab" className="hidden h-9 items-center rounded-full px-3 text-[13px] font-medium hover:bg-page/15 sm:flex">
        Compare
      </Link>
      <button type="button" onClick={close} aria-label="Hide design switcher" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-page/15">
        <X size={15} />
      </button>
    </div>
  );
}
