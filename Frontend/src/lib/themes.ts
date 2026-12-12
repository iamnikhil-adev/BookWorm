/** What /design-lab compares. Tokens live in globals.css under [data-variant] and [data-type]. */
export const VARIANTS = [
  { id: "strawberry", name: "Strawberry", type: "gabriela", fonts: "Gabriela + Nunito", oddOneOut: "Leaf green", idea: "Strawberry milk and cocoa, with a leaf-green worm.", bestAt: "Feeling sweet straight away.", risk: "Pink sits near error red, so errors need words too." },
  { id: "lilac", name: "Lilac", type: "yeseva", fonts: "Yeseva One + Figtree", oddOneOut: "Poppy red", idea: "Soft lilac and grape, with one poppy.", bestAt: "Looking dreamy and dressed up at once.", risk: "Purple is common in AI products." },
  { id: "butter", name: "Butter", type: "caprasimo", fonts: "Caprasimo + DM Sans", oddOneOut: "Cornflower", idea: "Butter yellow and deep sage, with a cornflower worm.", bestAt: "Warmth and energy.", risk: "The heaviest headline font of the five." },
  { id: "peach", name: "Peach", type: "kiwi", fonts: "Kiwi Maru + Karla", oddOneOut: "Teal", idea: "Ripe peach and plum, with a teal worm.", bestAt: "A cosy storybook mood.", risk: "Headlines run wide." },
  { id: "matcha", name: "Matcha", type: "fredoka", fonts: "Fredoka + Nunito", oddOneOut: "Raspberry", idea: "Matcha latte with a raspberry on top.", bestAt: "Calm, and closest to the old green.", risk: "Fredoka is the most playful and least formal." },
] as const;
export const TYPES = [...VARIANTS].map((v) => ({ id: v.type, name: v.fonts.split(" + ")[0] }));
export const LOADERS = [
  { id: "munch", name: "Munch", idea: "The worm eats your PDF line by line, then starts the next page." },
  { id: "flip", name: "Flip", idea: "It reads over the top while the pages turn." },
  { id: "inch", name: "Inch", idea: "It inches along the top of a bookshelf." },
  { id: "stack", name: "Stack", idea: "Books slide in and it hops up, one at a time." },
] as const;

export type VariantId = (typeof VARIANTS)[number]["id"];
export type TypeId = (typeof VARIANTS)[number]["type"];
export type LoaderId = (typeof LOADERS)[number]["id"];
export type Choices = { variant: VariantId; type: TypeId; loader: LoaderId };

export const DEFAULTS: Choices = { variant: "strawberry", type: "gabriela", loader: "munch" };
export const LAB_KEY = "bw-lab";
export const storageKey = (k: keyof Choices) => `bw-${k}`;

const ALLOWED = { variant: VARIANTS.map((v) => v.id), type: TYPES.map((t) => t.id), loader: LOADERS.map((l) => l.id) };

/** Runs before first paint: restores choices made in /design-lab, and skips a splash this session has already seen. */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement;try{
var a=${JSON.stringify(ALLOWED)};
for(var k in a){var v=localStorage.getItem("bw-"+k);if(a[k].indexOf(v)>-1)d.dataset[k]=v}
if(sessionStorage.getItem("bw-splash"))d.dataset.splash="off";
else sessionStorage.setItem("bw-splash","1");
}catch(e){d.dataset.splash="off"}})()`;
