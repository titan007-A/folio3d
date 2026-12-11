// Runtime for a generated portfolio. It turns one plain data object into a page:
// content, theme variables, a three.js scene, entrances, cursor and click effects.
// The builder preview, the share link (p.html) and the exported file all run this file.
import * as THREE from "three";

// Google Fonts, with the weights each one really ships (asking for a missing weight fails the whole request).
export const DISPLAY_FONTS = {
  "Syne": [600, 800], "Space Grotesk": [500, 700], "Unbounded": [500, 800], "Bricolage Grotesque": [500, 800], "Outfit": [500, 800],
  "Sora": [500, 800], "Poppins": [500, 800], "Big Shoulders Display": [600, 900], "Anton": [400], "Bebas Neue": [400], "Archivo Black": [400],
  "Dela Gothic One": [400], "Fraunces": [500, 800], "Playfair Display": [500, 800], "Cormorant Garamond": [500, 700], "DM Serif Display": [400],
  "Instrument Serif": [400], "Abril Fatface": [400], "Bungee": [400], "Righteous": [400], "Rubik Mono One": [400], "Monoton": [400],
  "Pacifico": [400], "Caveat": [500, 700], "Permanent Marker": [400], "Press Start 2P": [400], "JetBrains Mono": [500, 800], "Space Mono": [400, 700],
};
export const BODY_FONTS = ["DM Sans", "Inter", "Manrope", "Outfit", "Plus Jakarta Sans", "Work Sans", "IBM Plex Sans", "Nunito", "Space Grotesk", "Lora", "Source Serif 4", "JetBrains Mono", "Space Mono"];
export const OPTIONS = {
  buttons: ["pill", "soft", "square"], btnStyle: ["plain", "brutal", "gradient", "glow", "underline"],
  cards: ["glass", "solid", "outline", "brutal", "color"], hover: ["lift", "glow", "pop", "shine", "wobble", "none"],
  entrance: ["fade-up", "fade-left", "fade-right", "zoom", "flip", "spin", "blur", "clip", "bounce", "mix", "none"],
  hero: ["left", "center", "split", "giant"], headfx: ["rise", "drop", "type", "flow", "outline", "stardust", "gravity", "none"],
  backdrop: ["none", "gradient", "mesh", "grid", "dots", "stripes", "nebula"], nav: ["glass", "float", "plain", "none"],
  scene: ["shapes", "object", "blob", "rings", "particles", "waves", "stars", "galaxy", "black-hole", "none"],
  shape: ["mix", "ico", "box", "torus", "knot", "sphere", "cone", "capsule", "octa"], material: ["flat", "shiny", "toon", "glass", "wire"],
  scenePos: ["center", "right", "left"], cursor: ["default", "ring", "dot", "blob", "emoji", "comet"], click: ["confetti", "ripple", "emoji", "sparks", "nova", "implode", "none"],
  work: ["grid", "scroller", "rows"], layout: ["portfolio", "link-in-bio"],
};
export const SECTIONS = ["marquee", "about", "stats", "work", "experience", "education", "achievements", "contact"];
// Where the "Made with Folio3D" link points. Absolute, because a downloaded portfolio is hosted elsewhere.
export const HOME = "https://folio3d-three.vercel.app/";
export const DEFAULT_THEME = {
  bg: "#fff4e0", ink: "#1b1035", accent: "#ff4d2e", accent2: "#7b2ff7",
  display: "Syne", customDisplay: "", body: "DM Sans", heavy: true, upper: false, tracking: -3, scale: 100,
  radius: 22, buttons: "pill", btnStyle: "plain", cards: "glass", hover: "lift", tilt: true, magnetic: true,
  entrance: "fade-up", speed: 60, hero: "left", headfx: "rise", backdrop: "mesh", nav: "glass", progress: true,
  scene: "shapes", shape: "mix", material: "flat", density: 40, sceneSpeed: 100, scenePos: "center", sceneMouse: true,
  cursor: "ring", emoji: "✨", click: "confetti", work: "grid", marqueeTilt: -2, order: SECTIONS, hide: [], badge: true,
  playName: false, card: false,          // optional extras: a name visitors can throw around, and a card they can turn over and save
};

// ---------- reading the data safely ----------
// Whatever a visitor typed is only ever set as text, links are limited to web and mail
// addresses, and every theme value is checked against a list or a range.
const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(v || "") ? v : d);
const pick = (v, key) => (OPTIONS[key].includes(v) ? v : DEFAULT_THEME[key]);
const num = (v, lo, hi, d) => (Number.isFinite(+v) && v !== "" && v != null ? Math.min(hi, Math.max(lo, +v)) : d);
const fontName = (v) => (/^[A-Za-z0-9 ]{2,40}$/.test((v || "").trim()) ? v.trim() : "");
export function cleanTheme(t = {}) {
  const d = DEFAULT_THEME, out = {};
  for (const k of ["bg", "ink", "accent", "accent2"]) out[k] = hex(t[k], d[k]);
  for (const k of Object.keys(OPTIONS)) out[k] = pick(t[k], k);
  for (const k of ["heavy", "upper", "tilt", "magnetic", "progress", "sceneMouse", "badge", "playName", "card"]) out[k] = typeof t[k] === "boolean" ? t[k] : d[k];
  out.display = DISPLAY_FONTS[t.display] ? t.display : d.display;
  out.customDisplay = fontName(t.customDisplay);
  out.body = BODY_FONTS.includes(t.body) ? t.body : d.body;
  out.tracking = num(t.tracking, -8, 20, d.tracking); out.scale = num(t.scale, 75, 135, d.scale); out.radius = num(t.radius, 0, 44, d.radius);
  out.speed = num(t.speed, 0, 100, d.speed); out.density = num(t.density, 5, 100, d.density); out.sceneSpeed = num(t.sceneSpeed, 0, 300, d.sceneSpeed);
  out.marqueeTilt = num(t.marqueeTilt, -6, 6, d.marqueeTilt);
  out.emoji = Array.from(String(t.emoji || d.emoji)).slice(0, 4).join("");
  const order = Array.isArray(t.order) ? [...new Set(t.order.filter((s) => SECTIONS.includes(s)))] : [];
  // A section added in a later version goes to its usual place (after the one before it), not after Contact.
  SECTIONS.forEach((s, i) => {
    if (order.includes(s)) return;
    const prev = SECTIONS.slice(0, i).reverse().find((p) => order.includes(p));
    order.splice(prev ? order.indexOf(prev) + 1 : 0, 0, s);
  });
  out.order = order;
  out.hide = Array.isArray(t.hide) ? t.hide.filter((s) => SECTIONS.includes(s)) : [];
  return out;
}
export function safeUrl(url) {
  url = String(url || "").trim();
  if (!url) return "";
  if (/^mailto:[^\s]+@[^\s]+$/i.test(url)) return url;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url)) return `mailto:${url}`;
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try { const u = new URL(url); return u.protocol === "http:" || u.protocol === "https:" ? u.href : ""; } catch { return ""; }
}
const list = (v) => (Array.isArray(v) ? v : String(v || "").split(",")).map((s) => String(s).trim()).filter(Boolean);
// Black or white, whichever reads better on the given colour.
export function onColor(c) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? "#14110f" : "#ffffff";
}
function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === "" || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else node.setAttribute(k, v);
  }
  node.append(...kids.flat().filter(Boolean));
  return node;
}

// ---------- the page ----------
function heading(text, fx) {
  const h1 = el("h1", { class: fx === "none" ? "" : `fx-${fx}`, "aria-label": text });
  let i = 0;
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const w = el("span", { class: "w", "aria-hidden": "true" });
    for (const ch of Array.from(word)) { const l = el("span", { class: "l", text: ch }); l.style.setProperty("--i", i++); w.append(l); }
    h1.append(w, " ");
  }
  return h1;
}

function buildPage(d, t, root) {
  const mail = safeUrl(d.email);
  const links = (d.links || []).map((l) => ({ label: l.label, url: safeUrl(l.url) })).filter((l) => l.label && l.url);
  const projects = (d.projects || []).filter((p) => p.title);
  const jobs = (d.experience || []).filter((j) => j.title);
  const stats = (d.stats || []).filter((s) => s.value);
  const schools = (d.education || []).filter((e) => e.degree || e.school);
  const wins = (d.achievements || []).filter((a) => a.title);
  const skills = list(d.skills), words = list(d.marquee);
  const first = (d.name || "").trim().split(/\s+/)[0] || "me";
  let n = 0;
  const anim = (node, delay = 0) => {
    if (t.entrance === "none") return node;
    const kinds = OPTIONS.entrance.slice(0, 9);
    node.dataset.a = t.entrance === "mix" ? kinds[n++ % kinds.length] : t.entrance;
    node.style.setProperty("--d", delay);
    return node;
  };

  if (t.layout === "link-in-bio") return buildBio(d, t, root, { mail, links, projects, anim });

  const has = { marquee: words.length, about: d.about || skills.length, stats: stats.length, work: projects.length, experience: jobs.length,
    education: schools.length, achievements: wins.length, contact: true };
  const shown = t.order.filter((s) => has[s] && !t.hide.includes(s));
  const labels = { about: "About", work: "Work", experience: "Experience", education: "Education" };

  if (t.nav !== "none") {
    root.append(el("nav", { class: `top ${t.nav}` }, el("b", { text: d.name || "Your name" }),
      el("div", {}, shown.filter((s) => labels[s]).map((s) => el("a", { href: `#${s}`, text: labels[s] })),
        shown.includes("contact") && el("a", { href: "#contact", class: "cta", text: "Contact" }))));
  }
  root.append(el("section", { class: `hero ${t.hero}` }, el("div", { class: "wrap" }, el("div", { class: "inner" },
    el("p", { class: "kicker", text: [d.role, d.location].filter(Boolean).join("  ·  ") }),
    heading(d.name || "Your name", t.headfx),
    el("p", { class: "tagline", text: d.tagline }),
    el("div", { class: "btns" }, shown.includes("work") && el("a", { class: "btn solid", href: "#work", text: "See my work" }),
      shown.includes("contact") && el("a", { class: "btn", href: "#contact", text: "Get in touch" }))))));

  const make = {
    marquee: () => {
      const run = () => words.map((w) => el("span", { text: w }));
      return el("div", { class: "marquee", "aria-hidden": "true" }, el("div", {}, run(), run(), run(), run()));
    },
    about: () => el("section", { id: "about" }, el("div", { class: "wrap" },
      anim(el("h2", {}, "About ", el("span", { text: first }))),
      el("div", { class: "about" }, anim(el("div", {}, el("p", { text: d.about }))),
        skills.length && anim(el("div", { class: "panel" }, el("h3", { text: "Works with" }), el("ul", { class: "chips" }, skills.map((s) => el("li", { text: s })))), 1)))),
    stats: () => el("section", {}, el("div", { class: "wrap stats" },
      stats.map((s, i) => anim(el("div", { class: "stat" }, el("b", { text: s.value, "data-count": "1" }), el("span", { text: s.label })), i)))),
    work: () => {
      const cards = projects.map((p, i) => {
        const url = safeUrl(p.url), img = safeUrl(p.image);
        if (t.work === "rows") {
          return anim(el(url ? "a" : "div", { class: "row", href: url, target: url && "_blank", rel: url && "noopener" },
            el("span", { class: "n", text: String(i + 1).padStart(2, "0") }), el("div", {}, el("h3", { text: p.title }), el("p", { text: p.desc })), el("span", { class: "arrow", text: "→" })), i % 4);
        }
        return anim(el(url ? "a" : "div", { class: "card", href: url, target: url && "_blank", rel: url && "noopener" },
          el("div", { class: "pic" }, img ? el("img", { src: img, alt: "", loading: "lazy" }) : el("span", { text: Array.from(p.title.trim())[0].toUpperCase() })),
          el("div", { class: "txt" }, el("h3", { text: p.title }), el("p", { text: p.desc }), el("ul", { class: "chips" }, list(p.tags).map((x) => el("li", { text: x }))),
            url && el("span", { class: "go", text: "Open project →" }))), i % 3);
      });
      return el("section", { id: "work" }, el("div", { class: "wrap" }, anim(el("h2", {}, "Selected ", el("span", { text: "work" }))),
        el("div", { class: t.work === "rows" ? "rows" : t.work === "scroller" ? "scroller" : "grid" }, cards)));
    },
    experience: () => el("section", { id: "experience" }, el("div", { class: "wrap" }, anim(el("h2", {}, "Where I've ", el("span", { text: "been" }))),
      el("ul", { class: "tl" }, jobs.map((j, i) => anim(el("li", {}, el("small", { text: j.when }), el("h3", { text: [j.title, j.place].filter(Boolean).join(" · ") }), el("p", { text: j.desc })), i % 4))))),
    education: () => el("section", { id: "education" }, el("div", { class: "wrap" }, anim(el("h2", {}, "Where I ", el("span", { text: "studied" }))),
      el("ul", { class: "tl" }, schools.map((e, i) => anim(el("li", {}, el("small", { text: e.when }), el("h3", { text: [e.degree, e.school].filter(Boolean).join(" · ") }), el("p", { text: e.desc })), i % 4))))),
    achievements: () => el("section", { id: "achievements" }, el("div", { class: "wrap" }, anim(el("h2", {}, "Things I'm ", el("span", { text: "proud of" }))),
      el("div", { class: "wins" }, wins.map((a, i) => anim(el("div", { class: "panel win" }, el("small", { text: a.when }), el("h3", { text: a.title }), el("p", { text: a.desc })), i % 3))))),
    contact: () => el("section", { id: "contact", class: "contact" }, el("div", { class: "wrap" },
      anim(el("p", { class: "kicker", text: "Contact" })), anim(el("h2", {}, "Let's ", el("span", { text: "talk." }))),
      anim(el("div", { class: "btns" }, mail && el("a", { class: "btn solid", href: mail, text: mail.replace(/^mailto:/i, "") }),
        links.map((l) => el("a", { class: "btn", href: l.url, target: "_blank", rel: "noopener", text: l.label }))), 1))),
  };
  for (const s of shown) {
    if (s === "contact" && t.card) root.append(pocketCard(d, { mail, links, anim }));
    const node = make[s]();
    if (s === "marquee") node.style.setProperty("--tilt", `${t.marqueeTilt}deg`);
    root.append(node);
  }
  if (t.card && !shown.includes("contact")) root.append(pocketCard(d, { mail, links, anim }));
  root.append(el("footer", {}, `© ${new Date().getFullYear()} ${d.name || ""}`,
    t.badge && el("span", {}, "  ·  ", el("a", { href: `${HOME}?ref=badge`, target: "_blank", rel: "noopener", text: "Made with Folio3D" }))));
}

// One short page of big link buttons, for an Instagram or YouTube bio. Same theme, scene and effects.
function buildBio(d, t, root, { mail, links, projects, anim }) {
  const initials = (d.name || "").trim().split(/\s+/).slice(0, 2).map((w) => Array.from(w)[0] || "").join("").toUpperCase() || "✦";
  const buttons = [
    ...links.map((l) => el("a", { class: "btn bio-link", href: l.url, target: "_blank", rel: "noopener", text: l.label })),
    ...projects.map((p) => ({ p, url: safeUrl(p.url) })).filter((x) => x.url).map(({ p, url }) =>
      el("a", { class: "btn bio-link", href: url, target: "_blank", rel: "noopener" }, el("span", { text: p.title }), p.desc && el("small", { text: p.desc }))),
    mail && el("a", { class: "btn bio-link", href: mail, text: `Email ${mail.replace(/^mailto:/i, "")}` }),
  ].filter(Boolean);
  if (buttons[0]) buttons[0].classList.add("solid");
  root.append(el("section", { class: "bio" }, el("div", { class: "bio-in" },
    el("div", { class: "avatar", "aria-hidden": "true", text: initials }),
    heading(d.name || "Your name", t.headfx),
    el("p", { class: "kicker", text: [d.role, d.location].filter(Boolean).join("  ·  ") }),
    el("p", { class: "tagline", text: d.tagline }),
    el("div", { class: "bio-links" }, buttons.map((b, i) => anim(b, i % 4))))));
  if (t.card) root.append(pocketCard(d, { mail, links, anim }));
  root.append(el("footer", {}, `© ${new Date().getFullYear()} ${d.name || ""}`,
    t.badge && el("span", {}, "  ·  ", el("a", { href: `${HOME}?ref=badge`, target: "_blank", rel: "noopener", text: "Made with Folio3D" }))));
}

// ---------- three.js scenes ----------
const GEO = {
  ico: () => new THREE.IcosahedronGeometry(1, 0), box: () => new THREE.BoxGeometry(1.3, 1.3, 1.3), torus: () => new THREE.TorusGeometry(0.8, 0.32, 14, 40),
  knot: () => new THREE.TorusKnotGeometry(0.7, 0.24, 100, 14), sphere: () => new THREE.SphereGeometry(1, 30, 20), cone: () => new THREE.ConeGeometry(0.9, 1.6, 5),
  capsule: () => new THREE.CapsuleGeometry(0.5, 1, 6, 16), octa: () => new THREE.OctahedronGeometry(1, 0),
};
function material(kind, color) {
  if (kind === "wire") return new THREE.MeshBasicMaterial({ color, wireframe: true });
  if (kind === "toon") return new THREE.MeshToonMaterial({ color });
  if (kind === "shiny") return new THREE.MeshPhongMaterial({ color, shininess: 140, specular: 0xffffff });
  if (kind === "glass") return new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide });
  return new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.5, metalness: 0.1 });
}
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- space scenes: a spiral galaxy and a black hole ----------
// Both run on the graphics card: every point keeps the numbers it was born with and the shader works out
// where it is at a given moment, so tens of thousands of points cost the page almost nothing.
const srgb = (hex) => { const o = { r: 0, g: 0, b: 0 }; new THREE.Color(hex).getRGB(o, THREE.SRGBColorSpace); return new THREE.Vector3(o.r, o.g, o.b); };
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;   // -1..1, mostly near 0
const sstep = (e0, e1, x) => { const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
// a value that moves smoothly between [scroll, value] keys
const keyed = (s, keys) => {
  for (let i = 1; i < keys.length; i++) if (s <= keys[i][0]) { const [s0, v0] = keys[i - 1], [s1, v1] = keys[i]; return v0 + (v1 - v0) * sstep(s0, s1, s); }
  return keys[keys.length - 1][1];
};
// The canvas is see-through, so each colour it holds must not be brighter than its own opacity (the browser
// mixes it with the page that way). glow() keeps to that: its opacity is its brightest channel, and both add up.
const blend = (src, dst) => ({ blending: THREE.CustomBlending, blendSrc: src, blendDst: dst, blendSrcAlpha: src, blendDstAlpha: dst });
const glowMat = (vertexShader, fragmentShader, uniforms) => new THREE.ShaderMaterial({
  uniforms, vertexShader, transparent: true, depthWrite: false, ...blend(THREE.OneFactor, THREE.OneFactor),
  fragmentShader: `vec4 glow(vec3 c) { c = clamp(c, 0., 1.); return vec4(c, max(max(c.r, c.g), c.b)); }\n${fragmentShader}`,
});
// dust takes light away from what is already drawn
const shadeMat = (vertexShader, fragmentShader, uniforms) => new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, ...blend(THREE.ZeroFactor, THREE.OneMinusSrcAlphaFactor) });
const pointsOf = (n, attrs, mat, order = 0) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(attrs.position || new Float32Array(n * 3), 3));
  for (const [k, v] of Object.entries(attrs)) if (k !== "position") geo.setAttribute(k, new THREE.BufferAttribute(v, v.length / n));
  const p = new THREE.Points(geo, mat); p.frustumCulled = false; p.renderOrder = order; return p;
};
const NOISE = `float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
float noise3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1., 0., 0.)), f.x), mix(hash3(i + vec3(0., 1., 0.)), hash3(i + vec3(1., 1., 0.)), f.x), f.y),
             mix(mix(hash3(i + vec3(0., 0., 1.)), hash3(i + vec3(1., 0., 1.)), f.x), mix(hash3(i + vec3(0., 1., 1.)), hash3(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
float fbm3(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise3(p); p = p * 2.02 + 11.3; a *= .5; } return s; }`;
// a soft round dot, shared by the point clouds
const DOT_FS = `varying vec3 vColor; varying float vAlpha;
void main() { vec2 q = gl_PointCoord - .5; float d = dot(q, q) * 4.; if (d > 1.) discard; float a = 1. - d; a = a * a * a * vAlpha; gl_FragColor = glow(vColor * a); }`;
// a square that always faces the camera; vP runs from -1 to 1 across it, uSize is its half-width in scene units
const BILLBOARD_VS = `uniform float uSize; varying vec2 vP; varying vec3 vWorld;
void main() {
  vP = position.xy; vec4 c = modelMatrix * vec4(0., 0., 0., 1.);
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vWorld = c.xyz + (right * position.x + up * position.y) * uSize;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.);
}`;
const billboard = (fs, uniforms, order = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMat(BILLBOARD_VS, fs, uniforms)); m.frustumCulled = false; m.renderOrder = order; return m; };
// a bright star with four diffraction spikes, the way a telescope photographs it
const SPIKE = `float spikes(vec2 p) { float r2 = dot(p, p);
  return exp(-r2 * 140.) * 1.6 + exp(-r2 * 16.) * .22 + (exp(-abs(p.y) * 95.) * exp(-abs(p.x) * 3.) + exp(-abs(p.x) * 95.) * exp(-abs(p.y) * 3.)) * .75; }`;
// the page's camera, rebuilt from the pointer the same way startScene places it
const pageCamera = () => {
  const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  return (pointer) => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.position.set(pointer.x * 2.4, -pointer.y * 1.6, 14); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); return cam; };
};
// faint far stars that twinkle
function farStars(n, spread, uTime, px) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos.set([rnd(-spread, spread), rnd(-spread * 0.6, spread * 0.6), rnd(-90, -30)], i * 3); seed[i] = Math.random(); }
  return pointsOf(n, { position: pos, aSeed: seed }, glowMat(`attribute float aSeed; uniform float uTime, uPx; varying vec3 vColor; varying float vAlpha;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
  vColor = mix(vec3(.75, .82, 1.), vec3(1., .9, .8), aSeed); vAlpha = (.3 + .7 * aSeed) * (.55 + .45 * sin(uTime * (1. + aSeed * 3.) + aSeed * 60.));
  gl_PointSize = uPx * (1.1 + aSeed * 1.9) * (70. / -mv.z); }`, DOT_FS, { uTime, uPx: { value: px } }));
}

// ===== Galaxy =====
// Density-wave model: a star at distance a goes round an ellipse whose tilt grows with a. Neighbouring
// ellipses crowd together into two arms, so the arms keep their shape while every star keeps moving
// (stars near the core lap in seconds, the edge in two minutes). Dust lanes and pink star-forming knots sit
// in the arms themselves. On load the galaxy gathers out of a swirl of dust and the core lights up; scrolling
// flies the camera over it, face-on, then through its plane, where it is seen edge-on behind its dust.
function galaxyScene(t, wide, side) {
  const group = new THREE.Group(), disc = new THREE.Group(), spin = new THREE.Group(), px = Math.min(devicePixelRatio, wide ? 2 : 1.5);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hot = srgb("#fff4e4"), warm = srgb("#ffc98f"), c1 = srgb(t.accent), c2 = srgb(t.accent2);
  const R = 9.5, TWIST = 0.55;
  const U = { uTime: { value: 0 }, uForm: { value: calm ? 1 : 0 }, uBoom: { value: 0 }, uPull: { value: new THREE.Vector2(99, 99) }, uPullK: { value: 0 }, uPx: { value: px }, uDim: { value: 1 } };
  // je, jt: each star's own small change to the shape and tilt of its ellipse, which gives the arms their width
  const ORBIT = `vec3 orbit(float a, float phi, float y, float je, float jt) {
  float x = a / ${R.toFixed(1)}, e = 1. - .45 * smoothstep(0., .18, x) * (1. - smoothstep(.92, 1.08, x)) + je, th = a * ${TWIST} + jt;
  vec2 q = vec2(cos(phi) * a, sin(phi) * a * e);
  return vec3(q.x * cos(th) - q.y * sin(th), y, q.x * sin(th) + q.y * cos(th)); }`;
  const orbit = (a, phi, je = 0, jt = 0) => {
    const x = a / R, e = 1 - 0.45 * sstep(0, 0.18, x) * (1 - sstep(0.92, 1.08, x)) + je, th = a * TWIST + jt, qx = Math.cos(phi) * a, qy = Math.sin(phi) * a * e;
    return [qx * Math.cos(th) - qy * Math.sin(th), qx * Math.sin(th) + qy * Math.cos(th)];
  };

  // the stars: a bulge of old yellow stars, a disc that thins out, young blue stars in the arms
  const n = Math.round(t.density * (wide ? 260 : 100)), hR = 3.2, cut = 1 - Math.exp(-R / hR);
  const JE = new Float32Array(n), JT = new Float32Array(n), A = new Float32Array(n), P = new Float32Array(n), Y = new Float32Array(n), S = new Float32Array(n), D = new Float32Array(n), col = new Float32Array(n * 3);
  const mixc = (a, b, k) => [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k];
  for (let i = 0; i < n; i++) {
    const bulge = Math.random() < 0.22;
    A[i] = Math.min(R, bulge ? Math.abs(gauss()) * 1.7 + 0.05 : -Math.log(1 - Math.random() * cut) * hR + 0.25);
    P[i] = rnd(0, Math.PI * 2); JE[i] = gauss() * 0.04; JT[i] = gauss() * 0.2;
    Y[i] = gauss() * (bulge ? 0.8 * Math.exp(-A[i] / 1.6) + 0.08 : 0.1 + 0.1 * (A[i] / R));
    S[i] = (Math.random() < 0.035 ? rnd(1.7, 2.9) : rnd(0.45, 1.05)) * (bulge ? 0.85 : 1);
    D[i] = (A[i] / R) * 0.42 + rnd(0, 0.13);
    const k = Math.random();
    col.set(bulge || A[i] < 1.8 ? mixc(warm, hot, rnd(0, 0.7)) : k < 0.45 ? mixc(hot, c2, rnd(0, 0.35)) : k < 0.8 ? mixc(hot, c2, rnd(0.45, 0.85)) : mixc(warm, hot, rnd(0, 0.5)), i * 3);
  }
  const stars = pointsOf(n, { aA: A, aP: P, aY: Y, aS: S, aD: D, aC: col, aJE: JE, aJT: JT }, glowMat(`${ORBIT}
attribute float aA, aP, aY, aS, aD, aJE, aJT; attribute vec3 aC;
uniform float uTime, uForm, uBoom, uPullK, uPx, uDim; uniform vec2 uPull; varying vec3 vColor; varying float vAlpha;
void main() {
  float f = smoothstep(aD, aD + .45, uForm), g = 1. - f;            // g: still part of the swirl it formed from
  vec3 p = orbit(aA * (1. + g * 1.7), aP + uTime * .55 / (.6 + aA) - g * 3.4, aY * (1. + g * 7.), aJE, aJT);
  p.xz *= 1. + uBoom * (.2 + .7 / (1. + aA));                          // a click shakes the disc outwards
  vec2 d = uPull - p.xz; float k = uPullK * exp(-dot(d, d) * .3); p.xz += d * k * .5;   // stars fall towards the pointer
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  vColor = aC * (1. + k * 1.4 + uBoom) * uDim;
  vAlpha = (.75 + .25 * sin(uTime * 2.2 + aP * 37.)) * (.12 + .88 * f);
  gl_PointSize = min(aS * uPx * (1. + k) * (64. / -mv.z), 24. * uPx);
}`, DOT_FS, { ...U, uPx: U.uPx }), 3);

  // where the arms are: the stars' own crowding, counted on a polar grid and smoothed
  const NR = 48, NA = 128, grid = new Float32Array(NR * NA);
  const cell = (x, z) => { const r = Math.hypot(x, z), ia = Math.floor(((Math.atan2(z, x) / (Math.PI * 2)) + 0.5) * NA) % NA, ir = Math.floor((r / R) * NR); return ir < NR ? ir * NA + ia : -1; };
  for (let i = 0; i < n; i++) { const [x, z] = orbit(A[i], P[i], JE[i], JT[i]); const c = cell(x, z); if (c >= 0) grid[c]++; }
  for (let pass = 0; pass < 3; pass++) {
    const src = grid.slice();
    for (let r = 0; r < NR; r++) for (let a = 0; a < NA; a++) {
      let s = 0, w = 0;
      for (let dr = -1; dr <= 1; dr++) for (let da = -2; da <= 2; da++) { const rr = r + dr; if (rr < 0 || rr >= NR) continue; s += src[rr * NA + ((a + da + NA) % NA)]; w++; }
      grid[r * NA + a] = s / w;
    }
  }
  for (let r = 0; r < NR; r++) { let m = 0; for (let a = 0; a < NA; a++) m += grid[r * NA + a]; m = m / NA || 1; for (let a = 0; a < NA; a++) grid[r * NA + a] /= m; }
  const armAt = (x, z) => { const c = cell(x, z); return c < 0 ? 0 : grid[c]; };
  const pixels = new Uint8Array(NR * NA * 4);
  for (let i = 0; i < NR * NA; i++) pixels.fill(Math.min(255, Math.round((grid[i] / 3) * 255)), i * 4, i * 4 + 4);
  const armMap = new THREE.DataTexture(pixels, NA, NR); armMap.wrapS = THREE.RepeatWrapping; armMap.magFilter = armMap.minFilter = THREE.LinearFilter; armMap.needsUpdate = true;
  // pick places in the arms, the crowded parts more often
  const inArms = (count, lo, hi, power) => {
    const out = [];
    for (let tries = 0; out.length < count && tries < count * 400; tries++) {
      const i = Math.floor(Math.random() * n); if (A[i] < lo || A[i] > hi) continue;
      const [x, z] = orbit(A[i], P[i], JE[i], JT[i]); if (Math.random() < Math.pow(Math.min(1, armAt(x, z) / 2.6), power)) out.push([x, z, A[i]]);
    }
    return out;
  };

  // glowing gas in the disc: brighter in the arms, clumpy, warm near the core and bluer outside
  const gasGeo = new THREE.PlaneGeometry(22, 22); gasGeo.rotateX(-Math.PI / 2);
  const gas = new THREE.Mesh(gasGeo, glowMat(`varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`, `${NOISE}
uniform sampler2D uMap; uniform float uTime, uForm, uDim; uniform vec3 uWarm, uC1, uC2; varying vec2 vP;
void main() {
  float r = length(vP); if (r > 10.8) discard;
  float arm = texture2D(uMap, vec2(atan(vP.y, vP.x) / 6.2831853 + .5, r / ${R.toFixed(1)})).r * 3.;
  float clump = .45 + fbm(vP * .85 + uTime * .015) * 1.1;
  vec3 c = mix(uWarm, uC2, smoothstep(1.2, 7., r)); c = mix(c, uC1, smoothstep(1.5, 2.8, arm) * .35);
  float b = exp(-r / 2.7) * (.2 + .55 * arm) * clump * .42 * smoothstep(10.8, 7.5, r) * smoothstep(.35, .95, uForm) * uDim;
  gl_FragColor = glow(c * b);
}`, { uMap: { value: armMap }, uTime: U.uTime, uForm: U.uForm, uDim: U.uDim, uWarm: { value: warm }, uC1: { value: c1 }, uC2: { value: c2 } }));
  gas.material.side = THREE.DoubleSide; gas.frustumCulled = false; gas.renderOrder = 1;

  // young blue stars, born in the arms and short-lived, so they stay with the arms as the pattern turns
  const young = inArms(Math.round(n * 0.3), 1.6, 9.2, 2), ny = young.length, ypos = new Float32Array(ny * 3), yseed = new Float32Array(ny);
  young.forEach(([x, z], i) => { ypos.set([x + gauss() * 0.16, gauss() * 0.07, z + gauss() * 0.16], i * 3); yseed[i] = Math.random(); });
  const blue = pointsOf(ny, { position: ypos, aSeed: yseed }, glowMat(`attribute float aSeed; uniform float uTime, uForm, uPx, uDim; uniform vec3 uC2, uHot;
varying vec3 vColor; varying float vAlpha;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
  vColor = mix(uHot, uC2, .35 + aSeed * .55) * 1.15 * uDim; vAlpha = (.7 + .3 * sin(uTime * 3. + aSeed * 70.)) * smoothstep(.55, 1., uForm);
  gl_PointSize = min(uPx * (.6 + aSeed * aSeed * 1.8) * (64. / -mv.z), 18. * uPx); }`, DOT_FS, { uTime: U.uTime, uForm: U.uForm, uPx: U.uPx, uDim: U.uDim, uC2: { value: c2 }, uHot: { value: hot } }), 3);

  // star-forming knots: pink clouds in the arms, slowly breathing
  const knots = inArms(wide ? 190 : 80, 2.2, 9, 3), nk = knots.length, kpos = new Float32Array(nk * 3), kseed = new Float32Array(nk);
  knots.forEach(([x, z], i) => { kpos.set([x + gauss() * 0.12, gauss() * 0.06, z + gauss() * 0.12], i * 3); kseed[i] = Math.random(); });
  const hii = pointsOf(nk, { position: kpos, aSeed: kseed }, glowMat(`attribute float aSeed; uniform float uTime, uForm, uPx, uDim; uniform vec3 uC1, uHot;
varying vec3 vColor; varying float vAlpha;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
  vColor = mix(uC1, uHot, aSeed * .35) * uDim; vAlpha = (.45 + .3 * sin(uTime * .6 + aSeed * 30.)) * smoothstep(.6, 1., uForm);
  gl_PointSize = min(uPx * (3. + aSeed * 5.) * (64. / -mv.z), 50. * uPx); }`, DOT_FS, { uTime: U.uTime, uForm: U.uForm, uPx: U.uPx, uDim: U.uDim, uC1: { value: c1 }, uHot: { value: hot } }), 4);

  // dust lanes: dark clouds along the inner edge of each arm, hiding the light behind them
  const dust = inArms(wide ? 950 : 400, 2, 9.2, 2), nd = dust.length, dpos = new Float32Array(nd * 3), dseed = new Float32Array(nd);
  dust.forEach(([x, z, a], i) => {
    const r = Math.hypot(x, z) * 0.97, ang = Math.atan2(z, x) + 0.13 + gauss() * 0.03;
    dpos.set([Math.cos(ang) * r, gauss() * 0.05, Math.sin(ang) * r], i * 3); dseed[i] = Math.random();
  });
  const lanes = pointsOf(nd, { position: dpos, aSeed: dseed }, shadeMat(`attribute float aSeed; uniform float uForm, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
  vA = (.14 + .22 * aSeed) * smoothstep(.5, 1., uForm); gl_PointSize = min(uPx * (3. + aSeed * 5.) * (64. / -mv.z), 60. * uPx); }`,
  `varying float vA; void main() { vec2 q = gl_PointCoord - .5; float d = dot(q, q) * 4.; if (d > 1.) discard; float a = 1. - d; gl_FragColor = vec4(0., 0., 0., a * a * vA); }`,
  { uForm: U.uForm, uPx: U.uPx }), 5);

  // the bulge: a warm glow that lights up at the end of the gathering, with a flash
  const uFlash = { value: 0 };
  const bulge = billboard(`uniform vec3 uHot, uWarm; uniform float uForm, uFlash, uBoom, uDim; varying vec2 vP;
void main() { float r2 = dot(vP, vP), r = sqrt(r2);
  float g = exp(-r2 * 60.) * 1.3 + exp(-r * 6.) * .5 + exp(-r2 * 4.) * .1;
  vec3 c = mix(uWarm, uHot, exp(-r2 * 40.));
  gl_FragColor = glow(c * g * smoothstep(.45, .85, uForm) * (.62 + uFlash * 3. + uBoom * 1.5) * uDim); }`,
  { uSize: { value: 4.6 }, uHot: { value: hot }, uWarm: { value: warm }, uForm: U.uForm, uFlash, uBoom: U.uBoom, uDim: U.uDim }, 2);

  // a click: a supernova at that spot (a spiked flash) and a ring of light running out from it in the disc
  const uNova = { value: 0 }, uRing = { value: 0 };
  const nova = billboard(`${SPIKE} uniform vec3 uHot, uC1; uniform float uNova; varying vec2 vP;
void main() { gl_FragColor = glow(mix(uC1, uHot, .6) * spikes(vP) * uNova * 2.2); }`, { uSize: { value: 2 }, uHot: { value: hot }, uC1: { value: c1 }, uNova }, 6);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 160), glowMat(`varying float vR; void main() { vR = length(position.xy); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    `uniform vec3 uC; uniform float uRing; varying float vR; void main() { gl_FragColor = glow(uC * max(1. - abs(vR - .95) * 20., 0.) * uRing); }`, { uC: { value: c1 }, uRing }));
  ring.material.side = THREE.DoubleSide; ring.frustumCulled = false; ring.rotation.x = -Math.PI / 2; ring.renderOrder = 6;
  nova.visible = ring.visible = false;

  spin.add(gas, bulge, stars, blue, hii, lanes, nova, ring);
  disc.add(spin); disc.scale.setScalar(wide ? 1.3 : 1);

  // a few bright stars with spikes, far behind
  const sparkles = [];
  for (let i = 0; i < (wide ? 7 : 4); i++) {
    const m = billboard(`${SPIKE} uniform vec3 uC; uniform float uTime, uSeed; varying vec2 vP;
void main() { gl_FragColor = glow(uC * spikes(vP) * (.75 + .25 * sin(uTime * 1.3 + uSeed * 20.))); }`,
    { uSize: { value: rnd(1.6, 2.6) }, uC: { value: Math.random() < 0.5 ? hot : c2 }, uTime: U.uTime, uSeed: { value: Math.random() } });
    m.position.set(rnd(-38, 38), rnd(-22, 22), rnd(-45, -30)); sparkles.push(m);
  }
  // near stars that drift past the camera as the page scrolls: depth
  const nn = wide ? 240 : 90, npos = new Float32Array(nn * 3), nseed = new Float32Array(nn), uScroll = { value: 0 };
  for (let i = 0; i < nn; i++) { npos.set([rnd(-16, 16), rnd(-10, 10), rnd(0, 16)], i * 3); nseed[i] = Math.random(); }
  const near = pointsOf(nn, { position: npos, aSeed: nseed }, glowMat(`attribute float aSeed; uniform float uTime, uScroll, uPx; varying vec3 vColor; varying float vAlpha;
void main() { vec3 p = position; p.z = mod(p.z + uScroll * 26. + uTime * .3, 16.) - 3.;
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  vColor = mix(vec3(.8, .86, 1.), vec3(1., .86, .93), aSeed);
  vAlpha = (.18 + .4 * aSeed) * smoothstep(13., 8., p.z) * smoothstep(-3., -1., p.z);
  gl_PointSize = min(uPx * (1. + aSeed * 2.2) * (40. / max(.6, -mv.z)), 44. * uPx); }`, DOT_FS, { uTime: U.uTime, uScroll, uPx: U.uPx }), 7);
  // a shooting star now and then
  const uShoot = { value: 0 };
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat(`varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    `uniform float uShoot; varying vec2 vP; void main() { float k = vP.x + .5; gl_FragColor = glow(vec3(1.) * pow(k, 3.) * exp(-abs(vP.y) * 9.) * uShoot); }`, { uShoot }));
  streak.frustumCulled = false; streak.visible = false;

  group.add(farStars(wide ? 1400 : 700, 70, U.uTime, px), ...sparkles, streak, disc, near);
  const base = wide ? new THREE.Vector3(side, -4.9, 0) : new THREE.Vector3(0, -5.8, -7);
  const camOf = pageCamera(), ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3(), up = new THREE.Vector3(), q = new THREE.Quaternion(), o = new THREE.Vector3();
  const pull = new THREE.Vector2();
  const born = performance.now();
  let form = U.uForm.value, boom = 0, nv = 0, wave = 1, shoot = 2, nextShoot = 2.5, lastHit = null;

  const tick = (time, scroll, pointer, dt) => {
    dt = Math.max(0, dt);
    form = calm ? 1 : Math.min(1, (performance.now() - born) / 3400); U.uForm.value = form;   // by the clock, so a slow device sees the same intro
    uFlash.value = Math.sin(Math.PI * Math.min(1, Math.max(0, (form - 0.72) / 0.28)));
    boom *= 0.955; U.uBoom.value = boom * boom * 1.3; U.uTime.value = time; uScroll.value = scroll;
    // the flight: tilted below the name, then face-on and close, then edge-on through its plane
    disc.position.set(keyed(scroll, [[0, base.x], [0.3, 0]]), keyed(scroll, [[0, base.y], [0.3, wide ? -1.4 : -2.4], [0.65, 0.3], [1, 0]]), base.z + keyed(scroll, [[0, 0], [0.3, 3.4], [0.65, 5.6], [1, 3.6]]));
    disc.rotation.set(keyed(scroll, [[0, -1.08], [0.3, -0.5], [0.65, -1.52], [1, -1.2]]) + pointer.y * 0.25, pointer.x * 0.2 + scroll * 0.9, 0.3);
    spin.rotation.y = -time * 0.035;
    U.uDim.value = 1 - 0.3 * sstep(0.12, 0.32, scroll) + 0.15 * sstep(0.55, 0.7, scroll);
    // the pointer in the disc's plane, in the same frame as the stars
    const cam = camOf(pointer); spin.updateWorldMatrix(true, false); spin.getWorldQuaternion(q); spin.getWorldPosition(o);
    plane.setFromNormalAndCoplanarPoint(up.set(0, 1, 0).applyQuaternion(q), o);
    ray.setFromCamera({ x: pointer.x * 2, y: -pointer.y * 2 }, cam);
    lastHit = ray.ray.intersectPlane(plane, hit) ? spin.worldToLocal(hit) : null;
    if (t.sceneMouse && lastHit && lastHit.length() < 11) { U.uPull.value.lerp(pull.set(lastHit.x, lastHit.z), 0.2); U.uPullK.value += (1 - U.uPullK.value) * 0.05; }
    else U.uPullK.value *= 0.94;
    // supernova and its ring
    nv = Math.max(0, nv - dt * 0.6); uNova.value = nv ** 1.5; nova.visible = nv > 0; nova.material.uniforms.uSize.value = 1.2 + (1 - nv) * 1.6;
    wave = Math.min(1, wave + dt * 0.5); ring.visible = wave < 1; ring.scale.setScalar(0.3 + wave * 7); uRing.value = (1 - wave) ** 2 * 1.3;
    // shooting star
    shoot += dt * 1.3;
    if (shoot >= 1 && time > nextShoot) {
      shoot = 0; nextShoot = time + rnd(4, 9);
      const a = rnd(-0.5, 0.5) + (Math.random() < 0.5 ? Math.PI : 0);
      streak.position.set(rnd(-30, 30), rnd(4, 20), -40); streak.rotation.z = a; streak.userData.dir = [Math.cos(a), Math.sin(a)];
    }
    streak.visible = shoot < 1;
    if (streak.visible) {
      const [dx, dy] = streak.userData.dir; streak.position.x += dx * dt * 40; streak.position.y += dy * dt * 40 - dt * 6;
      streak.scale.set(9, 0.16, 1); uShoot.value = Math.sin(Math.PI * shoot);
    }
  };
  const burst = () => {
    boom = 0.6; nv = 1; wave = 0;
    const at = lastHit && lastHit.length() < 10 ? lastHit : (() => { const i = Math.floor(Math.random() * n), [x, z] = orbit(A[i], P[i] + U.uTime.value * 0.55 / (0.6 + A[i]), JE[i], JT[i]); return new THREE.Vector3(x, 0, z); })();
    nova.position.set(at.x, 0, at.z); ring.position.set(at.x, 0, at.z);
  };
  return { group, tick, burst, dispose: () => armMap.dispose() };
}

// ===== Black hole =====
// Traced, not faked: for every pixel near the hole a ray of light is stepped through the hole's gravity
// (Schwarzschild, in units of its radius). Rays that dip below the photon sphere fall in and leave the
// shadow; others bend round and can cross the disc two or three times, which draws the arcs over and under
// the hole and the thin photon ring. The disc's gas goes round faster inside, the side coming towards us is
// brighter and hotter (Doppler), light from deep down is dimmed (gravitational redshift). The stars behind
// are lensed into an Einstein ring. It lights up from the outside in; a click sends a ripple through space.
function blackHoleScene(t, wide, side) {
  const group = new THREE.Group(), hole = new THREE.Group(), px = Math.min(devicePixelRatio, wide ? 2 : 1.5);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RS = wide ? 0.6 : 0.46, BOUND = 13;   // the hole's radius in scene units, and how far round it gravity is traced
  const hot = srgb("#fff6ea"), c1 = srgb(t.accent), c2 = srgb(t.accent2);
  const U = { uTime: { value: 0 }, uIgnite: { value: calm ? 1 : 0 }, uBoom: { value: 0 }, uWave: { value: 1 }, uDim: { value: 1 }, uSteps: { value: wide ? 150 : 90 }, uInv: { value: new THREE.Matrix4() } };
  const lens = billboard(`${NOISE}
#define MAXSTEPS 170
uniform mat4 uInv; uniform float uTime, uIgnite, uBoom, uWave, uDim; uniform int uSteps; uniform vec3 uHot, uC1, uC2; varying vec2 vP; varying vec3 vWorld;
vec3 sky(vec3 d) {
  vec3 p = d * 130., i = floor(p), f = fract(p), o = vec3(hash3(i + 1.7), hash3(i + 3.1), hash3(i + 5.3));
  float h = hash3(i), s = smoothstep(.13, 0., length(f - o)) * step(.982, h) * (h - .982) * 60.;
  return mix(vec3(.75, .82, 1.), vec3(1., .86, .7), hash3(i + 9.)) * s;
}
vec4 disc(vec3 c, vec3 v) {
  float r = length(c.xz), f = (r - 3.) / 8.;                       // from the innermost stable orbit (3) to 11
  if (f < 0. || f > 1.) return vec4(0.);
  float lit = smoothstep(0., .2, uIgnite * 1.25 - (1. - f));        // lights up from the outside in
  float a = atan(c.z, c.x) + uTime * 6. * pow(r, -1.5);              // inner gas laps faster
  // noise on a cylinder (round the disc, then across it): no seam, and streaks four times longer than wide
  vec3 cyl = vec3(cos(a) * 2.2, sin(a) * 2.2, log(r) * 9.);
  float n = fbm3(cyl), bands = .55 + .7 * noise3(cyl * vec3(1., 1., 2.6) + 31.);
  float temp = pow(3. / r, .75) * pow(max(1. - .9 * sqrt(3. / r), 0.), .25) * 1.9;
  vec3 tang = normalize(vec3(-c.z, 0., c.x)); float beta = sqrt(.5 / r), cosT = dot(tang, -normalize(v));
  float D = sqrt(1. - beta * beta) / (1. - beta * cosT);           // Doppler factor
  float dens = (n * .85 + .3) * bands * smoothstep(0., .05, f) * smoothstep(1., .5, f);
  float I = temp * pow(D, 2.5) * sqrt(1. - 1. / r) * dens * lit * (1. + uBoom * 1.4) * uDim;
  float tc = clamp(temp * D * .75, 0., 1.6);
  vec3 col = tc > .85 ? mix(uC1, uHot, min((tc - .85) * 1.6, 1.)) : mix(uC2, uC1, tc / .85);
  return vec4(col * I, clamp(dens * 1.3 * lit, 0., .92));
}
void main() {
  vec3 ro = (uInv * vec4(cameraPosition, 1.)).xyz, rd = normalize((uInv * vec4(vWorld, 1.)).xyz - ro);
  float b = dot(ro, rd), k = b * b - dot(ro, ro) + ${BOUND * BOUND}.;
  if (k < 0.) discard;                                                // this ray never comes near
  vec3 p = ro + rd * max(-b - sqrt(k), 0.), v = rd, L = cross(p, v);
  float h2 = dot(L, L), tr = 1.; vec3 col = vec3(0.); bool fell = false;
  for (int i = 0; i < MAXSTEPS; i++) {
    if (i >= uSteps) break;
    float r = length(p);
    if (r < 1.) { fell = true; break; }
    if (r > ${BOUND}.5 && dot(p, v) > 0.) break;
    float dt = clamp(.09 * r - .05, .03, 1.2);
    vec3 acc = -1.5 * h2 * p / pow(r, 5.);
    float wr = 2. + uWave * 15.; acc += normalize(p) * (1. - uWave) * .9 * exp(-(r - wr) * (r - wr) * 1.2);
    vec3 pn = p + v * dt; v += acc * dt;
    if (p.y * pn.y < 0.) { vec4 d = disc(mix(p, pn, p.y / (p.y - pn.y)), v); col += d.rgb * tr; tr *= 1. - d.a; if (tr < .02) break; }
    p = pn;
  }
  if (!fell) col += tr * sky(normalize(v)) * (1. - smoothstep(.7, .98, length(vP)));
  gl_FragColor = glow(col);
}`, { ...U, uSize: { value: RS * BOUND }, uHot: { value: hot }, uC1: { value: c1 }, uC2: { value: c2 } }, 2);
  const frame = new THREE.Object3D();          // the hole's own frame: disc in its x-z plane, one unit = its radius
  frame.scale.setScalar(RS); hole.add(frame, lens);

  // the page's stars: pushed away from the hole the way its gravity bends their light, and left to the
  // traced square near the hole (they fade out where it takes over)
  const ns = wide ? 1800 : 900, spos = new Float32Array(ns * 3), sseed = new Float32Array(ns);
  for (let i = 0; i < ns; i++) { spos.set([rnd(-75, 75), rnd(-45, 45), rnd(-80, -40)], i * 3); sseed[i] = Math.random(); }
  const uHole = { value: new THREE.Vector3() }, uLens = { value: 0.2 }, uAspect = { value: 1 }, uQuad = { value: 1 };
  const sky = pointsOf(ns, { position: spos, aSeed: sseed }, glowMat(`attribute float aSeed; uniform float uTime, uPx, uLens, uAspect, uQuad; uniform vec3 uHole;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.), h = projectionMatrix * viewMatrix * vec4(uHole, 1.);
  vec2 hs = h.xy / h.w, d = (c.xy / c.w - hs) * vec2(uAspect, 1.); float L = length(d) + 1e-4, L2 = L + uLens * uLens / L;
  c.xy = (hs + d / L * L2 / vec2(uAspect, 1.)) * c.w; gl_Position = c;
  vColor = mix(vec3(.78, .84, 1.), vec3(1., .88, .74), aSeed);
  vAlpha = (.3 + .7 * aSeed) * (.6 + .4 * sin(uTime * (1. + aSeed * 2.) + aSeed * 50.)) * smoothstep(uQuad * .72, uQuad * .98, L2);
  gl_PointSize = uPx * (1.1 + aSeed * 1.6);
}`, DOT_FS, { uTime: U.uTime, uPx: { value: px }, uLens, uAspect, uQuad, uHole }), 1);
  group.add(sky, hole);

  const base = wide ? new THREE.Vector3(side || 0, 0.25, 0) : new THREE.Vector3(1.1, 3.4, -4);
  const camOf = pageCamera(), a = new THREE.Vector3(), b = new THREE.Vector3(), right = new THREE.Vector3();
  const born = performance.now();
  let ignite = U.uIgnite.value, boom = 0, frames = 0, slow = 0, last = born;
  const tick = (time, scroll, pointer, dt) => {
    dt = Math.max(0, dt);
    ignite = calm ? 1 : Math.min(1, (performance.now() - born) / 2800); U.uIgnite.value = ignite;
    boom *= 0.955; U.uBoom.value = boom; U.uTime.value = time; U.uWave.value = Math.min(1, U.uWave.value + dt * 0.45);
    // scrolling pulls the page in: the hole comes to the middle, closer and bigger, the disc turns edge-on
    const s = keyed(scroll, [[0, 1], [0.5, 1.2], [1, 1.45]]);
    hole.position.set(keyed(scroll, [[0, base.x], [0.6, base.x * 0.35], [1, 0]]), keyed(scroll, [[0, base.y], [1, wide ? -0.3 : 1.2]]), base.z + keyed(scroll, [[0, 0], [1, 2.5]]));
    hole.scale.setScalar(s); U.uDim.value = 1 - 0.4 * sstep(0.08, 0.3, scroll);
    frame.rotation.set(keyed(scroll, [[0, 0.24], [0.6, 0.07], [1, 0.3]]) + pointer.y * 0.14, 0, 0.1 + pointer.x * 0.06);
    lens.material.uniforms.uSize.value = RS * BOUND * s;
    frame.updateWorldMatrix(true, false); U.uInv.value.copy(frame.matrixWorld).invert();
    // where the hole and the traced square are on screen, for the page's stars
    const cam = camOf(pointer); hole.getWorldPosition(uHole.value);
    a.copy(uHole.value).project(cam); right.setFromMatrixColumn(cam.matrixWorld, 0);
    b.copy(uHole.value).addScaledVector(right, RS * BOUND * s).project(cam);
    uAspect.value = innerWidth / innerHeight; uQuad.value = Math.abs(b.x - a.x) * uAspect.value;
    uLens.value = uQuad.value * 0.2;
    // a slow device gets fewer steps per ray rather than a stuttering page
    const now = performance.now(); if (now - last > 40) slow++; last = now;
    if (++frames === 90) { if (slow > 30) U.uSteps.value = Math.max(60, Math.round(U.uSteps.value * 0.6)); frames = slow = 0; }
  };
  const burst = () => { boom = 1; U.uWave.value = 0; };
  return { group, tick, burst, pixelRatio: wide ? 1.5 : 1.25 };
}

function makeScene(t, wide) {
  const group = new THREE.Group(), c1 = new THREE.Color(t.accent), c2 = new THREE.Color(t.accent2);
  const blend = () => c1.clone().lerp(c2, Math.random());
  const shapes = t.shape === "mix" ? Object.keys(GEO) : [t.shape];
  const side = wide ? { right: 5.2, left: -5.2, center: 0 }[t.scenePos] : 0;
  let tick = () => {}, burst = () => {};
  if (t.scene === "galaxy") return galaxyScene(t, wide, side);
  if (t.scene === "black-hole") return blackHoleScene(t, wide, side);

  if (t.scene === "shapes") {
    const geos = shapes.map((s) => GEO[s]()), items = [];
    for (let i = 0; i < Math.round(t.density * (wide ? 1 : 0.55)); i++) {
      const mesh = new THREE.Mesh(geos[i % geos.length], material(t.material, blend()));
      const base = new THREE.Vector3((i % 2 ? 1 : -1) * rnd(wide ? 4.5 : 2.2, 14), rnd(-40, 7), rnd(-16, -2));
      if (t.scenePos !== "center" && wide) base.x = Math.abs(base.x) * (t.scenePos === "right" ? 1 : -1);
      else if (wide && t.hero !== "center" && i % 4 === 0) base.x = Math.abs(base.x);   // text sits on the left, so most shapes go right
      if (!wide) base.z -= 5;                                                           // further back on a phone, where they would cover the text
      mesh.scale.setScalar(rnd(0.45, 1.8));
      items.push({ mesh, base, off: new THREE.Vector3(), kick: new THREE.Vector3(), spin: rnd(0.1, 0.5), phase: rnd(0, 6) });
      group.add(mesh);
    }
    tick = (time, scroll) => {
      for (const it of items) {
        it.off.add(it.kick).multiplyScalar(0.965); it.kick.multiplyScalar(0.9);
        it.mesh.rotation.set(time * it.spin, time * it.spin * 0.7 + it.phase, 0);
        it.mesh.position.copy(it.base).add(it.off);
        it.mesh.position.y += Math.sin(time * 0.6 + it.phase) * 0.6;
      }
      group.position.y = scroll * 34;
    };
    burst = () => items.forEach((it) => it.kick.set(rnd(-0.5, 0.5), rnd(-0.5, 0.5), rnd(-0.3, 0.3)));
  } else if (t.scene === "object" || t.scene === "blob") {
    const blob = t.scene === "blob";
    const geo = blob ? new THREE.IcosahedronGeometry(3, 10) : GEO[t.shape === "mix" ? "knot" : t.shape]();
    const mesh = new THREE.Mesh(geo, material(t.material, c1));
    if (!blob) mesh.scale.setScalar(3);
    const shell = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c2, wireframe: true, transparent: true, opacity: 0.35 }));
    shell.scale.copy(mesh.scale).multiplyScalar(1.18);
    group.add(mesh, shell);
    group.position.x = side;
    const pos = geo.attributes.position, rest = blob ? pos.array.slice() : null;
    let pulse = 0, extra = 0;
    tick = (time, scroll, pointer) => {
      pulse *= 0.93; extra *= 0.95;
      if (blob) {
        const amp = 0.38 + pulse * 0.6;
        for (let i = 0; i < pos.count; i++) {
          const x = rest[i * 3], y = rest[i * 3 + 1], z = rest[i * 3 + 2];
          const k = 1 + (Math.sin(x * 1.3 + time * 1.1) * Math.cos(y * 1.1 + time * 0.8) + Math.sin(z * 1.5 + time * 0.6)) * amp * 0.25;
          pos.array[i * 3] = x * k; pos.array[i * 3 + 1] = y * k; pos.array[i * 3 + 2] = z * k;
        }
        pos.needsUpdate = true; geo.computeVertexNormals();
      }
      mesh.rotation.x = time * 0.25 + pointer.y * 0.9 + scroll * 4; mesh.rotation.y = time * 0.35 + pointer.x * 1.2 + extra;
      shell.rotation.x = -time * 0.15 + scroll * 2; shell.rotation.y = -time * 0.2 - extra;
      const s = 1 + pulse * 0.25 - scroll * 0.35;
      group.scale.setScalar(Math.max(0.4, s)); group.position.y = scroll * 3;
    };
    burst = () => { pulse = 1; extra += 2.5; };
  } else if (t.scene === "rings") {
    const rings = [];
    for (let i = 0; i < 6; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2 + i * 0.75, 0.07 + i * 0.012, 12, 90), material(t.material === "wire" ? "flat" : t.material, c1.clone().lerp(c2, i / 5)));
      rings.push({ ring, kick: 0 }); group.add(ring);
    }
    group.position.x = side;
    tick = (time, scroll, pointer) => rings.forEach((r, i) => {
      r.kick *= 0.95;
      r.ring.rotation.x = time * (0.25 + i * 0.07) + pointer.y + r.kick + scroll * (3 + i);
      r.ring.rotation.y = time * (0.18 + i * 0.05) + pointer.x + i;
    });
    burst = () => rings.forEach((r) => (r.kick += rnd(2, 5)));
  } else if (t.scene === "particles" || t.scene === "waves" || t.scene === "stars") {
    const size = t.scene === "waves" ? 80 : 0, n = size ? (size + 1) ** 2 : Math.round(t.density * 110);
    const a = new Float32Array(n * 3), b = new Float32Array(n * 3), c = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      blend().toArray(col, i * 3);
      if (t.scene === "waves") a.set([(i % (size + 1)) / size * 64 - 32, 0, Math.floor(i / (size + 1)) / size * 46 - 34], i * 3);
      else if (t.scene === "stars") a.set([rnd(-40, 40), rnd(-26, 26), rnd(-90, 12)], i * 3);
      else {
        const u = rnd(0, Math.PI * 2), v = Math.acos(rnd(-1, 1)), p = rnd(0, Math.PI * 2), q = rnd(0, Math.PI * 2), h = (i / n) * 12 * Math.PI;
        a.set([6 * Math.sin(v) * Math.cos(u), 6 * Math.cos(v), 6 * Math.sin(v) * Math.sin(u)], i * 3);
        b.set([(6 + 2.2 * Math.cos(q)) * Math.cos(p), 2.2 * Math.sin(q), (6 + 2.2 * Math.cos(q)) * Math.sin(p)], i * 3);
        c.set([Math.cos(h) * 3.6 + rnd(-0.5, 0.5), (i / n - 0.5) * 20, Math.sin(h) * 3.6 + rnd(-0.5, 0.5)], i * 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(a.slice(), 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: t.scene === "stars" ? 0.16 : 0.09, vertexColors: true, transparent: true, opacity: 0.95 }));
    group.add(pts);
    const out = geo.attributes.position.array;
    let boom = 0;
    if (t.scene === "waves") {
      pts.position.y = -5;
      tick = (time, scroll) => {
        boom *= 0.95;
        for (let i = 0; i < n; i++) out[i * 3 + 1] = (Math.sin(a[i * 3] * 0.32 + time) + Math.cos(a[i * 3 + 2] * 0.3 + time * 0.7 + scroll * 5)) * (0.9 + boom * 2);
        geo.attributes.position.needsUpdate = true; pts.rotation.y = scroll * 1.2;
      };
    } else if (t.scene === "stars") {
      tick = (time, scroll, pointer, dt) => {
        boom *= 0.96;
        const v = dt * (6 + scroll * 40 + boom * 120);
        for (let i = 0; i < n; i++) { out[i * 3 + 2] += v; if (out[i * 3 + 2] > 14) out[i * 3 + 2] -= 102; }
        geo.attributes.position.needsUpdate = true; pts.rotation.z = time * 0.02;
      };
    } else {
      group.position.x = side;
      tick = (time, scroll, pointer) => {
        boom *= 0.94;
        const s = Math.min(1.999, scroll * 2), from = s < 1 ? a : b, to = s < 1 ? b : c, k = s % 1, e = k * k * (3 - 2 * k), grow = 1 + boom * 0.5;
        for (let i = 0; i < out.length; i++) out[i] = (from[i] + (to[i] - from[i]) * e) * grow;
        geo.attributes.position.needsUpdate = true;
        pts.rotation.y = time * 0.1 + scroll * 2 + pointer.x; pts.rotation.x = pointer.y * 0.6;
      };
    }
    burst = () => (boom = 1);
  }
  return { group, tick, burst };
}

function startScene(canvas, t, off) {
  if (t.scene === "none" || !canvas) return () => {};
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return () => {}; }
  const wide = innerWidth >= 820;
  const { group, tick, burst, pixelRatio, dispose } = makeScene(t, wide);
  renderer.setPixelRatio(Math.min(devicePixelRatio, pixelRatio || (wide ? 2 : 1.5)));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  camera.position.set(0, 0, 14);
  scene.add(group, new THREE.HemisphereLight(0xffffff, new THREE.Color(t.bg), 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(4, 8, 6);
  const glow = new THREE.PointLight(new THREE.Color(t.accent2), 120); glow.position.set(-6, -3, 6);
  scene.add(sun, glow);

  const pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
  off(on(window, "pointermove", (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; }));
  off(on(window, "pointerdown", burst));
  const size = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  off(on(window, "resize", size)); size();

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, speed = t.sceneSpeed / 100;
  let raf = 0, alive = true, last = performance.now(), time = 0;
  const frame = (now = performance.now()) => {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000) * speed; last = now; time += still ? 0 : dt;
    const scroll = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (t.sceneMouse) { eased.x += (pointer.x - eased.x) * 0.06; eased.y += (pointer.y - eased.y) * 0.06; }
    tick(time, scroll, eased, dt);
    camera.position.x = eased.x * 2.4; camera.position.y = -eased.y * 1.6; camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    if (!still) raf = requestAnimationFrame(frame);
  };
  frame();
  if (still) off(on(window, "scroll", () => frame()));
  return () => {
    alive = false; cancelAnimationFrame(raf);
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    dispose?.();
    renderer.dispose();
  };
}

// ---------- things that react to the pointer ----------
const on = (target, type, fn, opts = { passive: true }) => { target.addEventListener(type, fn, opts); return () => target.removeEventListener(type, fn, opts); };

function interactions(root, t, off) {
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // letters hop when touched; the intro animation is switched off once it has played so a hop cannot replay it
  const h1 = root.querySelector("h1"), letters = [...root.querySelectorAll("h1 .l")];
  if (t.headfx === "type") letters.forEach((l, i) => setTimeout(() => l.classList.add("on"), 250 + i * 70));
  // stardust: each letter flies in from a random spot; gravity: each starts squeezed into the middle of the name
  if (t.headfx === "stardust") for (const l of letters) {
    const a = rnd(0, Math.PI * 2), d = rnd(1.2, 3.4);
    l.style.setProperty("--dx", `${(Math.cos(a) * d).toFixed(2)}em`); l.style.setProperty("--dy", `${(Math.sin(a) * d * 0.7).toFixed(2)}em`); l.style.setProperty("--dr", `${rnd(-120, 120).toFixed(0)}deg`);
  }
  if (t.headfx === "gravity") letters.forEach((l, i) => l.style.setProperty("--pull", `${(((letters.length - 1) / 2 - i) * 0.55).toFixed(2)}em`));
  for (const l of letters) {
    off(on(l, "animationend", (e) => { if (["rise", "drop", "stardust", "gravity"].includes(e.animationName)) l.classList.add("done"); }));
    // a letter touched before its intro ends takes its place with the hop instead
    off(on(l, "pointerenter", () => { l.classList.add("hop", "done"); setTimeout(() => l.classList.remove("hop"), 560); }));
  }

  // Each letter is its own inline-block, so a long word could break between letters ("FERNAND / ES").
  // Words never wrap inside (.w is nowrap); when the widest word is wider than the heading, the heading shrinks to fit it.
  // Widths come from the letters' layout boxes, which the intro animations (transforms) do not change.
  const wordWidth = (w) => { const a = w.firstElementChild, z = w.lastElementChild; return a ? z.offsetLeft + z.offsetWidth - a.offsetLeft : 0; };
  const widestIn = (head) => Math.max(0, ...[...head.querySelectorAll(".w")].map(wordWidth));
  const heads = [...root.querySelectorAll("h1")].filter((h) => h.querySelector(".w"));
  const fitName = () => {
    for (const head of heads) {
      head.style.fontSize = "";
      const room = head.clientWidth;
      if (!room) continue;
      // Width is not exactly proportional to font size (rounding, kerning; Safari more so), so shrink, measure again, repeat.
      for (let i = 0, widest = widestIn(head); widest > room && i < 5; i++, widest = widestIn(head))
        head.style.fontSize = `${parseFloat(getComputedStyle(head).fontSize) * (room / widest) * 0.98}px`;
    }
  };
  fitName();
  if (heads.length && window.ResizeObserver) {
    // Runs after layout (a resize event can come before it, in Safari). Watching a letter of each word also catches
    // a web font arriving late. One refit per frame, outside the observer callback, so it cannot loop.
    let queued = 0;
    const ro = new ResizeObserver(() => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; fitName(); }); });
    for (const head of heads) { ro.observe(head); for (const w of head.querySelectorAll(".w")) ro.observe(w.firstElementChild); }
    off(() => { ro.disconnect(); cancelAnimationFrame(queued); });
  } else off(on(window, "resize", fitName));
  if (document.fonts) document.fonts.ready.then(fitName);

  // numbers count up the first time they are seen
  const count = (node) => {
    const m = node.textContent.match(/^(\D*)(\d[\d,]*\.?\d*)(.*)$/);
    if (!m || calm) return;
    const end = parseFloat(m[2].replace(/,/g, "")), places = (m[2].split(".")[1] || "").length, start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / 1400), v = end * (1 - (1 - k) ** 3);
      node.textContent = m[1] + (k === 1 ? m[2] : v.toFixed(places)) + m[3];
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); seen.unobserve(e.target);
    e.target.querySelectorAll?.("[data-count]").forEach(count);
    if (e.target.dataset.count) count(e.target);
  }), { threshold: 0.12 });
  root.querySelectorAll("[data-a], [data-count]").forEach((node) => seen.observe(node));
  off(() => seen.disconnect());

  // A plain menu stays see-through over the hero and gets a solid backing once content scrolls under it.
  const plainNav = root.querySelector("nav.top.plain");
  if (plainNav) {
    const stick = () => plainNav.classList.toggle("stuck", scrollY > 40);
    off(on(window, "scroll", stick)); stick();
  }
  if (t.progress) {
    const bar = el("div", { id: "progress" }); root.append(bar);
    const move = () => (bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`);
    off(on(window, "scroll", move)); move();
  }
  if (fine && !calm && t.tilt) for (const card of root.querySelectorAll(".card")) {
    off(on(card, "pointermove", (e) => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 14}deg)`;
    }));
    off(on(card, "pointerleave", () => (card.style.transform = "")));
  }
  if (fine && !calm && t.magnetic) for (const b of root.querySelectorAll(".btn, nav.top a.cta")) {
    off(on(b, "pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px, ${(e.clientY - r.top - r.height / 2) * 0.4}px)`;
    }));
    off(on(b, "pointerleave", () => (b.style.transform = "")));
  }
  if (fine && t.cursor === "comet") {
    // a bright head with a tail of dots, each one chasing the one before it
    const tail = Array.from({ length: 12 }, (_, i) => {
      const s = 13 * (1 - i / 12) + 2, d = el("div", { class: "cur comet" });
      Object.assign(d.style, { width: `${s}px`, height: `${s}px`, opacity: `${(1 - i / 13).toFixed(2)}`, background: i < 4 ? t.accent : t.accent2 });
      if (!i) d.style.boxShadow = `0 0 14px 2px ${t.accent}`;
      document.body.append(d); return { d, x: innerWidth / 2, y: innerHeight / 2 };
    });
    document.documentElement.classList.add("hide-cursor");
    let x = innerWidth / 2, y = innerHeight / 2, raf = 0;
    const loop = () => {
      tail.forEach((p, i) => { const lead = i ? tail[i - 1] : { x, y }, k = i ? 0.42 : 1; p.x += (lead.x - p.x) * k; p.y += (lead.y - p.y) * k; p.d.style.transform = `translate(${p.x}px, ${p.y}px)`; });
      raf = requestAnimationFrame(loop);
    };
    loop();
    off(on(window, "pointermove", (e) => { x = e.clientX; y = e.clientY; tail[0].d.classList.toggle("big", !!e.target.closest?.("a, button, .card")); }));
    off(() => { cancelAnimationFrame(raf); tail.forEach((p) => p.d.remove()); document.documentElement.classList.remove("hide-cursor"); });
  } else if (fine && t.cursor !== "default") {
    const cur = el("div", { class: `cur ${t.cursor}`, text: t.cursor === "emoji" ? t.emoji : "" });
    document.body.append(cur);
    document.documentElement.classList.toggle("hide-cursor", t.cursor === "dot" || t.cursor === "emoji");
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0;
    const lag = t.cursor === "dot" || t.cursor === "emoji" ? 1 : 0.18;
    const loop = () => { cx += (x - cx) * lag; cy += (y - cy) * lag; cur.style.transform = `translate(${cx}px, ${cy}px)`; raf = requestAnimationFrame(loop); };
    loop();
    off(on(window, "pointermove", (e) => { x = e.clientX; y = e.clientY; cur.classList.toggle("big", !!e.target.closest?.("a, button, .card")); }));
    off(() => { cancelAnimationFrame(raf); cur.remove(); document.documentElement.classList.remove("hide-cursor"); });
  }
  if (t.click !== "none" && !calm) off(on(window, "pointerdown", (e) => {
    const colors = [t.accent, t.accent2, t.ink];
    const bit = (styles, frames, ms) => {
      const node = el("div", { class: "bit" }); Object.assign(node.style, styles); document.body.append(node);
      node.animate(frames, { duration: ms, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => node.remove();
      return node;
    };
    const at = `translate(${e.clientX}px, ${e.clientY}px)`;
    if (t.click === "nova") {          // a flash, a glowing shock ring and streaks of light
      bit({ width: "16px", height: "16px", margin: "-8px", borderRadius: "50%", background: `radial-gradient(circle, #fff 0 22%, ${t.accent} 48%, transparent 72%)` },
        [{ transform: `${at} scale(.3)`, opacity: 1 }, { transform: `${at} scale(7)`, opacity: 0 }], 520);
      bit({ width: "24px", height: "24px", margin: "-12px", borderRadius: "50%", border: `2px solid ${t.accent2}`, boxShadow: `0 0 12px ${t.accent2}, inset 0 0 12px ${t.accent2}` },
        [{ transform: `${at} scale(.2)`, opacity: 1 }, { transform: `${at} scale(11)`, opacity: 0 }], 820);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + rnd(-0.15, 0.15), dist = rnd(90, 190), len = rnd(18, 42);
        bit({ width: `${len}px`, height: "2px", marginTop: "-1px", borderRadius: "2px", transformOrigin: "0 50%", background: `linear-gradient(90deg, transparent, ${i % 2 ? t.accent : t.accent2}, #fff)` },
          [{ transform: `${at} rotate(${ang}rad) translateX(4px) scaleX(.2)`, opacity: 1 }, { transform: `${at} rotate(${ang}rad) translateX(${dist}px) scaleX(1)`, opacity: 0 }], rnd(550, 850));
      }
      return;
    }
    if (t.click === "implode") {       // bits of light spiral into the point, a ring closes on it, a tiny black hole blinks there
      const to = (ang, r) => `translate(${e.clientX + Math.cos(ang) * r}px, ${e.clientY + Math.sin(ang) * r}px)`;
      for (let i = 0; i < 18; i++) {
        const a = rnd(0, Math.PI * 2), r = rnd(70, 150), s = rnd(3, 6), c = i % 2 ? t.accent : t.accent2;
        bit({ width: `${s}px`, height: `${s}px`, margin: `-${s / 2}px`, borderRadius: "50%", background: c, boxShadow: `0 0 8px ${c}` },
          [{ transform: `${to(a, r)} scale(.4)`, opacity: 0 }, { transform: `${to(a + 1, r * 0.6)} scale(1)`, opacity: 1, offset: 0.35 },
            { transform: `${to(a + 2.6, r * 0.15)} scale(.8)`, opacity: 1, offset: 0.8 }, { transform: `${to(a + 3.4, 0)} scale(.1)`, opacity: 0 }], rnd(650, 900));
      }
      bit({ width: "200px", height: "200px", margin: "-100px", borderRadius: "50%", border: `1.5px solid ${t.accent}`, boxShadow: `0 0 18px ${t.accent}` },
        [{ transform: `${at} scale(1)`, opacity: 0 }, { transform: `${at} scale(.6)`, opacity: 0.8, offset: 0.3 }, { transform: `${at} scale(0)`, opacity: 0 }], 720);
      bit({ width: "10px", height: "10px", margin: "-5px", borderRadius: "50%", background: "#000", boxShadow: `0 0 0 2px ${t.accent}, 0 0 16px ${t.accent}` },
        [{ transform: `${at} scale(0)` }, { transform: `${at} scale(1.4)`, offset: 0.75 }, { transform: `${at} scale(0)` }], 900);
      return;
    }
    if (t.click === "ripple") {
      for (const [i, c] of [t.accent, t.accent2].entries()) bit({ width: "20px", height: "20px", margin: "-10px", borderRadius: "50%", border: `3px solid ${c}` },
        [{ transform: `${at} scale(.2)`, opacity: 1 }, { transform: `${at} scale(${8 + i * 5})`, opacity: 0 }], 650 + i * 250);
      return;
    }
    for (let i = 0; i < (t.click === "emoji" ? 7 : 16); i++) {
      const ang = rnd(0, Math.PI * 2), dist = rnd(50, 170), dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 40, s = rnd(6, 13);
      const fall = t.click === "sparks" ? 0 : rnd(60, 160);
      const node = bit(t.click === "emoji" ? { fontSize: `${rnd(18, 34)}px`, margin: "-.6em" }
        : t.click === "sparks" ? { width: "3px", height: `${rnd(10, 22)}px`, background: colors[i % 2], borderRadius: "2px" }
        : { width: `${s}px`, height: `${s * rnd(0.5, 1.4)}px`, background: colors[i % 3], borderRadius: i % 3 ? "2px" : "50%" },
        [{ transform: `${at} rotate(${t.click === "sparks" ? ang + Math.PI / 2 : 0}rad) scale(1)`, opacity: 1 },
          { transform: `translate(${e.clientX + dx}px, ${e.clientY + dy + fall}px) rotate(${t.click === "sparks" ? ang + Math.PI / 2 : rnd(-6, 6)}rad) scale(${t.click === "sparks" ? 0.2 : 0.6})`, opacity: 0 }], rnd(600, 1100));
      if (t.click === "emoji") node.textContent = t.emoji;
    }
  }));
}

// ---------- optional extras ----------
// A visiting card in 3D: it leans towards the pointer and turns over when pressed. Visitors can save the
// person as a contact (a .vcf file made here, nothing is sent anywhere) and pass the page on.
const initialsOf = (name) => (name || "").trim().split(/\s+/).slice(0, 2).map((w) => Array.from(w)[0] || "").join("").toUpperCase() || "✦";
const bare = (url) => url.replace(/^mailto:/i, "").replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
function pocketCard(d, { mail, links, anim }) {
  const name = d.name || "Your name", where = [d.role, d.location].filter(Boolean).join("  ·  ");
  const lines = [mail && ["Email", bare(mail)], ...links.map((l) => [l.label, bare(l.url)])].filter(Boolean).slice(0, 4);
  const card = el("div", { class: "pc", role: "button", tabindex: "0", "aria-pressed": "false", "aria-label": `${name}'s card. Press to turn it over.` },
    el("div", { class: "pc-face pc-front" },
      el("div", { class: "pc-mark", "aria-hidden": "true", text: initialsOf(d.name) }),
      el("div", { class: "pc-id" }, el("b", { text: name }), where && el("span", { text: where })),
      el("small", { class: "pc-turn", "aria-hidden": "true", text: "Turn over ↻" }), el("i", { class: "pc-shine" })),
    el("div", { class: "pc-face pc-back" },
      lines.length ? el("ul", {}, lines.map(([k, v]) => el("li", {}, el("small", { text: k }), el("span", { text: v })))) : el("p", { text: d.tagline || where || name }),
      el("b", { text: name }), el("i", { class: "pc-shine" })));
  return el("section", { id: "card", class: "pocket" }, el("div", { class: "wrap" },
    anim(el("h2", {}, "Take my ", el("span", { text: "card" }))),
    anim(el("div", { class: "pc-stage" }, el("div", { class: "pc-float" }, card)), 1),
    anim(el("div", { class: "btns" },
      el("button", { class: "btn solid", type: "button", "data-pc": "save", text: "Save my contact" }),
      el("button", { class: "btn", type: "button", "data-pc": "share", text: "Share this page" })), 2),
    el("p", { class: "pc-note", role: "status" })));
}
function vcard(d, page) {
  const esc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1").trim();
  const words = (d.name || "").trim().split(/\s+/).filter(Boolean), family = words.length > 1 ? words.pop() : "";
  const mail = safeUrl(d.email).replace(/^mailto:/i, "");
  const urls = [page, ...(d.links || []).map((l) => safeUrl(l.url)).filter((u) => /^https?:/i.test(u))].filter(Boolean).slice(0, 6);
  return ["BEGIN:VCARD", "VERSION:3.0", `N:${esc(family)};${esc(words.join(" "))};;;`, `FN:${esc(d.name)}`,
    d.role && `TITLE:${esc(d.role)}`, mail && `EMAIL;TYPE=INTERNET:${esc(mail)}`, ...urls.map((u) => `URL:${esc(u)}`),
    d.tagline && `NOTE:${esc(d.tagline)}`, "END:VCARD"].filter(Boolean).join("\r\n") + "\r\n";
}
function playCard(root, d, off) {
  const box = root.querySelector(".pocket"), card = box?.querySelector(".pc");
  if (!card) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, stage = box.querySelector(".pc-stage"), note = box.querySelector(".pc-note");
  const online = /^https?:$/.test(location.protocol), framed = window.parent !== window;
  const say = (text) => { note.textContent = text; };
  const turn = () => { const back = !card.classList.contains("back"); card.classList.toggle("back", back); card.setAttribute("aria-pressed", back); };
  off(on(card, "click", turn));
  off(on(card, "keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); turn(); } }, {}));
  if (!calm) {
    off(on(stage, "pointermove", (e) => {
      const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      stage.classList.add("live");
      card.style.setProperty("--ry", `${x * 26}deg`); card.style.setProperty("--rx", `${-y * 20}deg`);
      card.style.setProperty("--mx", `${(x + 0.5) * 100}%`); card.style.setProperty("--my", `${(y + 0.5) * 100}%`);
    }));
    const rest = () => { stage.classList.remove("live"); for (const k of ["--rx", "--ry"]) card.style.removeProperty(k); };
    for (const type of ["pointerleave", "pointercancel", "pointerup"]) off(on(stage, type, (e) => { if (type !== "pointerup" || e.pointerType !== "mouse") rest(); }));
  }
  const share = box.querySelector('[data-pc="share"]');
  if (!online) share.remove();                                   // a file opened from a disk has no address worth passing on
  else if (!navigator.share) share.textContent = "Copy the link";
  off(on(box, "click", async (e) => {
    const what = e.target.closest?.("[data-pc]")?.dataset.pc;
    if (what === "save") {
      const a = el("a", { href: URL.createObjectURL(new Blob([vcard(d, online && !framed ? location.href : "")], { type: "text/vcard" })),
        download: `${(d.name || "contact").trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "contact"}.vcf` });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      say("Saved as a contact file. Open it to add it to your contacts.");
    } else if (what === "share") {
      if (framed) return say("This works on the finished page, not inside a preview.");
      const page = { title: document.title, url: location.href };
      try {
        if (navigator.share) await navigator.share(page);
        else { await navigator.clipboard.writeText(page.url); say("Link copied."); }
      } catch (err) { if (err?.name !== "AbortError") say("Could not share from this browser. Copy the address from the address bar."); }
    }
  }));
}

// A name visitors can play with: every letter can be picked up, thrown, and left in a heap at the bottom
// of the first screen. A letter never leaves its place in the line, so the heading's layout stays as it
// was; it is moved with the CSS translate and rotate properties, which add to the transforms the intro
// and the hop already use. With reduced motion there is no throwing: a letter stays where it is put down.
function playName(root, off) {
  const hero = root.querySelector("section.hero, section.bio"), h1 = hero?.querySelector("h1");
  const nodes = h1 ? [...h1.querySelectorAll(".l")] : [];
  if (!nodes.length) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const back = el("button", { type: "button", text: "Put my name back", hidden: "hidden" });
  const hint = el("p", { class: "toy-hint" }, el("span", { text: calm ? "Drag the letters of my name" : "Grab a letter and throw it" }), back);
  h1.classList.add("toy"); hero.append(hint);
  const bodies = nodes.map((node) => ({ node, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, hx: 0, hy: 0, w: 0, h: 0, free: false, held: false, homing: false }));
  let W = 0, H = 0, raf = 0, last = 0;
  // Where each letter sits in the line, from layout boxes (transforms do not change those).
  const measure = () => {
    W = hero.clientWidth; H = hero.clientHeight - hint.offsetHeight - 40;       // the floor is a little above the hint line
    for (const b of bodies) {
      let x = 0, y = 0;
      for (let p = b.node; p && p !== hero; p = p.offsetParent) { x += p.offsetLeft; y += p.offsetTop; }
      b.w = b.node.offsetWidth; b.h = b.node.offsetHeight; b.hx = x + b.w / 2; b.hy = y + b.h / 2;
    }
  };
  const draw = (b) => {
    b.node.style.translate = b.free ? `${b.x.toFixed(1)}px ${b.y.toFixed(1)}px` : "";
    b.node.style.rotate = b.free && b.a ? `${b.a.toFixed(3)}rad` : "";
  };
  const keepIn = (b, bounce) => {
    const hw = b.w / 2, hh = b.h * 0.36;                      // the glyph is shorter than its line box
    let cx = b.hx + b.x, cy = b.hy + b.y, hit = false;
    if (cx < hw) { cx = hw; if (b.vx < 0) b.vx *= -bounce; hit = true; } else if (cx > W - hw) { cx = W - hw; if (b.vx > 0) b.vx *= -bounce; hit = true; }
    if (cy < hh) { cy = hh; if (b.vy < 0) b.vy *= -bounce; } else if (cy > H - hh) {
      cy = H - hh; b.vx *= 0.86; b.va *= 0.8;
      b.vy = b.vy > 140 ? -b.vy * bounce : 0;
    }
    if (hit) b.va = -b.va * 0.6;
    b.x = cx - b.hx; b.y = cy - b.hy;
  };
  // One small step of time. A letter that has lain still for a moment goes to sleep (it stops being
  // moved, so a heap does not tremble) until something hits it hard or a letter is picked up.
  const step = (dt) => {
    let busy = false;
    for (const b of bodies) {
      b.px = b.x; b.py = b.y;
      if (!b.free || b.held || b.asleep) continue;
      if (b.homing) {
        const k = 1 - Math.exp(-dt * 9);
        b.x -= b.x * k; b.y -= b.y * k; b.a -= b.a * k;
        if (Math.abs(b.x) + Math.abs(b.y) < 0.6) { b.free = b.homing = false; b.x = b.y = b.a = b.vx = b.vy = b.va = 0; b.node.classList.remove("free"); }
        else busy = true;
        continue;
      }
      b.vy += 2600 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      keepIn(b, 0.5);
    }
    const loose = bodies.filter((b) => b.free && !b.homing);
    for (let i = 0; i < loose.length; i++) for (let j = i + 1; j < loose.length; j++) {
      const p = loose[i], q = loose[j];
      if ((p.asleep || p.held) && (q.asleep || q.held)) continue;
      const dx = q.hx + q.x - p.hx - p.x, dy = q.hy + q.y - p.hy - p.y;
      const min = (Math.min(p.w, p.h) + Math.min(q.w, q.h)) * 0.4, far = Math.hypot(dx, dy);
      if (far >= min || far < 0.01) continue;
      const nx = dx / far, ny = dy / far, along = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      if (p.held) q.asleep = false; if (q.held) p.asleep = false;
      if (along < -320) p.asleep = q.asleep = false;
      const pFixed = p.held || p.asleep, qFixed = q.held || q.asleep, share = pFixed ? 0 : qFixed ? 1 : 0.5, push = min - far;
      p.x -= nx * push * share; p.y -= ny * push * share; q.x += nx * push * (1 - share); q.y += ny * push * (1 - share);
      if (along < 0) {
        const jolt = along * (pFixed || qFixed ? 1.4 : 0.7);
        if (!pFixed) { p.vx += nx * jolt; p.vy += ny * jolt; }
        if (!qFixed) { q.vx -= nx * jolt; q.vy -= ny * jolt; }
      }
      if (!pFixed) keepIn(p, 0); if (!qFixed) keepIn(q, 0);
    }
    for (const b of bodies) {
      if (!b.free || b.held || b.asleep || b.homing) continue;
      const still = Math.hypot(b.x - b.px, b.y - b.py) < 55 * dt;      // slower than 55 px a second
      b.rest = still ? (b.rest || 0) + dt : 0;
      if (b.rest > 0.3) { b.asleep = true; b.vx = b.vy = b.va = 0; } else busy = true;
    }
    bodies.forEach(draw);
    return busy;
  };
  const tidy = () => {
    const any = bodies.some((b) => b.free);
    h1.classList.toggle("loose", any); back.hidden = !any;
  };
  const loop = (now) => {
    raf = 0;
    let left = Math.min(0.05, (now - last) / 1000), busy = false; last = now;
    for (; left > 0.0001; left -= 1 / 120) busy = step(Math.min(left, 1 / 120)) || busy;
    tidy();
    if (busy || bodies.some((b) => b.held)) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(loop); } };

  const grab = new Map();                                     // pointer id -> what it is holding
  const at = (e) => { const r = hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp }; };
  for (const b of bodies) off(on(b.node, "pointerdown", (e) => {
    if (e.button || grab.has(e.pointerId)) return;
    e.preventDefault(); measure();
    const p = at(e);
    grab.set(e.pointerId, { b, dx: b.hx + b.x - p.x, dy: b.hy + b.y - p.y, from: p, last: p, moved: 0 });
    try { b.node.setPointerCapture(e.pointerId); } catch {}
    for (const o of bodies) o.asleep = false, o.rest = 0;       // a heap may have been resting on this letter
    Object.assign(b, { free: true, held: true, homing: false, vx: 0, vy: 0, va: 0 });
    b.node.classList.add("free", "held"); h1.classList.add("loose"); back.hidden = false;
    wake();
  }, { passive: false }));
  off(on(h1, "pointermove", (e) => {
    const g = grab.get(e.pointerId);
    if (!g) return;
    const p = at(e), dt = Math.max(1, p.t - g.last.t) / 1000, b = g.b;
    g.moved += Math.abs(p.x - g.last.x) + Math.abs(p.y - g.last.y);
    b.vx = b.vx * 0.5 + ((p.x - g.last.x) / dt) * 0.5; b.vy = b.vy * 0.5 + ((p.y - g.last.y) / dt) * 0.5;
    b.x = p.x + g.dx - b.hx; b.y = p.y + g.dy - b.hy; b.a *= 0.8; g.last = p;
    keepIn(b, 0); if (calm) draw(b);
  }));
  const drop = (e) => {
    const g = grab.get(e.pointerId);
    if (!g) return;
    grab.delete(e.pointerId);
    const b = g.b, cap = (v) => Math.max(-2600, Math.min(2600, v));
    b.held = false; b.node.classList.remove("held");
    if (calm) { b.vx = b.vy = 0; if (g.moved < 6) { b.free = false; b.x = b.y = 0; b.node.classList.remove("free"); } draw(b); tidy(); return; }
    if (g.moved < 6) { b.vx = rnd(-260, 260); b.vy = rnd(-900, -600); }           // a tap flicks the letter up
    else if (performance.now() - g.last.t > 90) b.vx = b.vy = 0;                    // held still before letting go: it just drops
    b.vx = cap(b.vx); b.vy = cap(b.vy); b.va = b.vx * 0.006 + rnd(-2, 2);
    wake();
  };
  off(on(h1, "pointerup", drop)); off(on(h1, "pointercancel", drop));
  off(on(back, "click", () => {
    for (const b of bodies) if (b.free) { if (calm) { b.free = false; b.x = b.y = b.a = 0; b.node.classList.remove("free"); draw(b); } else { b.homing = true; b.asleep = false; } }
    tidy(); wake();
  }));
  // The page was resized or the name's size changed: letters at rest are put back on the new floor.
  const again = () => { measure(); for (const b of bodies) if (b.free && !b.held) { b.asleep = false; b.rest = 0; keepIn(b, 0); draw(b); } wake(); };
  off(on(window, "resize", again));
  off(() => { cancelAnimationFrame(raf); for (const b of bodies) { b.node.style.translate = b.node.style.rotate = ""; } });
}

// ---------- putting it together ----------
function loadFonts(t) {
  document.querySelectorAll("link[data-pf]").forEach((n) => n.remove());
  const add = (family, weights) => document.head.append(el("link", { rel: "stylesheet", "data-pf": "1",
    href: `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}${weights ? `:wght@${weights.join(";")}` : ""}&display=swap` }));
  const custom = t.customDisplay && !DISPLAY_FONTS[t.customDisplay] ? t.customDisplay : "";
  const name = custom || t.customDisplay || t.display, weights = DISPLAY_FONTS[name];
  add(name, weights);                         // a font typed by hand is asked for without weights, so it loads whatever it has
  add(t.body, [400, 700]);
  if (t.body !== "JetBrains Mono") add("JetBrains Mono", [500]);
  return { name, weight: weights ? (t.heavy ? Math.max(...weights) : Math.min(...weights)) : t.heavy ? 700 : 400 };
}

export function render(data, root = document.getElementById("app"), canvas = document.getElementById("scene")) {
  const t = cleanTheme(data.theme), offs = [], off = (fn) => offs.push(fn);
  const font = loadFonts(t), css = document.documentElement.style;
  const vars = {
    "--bg": t.bg, "--ink": t.ink, "--accent": t.accent, "--accent2": t.accent2, "--on-accent": onColor(t.accent), "--on-accent2": onColor(t.accent2),
    "--surface": `color-mix(in srgb, ${t.ink} 8%, ${t.bg})`, "--line": `color-mix(in srgb, ${t.ink} 18%, transparent)`,
    "--display": `"${font.name}", system-ui, sans-serif`, "--body": `"${t.body}", system-ui, sans-serif`, "--mono": '"JetBrains Mono", ui-monospace, monospace',
    "--dw": font.weight, "--ls": `${t.tracking / 100}em`, "--tt": t.upper ? "uppercase" : "none", "--scale": t.scale / 100,
    "--radius": `${t.radius}px`, "--btn-r": { pill: "99px", soft: "12px", square: "0px" }[t.buttons], "--dur": `${1500 - t.speed * 12}ms`,
  };
  for (const [k, v] of Object.entries(vars)) css.setProperty(k, v);
  document.title = [data.name, data.role].filter(Boolean).join(" · ") || "Portfolio";

  const backdrop = document.getElementById("backdrop");
  if (backdrop) { backdrop.className = t.backdrop === "none" ? "" : `bg-${t.backdrop}`; backdrop.replaceChildren(...(t.backdrop === "mesh" ? [el("i"), el("i"), el("i")] : t.backdrop === "nebula" ? [el("i"), el("i"), el("s"), el("s")] : [])); }
  root.textContent = "";
  root.className = `b-${t.btnStyle} c-${t.cards} h-${t.hover}`;
  buildPage(data, t, root);
  interactions(root, t, off);
  if (t.card) playCard(root, data, off);
  if (t.playName) playName(root, off);
  off(startScene(canvas, t, off));
  return () => offs.splice(0).forEach((fn) => fn());
}
