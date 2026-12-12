/** The design directions being compared. Tokens for each live in globals.css under [data-variant]. */
export const VARIANTS = [
  {
    id: "oxblood",
    name: "Oxblood",
    fonts: "Fraunces + Instrument Sans",
    oddOneOut: "Pistachio",
    idea: "A clothbound hardback. Wine-red cloth, rosy white paper, one unexpected green.",
    bestAt: "Feeling like an object you would want to own.",
    risk: "Wine sits near red, so errors need words and not just colour.",
  },
  {
    id: "pine",
    name: "Pine",
    fonts: "Federo + Hanken Grotesk",
    oddOneOut: "Tangerine",
    idea: "A 1920s botany primer. Closest to the old BookWorm green, with poster lettering.",
    bestAt: "Personality in a short headline, and the link to the old green.",
    risk: "Federo has one weight and gets tiring in long titles.",
  },
  {
    id: "ultramarine",
    name: "Ultramarine",
    fonts: "Instrument Serif + Geist",
    oddOneOut: "Apricot",
    idea: "Fountain-pen ink on cool paper. The crispest and most app-like of the three.",
    bestAt: "Long reading sessions and dense screens.",
    risk: "Blue is the colour most study apps already use.",
  },
] as const;

export type VariantId = (typeof VARIANTS)[number]["id"];

export const DEFAULT_VARIANT: VariantId = "oxblood";
export const VARIANT_KEY = "bw-variant";
export const LAB_KEY = "bw-lab";

/**
 * Runs before first paint: restores a variant picked in /design-lab, and skips
 * the splash if this browser session has already seen it.
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement;try{
var v=localStorage.getItem("${VARIANT_KEY}");
if(${JSON.stringify(VARIANTS.map((v) => v.id))}.indexOf(v)>-1)d.dataset.variant=v;
if(sessionStorage.getItem("bw-splash"))d.dataset.splash="off";
else sessionStorage.setItem("bw-splash","1");
}catch(e){d.dataset.splash="off"}})()`;
