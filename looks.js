// The ready-made colour sets and looks. Plain data, shared by the builder and the landing page.
// Colour sets: background, text, accent, second accent.
export const PALETTES = {
  "Sunset": ["#fff4e0", "#1b1035", "#ff4d2e", "#7b2ff7"], "Mango": ["#ffd23f", "#17130a", "#ee4266", "#3a0ca3"],
  "Bubblegum": ["#ffe3f1", "#2b0a3d", "#ff2e93", "#4d5bff"], "Sky": ["#dff1ff", "#0b1f3a", "#ff5c39", "#0057ff"],
  "Lagoon": ["#063c3a", "#f2fff5", "#ffb703", "#fb5607"], "Plum": ["#1a0b2e", "#fdf0ff", "#ff6ad5", "#ffd166"],
  "Forest": ["#0f2a1d", "#f3f0e0", "#c6f432", "#ff8552"], "Ink": ["#f7f3ea", "#161616", "#0a5cff", "#ff5a1f"],
  "Tomato": ["#e63b2e", "#fff6e9", "#ffd23f", "#1b1035"], "Mint": ["#d8f8e4", "#0e2b25", "#ff5d73", "#1f7a8c"],
  "Royal": ["#2b1fd1", "#fffbe8", "#ffdd00", "#ff7ac6"], "Clay": ["#f1dfd0", "#3a1f14", "#d1462f", "#2f6f6a"],
  "Cosmos": ["#07061a", "#eef0ff", "#ff5fd2", "#4cc9ff"], "Eclipse": ["#050404", "#f6efe4", "#ffb347", "#ff4d1f"],
};
// Whole looks: a palette plus type, shapes, 3D and motion that go together.
export const VIBES = {
  "Pop": { pal: "Sunset", display: "Syne", body: "DM Sans", cards: "glass", btnStyle: "plain", buttons: "pill", radius: 22, backdrop: "mesh", scene: "shapes", material: "flat", shape: "mix", headfx: "rise", entrance: "fade-up", hover: "lift", cursor: "ring", click: "confetti", hero: "left", nav: "glass", upper: false, work: "grid" },
  "Brutal": { pal: "Mango", display: "Archivo Black", body: "Space Grotesk", cards: "brutal", btnStyle: "brutal", buttons: "square", radius: 0, backdrop: "grid", scene: "object", material: "toon", shape: "box", scenePos: "right", headfx: "drop", entrance: "bounce", hover: "pop", cursor: "dot", click: "sparks", hero: "split", nav: "plain", upper: true, work: "rows" },
  "Dreamy": { pal: "Bubblegum", display: "Fraunces", body: "Manrope", cards: "glass", btnStyle: "gradient", buttons: "pill", radius: 30, backdrop: "mesh", scene: "blob", material: "shiny", scenePos: "right", headfx: "flow", entrance: "blur", hover: "shine", cursor: "blob", click: "ripple", hero: "split", nav: "float", upper: false, work: "scroller" },
  "Arcade": { pal: "Plum", display: "Press Start 2P", body: "Space Mono", cards: "outline", btnStyle: "glow", buttons: "square", radius: 4, backdrop: "dots", scene: "stars", headfx: "type", entrance: "clip", hover: "glow", cursor: "emoji", emoji: "👾", click: "emoji", hero: "center", nav: "plain", upper: true, tracking: 0, scale: 80, work: "grid" },
  "Editorial": { pal: "Ink", display: "Instrument Serif", body: "Inter", cards: "outline", btnStyle: "underline", buttons: "square", radius: 2, backdrop: "none", scene: "rings", material: "flat", scenePos: "right", headfx: "outline", entrance: "fade-left", hover: "lift", cursor: "default", click: "none", hero: "giant", nav: "plain", upper: false, work: "rows" },
  "Galaxy": { pal: "Cosmos", display: "Sora", body: "Manrope", cards: "glass", btnStyle: "glow", buttons: "pill", radius: 20, backdrop: "nebula", scene: "galaxy", headfx: "stardust", entrance: "fade-up", hover: "glow", cursor: "comet", click: "nova", hero: "center", nav: "float", upper: false, work: "scroller" },
  "Black Hole": { pal: "Eclipse", display: "Big Shoulders Display", body: "Inter", cards: "outline", btnStyle: "plain", buttons: "square", radius: 6, backdrop: "none", scene: "black-hole", scenePos: "right", headfx: "gravity", entrance: "zoom", hover: "lift", cursor: "comet", click: "implode", hero: "split", nav: "glass", upper: true, tracking: 2, work: "rows" },
  "Jungle": { pal: "Forest", display: "Unbounded", body: "Outfit", cards: "color", btnStyle: "glow", buttons: "pill", radius: 26, backdrop: "gradient", scene: "particles", scenePos: "right", headfx: "rise", entrance: "flip", hover: "wobble", cursor: "ring", click: "confetti", hero: "split", nav: "float", upper: true, scale: 90, work: "grid" },
};
export const palette = (p) => ({ bg: p[0], ink: p[1], accent: p[2], accent2: p[3] });
// The theme values a look sets. Letter spacing, size, font typed by hand and scene position go back to
// their usual values first, so one look never leaks into the next.
export function vibeTheme(name) {
  const { pal, ...rest } = VIBES[name];
  return { tracking: -3, scale: 100, customDisplay: "", scenePos: "center", ...rest, ...palette(PALETTES[pal]) };
}
