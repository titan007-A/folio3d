import { encode } from "./codec.js";
import { edit, review } from "./ai.js";
import { renderSVG, encode as qrEncode } from "./vendor/uqr.mjs";
import { DISPLAY_FONTS, BODY_FONTS, OPTIONS, SECTIONS, DEFAULT_THEME, HOME, cleanTheme } from "./site.js";
import { PALETTES, VIBES, palette, vibeTheme } from "./looks.js";

// The builder page lives at /build, and everything it loads sits one folder up, next to this file.
const ROOT = new URL("./", import.meta.url);

const $ = (id) => document.getElementById(id);
const form = $("content"), frame = $("preview");
const KEY = "folio3d-v2", LISTS = ["stats", "projects", "experience", "education", "achievements", "links"], TEXT = ["name", "role", "location", "tagline", "about", "skills", "marquee", "email"];

// What each tab shows. t: chips | select | range | switch | text | colors | palettes | vibes
const CONTROLS = {
  style: [
    { g: "Page type" }, { k: "layout", t: "chips", l: "What kind of page" }, { hint: "Link in bio is one short page of big link buttons, for an Instagram or YouTube bio." },
    { g: "Ready-made looks" }, { t: "vibes" },
    { g: "Colours" }, { t: "palettes" }, { t: "colors" },
    { g: "Type" }, { k: "display", t: "select", l: "Heading font", o: Object.keys(DISPLAY_FONTS) }, { k: "customDisplay", t: "text", l: "…or type any Google Font name", ph: "e.g. Lobster" },
    { k: "body", t: "select", l: "Text font", o: BODY_FONTS }, { k: "heavy", t: "switch", l: "Heavy headings" }, { k: "upper", t: "switch", l: "ALL CAPS headings" },
    { k: "tracking", t: "range", l: "Letter spacing", min: -8, max: 20 }, { k: "scale", t: "range", l: "Text size", min: 75, max: 135, unit: "%" },
    { g: "Layout" }, { k: "hero", t: "chips", l: "Top of page" }, { k: "nav", t: "chips", l: "Menu bar" }, { k: "work", t: "chips", l: "Projects shown as" }, { k: "backdrop", t: "chips", l: "Background pattern" },
    { g: "Shapes" }, { k: "cards", t: "chips", l: "Cards" }, { k: "btnStyle", t: "chips", l: "Button style" }, { k: "buttons", t: "chips", l: "Button corners" }, { k: "radius", t: "range", l: "Corner roundness", min: 0, max: 44, unit: "px" },
    { k: "marqueeTilt", t: "range", l: "Word strip tilt", min: -6, max: 6, unit: "°" },
  ],
  three: [
    { g: "Scene" }, { k: "scene", t: "chips", l: "What floats behind the page" }, { k: "shape", t: "chips", l: "Shape (shapes and object)" }, { k: "material", t: "chips", l: "Surface" },
    { k: "scenePos", t: "chips", l: "Position" }, { k: "density", t: "range", l: "How many", min: 5, max: 100 }, { k: "sceneSpeed", t: "range", l: "Speed", min: 0, max: 300, unit: "%" },
    { k: "sceneMouse", t: "switch", l: "Follows the mouse" }, { hint: "Click anywhere on the preview: the scene reacts." },
  ],
  motion: [
    { g: "Heading" }, { k: "headfx", t: "chips", l: "Name animation" },
    { g: "On scroll" }, { k: "entrance", t: "chips", l: "How sections arrive" }, { k: "speed", t: "range", l: "Animation speed", min: 0, max: 100 }, { k: "progress", t: "switch", l: "Scroll progress bar" },
    { g: "Hover" }, { k: "hover", t: "chips", l: "Cards on hover" }, { k: "tilt", t: "switch", l: "Cards tilt in 3D" }, { k: "magnetic", t: "switch", l: "Buttons pull towards the mouse" },
    { g: "Cursor and clicks" }, { k: "cursor", t: "chips", l: "Cursor" }, { k: "click", t: "chips", l: "On click" }, { k: "emoji", t: "text", l: "Emoji for cursor and clicks", ph: "✨" },
  ],
  extras: [
    { g: "Playable name" }, { k: "playName", t: "switch", l: "Visitors can throw your name around" },
    { hint: "Every letter of the big name at the top can be picked up, thrown and left in a heap, with a button that puts it back. It works with a finger too. Switch it on and try it in the preview." },
    { g: "Pocket card" }, { k: "card", t: "switch", l: "A 3D visiting card above Contact" },
    { hint: "A card that leans towards the pointer and turns over when pressed. Visitors can save you as a contact on their phone, or pass your page on." },
    { g: "Footer" }, { k: "badge", t: "switch", l: "Show “Made with Folio3D”" }, { hint: "A small link at the very bottom. It helps other people find Folio3D." },
  ],
};

const EXAMPLE = {
  name: "Maya Fernandes", role: "Creative developer", location: "Goa, India",
  tagline: "I make websites that move: playful interfaces, 3D on the web and brand sites people remember.",
  about: "Five years of building for studios and small brands. I sit between design and code, which mostly means I get to make the fun parts work.\n\nRecently: product launches, interactive stories and a lot of WebGL.",
  skills: "Three.js, React, GSAP, TypeScript, Figma, Blender, WebGL", marquee: "Websites, 3D, Motion, Brand, Play", email: "maya@example.com",
  stats: [{ value: "48", label: "projects shipped" }, { value: "5", label: "years building" }, { value: "12", label: "happy clients" }],
  projects: [
    { title: "Tidewater", desc: "Booking site for a surf school, with a wave you can drag around.", url: "https://example.com", image: "", tags: "Three.js, Next.js" },
    { title: "Loud Coffee", desc: "A brand site that plays like a toy. Every bag of beans spins.", url: "https://example.com", image: "", tags: "WebGL, Shopify" },
    { title: "Night Market", desc: "An interactive map of street food stalls, drawn by hand.", url: "https://example.com", image: "", tags: "React, SVG" },
  ],
  experience: [
    { title: "Creative developer", place: "Studio Kite", when: "2023 to now", desc: "Lead the build on launch sites for consumer brands." },
    { title: "Frontend developer", place: "Paperboat", when: "2020 to 2023", desc: "Built the design system and the marketing site." },
  ],
  education: [{ degree: "B.Des, Communication Design", school: "Coastline School of Design", when: "2015 to 2019", desc: "" }],
  achievements: [
    { title: "Site of the Day, for Tidewater", when: "2024", desc: "A design award for the surf school booking site." },
    { title: "Winner, Web3D Jam", when: "2022", desc: "A 48-hour contest for 3D on the web." },
  ],
  links: [{ label: "GitHub", url: "https://github.com" }, { label: "Instagram", url: "https://instagram.com" }],
  theme: { ...DEFAULT_THEME },
};
const EMPTY = { ...Object.fromEntries(TEXT.map((k) => [k, ""])), ...Object.fromEntries(LISTS.map((k) => [k, []])), theme: { ...DEFAULT_THEME } };

let theme = { ...DEFAULT_THEME };
const h = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const pretty = (s) => String(s).replace(/-/g, " ");
const slug = (name) => String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "portfolio";

// ---------- content tab ----------
function addItem(kind, values = {}) {
  const node = $(`t-${kind}`).content.firstElementChild.cloneNode(true);
  for (const input of node.querySelectorAll("[data-k]")) input.value = values[input.dataset.k] || "";
  node.querySelector(".x").onclick = () => { node.remove(); changed(); };
  $(kind).append(node);
}
function drawOrder() {
  $("order").replaceChildren(...theme.order.map((s, i) => {
    const hidden = theme.hide.includes(s);
    const move = (by) => () => { const o = [...theme.order]; [o[i], o[i + by]] = [o[i + by], o[i]]; set({ order: o }); };
    return h("li", { className: hidden ? "off" : "" }, h("span", { textContent: s === "marquee" ? "word strip" : s === "stats" ? "numbers" : s }),
      h("button", { type: "button", textContent: "↑", disabled: i === 0, onclick: move(-1), ariaLabel: `Move ${s} up` }),
      h("button", { type: "button", textContent: "↓", disabled: i === theme.order.length - 1, onclick: move(1), ariaLabel: `Move ${s} down` }),
      h("button", { type: "button", textContent: hidden ? "Show" : "Hide", onclick: () => set({ hide: hidden ? theme.hide.filter((x) => x !== s) : [...theme.hide, s] }) }));
  }));
}

// ---------- style, 3D and motion tabs ----------
const sync = [];           // functions that copy the theme into the controls
function control(c) {
  if (c.hint) return h("p", { className: "hint", textContent: c.hint });
  if (c.t === "vibes") return h("div", { className: "vibes" }, ...Object.entries(VIBES).map(([name, v]) => {
    const p = PALETTES[v.pal], dot = (col) => { const i = h("i"); i.style.background = col; return i; };
    const b = h("button", { type: "button", onclick: () => applyVibe(name) }, h("b", { textContent: name }), h("span", {}, dot(p[2]), dot(p[3])));
    b.style.background = p[0]; b.style.color = p[1];
    return b;
  }));
  if (c.t === "palettes") return h("div", { className: "swatches" }, ...Object.entries(PALETTES).map(([name, p]) => {
    const b = h("button", { type: "button", title: name, ariaLabel: `${name} colours`, onclick: () => set(palette(p)) }, ...[p[0], p[2], p[3]].map((col) => { const i = h("i"); i.style.background = col; return i; }));
    b.style.borderColor = p[1];
    return b;
  }));
  if (c.t === "colors") return h("div", { className: "colors" }, ...[["bg", "Background"], ["ink", "Text"], ["accent", "Accent"], ["accent2", "Accent 2"]].map(([k, l]) => {
    const input = h("input", { type: "color", oninput: () => set({ [k]: input.value }, false) });
    sync.push(() => (input.value = theme[k]));
    return h("label", {}, l, input);
  }));
  if (c.t === "chips") {
    const buttons = OPTIONS[c.k].map((o) => h("button", { type: "button", textContent: pretty(o), onclick: () => set({ [c.k]: o }) }));
    sync.push(() => buttons.forEach((b, i) => b.setAttribute("aria-pressed", OPTIONS[c.k][i] === theme[c.k])));
    return h("div", {}, h("span", { className: "lab", textContent: c.l }), h("div", { className: "chips" }, ...buttons));
  }
  if (c.t === "select") {
    const sel = h("select", { onchange: () => set(c.k === "display" ? { display: sel.value, customDisplay: "" } : { [c.k]: sel.value }) }, ...c.o.map((o) => h("option", { textContent: o })));
    sync.push(() => (sel.value = theme[c.k]));
    return h("label", {}, c.l, sel);
  }
  if (c.t === "text") {
    const input = h("input", { type: "text", placeholder: c.ph || "", maxLength: 40, oninput: () => set({ [c.k]: input.value }, false) });
    sync.push(() => { if (document.activeElement !== input) input.value = theme[c.k]; });
    return h("label", {}, c.l, input);
  }
  if (c.t === "range") {
    const out = h("output"), input = h("input", { type: "range", min: c.min, max: c.max, oninput: () => set({ [c.k]: +input.value }, false) });
    sync.push(() => { input.value = theme[c.k]; out.textContent = `${theme[c.k]}${c.unit || ""}`; });
    return h("label", { className: "range" }, c.l, out, input);
  }
  const box = h("input", { type: "checkbox", onchange: () => set({ [c.k]: box.checked }) });
  sync.push(() => (box.checked = theme[c.k]));
  return h("label", { className: "switch" }, c.l, box);
}
// Each group of controls is a card with its own heading.
for (const [tab, items] of Object.entries(CONTROLS)) {
  let card = null;
  for (const c of items) {
    if (c.g) { card = h("section", { className: "grp" }, h("h3", { textContent: c.g })); $(tab).append(card); }
    else card.append(control(c));
  }
}

function applyVibe(name) { set(vibeTheme(name)); }
function set(patch, redraw = true) {
  theme = cleanTheme({ ...theme, ...patch });
  if (redraw || "order" in patch || "hide" in patch) { sync.forEach((fn) => fn()); drawOrder(); }
  else sync.forEach((fn) => fn());
  changed();
}
const any = (a) => a[Math.floor(Math.random() * a.length)];
$("dice").onclick = () => {
  const patch = palette(any(Object.values(PALETTES)));
  for (const k of Object.keys(OPTIONS)) if (k !== "layout") patch[k] = any(OPTIONS[k].filter((o) => !(k === "scene" && o === "none") && !(k === "entrance" && o === "none")));
  set({ ...patch, display: any(Object.keys(DISPLAY_FONTS)), customDisplay: "", body: any(BODY_FONTS), upper: Math.random() < 0.4, heavy: Math.random() < 0.8,
    radius: any([0, 6, 16, 24, 36]), density: any([20, 40, 60, 80]), tilt: Math.random() < 0.7, tracking: any([-4, -2, 0, 2]), scale: any([85, 95, 100]) });
  note("New look. Keep rolling, or fine-tune it in the tabs.");
};

// ---------- data in and out ----------
function fill(data) {
  for (const k of TEXT) form.elements[k].value = data[k] || "";
  for (const kind of LISTS) { $(kind).textContent = ""; (data[kind] || []).forEach((v) => addItem(kind, v)); }
  theme = cleanTheme(data.theme);
  sync.forEach((fn) => fn()); drawOrder();
}
function read() {
  const items = (kind) => [...$(kind).children].map((n) => Object.fromEntries([...n.querySelectorAll("[data-k]")].map((i) => [i.dataset.k, i.value.trim()])));
  const out = Object.fromEntries(TEXT.map((k) => [k, form.elements[k].value.trim()]));
  out.stats = items("stats").filter((s) => s.value); out.projects = items("projects").filter((p) => p.title);
  out.experience = items("experience").filter((j) => j.title);
  out.education = items("education").filter((e) => e.degree || e.school); out.achievements = items("achievements").filter((a) => a.title);
  out.links = items("links").filter((l) => l.label && l.url);
  out.theme = theme;
  return out;
}

// ---------- preview ----------
let ready = false, timer;
const send = () => ready && frame.contentWindow.postMessage({ portfolio: read() }, location.origin);
const savedNote = (text) => { $("saved").textContent = text; };
function changed() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(read())); savedNote("Saved in this browser"); } catch { savedNote("Could not save in this browser"); }
    send();
  }, 220);
}
addEventListener("message", (e) => { if (e.origin === location.origin && e.data?.ready) { ready = true; send(); } });

// ---------- share and download ----------
function note(text, bad = false) { $("note").textContent = text; $("note").classList.toggle("bad", bad); }
$("note").onclick = () => note("");
function check(data) {
  if (data.name) return true;
  note("Add your name first.", true); tab("content"); form.elements.name.focus();
  return false;
}
// The long link carries the portfolio after the #. The short one, /s/<id>, asks the server to keep the
// same code; when that fails (offline, or the builder opened from a file) the long link is used.
let lastShort = { code: "", url: "" };
const longUrl = (code) => `${new URL("p.html", ROOT).href}#${code}`;
async function shareUrl(data) {
  const code = await encode(data);
  if (code === lastShort.code) return lastShort.url;
  try {
    const res = await fetch(new URL("api/link", ROOT), {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }), signal: AbortSignal.timeout(8000) });
    const { id } = res.ok ? await res.json() : {};
    if (!/^[\w-]{10}$/.test(id || "")) throw new Error("no id");
    lastShort = { code, url: new URL(`s/${id}`, ROOT).href };
    return lastShort.url;
  } catch { return longUrl(code); }
}
$("share").onclick = async () => {
  const data = read();
  if (!check(data)) return;
  note("Making the link…");
  const url = await shareUrl(data);
  const short = url.includes("/s/");
  try { await navigator.clipboard.writeText(url); note(short ? `Link copied: ${url}` : `Link copied (${url.length.toLocaleString()} characters).`); } catch { prompt("Copy this link:", url); }
  if (url.length > 6000) note("Link copied, but it is very long. Some chat apps cut long links; the HTML download is safer.", true);
};
// One self-contained file: styles and runtime are pasted in, only three.js and the fonts come from a CDN.
// The file has no server of its own next to it, so it asks a second CDN when the first one cannot be
// reached. With neither, THREE is null and site.js shows the page without its 3D scene.
const THREE_IMPORT = 'import * as THREE from "three";';
const THREE_FROM_CDN = `const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js")
  .catch(() => import("https://unpkg.com/three@0.160.0/build/three.module.js"))
  .catch(() => null);`;
$("download").onclick = async () => {
  const data = read();
  if (!check(data)) return;
  const [css, js] = await Promise.all([fetch(new URL("site.css", ROOT)).then((r) => r.text()), fetch(new URL("site.js", ROOT)).then((r) => r.text())]);
  if (!js.includes(THREE_IMPORT)) throw new Error("site.js no longer has the three.js import the download replaces");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const json = JSON.stringify(data).replace(/</g, "\\u003c");   // so text like </script> cannot close the tag early
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc([data.name, data.role].filter(Boolean).join(" · "))}</title>
<meta name="description" content="${esc(data.tagline)}">
<style>
${css}
</style>
</head>
<body>
<div id="backdrop"></div>
<canvas id="scene"></canvas>
<div id="app"></div>
<script type="module">
${js.replace(THREE_IMPORT, THREE_FROM_CDN).replace(/^export /gm, "")}
render(${json});
<\/script>
</body>
</html>
`;
  const a = h("a", { href: URL.createObjectURL(new Blob([html], { type: "text/html" })), download: `${slug(data.name)}.html` });
  a.click(); URL.revokeObjectURL(a.href);
  note("Downloaded. Rename it to index.html to host it.");
};

// ---------- QR code ----------
// The code holds the whole share link, so a big portfolio gives a dense code. A module needs to be
// about 0.4 mm wide on paper for a phone camera to read it, which sets the smallest print size.
let qrFile = "";
$("qr").onclick = async () => {
  const data = read();
  if (!check(data)) return;
  const url = await shareUrl(data);
  let svg, size = 0;
  try { svg = renderSVG(url, { ecc: "L", border: 3, onEncoded: (r) => (size = r.size) }); }
  catch { note("This portfolio is too big for a QR code. Use the link or the HTML download.", true); return; }
  $("qr-img").replaceChildren(new DOMParser().parseFromString(svg, "image/svg+xml").documentElement);
  const cm = Math.max(2, Math.ceil(size * 0.04));
  $("qr-size").textContent = size > 90
    ? `Scan it from the screen, or print it at least ${cm} cm wide. It is dense because the link carries your whole portfolio (the short link could not be made just now).`
    : `Scan it from the screen, or print it at least ${cm} cm wide.`;
  qrFile = svg;
  $("qr-box").showModal();
};
$("qr-png").onclick = () => {
  const img = new Image(), canvas = h("canvas", { width: 1200, height: 1200 });
  img.onload = () => {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, 1200, 1200);
    canvas.toBlob((blob) => {
      const a = h("a", { href: URL.createObjectURL(blob), download: `${slug(read().name)}-qr.png` });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrFile)}`;
};
$("qr-close").onclick = () => $("qr-box").close();

// ---------- visiting card, resume, deploy ----------
const copyText = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };

// A card at 3.5 x 2 inches and 300 dpi. The QR code sits on white so it scans on any background.
const CARD_KEY = "folio3d-card";
async function drawCard() {
  const data = read(), t = theme, link = $("card-link").value.trim(), phone = $("card-phone").value.trim();
  localStorage.setItem(CARD_KEY, JSON.stringify({ link, phone }));
  await Promise.all(['700 60px Geist', '500 28px Geist', '400 26px Geist'].map((f) => document.fonts.load(f).catch(() => {})));
  const c = $("card-canvas"), x = c.getContext("2d"), W = c.width, H = c.height, left = 64, room = 520;
  x.fillStyle = t.bg; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, t.accent); g.addColorStop(1, t.accent2);
  x.fillStyle = g; x.fillRect(0, H - 24, W, 24);
  const write = (text, weight, size, min, family, y, alpha = 1) => {
    let px = size;
    do x.font = `${weight} ${px}px ${family}`; while (x.measureText(text).width > room && --px > min);
    x.globalAlpha = alpha; x.fillText(text, left, y, room); x.globalAlpha = 1;
  };
  x.fillStyle = t.ink;
  write(data.name || "Your name", 700, 64, 30, "Geist", 170);
  write([data.role, data.location].filter(Boolean).join("  ·  "), 500, 30, 20, "Geist", 222, 0.78);
  x.fillStyle = t.accent; x.fillRect(left, 262, 72, 6); x.fillStyle = t.ink;
  const shared = /\/p\.html#/.test(link);
  [data.email, phone, link && (shared ? "Scan the code to see my portfolio" : link.replace(/^https?:\/\//i, "").replace(/\/$/, ""))]
    .filter(Boolean).forEach((line, i) => write(line, 400, 27, 18, "Geist", 330 + i * 46));
  let q = null;
  for (const ecc of ["M", "L"]) { if (q || !link) break; try { q = qrEncode(link, { ecc, border: 2 }); } catch {} }
  if (q) {
    const box = 400, bx = W - box - 56, by = (H - 24 - box) / 2, m = box / q.size;
    x.fillStyle = "#fff"; x.beginPath(); x.roundRect(bx, by, box, box, 18); x.fill();
    x.fillStyle = "#000";
    for (let r = 0; r < q.size; r++) for (let col = 0; col < q.size; col++)
      if (q.data[r][col]) x.fillRect(Math.floor(bx + col * m), Math.floor(by + r * m), Math.ceil(m), Math.ceil(m));
  }
  const mm = q ? 34 / q.size : 0;   // the 400 px code is about 34 mm wide on the printed card
  $("card-note").textContent = !link ? "Add a link to put a QR code on the card."
    : !q ? "That link is too long for a QR code."
    : mm < 0.4 ? "This link is long, so the code is very fine and may not scan from a printed card. Use a short link: the one Copy share link gives, or your address from Deploy on Vercel."
    : "Print it at 3.5 × 2 inches (89 × 51 mm), the usual card size.";
}
$("card").onclick = async () => {
  const data = read();
  if (!check(data)) return;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(CARD_KEY)) || {}; } catch {}
  $("card-link").value = saved.link || await shareUrl(data);
  $("card-phone").value = saved.phone || "";
  $("card-box").showModal();
  await drawCard();
};
let cardTimer;
for (const id of ["card-link", "card-phone"]) $(id).oninput = () => { clearTimeout(cardTimer); cardTimer = setTimeout(drawCard, 250); };
$("card-png").onclick = () => $("card-canvas").toBlob((blob) => {
  const a = h("a", { href: URL.createObjectURL(blob), download: `${slug(read().name)}-card.png` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$("card-close").onclick = () => $("card-box").close();

// The resume opens in a new tab from the same data, ready to save as a PDF.
$("resume").onclick = async () => {
  const data = read();
  if (!check(data)) return;
  const win = window.open("", "_blank");          // opened inside the click, so pop-up blockers allow it
  if (!win) return note("The browser blocked the new tab. Allow pop-ups for this site and try again.", true);
  win.location.href = `${new URL("resume.html", ROOT).href}#${await encode(data)}`;
  note("Your resume opened in a new tab. Press Save as PDF there.");
};

// Deploy: Vercel copies a small starter site into the person's GitHub and builds it from the code they paste.
const STARTER = "https://github.com/titan007-A/folio3d-starter";
let deployCode = "";
$("deploy").onclick = async () => {
  const data = read();
  if (!check(data)) return;
  deployCode = await encode(data);
  const name = `${slug(data.name)}-portfolio`.slice(0, 90);
  const params = new URLSearchParams({ "repository-url": STARTER, "project-name": name, "repository-name": name, env: "FOLIO3D_PORTFOLIO",
    envDescription: "Your portfolio code from Folio3D. It is filled in for you; if the box is empty, paste it (it was copied when you pressed Deploy on Vercel).", envLink: HOME });
  // Vercel fills the box from the link. A very long code stays out of the address and is pasted instead.
  if (deployCode.length <= 6000) params.set("envDefaults", JSON.stringify({ FOLIO3D_PORTFOLIO: deployCode }));
  $("deploy-go").href = `https://vercel.com/new/clone?${params}`;
  $("deploy-name").textContent = name;
  const copied = await copyText(deployCode);
  $("deploy-copy").textContent = copied ? "Copy it again" : "Copy the code";
  $("deploy-box").showModal();
};
$("deploy-copy").onclick = async () => { $("deploy-copy").textContent = (await copyText(deployCode)) ? "Copied" : "Copy failed: use the HTML download instead"; };
$("deploy-close").onclick = () => $("deploy-box").close();

// ---------- GitHub import ----------
// Public repositories only, read from GitHub's open API (no key; GitHub allows 60 requests an hour per visitor).
const ghNote = (text, bad = false) => { $("gh-note").textContent = text; $("gh-note").classList.toggle("bad", bad); };
async function github(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers: { Accept: "application/vnd.github+json" } });
  if (res.status === 404) throw new Error("There is no GitHub account with that name.");
  if (res.status === 403 || res.status === 429) throw new Error("GitHub's limit for this hour is used up. Try again in a while.");
  if (!res.ok) throw new Error(`GitHub answered with an error (${res.status}).`);
  return res.json();
}
$("gh-user").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("gh-go").click(); } });
$("gh-go").onclick = async () => {
  const user = $("gh-user").value.trim().replace(/^@/, "").replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").split(/[/?#]/)[0];
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(user)) return ghNote("Type a GitHub username, like the part after github.com/.", true);
  $("gh-go").disabled = true; ghNote("Reading GitHub…");
  try {
    const [profile, repos] = await Promise.all([github(`/users/${user}`), github(`/users/${user}/repos?per_page=100&sort=pushed`)]);
    const picked = repos.filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== user.toLowerCase())
      .sort((a, b) => b.stargazers_count - a.stargazers_count || Date.parse(b.pushed_at) - Date.parse(a.pushed_at)).slice(0, 6);
    if (!picked.length) throw new Error("That account has no public projects of its own yet.");
    const now = read();
    if (now.projects.length && !confirm(`Replace your ${now.projects.length} project${now.projects.length > 1 ? "s" : ""} with ${picked.length} from GitHub?`)) return ghNote("");
    const web = (u) => (/^https?:\/\/\S+$/i.test(u || "") ? u : "");
    const projects = picked.map((r) => ({ title: r.name.slice(0, 60), desc: (r.description || "").slice(0, 220), url: web(r.homepage) || r.html_url, image: "",
      tags: [r.language, ...(r.topics || [])].filter(Boolean).slice(0, 3).join(", ").slice(0, 80) }));
    const links = [...now.links];
    if (!links.some((l) => /github\.com/i.test(l.url))) links.push({ label: "GitHub", url: profile.html_url });
    else links.forEach((l) => { if (/^https?:\/\/(www\.)?github\.com\/?$/i.test(l.url)) l.url = profile.html_url; });
    const blog = web(profile.blog) || (profile.blog && web(`https://${profile.blog}`));
    if (blog && !links.some((l) => l.url.replace(/\/$/, "") === blog.replace(/\/$/, ""))) links.push({ label: "Website", url: blog.slice(0, 200) });
    fill({ ...now, name: now.name || (profile.name || "").slice(0, 60), location: now.location || (profile.location || "").slice(0, 40),
      tagline: now.tagline || (profile.bio || "").slice(0, 140), projects, links: links.slice(0, 8) });
    changed();
    const bare = projects.filter((p) => !p.desc).length;
    ghNote(`Added ${projects.length} projects from GitHub.${bare ? ` ${bare} ${bare > 1 ? "have" : "has"} no description yet: add a line saying what ${bare > 1 ? "each one does" : "it does"}.` : ""}`);
  } catch (err) {
    ghNote(err.message || "Could not read GitHub.", true);
  } finally {
    $("gh-go").disabled = false;
  }
};

// ---------- AI ----------
const KEY_AI = "folio3d-groq";
let before = null;
$("ai-key").value = localStorage.getItem(KEY_AI) || "";
$("ai-key").oninput = () => localStorage.setItem(KEY_AI, $("ai-key").value.trim());
const aiNote = (text, bad = false) => { $("ai-note").textContent = text; $("ai-note").classList.toggle("bad", bad); };
$("ai").addEventListener("submit", async (e) => {
  e.preventDefault();
  const key = $("ai-key").value.trim(), request = $("ai-text").value.trim();
  if (!request) return aiNote("Write what you want first.", true);
  if (!key) { aiNote("Add your Groq key below first. It is free.", true); $("ai-key").focus(); return; }
  $("ai-go").disabled = true;
  try {
    const now = read(), result = await edit(key, now, request, (step) => aiNote(step));
    before = now;
    fill({ ...now, ...result.content, theme: result.theme });
    changed();
    aiNote(result.note);
    $("ai-log").prepend(h("li", {}, h("b", { textContent: request }), result.note));
    $("ai-undo").hidden = false; $("ai-text").value = "";
  } catch (err) {
    aiNote(err.message || "Something went wrong.", true);
  }
  $("ai-go").disabled = false;
});
// A resume is read here in the browser. Only its text goes on, into the box above, and from there to
// Groq when the person presses the button. pdf.js loads the first time it is needed.
const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/";
async function pdfText(file) {
  const pdfjs = await import(`${PDFJS}pdf.min.mjs`);
  pdfjs.GlobalWorkerOptions.workerSrc = `${PDFJS}pdf.worker.min.mjs`;
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }), pages = [];
  try {
    const doc = await task.promise;
    for (let i = 1; i <= Math.min(doc.numPages, 6); i++) {
      const { items } = await (await doc.getPage(i)).getTextContent();
      pages.push(items.map((it) => (it.str || "") + (it.hasEOL ? "\n" : "")).join(""));
    }
  } finally { task.destroy(); }
  return pages.join("\n").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
$("ai-file").onchange = async () => {
  const file = $("ai-file").files[0];
  $("ai-file").value = "";
  if (!file) return;
  if (file.size > 5e6) return aiNote("That file is over 5 MB. Try a smaller PDF.", true);
  aiNote("Reading your resume…");
  try {
    const plain = file.type === "text/plain" || /\.txt$/i.test(file.name);
    const text = (plain ? await file.text() : await pdfText(file)).slice(0, 11000);
    if (text.replace(/\s/g, "").length < 40) return aiNote("No text found in that file. If it is a scanned picture, paste the text instead.", true);
    $("ai-text").value = `Build my portfolio from my resume below. Use only what it says.\n\n${text}`;
    aiNote("Resume read. Check the text, add how you want it to look if you like, then press Build with AI.");
  } catch (err) {
    console.error("Folio3D: could not read the file", err);
    aiNote("Could not read that file. Try another PDF, or paste the text.", true);
  }
};
$("ai-review").onclick = async () => {
  const key = $("ai-key").value.trim();
  if (!key) { aiNote("Add your Groq key below first. It is free.", true); $("ai-key").focus(); return; }
  $("ai-review").disabled = true; aiNote("Reading your portfolio…");
  try {
    const { good, fix } = await review(key, read());
    if (!good.length && !fix.length) throw new Error("The review came back empty. Please try again.");
    $("ai-log").prepend(h("li", { className: "review" }, h("b", { textContent: "Review of your portfolio" }),
      ...good.map((g) => h("p", { textContent: `Works: ${g}` })), h("ol", {}, ...fix.map((f) => h("li", { textContent: f })))));
    aiNote("The review is below. You can ask the AI to make any of these changes.");
  } catch (err) {
    aiNote(err.message || "Something went wrong.", true);
  }
  $("ai-review").disabled = false;
};
$("ai-undo").onclick = () => { if (before) { fill(before); changed(); before = null; $("ai-undo").hidden = true; aiNote("Put back."); } };

// ---------- wiring ----------
const STEPS = [...$("tabs").children].map((b) => b.dataset.tab);
function tab(name) {
  if (!STEPS.includes(name)) return;
  for (const b of $("tabs").children) { const sel = b.dataset.tab === name; b.setAttribute("aria-selected", sel); if (sel) b.scrollIntoView({ block: "nearest", inline: "nearest" }); }
  for (const p of $("panels").children) p.hidden = p.dataset.panel !== name;
  $("panels").scrollTop = 0;
  if (document.body.classList.contains("viewing")) $("toggle").click();     // on a phone: back from the preview to the controls
}
for (const b of $("tabs").children) b.onclick = () => tab(b.dataset.tab);
for (const b of document.querySelectorAll("[data-go]")) b.onclick = () => tab(b.dataset.go);
// The ways to start, from the first panel or from a link such as /build?start=ai
function start(way) {
  if (way === "ai") { tab("ai"); $("ai-text").focus({ preventScroll: true }); }
  else if (way === "github") { tab("content"); $("gh-user").scrollIntoView({ block: "center" }); $("gh-user").focus({ preventScroll: true }); }
  else if (way === "look") tab("style");
  else if (way === "form") { tab("content"); if (matchMedia("(min-width:900px)").matches) form.elements.name.select(); }
}
for (const b of document.querySelectorAll("[data-way]")) b.onclick = () => start(b.dataset.way);
// Shortcuts to the parts of the long content form.
$("jump").append(...[...form.querySelectorAll("fieldset[data-name]")].map((f) => h("button", { type: "button", textContent: f.dataset.name, onclick: () => f.scrollIntoView({ block: "start" }) })));

form.addEventListener("input", changed);
$("ai").addEventListener("input", (e) => e.stopPropagation());
form.addEventListener("submit", (e) => e.preventDefault());
for (const b of document.querySelectorAll("[data-add]")) b.onclick = () => { addItem(b.dataset.add); changed(); };
$("example").onclick = () => { fill(EXAMPLE); changed(); note("Example loaded. Replace it with your own details."); };
$("reset").onclick = () => { if (confirm("Clear everything?")) { fill(EMPTY); changed(); note("Cleared. Start with your name."); start("form"); } };
$("toggle").onclick = () => { $("toggle").textContent = document.body.classList.toggle("viewing") ? "Edit" : "Preview"; };

// The preview: as a wide screen or as a phone, played again from the top, or opened on its own.
// The page lays itself out for the width it is given when it is drawn, so it is drawn again after a switch.
function device(kind) {
  $("device").classList.toggle("phone", kind === "phone");
  $("dev-desktop").setAttribute("aria-pressed", kind !== "phone"); $("dev-phone").setAttribute("aria-pressed", kind === "phone");
  setTimeout(send, 60);
}
$("dev-desktop").onclick = () => device("desktop");
$("dev-phone").onclick = () => device("phone");
$("replay").onclick = () => send();
$("open").onclick = async () => {
  const win = window.open("", "_blank");
  if (!win) return note("The browser blocked the new tab. Allow pop-ups for this site and try again.", true);
  win.location.href = longUrl(await encode(read()));
};

let saved = null;
try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
fill(saved?.name ? saved : EXAMPLE);
savedNote(saved?.name ? "Saved in this browser" : "Example loaded");
// A link from the landing page can choose where to begin (?start=ai) or which look to begin with (?look=Brutal).
const query = new URLSearchParams(location.search), look = query.get("look"), way = query.get("start");
tab(saved?.name ? "content" : "start");
if (look && VIBES[look]) { applyVibe(look); tab("style"); note(`The ${look} look is on. Change anything you like.`); }
if (way) start(way);
if (look || way) { query.delete("look"); query.delete("start"); history.replaceState(null, "", location.pathname + (query.size ? `?${query}` : "") + location.hash); }
