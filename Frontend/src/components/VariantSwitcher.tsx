"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_VARIANT, LAB_KEY, VARIANTS, VARIANT_KEY, type VariantId } from "@/lib/themes";

const CHANGED = "bw:variant";

export function applyVariant(id: VariantId) {
  document.documentElement.dataset.variant = id;
  localStorage.setItem(VARIANT_KEY, id);
  localStorage.setItem(LAB_KEY, "1");
  window.dispatchEvent(new Event(CHANGED));
}

/** The active variant, kept in step across every switcher on the page. */
export function useVariant(): VariantId {
  const [id, setId] = useState<VariantId>(DEFAULT_VARIANT);
  useEffect(() => {
    const read = () => setId((document.documentElement.dataset.variant as VariantId) ?? DEFAULT_VARIANT);
    read();
    window.addEventListener(CHANGED, read);
    return () => window.removeEventListener(CHANGED, read);
  }, []);
  return id;
}

export function ApplyVariant({ id }: { id: VariantId }) {
  const active = useVariant() === id;
  return (
    <Button size="lg" variant={active ? "outline" : "default"} onClick={() => applyVariant(id)} aria-pressed={active}>
      {active ? "In use" : "Try it on the whole site"}
    </Button>
  );
}

/**
 * Floating palette switcher for comparing the directions on real pages. Only
 * appears in a browser that has used /design-lab, so visitors never see it.
 * Delete this, /design-lab and the losing token blocks once a direction wins.
 */
export function VariantSwitcher() {
  const active = useVariant();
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
          onClick={() => applyVariant(v.id)}
          aria-pressed={active === v.id}
          aria-label={v.name}
          className={`flex h-9 items-center gap-2 rounded-full px-2.5 text-[13px] font-medium transition-colors ${
            active === v.id ? "bg-page text-ink" : "hover:bg-page/15"
          }`}
        >
          <span data-variant={v.id} className="flex h-4 w-4 overflow-hidden rounded-full">
            <span className="w-1/2 bg-primary" />
            <span className="w-1/2 bg-accent" />
          </span>
          <span className="hidden sm:inline">{v.name}</span>
        </button>
      ))}
      <Link href="/design-lab" className="hidden h-9 items-center rounded-full px-3 text-[13px] font-medium hover:bg-page/15 sm:flex">
        Compare
      </Link>
      <button type="button" onClick={close} aria-label="Hide design switcher" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-page/15">
        <X size={15} />
      </button>
    </div>
  );
}
