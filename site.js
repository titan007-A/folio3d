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
// bright light covers the sky behind it instead of adding to it, so it keeps its own colour
const covers = (mat) => Object.assign(mat, blend(THREE.OneFactor, THREE.OneMinusSrcAlphaFactor));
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
// the page's camera, rebuilt from the pointer the same way startScene places it
const pageCamera = () => {
  const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  return (pointer) => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.position.set(pointer.x * 2.4, -pointer.y * 1.6, 14); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); return cam; };
};
// the pointer as the space scenes feel it: followed quickly but smoothly, with how present it is (k) and how fast it stirs
const spacePointer = (wanted) => {
  const m = { x: 0, y: 0, k: 0, stir: 0, dt: 0 }; let last = 0;
  return (raw) => {
    const now = performance.now(); m.dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    const here = wanted && raw?.here, f = m.k < 0.02 ? 1 : 1 - Math.exp(-m.dt * 20), dx = ((raw?.x || 0) - m.x) * f, dy = ((raw?.y || 0) - m.y) * f;
    m.x += dx; m.y += dy;
    const speed = m.dt && f < 1 ? Math.min(1, (Math.hypot(dx, dy) / m.dt) * 1.1) : 0;
    m.k += ((here ? 1 : 0) - m.k) * (1 - Math.exp(-m.dt * 3.5)); m.stir += (speed - m.stir) * (1 - Math.exp(-m.dt * (speed > m.stir ? 9 : 1.5)));
    return m;
  };
};
// the pointer bends the light of the stars behind it, as a small heavy thing would: they part round it and shine in a ring.
// uMouse: where it is on screen, its strength, the screen's shape
const mouseLens = () => ({ value: new THREE.Vector4(9, 9, 0, 1) });
const MOUSE_LENS = `uniform vec4 uMouse;
float lensed(inout vec4 c) { vec2 s = vec2(uMouse.w, 1.), d = (c.xy / c.w - uMouse.xy) * s; float L = length(d) + 1e-4, e = uMouse.z * .1, L2 = L + e * e / L * exp(-L * 2.2);
  c.xy += d / L * (L2 - L) / s * c.w; return exp(-pow((L2 - e * 1.15) * 13., 2.)) * uMouse.z; }`;
// faint far stars that twinkle
function farStars(n, spread, uTime, uPx, uMouse) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos.set([rnd(-spread, spread), rnd(-spread * 0.6, spread * 0.6), rnd(-90, -30)], i * 3); seed[i] = Math.random(); }
  return pointsOf(n, { position: pos, aSeed: seed }, glowMat(`${MOUSE_LENS} attribute float aSeed; uniform float uTime, uPx; varying vec3 vColor; varying float vAlpha;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.), c = projectionMatrix * mv; float ring = lensed(c); gl_Position = c; float b = pow(aSeed, 3.);
  vColor = mix(vec3(.72, .82, 1.), vec3(1., .88, .76), fract(aSeed * 9.)) * (1. + ring); vAlpha = (.22 + .78 * b) * (.65 + .35 * sin(uTime * (1. + aSeed * 3.) + aSeed * 60.)) * (1. + ring);
  gl_PointSize = uPx * (.9 + b * 1.5 + ring * .8) * (70. / -mv.z); }`, DOT_FS, { uTime, uPx, uMouse }));
}

// stardust: glittering grains the pointer sheds along its way. Each keeps its start, its push and its birth time, and the
// shader works out the rest, so a full trail costs next to nothing. Grains drift on and fade, or, given a hole, fall into it.
function stardust(n, uPx, tint, bright, off, uHole, much = 1) {
  const at = new Float32Array(n * 3), push = new Float32Array(n * 3), when = new Float32Array(n).fill(-99), seed = new Float32Array(n).map(Math.random), uClock = { value: 0 };
  const points = pointsOf(n, { position: at, aPush: push, aWhen: when, aSeed: seed }, glowMat(`attribute vec3 aPush; attribute float aWhen, aSeed; uniform float uClock, uPx; uniform vec3 uTint, uBright${uHole ? ", uHole" : ""}; varying vec3 vColor; varying float vAlpha;
void main() {
  float age = uClock - aWhen, life = ${uHole ? "1.3 + aSeed * 1.3" : "1. + aSeed * 1.3"}, k = age / life, puff = step(.9, fract(aSeed * 7.3));
  vColor = vec3(0.); vAlpha = 0.; gl_PointSize = 1.;
  if (k >= 1. || k < 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec3 p = position + aPush * (1. - exp(-age * 3.)) / 3.;
  ${uHole ? "vec3 d = p - uHole; float w = k * k * k * 3.4 + k * .5, c = cos(w), s = sin(w); d = vec3(d.x * c + d.y * s, (d.y * c - d.x * s) * mix(1., .35, k), d.z) * mix(1., .16, k * k); p = uHole + d;" : "p.y -= age * age * .12;"}
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  float glint = .55 + .45 * sin(age * (9. + aSeed * 22.) + aSeed * 60.);
  vColor = mix(uBright, uTint, smoothstep(.1, .8, k + puff));
  vAlpha = (1. - k) * sqrt(1. - k) * mix(glint, .11, puff) * smoothstep(0., .03, age);
  gl_PointSize = uPx * mix(2.5 + 5.5 * pow(fract(aSeed * 13.), 3.), 30., puff) * (1. - k * .4);
}`, DOT_FS, { uClock, uPx, uTint: { value: tint }, uBright: { value: bright }, ...(uHole && { uHole }) }), 6);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), here = new THREE.Vector3(), last = new THREE.Vector3(), dir = new THREE.Vector3(), spot = new THREE.Vector3(), g = points.geometry.attributes;
  let i = 0, going = false, owed = 0, idle = 0, rest = 0;
  const drop = (p, v, spread, kick) => {
    g.position.setXYZ(i, p.x + gauss() * spread, p.y + gauss() * spread, p.z); g.aPush.setXYZ(i, v.x + gauss() * kick, v.y + gauss() * kick, gauss() * kick);
    g.aWhen.setX(i, uClock.value); i = (i + 1) % n;
  };
  const sent = () => (g.position.needsUpdate = g.aPush.needsUpdate = g.aWhen.needsUpdate = true);
  return {
    points,
    tick(m, raw, cam) {
      uClock.value += m.dt; if (off || !raw?.here || !m.dt) { going = false; return; }
      ndc.set(raw.x * 2, -raw.y * 2); ray.setFromCamera(ndc, cam); here.copy(ray.ray.origin).addScaledVector(ray.ray.direction, 11);   // where the pointer itself is, not its eased shadow
      if (going) {
        const way = here.distanceTo(last), speed = way / m.dt; dir.copy(here).sub(last).multiplyScalar((0.35 / m.dt) * Math.min(1, 2.2 / (speed + 1e-3)));
        owed = Math.min(n / 12, owed + way * n * 0.075 * much); const c = Math.floor(owed); owed -= c;
        for (let k = 1; k <= c; k++) drop(spot.copy(last).lerp(here, k / c), dir, 0.075, 0.62);      // laid along the whole way, so a fast move leaves no gaps
        idle = way < .004 ? idle + m.dt : 0; rest += m.dt;
        if (idle > .12 && rest * much > .05) {                                  // held still: grains circle the pointer
          rest = 0; const a = uClock.value * 3.1 + Math.random() * .5, r = .42 + Math.random() * .2;
          for (const b of [a, a + 3.14]) { dir.set(-Math.sin(b) * 1.5 - Math.cos(b) * .5, Math.cos(b) * 1.5 - Math.sin(b) * .5, 0); drop(spot.set(here.x + Math.cos(b) * r, here.y + Math.sin(b) * r, here.z), dir, .02, .08); }
          sent();
        }
        if (c) sent();
      }
      last.copy(here); going = true;
    },
    burst(c) { if (off || !going) return; dir.set(0, 0, 0); for (let k = 0; k < c; k++) drop(here, dir, 0.04, 2.6); sent(); },
  };
}

// A few bright stars with the cross of light a telescope gives them, placed on the screen itself. The first one is the flash of a click.
const BRIGHT = [[-.82, .52, .9], [.9, .3, .55], [-.55, -.62, .5], [.62, .74, .7], [.34, -.86, .4], [-.95, -.2, .6], [.8, -.55, 1], [-.3, .86, .45], [.12, .6, .3], [-.7, .02, .35]];
function brightStars(uPx, tints, few) {
  const list = [[9, 9, 0], ...BRIGHT.slice(0, few)], n = list.length, at = new Float32Array(n * 3), col = new Float32Array(n * 3), nova = { value: new THREE.Vector3(9, 9, 9) }, shift = { value: new THREE.Vector3() }, uTime = { value: 0 };
  list.forEach((p, i) => { at.set(p, i * 3); const c = tints[i % tints.length]; col.set([c.x, c.y, c.z], i * 3); });
  const points = pointsOf(n, { position: at, aC: col }, glowMat(`attribute vec3 aC; uniform float uPx, uTime; uniform vec3 uNova, uShift; varying vec3 vColor; varying float vAlpha, vFlash;
void main() {
  float z = position.z; vec2 p = position.xy - uShift.xy * (.3 + z * .7); p.y = mod(p.y + uShift.z * (.25 + z * .5) + 1.1, 2.2) - 1.1;
  vFlash = z == 0. ? 1. : 0.; float k = vFlash > .5 ? exp(-uNova.z * 3.2) * step(uNova.z, 2.) : (.55 + .45 * z) * (.8 + .2 * sin(uTime * (.6 + z) + z * 40.));
  if (vFlash > .5) p = uNova.xy;
  gl_Position = vec4(p, 0., 1.); vColor = aC; vAlpha = k; gl_PointSize = uPx * (vFlash > .5 ? 190. * (.35 + .65 * k) : 26. + 58. * z);
}`, `varying vec3 vColor; varying float vAlpha, vFlash;
void main() { vec2 q = (gl_PointCoord - .5) * 2., a = abs(q); float d = dot(q, q); if (d > 1.) discard;
  float ray = exp(-a.x * 34.) * exp(-a.y * 4.2) + exp(-a.y * 34.) * exp(-a.x * 4.2), core = exp(-d * 190.) * 1.5 + exp(-d * 26.) * (.16 + vFlash * .5);
  gl_FragColor = glow((vColor * (ray * .8 + core) + vec3(exp(-d * 420.))) * vAlpha * (1. - d)); }`, { uPx, uTime, uNova: nova, uShift: shift }), 5);
  return { points, tick(time, dt, eased, scroll) { uTime.value = time; nova.value.z += dt; shift.value.set(eased.x * .07, -eased.y * .07, scroll * .9); }, flash(m) { nova.value.set(m.x, m.y, 0); } };
}

// The sky behind the space scenes: clouds of colour painted once, with a little noise so that dark tones show no steps.
// Only over a dark page and in place of the plain or nebula backdrop: light adds up to white on a pale page, and a grid has to show through.
// no THREE here: render() asks this even when three.js could not be loaded
const darkPage = (t) => { const n = parseInt(t.bg.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255 < .3; };
const ownSky = (t) => (t.scene === "galaxy" || t.scene === "black-hole") && (t.backdrop === "none" || t.backdrop === "nebula") && darkPage(t);
function paintedSky(t, soft) {
  const W = soft ? 384 : innerWidth >= 820 ? 768 : 480, H = Math.max(64, Math.min(1024, Math.round(W * innerHeight / innerWidth))), data = new Uint8Array(W * H * 4);
  const c = srgb(t.bg), a = srgb(t.accent), b = srgb(t.accent2), blue = (k) => a.clone().lerp(srgb("#3a2bff"), k);
  // each cloud: middle (from the bottom left), size, colour, strength
  const clouds = t.scene === "galaxy"
    ? [[.84, .34, .75, b, .3], [.06, .9, .85, blue(.55), .32], [.42, .55, .6, blue(.3), .08]]
    : [[.86, .78, .6, b, .2], [.02, .04, .8, srgb("#2a4aa0"), .34], [.3, 1, .5, srgb("#4a3090"), .22]];
  const N = 64, grid = Float32Array.from({ length: N * N }, Math.random), at = (i, j) => grid[(j & 63) * N + (i & 63)];
  const noise = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v);
    return (at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q;
  };
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) {
    const u = x / W, v = y / H, X = x / H * 2.2, Y = v * 2.2, warp = noise(X + 7, Y + 3) * 1.6;
    const thick = .25 + 1.5 * Math.max(0, noise(X + warp, Y + warp) * .55 + noise(X * 2.3 + warp, Y * 2.3) * .3 + noise(X * 5.1, Y * 5.1 + warp) * .15 - .22);
    let r = c.x, g = c.y, l = c.z;
    for (const [cx, cy, size, col, k] of clouds) {
      const dx = (u - cx) / size, dy = (v - cy) / size, d = dx * dx + dy * dy; if (d >= 1) continue;
      const m = (1 - d) * (1 - d) * k * thick; r += (col.x - r) * m; g += (col.y - g) * m; l += (col.z - l) * m;
    }
    const e = Math.random(); data[o] = r * 255 + e; data[o + 1] = g * 255 + e; data[o + 2] = l * 255 + e; data[o + 3] = 255;
  }
  const map = new THREE.DataTexture(data, W, H); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { uSky: { value: map } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`, fragmentShader: `uniform sampler2D uSky; varying vec2 vUv; void main() { gl_FragColor = texture2D(uSky, vUv); }` }));
  quad.frustumCulled = false; return quad;
}

// The sky is drawn large once, then copied under every frame: a copy costs the processor far less than drawing it again
function skyCopy(renderer, t, soft) {
  const gl = renderer.getContext(), sky = paintedSky(t, soft), scene = new THREE.Scene(), eye = new THREE.Camera(), size = new THREE.Vector2(); let big = null;
  scene.add(sky); renderer.autoClearColor = false;
  return {
    draw() {
      renderer.getDrawingBufferSize(size); const { x: w, y: h } = size;
      if (big?.width !== w || big.height !== h) {
        big?.dispose(); big = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
        renderer.setRenderTarget(big); renderer.render(scene, eye); renderer.setRenderTarget(null);
      }
      gl.clear(gl.STENCIL_BUFFER_BIT);          // first: the browser empties a canvas it has shown at the next clear or draw, and would take the copy with it
      renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, renderer.properties.get(big).__webglFramebuffer); renderer.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    },
    dispose() { big?.dispose(); sky.material.uniforms.uSky.value.dispose(); sky.material.dispose(); sky.geometry.dispose(); },
  };
}

// ===== Galaxy =====
// Density-wave model: a star at distance a goes round an ellipse whose tilt grows with a. Neighbouring
// ellipses crowd together into two arms, so the arms keep their shape while every star keeps moving.
// The disc's light (gas, dust, pink star-forming regions and the faint stars) is painted once into a picture when
// the page opens; each frame lays that picture down and moves only the brighter stars, so it runs without a graphics card too.
// The pointer has gravity: it winds stars and gas into a small whirl, leaves a lit wake and sheds stardust.
const TRAIL = 3;
function galaxyScene(t, wide, side, renderer, soft) {
  const group = new THREE.Group(), disc = new THREE.Group(), spin = new THREE.Group(), px = Math.min(devicePixelRatio, soft ? 0.8 : 1.5);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cream = srgb("#fff0d8"), warm = srgb("#ffbb70"), ember = srgb("#ff8a4a"), ice = srgb("#7aa2ff"), c1 = srgb(t.accent), c2 = srgb(t.accent2), rose = c1.clone().lerp(srgb("#ff9a5c"), 0.35), violet = c1.clone().lerp(srgb("#5a4dff"), 0.6);
  const R = 9.5, TWIST = 0.74, half = R * 1.12;
  const trail = Array.from({ length: TRAIL }, () => new THREE.Vector4(99, 99, 0, 0));
  const U = { uTime: { value: 0 }, uForm: { value: calm ? 1 : 0 }, uPx: { value: px }, uDim: { value: 1 }, uWave: { value: 99 }, uWaveAt: { value: new THREE.Vector2() },
    uPtr: { value: new THREE.Vector4(99, 99, 0, 0) }, uTrail: { value: trail } };
  const ORBIT = `vec3 orbit(float a, float phi, float y, float je, float jt) {
  float x = a / ${R.toFixed(1)}, e = 1. - .45 * smoothstep(0., .18, x) * (1. - smoothstep(.92, 1.08, x)) + je, th = a * ${TWIST} + jt;
  vec2 q = vec2(cos(phi) * a, sin(phi) * a * e);
  return vec3(q.x * cos(th) - q.y * sin(th), y, q.x * sin(th) + q.y * cos(th)); }`;
  const orbit = (a, phi, je = 0, jt = 0) => {
    const x = a / R, e = 1 - 0.45 * sstep(0, 0.18, x) * (1 - sstep(0.92, 1.08, x)) + je, th = a * TWIST + jt, qx = Math.cos(phi) * a, qy = Math.sin(phi) * a * e;
    return [qx * Math.cos(th) - qy * Math.sin(th), qx * Math.sin(th) + qy * Math.cos(th)];
  };
  // what a click and the pointer do to a place in the disc. uPtr: x, z, presence, how fast it is stirring; uTrail: followers behind the pointer, x, z and the push there
  const TOUCH = `uniform float uWave; uniform vec2 uWaveAt; uniform vec4 uPtr, uTrail[${TRAIL}];
float wave(vec2 p) { float d = length(p - uWaveAt) - uWave * 6.5; return exp(-d * d * 2.2) * exp(-uWave * 1.1); }
vec2 whirl(vec2 p, float dir) { vec2 d = p - uPtr.xy; float g = exp(-dot(d, d) * .42) * uPtr.z, a = dir * g * (.1 + .2 * uPtr.w), c = cos(a), s = sin(a);
  return uPtr.xy + vec2(d.x * c - d.y * s, d.x * s + d.y * c) * (1. - dir * .05 * g); }
vec3 wake(vec2 p) { vec3 o = vec3(0.); for (int i = 0; i < ${TRAIL}; i++) { vec2 d = p - uTrail[i].xy; float g = exp(-dot(d, d) * .6); o += vec3(uTrail[i].zw, length(uTrail[i].zw)) * g; }
  return o / (1. + length(o.xy) * 1.3 + o.z * .5); }   // levels off, so nothing is torn out of the disc
float near(vec2 p) { vec2 d = p - uPtr.xy; return exp(-dot(d, d) * .8) * uPtr.z; }`;

  // ---- the stars. All of them shape the arms; the first ones ("live") are drawn moving, the rest are painted into the picture
  const n = Math.round(t.density * (soft ? 900 : wide ? 1750 : 800)), live = Math.round(t.density * (soft ? 100 : wide ? 420 : 200)), hR = 3.6, cut = 1 - Math.exp(-R / hR);
  const A = new Float32Array(live), P = new Float32Array(live), Y = new Float32Array(live), S = new Float32Array(live), J = new Float32Array(live * 2), col = new Float32Array(live * 3);
  const room = Math.round(n * 1.15), sPos = new Float32Array(room * 3), sCol = new Float32Array(room * 3), sSize = new Float32Array(room); let ns = 0;
  const G = 256, light = new Float32Array(G * G), arms = new Float32Array(G * G), spots = [];
  const cellOf = (x, z) => { const gx = Math.floor((x / half * 0.5 + 0.5) * G), gz = Math.floor((z / half * 0.5 + 0.5) * G); return gx < 0 || gz < 0 || gx >= G || gz >= G ? -1 : gz * G + gx; };
  const mixc = (a, b, k) => [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k];
  for (let i = 0; i < n; i++) {
    const bulge = Math.random() < 0.13, a = Math.min(R * 1.04, bulge ? Math.abs(gauss()) * 2.1 + 0.04 : -Math.log(1 - Math.random() * cut) * hR + Math.random() * 0.6), x = a / R;
    const phi = rnd(0, Math.PI * 2), je = gauss() * 0.04, jt = gauss() * (Math.random() < 0.38 ? 0.62 : 0.17);
    // gold in the middle, then rose and violet, then blue, with the accent colour out at the rim
    const hue = x + gauss() * 0.14, dye = Math.random(), c = bulge || hue < 0.15 ? mixc(warm, cream, rnd(0, 0.7)) : dye < 0.14 ? mixc(cream, ice, rnd(0, 0.5))
      : hue < 0.3 ? mixc(warm, rose, rnd(0.2, 1)) : hue < 0.46 ? mixc(rose, violet, rnd(0.3, 1)) : dye < 0.36 ? mixc(violet, ice, rnd(0, 0.6)) : mixc(ice, c2, rnd(0, 0.9));
    const [X, Z] = orbit(a, phi, je, jt), cell = cellOf(X, Z);
    if (cell >= 0) { light[cell] += 1; if (a > 1.6) { arms[cell] += 1; if (i % 3 === 0) spots.push(X, Z, cell); } }
    if (i < live) {
      A[i] = a; P[i] = phi; J[i * 2] = je; J[i * 2 + 1] = jt; S[i] = Math.random() ** 2.8; col.set(c, i * 3);   // mostly the brighter ones
      Y[i] = gauss() * (bulge ? 0.75 * Math.exp(-a / 1.5) + 0.05 : 0.06 + 0.08 * x);
    } else { const b = Math.random() ** 5, k = (0.2 + 0.8 * b) * (0.45 + 0.65 * sstep(0.8, 3.4, a)); sPos.set([X, 0, Z], ns * 3); sCol.set([c[0] * k, c[1] * k, c[2] * k], ns * 3); sSize[ns++] = .7 + b * 2.1; }
  }
  const stars = pointsOf(live, { aA: A, aP: P, aY: Y, aS: S, aC: col, aJ: J }, glowMat(`${ORBIT}${TOUCH}
attribute float aA, aP, aY, aS; attribute vec2 aJ; attribute vec3 aC;
uniform float uTime, uForm, uPx, uDim; uniform vec3 uC2; varying vec3 vColor; varying float vAlpha;
void main() {
  float late = min(.5, aA * .04 + fract(aP * 53.1) * .12), f = smoothstep(late, late + .5, uForm), g = 1. - f; g = g * g;     // g: still part of the swirl it forms from
  vec3 p = orbit(aA * (1. + g * 1.4), aP + uTime * .5 / (.6 + aA) - g * 2.8, aY * (1. + g * 5.), aJ.x, aJ.y);
  float w = wave(p.xz); p.xz += normalize(p.xz - uWaveAt + 1e-4) * w * .22;
  float by = near(p.xz); vec3 k = wake(p.xz); p.xz = whirl(p.xz, 1.) + k.xy; p.y += (aS - .25) * (k.z * .2 + by * .12);   // stirred stars lift out of the plane
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  float lit = min(w * 2.6 + k.z * .7 + by * .3, 2.2) * (.15 + .85 * smoothstep(.5, 3., aA));   // the core is bright enough already
  vColor = mix(aC, uC2, min(lit * .3, .45)) * (1. + lit * .8) * uDim;                       // stirred stars take the accent colour, not plain white
  vAlpha = (.14 + .86 * aS) * (1. + lit * .55) * f * (.22 + .78 * smoothstep(.3, 3.2, aA));   // the core is a glow, not a heap of white dots
  gl_PointSize = (1.05 + aS * 1.6 + lit * aS * .4) * uPx * clamp(15. / -mv.z, .8, 1.7);
}`, DOT_FS, { ...U, uC2: { value: c2 } }), 3);

  // ---- where the arms are: the stars' own crowding on a grid, smoothed
  const blur = (a, r, passes) => {                                       // a running sum: as fast for a wide blur as for a narrow one
    const tmp = new Float32Array(G * G), line = (src, dst, at, step) => {
      let s = src[at] * r; for (let d = 0; d <= r; d++) s += src[at + d * step];
      for (let i = 0; i < G; i++) { dst[at + i * step] = s / (2 * r + 1); s += src[at + Math.min(G - 1, i + r + 1) * step] - src[at + Math.max(0, i - r) * step]; }
    };
    for (let k = 0; k < passes; k++) { for (let y = 0; y < G; y++) line(a, tmp, y * G, 1); for (let x = 0; x < G; x++) line(tmp, a, x, G); }
  };
  blur(light, 3, 3); const around = arms.slice(); blur(arms, 2, 3); blur(around, 9, 3);   // arms against their surroundings
  const lightMax = light.reduce((m, v) => Math.max(m, v), 0) || 1, contrast = new Float32Array(G * G), pix = new Uint8Array(G * G * 4);
  for (let i = 0; i < G * G; i++) contrast[i] = around[i] > 0.02 ? arms[i] / around[i] : 0;
  blur(contrast, 2, 2);
  for (let gz = 0; gz < G; gz++) for (let gx = 0; gx < G; gx++) {
    const i = gz * G + gx, x = ((gx + 0.5) / G * 2 - 1) * half, z = ((gz + 0.5) / G * 2 - 1) * half, r = Math.hypot(x, z), ang = Math.atan2(z, x) - 0.1, j = cellOf(Math.cos(ang) * r * 1.035, Math.sin(ang) * r * 1.035);
    const lane = Math.max(0, (j < 0 ? 0 : contrast[j]) - contrast[i] - 0.12) * sstep(1.4, 2.8, r) * (1 - sstep(6.5, 8.8, r));   // dust: just inside an arm
    pix[i * 4] = 255 * Math.pow(light[i] / lightMax, 0.42);
    pix[i * 4 + 1] = 255 * Math.min(1, Math.max(0, contrast[i] - 0.85) * 0.9) * (1 - sstep(8, 10, r));
    pix[i * 4 + 2] = 255 * Math.min(1, lane * 1.8); pix[i * 4 + 3] = 255;
  }
  // young blue stars and pink knots stay in the arms (they are born there and do not live long)
  for (let s = 0; s < spots.length && ns < room; s += 3) {
    if (Math.random() > Math.min(1, Math.max(0, contrast[spots[s + 2]] - 0.9) / 1.2) ** 2 * 1.4) continue;
    const knot = Math.random() > 0.92, b = Math.random() ** 3, c = knot ? mixc(c1, cream, 0.12) : mixc(ice, c2, rnd(0, 0.8)), k = knot ? 0.9 : 0.15 + 0.75 * b;
    sPos.set([spots[s] + gauss() * 0.1, 0, spots[s + 1] + gauss() * 0.1], ns * 3); sCol.set([c[0] * k, c[1] * k, c[2] * k], ns * 3); sSize[ns++] = knot ? 3 : 1.6 + b * 1.8;
  }

  // ---- the painting. Colours are kept as square roots, so the dark shades keep their steps
  const map = new THREE.DataTexture(pix, G, G); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const GAS = soft ? 768 : wide ? 1536 : 768, RES = soft ? 1536 : wide ? 2048 : 1024;
  const wash = new THREE.WebGLRenderTarget(GAS, GAS, { depthBuffer: false }), dots = new THREE.WebGLRenderTarget(RES, RES, { depthBuffer: false }), picture = new THREE.WebGLRenderTarget(RES, RES, { depthBuffer: false, generateMipmaps: !soft, minFilter: soft ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter });
  picture.texture.anisotropy = soft ? 1 : 8;
  const eye = new THREE.Camera(), used = [];
  const paint = (target, ...things) => { const easel = new THREE.Scene(); easel.add(...things); renderer.setRenderTarget(target); renderer.render(easel, eye); things.forEach((o) => used.push(o.geometry, o.material)); };
  const sheet = (fragmentShader, uniforms) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`, fragmentShader }));
    m.frustumCulled = false; return m;
  };
  paint(wash, sheet(`${NOISE} uniform sampler2D uMap; uniform vec3 uWarm, uEmber, uRose, uViolet, uIce, uC1, uC2; varying vec2 vUv;
void main() {
  vec2 p = (vUv - .5) * ${(half * 2).toFixed(3)}; float r = length(p) + 1e-4, w = r * ${TWIST};
  vec2 e = vec2(p.x * cos(w) + p.y * sin(w), p.y * cos(w) - p.x * sin(w)) / r;                  // the direction, unwound: the same all along an arm
  vec2 bend = vec2(fbm(p * 1.1 + 1.7), fbm(p * 1.1 + 8.3)) - .47, q = p + bend * 1.6;
  vec2 curl = vec2(noise(p * 4.3 + bend * 3.), noise(p * 4.3 + 31. - bend * 3.)) - .5;
  vec4 m = texture2D(uMap, vUv + bend * .035 + curl * .012);                                                        // ragged edges, not round ones
  float clump = fbm(q * 1.7), fine = fbm(q * 5.5 + 5.), streak = fbm3(vec3(e * 4.5, r * 1.5 + bend.x * 2.));
  float body = pow(m.r, 1.5), arm = m.g * smoothstep(1.2, 3., r) * smoothstep(.1, .3, m.r);
  float tone = r + (clump - .47) * min(3.2, r);                                                                           // the colours run into each other like ink, not in rings
  vec3 c = mix(uEmber, uRose, smoothstep(.9, 2.2, tone)); c = mix(c, uViolet, smoothstep(2.2, 3.8, tone)); c = mix(c, uIce, smoothstep(3.6, 5.6, tone)); c = mix(c, uC2, smoothstep(5.2, 8.4, tone) * .75 + arm * .12);
  c *= c * 1.25;                                                                                                    // deeper: this is light, and light adds up towards white
  vec3 lit = c * body * (1.3 + arm * (1.5 + 7.5 * clump * clump)) * (.45 + 1.15 * streak) * (1. + 1.4 * smoothstep(3., 7., r));   // the outer arms are faint: lifted, so they carry colour too
  lit += uC1 * arm * smoothstep(.5, .78, fine) * smoothstep(.42, .62, clump) * smoothstep(1.8, 3., r) * (1. - smoothstep(7., 9., r)) * 1.9;       // star-forming regions
  lit += uIce * arm * smoothstep(.62, .8, fbm(q * 9. + 2.)) * .16;                                                // knots of young stars
  float veins = smoothstep(.5, .72, fbm3(vec3(e * 8., r * 2.6 + bend.y * 3.)));                                     // thin feathers of dust across the disc
  // threads: where a noise crosses its middle it draws a thin line; three sizes of them, pulled along the arms
  vec2 t1 = q * 2.4 + curl * .8, t2 = q * 5.8 + curl * 1.1, t3 = q * 13. + curl * 1.4;
  float thread = pow(1. - abs(noise(t1) * 2. - 1.), 7.) * .75 + pow(1. - abs(noise(t2) * 2. - 1.), 6.) * .5 + pow(1. - abs(noise(t3) * 2. - 1.), 5.) * .3;
  float grain = noise(q * 22.) * .5 + noise(q * 47.) * .5;
  lit *= .72 + .56 * grain;
  float lane = thread * (m.b * 1.9 + (.12 + m.g * .8) * .62 * smoothstep(.9, 2.2, r)) * (1. - smoothstep(7., 9., r)) + m.b * (.15 + .65 * fine) + veins * .42 * smoothstep(.8, 2., r) * (1. - smoothstep(6., 8.5, r)) * (.5 + clump);
  lit += uWarm * (exp(-r * r * 1.6) * .16 + exp(-r * .95) * .06);                                                  // the light of the core
  vec3 veil = exp(-lane * vec3(1.1, 2., 2.6));                                                                      // dust lets red through longest, so its edges glow brown-red
  gl_FragColor = vec4(sqrt(clamp(lit * veil, 0., 1.)), veil.g);
}`, { uMap: { value: map }, uWarm: { value: warm }, uEmber: { value: ember }, uRose: { value: rose }, uViolet: { value: violet }, uIce: { value: ice }, uC1: { value: c1 }, uC2: { value: c2 } }));
  const faint = pointsOf(room, { position: sPos, aC: sCol, aS: sSize }, glowMat(`attribute vec3 aC; attribute float aS; varying vec3 vColor;
void main() { vColor = aC; gl_Position = vec4(position.xz / ${half.toFixed(3)}, 0., 1.); gl_PointSize = aS * ${(RES / 1500).toFixed(3)} + .9; }`,
  `varying vec3 vColor; void main() { vec2 q = gl_PointCoord - .5; float d = dot(q, q) * 4.; if (d > 1.) discard; gl_FragColor = vec4(vColor * (1. - d), 0.); }`, {}), 2);
  faint.geometry.setDrawRange(0, ns); faint.material.depthTest = false;
  paint(dots, faint);
  paint(picture, sheet(`uniform sampler2D uWash, uDots; varying vec2 vUv; void main() { vec4 g = texture2D(uWash, vUv); const float o = ${(1.2 / GAS).toFixed(6)};
  vec3 soften = (texture2D(uWash, vUv + vec2(o, 0.)).rgb + texture2D(uWash, vUv - vec2(o, 0.)).rgb + texture2D(uWash, vUv + vec2(0., o)).rgb + texture2D(uWash, vUv - vec2(0., o)).rgb) * .25;
  g.rgb = max(g.rgb + (g.rgb - soften) * 1.4, 0.);                                                                   // sharpened once, here
  vec3 c = 1.2 * (g.rgb * g.rgb + texture2D(uDots, vUv).rgb * (.25 + .75 * g.a));
  float m = max(max(c.r, c.g), c.b) + 1e-4, rim = 1. - smoothstep(.74, .87, length(vUv - .5) * 2.);
  c = mix(1. - exp(-c), c * (1. - exp(-m)) / m, .8 - .6 * smoothstep(.8, 3., m));                                      // eased off before white by brightness, so bright places keep their colour
  c *= mix(.78, 1.24, smoothstep(.05, .4, max(max(c.r, c.g), c.b))) * rim;                                            // and a little more contrast
  gl_FragColor = vec4(c, max(max(max(c.r, c.g), c.b), (1. - g.a) * ${darkPage(t) ? ".42" : "0."} * rim)); }`,         // opacity: light covers what is behind it, and over a dark page so does dust
    { uWash: { value: wash.texture }, uDots: { value: dots.texture } }));
  renderer.setRenderTarget(null); map.dispose(); wash.dispose(); dots.dispose(); used.forEach((o) => o.dispose());

  // the painting lies in the disc on a net, so the whirl, wakes and waves are worked out per corner, not per pixel
  const net = new THREE.RingGeometry(0.001, half * 0.88, soft ? 56 : 112, soft ? 20 : 40); net.rotateX(-Math.PI / 2);   // round: no pixels spent on empty corners
  const gas = new THREE.Mesh(net, glowMat(`${TOUCH} varying vec2 vUv; varying float vLit;
void main() { vec2 p = position.xz; vec3 k = wake(p); vec2 s = whirl(p, -1.) - k.xy; vLit = wave(p) * 2.4 + k.z * .55 + near(p) * .22;
  vUv = s / ${(half * 2).toFixed(3)} + .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  `uniform sampler2D uPic; uniform float uGlow; uniform vec3 uC2; varying vec2 vUv; varying float vLit;
void main() { vec4 c = texture2D(uPic, vUv); float k = .035 + c.b * .4; gl_FragColor = (c + vec4(c.rgb + uC2 * k, c.a + k) * vLit) * uGlow; }`,
  { ...U, uPic: { value: picture.texture }, uGlow: { value: 0 }, uC2: { value: c2 } }));
  covers(gas.material); gas.renderOrder = 1; gas.material.side = THREE.DoubleSide; gas.frustumCulled = false;
  // the core stands out of the disc: a small soft warm light
  const core = billboard(`uniform vec3 uCream, uWarm; uniform float uGlow; varying vec2 vP;
void main() { float r2 = dot(vP, vP); if (r2 > 1.) discard; float r = sqrt(r2), g = (exp(-r2 * 34.) * .4 + exp(-r * 4.6) * .26) * (1. - r2);
  gl_FragColor = glow(mix(uWarm, uCream, exp(-r2 * 12.)) * g * uGlow); }`,
  { uSize: { value: 2.3 }, uCream: { value: cream }, uWarm: { value: warm }, uGlow: gas.material.uniforms.uGlow }, 2);

  spin.add(gas, core, stars); disc.add(spin); disc.scale.setScalar(wide ? 1.25 : 1);
  const mouse = mouseLens(), sparks = stardust(soft ? 420 : 900, U.uPx, c2, cream, calm || !t.sceneMouse, null, .5);
  const bright = brightStars(U.uPx, [cream, ice, warm, c2], wide && !soft ? 10 : 5);
  group.add(farStars(soft ? 700 : wide ? 1600 : 800, 70, U.uTime, U.uPx, mouse), disc, sparks.points, bright.points);

  const base = wide ? new THREE.Vector3(side || 6.3, -4.2, 0) : new THREE.Vector3(0, -5.6, -7);
  const camOf = pageCamera(), ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3(), up = new THREE.Vector3(), q = new THREE.Quaternion(), o = new THREE.Vector3();
  const follow = spacePointer(t.sceneMouse && !calm), to = new THREE.Vector3();
  let born = 0, sm = -1, on = false, seen = false;
  const tick = (time, scroll, pointer, dt, raw) => {
    if (!born) born = performance.now();                                // the intro starts with the first frame drawn
    const k = Math.min(1, (performance.now() - born) / 3600), m = follow(raw);
    U.uForm.value = calm ? 1 : 1 - Math.pow(1 - k, 3);                   // by the clock, eased out
    U.uTime.value = time; U.uWave.value += m.dt; bright.tick(time, m.dt, pointer, scroll);
    sm = sm < 0 || calm ? scroll : sm + (scroll - sm) * (1 - Math.exp(-m.dt * 5));   // follow the scroll softly
    // the flight: tilted below the name, then closer and more face-on, then turning away and up, so its bright core is clear of the contact text; the disc leans towards the pointer
    disc.position.set(keyed(sm, [[0, base.x], [0.35, 0]]), keyed(sm, [[0, base.y], [0.35, wide ? -1.6 : -2.6], [0.7, wide ? -1 : -2.2], [1, wide ? 1.6 : -0.6]]), base.z + keyed(sm, [[0, 0], [0.35, 2.6], [1, 4.2]]));
    disc.rotation.set(keyed(sm, [[0, -1.1], [0.35, -0.72], [0.7, -1.3], [1, -0.95]]) + pointer.y * 0.18, pointer.x * 0.15 + sm * 1.1, 0.28 - pointer.x * 0.08);
    spin.rotation.y = -time * 0.03;
    U.uDim.value = 1 - (wide ? 0.35 : 0.6) * sstep(0.1, 0.3, sm) + (wide ? 0.15 : 0) * sstep(0.8, 1, sm);   // dimmer behind the text, most of all on a phone
    gas.material.uniforms.uGlow.value = U.uDim.value * sstep(0.2, 1, U.uForm.value);
    mouse.value.set(m.x * 2, -m.y * 2, m.k * (0.65 + 0.35 * m.stir), innerWidth / innerHeight);
    // where the pointer meets the disc
    const cam = camOf(pointer); spin.updateWorldMatrix(true, false); spin.getWorldQuaternion(q); spin.getWorldPosition(o);
    sparks.tick(m, raw, cam);
    plane.setFromNormalAndCoplanarPoint(up.set(0, 1, 0).applyQuaternion(q), o);
    ray.setFromCamera(mouse.value, cam);
    on = !!ray.ray.intersectPlane(plane, hit) && spin.worldToLocal(hit).length() < R * 1.5;
    // Everything the pointer does to the disc runs through followers that ease after it, so a slow hand moves the gas as evenly as a fast one
    if (on) {
      if (!seen) { seen = true; U.uPtr.value.set(hit.x, hit.z, 0, 0); for (const s of trail) s.set(hit.x, hit.z, 0, 0); }
      to.copy(hit);
    } else if (U.uPtr.value.z < 0.004) seen = false;
    const P = U.uPtr.value, near = 1 - Math.exp(-m.dt * 9); P.x += (to.x - P.x) * near; P.y += (to.z - P.y) * near;
    P.z += ((on ? m.k : 0) - P.z) * (1 - Math.exp(-m.dt * 4)); P.w += (m.stir - P.w) * (1 - Math.exp(-m.dt * 4));
    let ax = P.x, ay = P.y;
    trail.forEach((s, i) => {
      const f = 1 - Math.exp(-m.dt * (5.5 - i * 1.5)), mx = (ax - s.x) * f, my = (ay - s.y) * f; s.x += mx; s.y += my;
      const v = m.dt ? 1 / m.dt : 0, sp = Math.hypot(mx, my) * v, g = P.z * 0.34 / (sp + 5), e = 1 - Math.exp(-m.dt * 5);      // levels off: a fast throw pushes no harder than a brisk one
      s.z += (mx * v * g - s.z) * e; s.w += (my * v * g - s.w) * e; ax = s.x; ay = s.y;
    });
  };
  const burst = () => {
    const at = on && hit.length() < R ? hit : { x: rnd(-3, 3), z: rnd(-3, 3) };
    U.uWaveAt.value.set(at.x, at.z); U.uWave.value = 0; sparks.burst(soft ? 60 : 110); if (mouse.value.z > .05) bright.flash(mouse.value);
  };
  return { group, tick, burst, pixelRatio: px, space: true, sharpness: (r) => (U.uPx.value = r), dispose: () => picture.dispose() };
}

// ===== Black hole =====
// Real light paths, worked out once. Gravity round the hole is the same on every side (Schwarzschild, in units of its
// radius), so a ray's path depends only on how close it was aimed. All paths go into one table when the page opens:
// for a ray aimed b from the centre, how far from the hole it is after turning through an angle. Each pixel then looks up
// where its ray crosses the plane of the disc, the first and the second time, which draws the arcs over and under the
// hole with no stepping at all. The gas goes round faster inside, the side coming towards us is
// brighter and hotter (Doppler), light from deep down is dimmed. A click sends a ripple through space.
const B_FALL = 2.598, B_MAX = 12.5, TURN = 3 * Math.PI;                 // aimed closer than B_FALL, a ray falls in
let paths = null;
const lightPaths = () => {
  if (paths) return paths;
  const W = 512, H = 384, sub = 4, h = TURN / (H - 1) / sub, data = new Uint16Array(W * H * 4), half = THREE.DataUtils.toHalfFloat;
  for (let x = 0; x < W; x++) {
    // both halves of the table are finest next to B_FALL, where paths change fastest
    const k = (x % 256) / 255, b = x < 256 ? B_FALL * (1 - (1 - k) ** 2) + 1e-3 : B_FALL + (B_MAX - B_FALL) * k * k + 1e-5;
    // green and blue: the glow round the hole, near and wide. It goes on inside the edge, so the shader can fade it over a pixel there
    const s = Math.max(0, b - B_FALL), ring = half(Math.exp(-s * 1.3) * 0.09), haze = half(Math.exp(-s * 0.4) * 0.07 * (1 - sstep(3.6, 7, b)));
    let u = 0, du = 1 / b, end = -1;                                    // red: u = 1 / distance; u'' = 1.5 u^2 - u
    for (let y = 0; y < H; y++) {
      data.set([half(end < 0 ? u : end), ring, haze, 0], (y * W + x) * 4);
      for (let s = 0; s < sub && end < 0; s++) { const a = 1.5 * u * u - u; u += du * h + (a * h * h) / 2; du += ((a + 1.5 * u * u - u) * h) / 2; if (u >= 1) end = 1; else if (u < 0) end = 0; }
    }
  }
  return (paths = { data, W, H });
};
function blackHoleScene(t, wide, side, renderer, soft) {
  const group = new THREE.Group(), hole = new THREE.Group(), mouse = mouseLens(), px = Math.min(devicePixelRatio, soft ? 0.75 : wide ? 1.5 : 1.25), uPx = { value: px };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RS = wide ? 0.6 : 0.46, BOUND = 11.6, TALL = 0.62;   // the hole's radius in scene units; the half-width of the box it is drawn in, and the box's height against its width
  const hot = srgb("#fff6ea"), c1 = srgb(t.accent), c2 = srgb(t.accent2);
  const { data, W, H } = lightPaths(), table = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  table.magFilter = table.minFilter = THREE.LinearFilter; table.needsUpdate = true;

  // the disc's gas, painted once: across is the angle, up is from the inner edge to the outer. Red: how dense (streaks, finer threads, clumps), green: how hot
  const streaks = new THREE.WebGLRenderTarget(soft ? 768 : 1024, soft ? 128 : 256, { depthBuffer: false, generateMipmaps: !soft, minFilter: soft ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping });
  const brush = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `${NOISE} varying vec2 vUv; void main() { float a = vUv.x * 6.2831853, l = log(3. + 6.5 * vUv.y); vec2 e = vec2(cos(a), sin(a));
  float f = vUv.y, r = 3. + 6.5 * f, d = (.6 + 1.05 * (fbm3(vec3(e * 1.5, l * 15.)) - .47) + .8 * (fbm3(vec3(e * 3.4, l * 44. + 7.)) - .47)) * (.75 + .55 * fbm3(vec3(e * 5., l * 7. + 31.)));
  gl_FragColor = vec4(max(d, 0.) * smoothstep(0., .045, f) * pow(1. - f, 1.6), pow(3. / r, .75) * pow(max(1. - .9 * sqrt(3. / r), 0.), .25), 0., 1.); }` })), easel = new THREE.Scene();
  brush.frustumCulled = false; easel.add(brush); renderer.setRenderTarget(streaks); renderer.render(easel, new THREE.Camera()); renderer.setRenderTarget(null);
  brush.geometry.dispose(); brush.material.dispose();

  const U = { uTime: { value: 0 }, uIgnite: { value: calm ? 1 : 0 }, uBoom: { value: 0 }, uDim: { value: 1 }, uInv: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() },
    uMouse: mouse, uSpot: { value: new THREE.Vector3(99, 99, 0) }, uRip: { value: new THREE.Vector3(0, 0, 9) } };
  const lens = billboard(`uniform sampler2D uPaths, uGas; uniform mat4 uInv; uniform vec4 uMouse; uniform vec3 uEye, uHot, uC1, uC2, uSpot, uRip; uniform float uTime, uIgnite, uBoom, uDim, uMouseR, uSpan; uniform vec2 uMouseAt; varying vec2 vP; varying vec3 vWorld;
const float TAU = 6.2831853;
vec3 path(float x, float turn) { return textureLod(uPaths, vec2(x, (.5 + turn * ${((H - 1) / TURN).toFixed(5)}) / ${H}.), 0.).rgb; }   // red: 1 / distance from the hole after turning that far
vec4 disc(float r, vec2 c, float spinY, float lod) {                   // c: direction in the disc; spinY: how the ray goes round the hole's axis
  float f = (r - 3.) / 6.5, i3 = inversesqrt(r * r * r), w = 4. * i3;  // from the innermost stable orbit (3) out to 9.5; w: inner gas laps faster
  float a = atan(c.y, c.x) / TAU; vec2 q = c * r - uSpot.xy; float heat = max(0., 1. - dot(q, q) * .05); heat *= heat * uSpot.z;   // the pointer warms the gas
  // the gas shears as it turns, so two copies take turns: each fades out before it is wound up too tight
  ${soft ? "vec2 g = textureLod(uGas, vec2(a - uTime * .07, f), 0.).rg;" : `float p = fract(uTime / 18.), p2 = fract(p + .5), k = abs(p * 2. - 1.);
  vec2 g = mix(textureLod(uGas, vec2(a - w * (p - .5) * 18. / TAU, f), lod).rg, textureLod(uGas, vec2(a + .37 - w * (p2 - .5) * 18. / TAU, f), lod).rg, k);`}
  float temp = g.g * 1.9, dens = g.r * smoothstep(0., .2, uIgnite * 1.25 - (1. - f));                  // lights up from the outside in
  float D = sqrt(1. - 1.5 / r) / (1. - .70711 * i3 * spinY);           // Doppler and gravity together, exact for gas on a circular orbit
  float I = temp * D * D * sqrt(D) * dens * (1. + uBoom + heat * .6) * uDim, tc = clamp(temp * D * .82 + heat * .12, 0., 1.6);
  vec3 hot = mix(uHot, vec3(.8, .9, 1.), clamp(spinY * .3 - .15, 0., .75));            // gas coming straight at us is shifted towards blue
  vec3 col = tc > .85 ? mix(uC1, hot, min((tc - .85) * 1.6, 1.)) : mix(uC2, uC1, tc / .85);
  return vec4(col * I * 1.5, clamp(dens * 1.7, 0., .96));
}
void main() {
  // the pointer is a small mass of its own: it bends the rays passing near it, so the disc flows round it. A click sends a ring-shaped ripple out
  vec2 dm = vP - uMouseAt; float lm = length(dm) + 1e-4, em = uMouse.z * uMouseR;
  float nl = lm / (uMouseR * 3.2); vec2 sh = dm / lm * min(em * em / (lm * (1. + nl + nl * nl * nl)), lm * 1.9);
  if (uRip.z < 1.) { vec2 dr = vP - uRip.xy; float lr = length(dr) + 1e-4, x = lr - uRip.z * 1.5; sh += dr / lr * x * exp(-x * x * 70.) * .9 * (1. - uRip.z) * (1. - uRip.z); }
  sh *= uSpan;
  vec3 at = vWorld - sh.x * vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) - sh.y * vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 rd = normalize((uInv * vec4(at, 1.)).xyz - uEye), L = cross(uEye, rd); float b = length(L);
  float x = (b < ${B_FALL} ? .5 + 255. * (1. - sqrt(1. - b / ${B_FALL})) : 256.5 + 255. * sqrt(min(1., (b - ${B_FALL}) / ${(B_MAX - B_FALL).toFixed(3)}))) / ${W}.;
  vec3 e1 = -rd, e2 = normalize(uEye + dot(uEye, e1) * rd);            // the plane this ray travels in
  // where it crosses the disc's plane: after "turn", and half a turn later
  float turn = atan(-e1.y, e2.y), side = 1.; if (turn < 0.) { turn += TAU * .5; side = -1.; }
  vec2 dir = normalize(e2.y * e1 - e1.y * e2).xz * side;
  ${soft ? `// without a graphics card every line costs, taken or not: the gas seen round the far side is drawn plain, without its streaks
  vec3 t1 = path(x, turn), col = vec3(0.); float r = 1. / max(t1.r, 1e-3), r2 = 1. / max(path(x, turn + TAU * .5).r, 1e-3), tr = 1.;
  float g2 = clamp((r2 - 3.) / 6.5, 0., 1.), q2 = 1. - g2, n2 = min(g2 * 14., 1.) * q2 * q2 * clamp((b - ${B_FALL}) * 12., 0., 1.) * .55 * uIgnite;
  vec4 back = vec4(mix(uC2, uC1, .25 + .75 * q2) * n2 * (.75 + .16 * L.y) * uDim, n2), d = vec4(0.);
  // the arc over the hole passes from one crossing to the other where "turn" starts again at 0: there the second one keeps its streaks, and loses them bit by bit
  bool far = r < 3. || r > 9.5; if (far) { r = r2; dir = -dir; }
  if (r > 3. && r < 9.5) d = disc(r, dir, L.y, 0.);
  if (far) { back = mix(d, back, smoothstep(.14, .26, turn)); d = vec4(0.); }
  col = d.rgb + back.rgb * (1. - d.a); tr = (1. - d.a) * (1. - back.a);` : `vec3 t1 = path(x, turn), col = vec3(0.); float tr = 1., r = 1. / max(t1.r, 1e-3), r2 = b < 7.5 ? 1. / max(path(x, turn + TAU * .5).r, 1e-3) : 99.;
  // how fast r changes from pixel to pixel picks the texture's level. Where "turn" starts again at 0 the two crossings trade places, which is
  // not a change of the gas: so the same is measured on a pair that trades places elsewhere, and the smaller one is right
  bool late = turn > TAU * .25; vec4 w = fwidth(vec4(r, r2, late ? r : r2, late ? r2 : r)); vec2 fw = min(w.xy, late ? w.zw : w.wz), lod = clamp(log2(fw * ${(256 / 6.5).toFixed(2)} + 1e-3), 0., 4.);
  if (r > 3. && r < 9.5) { vec4 d = disc(r, dir, L.y, lod.x); col = d.rgb; tr = 1. - d.a; }
  if (r2 > 3. && r2 < 9.5) { vec4 d = disc(r2, -dir, L.y, lod.y) * clamp((r2 - 3.) / clamp(fw.y, .02, 1.6), 0., 1.); col += d.rgb * tr; tr *= 1. - d.a; }`}
  // light that skims the hole piles up into a thin ring at its edge, brighter where the gas comes towards us. A line thinner than a
  // pixel would break into dashes, so it is drawn at least that wide, and dimmer to match
  float px = fwidth(b), s = b - ${B_FALL}, wide = max(.034, px * .95), z = (s - .02) / wide;
  col += (mix(uC1, uHot, .5) * (exp(-z * z) * (.3 + .7 * .034 / wide) * (.6 + .2 * L.y) + t1.g * smoothstep(-px, px, s)) + uC2 * t1.b * smoothstep(-px, px, s)) * uIgnite * uDim * tr;
  vec2 rim = abs(vP) / vec2(1., ${TALL}); col *= 1. - smoothstep(.7, 1., max(rim.x, rim.y));      // the gas thins out before the edge of the box, so the box never shows
  // the hot side glows past its own edge
  vec2 hs = vP * ${BOUND.toFixed(1)} - vec2(4.4, .5); float halo = 1. / (1. + dot(hs, hs) * .045);
  col += uC1 * halo * halo * .3 * uIgnite * uDim * (1. + uBoom * .6) * smoothstep(1.2, 4.2, s) * (1. - smoothstep(.45, 1., max(rim.x, rim.y)));
  // like film: bright light eases off before white, dim light sinks into its own colour (orange into deep red, not into brown)
  float m = max(max(col.r, col.g), col.b) + 1e-4, e = 1.16 * m * (1.6 + m * 1.4) / (1. + m * (1.6 + m * 1.4)); vec3 hue = col / m; col = e * mix(hue * hue, hue, min(e * .9, 1.));
  gl_FragColor = glow(col + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.);      // a little grain hides steps in the dark shades
  gl_FragColor.a = max(gl_FragColor.a, (1. - smoothstep(-px, px, s)) * uIgnite);      // the shadow hides what is behind it
}`, { ...U, uPaths: { value: table }, uGas: { value: streaks.texture }, uSize: { value: RS * BOUND }, uMouseAt: { value: new THREE.Vector2(9, 9) }, uMouseR: { value: 0.12 }, uSpan: { value: 1 }, uHot: { value: hot }, uC1: { value: c1 }, uC2: { value: c2 } }, 2);
  covers(lens.material); lens.geometry.scale(1, TALL, 1);
  const frame = new THREE.Object3D();          // the hole's own frame: disc in its x-z plane, one unit = its radius
  frame.scale.setScalar(RS); hole.add(frame, lens);

  // the page's stars: pushed away from the hole the way its gravity bends their light, so none shows in its shadow
  const ns = soft ? 700 : wide ? 2400 : 1000, spos = new Float32Array(ns * 3), sseed = new Float32Array(ns);
  for (let i = 0; i < ns; i++) { const x = rnd(-75, 75), band = i % 5 < 3; spos.set([x, band ? x * .38 + 4 + gauss() * (5 + Math.abs(x) * .08) : rnd(-45, 45), rnd(-80, -40)], i * 3); sseed[i] = band ? Math.random() ** 1.6 : Math.random(); }   // most of them in the band of the Milky Way
  const uHole = { value: new THREE.Vector3() }, uLens = { value: 0.2 }, uAspect = { value: 1 };
  const sky = pointsOf(ns, { position: spos, aSeed: sseed }, glowMat(`${MOUSE_LENS} attribute float aSeed; uniform float uTime, uPx, uLens, uAspect; uniform vec3 uHole;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.), h = projectionMatrix * viewMatrix * vec4(uHole, 1.);
  vec2 hs = h.xy / h.w, d = (c.xy / c.w - hs) * vec2(uAspect, 1.); float L = length(d) + 1e-4, L2 = .5 * L + sqrt(.25 * L * L + uLens * uLens);
  c.xy = (hs + d / L * L2 / vec2(uAspect, 1.)) * c.w; float ring = lensed(c), big = pow(aSeed, 6.); gl_Position = c;
  vColor = mix(vec3(.78, .84, 1.), vec3(1., .88, .74), aSeed);
  vAlpha = (.3 + .7 * aSeed) * (.6 + .4 * sin(uTime * (1. + aSeed * 2.) + aSeed * 50.)) * (1. + ring);
  gl_PointSize = uPx * (1.1 + aSeed + big * 1.6 + ring);
}`, DOT_FS, { uTime: U.uTime, uPx, uMouse: mouse, uLens, uAspect, uHole }), 1);
  // stardust shed by the pointer is swept round and into the hole
  const sparks = stardust(soft ? 420 : 900, uPx, c1, hot, calm || !t.sceneMouse, uHole);
  const bright = brightStars(uPx, [hot, srgb("#cfe0ff"), hot, c1], soft ? 4 : wide ? 6 : 3);
  group.add(sky, hole, sparks.points, bright.points);

  const base = wide ? new THREE.Vector3(side || 0, 0.25, 0) : new THREE.Vector3(1.1, 3.4, -4);
  const camOf = pageCamera(), a = new THREE.Vector3(), b = new THREE.Vector3(), right = new THREE.Vector3();
  const follow = spacePointer(t.sceneMouse && !calm), ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3(), v = new THREE.Vector3();
  let born = 0, ignite = U.uIgnite.value, boom = 0, sm = -1;
  const tick = (time, raw, pointer, dt, rawPointer) => {
    const m = follow(rawPointer), R = lens.material.uniforms;
    if (!born) born = performance.now();
    const scroll = sm = sm < 0 || calm ? raw : sm + (raw - sm) * (1 - Math.exp(-m.dt * 5));   // follow the scroll softly
    ignite = calm ? 1 : Math.min(1, (performance.now() - born) / 2800); U.uIgnite.value = ignite;
    boom *= Math.exp(-m.dt * 2.4); U.uBoom.value = boom * 0.8; U.uTime.value = time; U.uRip.value.z += m.dt * 0.6; bright.tick(time, m.dt, pointer, scroll);
    // scrolling pulls the page in: the hole comes to the middle, closer and bigger, the disc turns edge-on
    const s = keyed(scroll, [[0, 1], [0.5, 1.2], [1, 1.45]]);
    hole.position.set(keyed(scroll, [[0, base.x], [0.6, base.x * 0.35], [1, 0]]), keyed(scroll, [[0, base.y], [1, wide ? -0.3 : 1.2]]), base.z + keyed(scroll, [[0, 0], [1, 2.5]]));
    hole.scale.setScalar(s); U.uDim.value = 1 - 0.4 * sstep(0.08, 0.3, scroll);
    frame.rotation.set(keyed(scroll, [[0, 0.24], [0.6, 0.07], [1, 0.3]]) + pointer.y * 0.26, 0, 0.1 + pointer.x * 0.14);
    R.uSize.value = RS * BOUND * s;
    frame.updateWorldMatrix(true, false); U.uInv.value.copy(frame.matrixWorld).invert();
    // where the hole and its square are on screen, for the page's stars
    const cam = camOf(pointer); U.uEye.value.copy(cam.position).applyMatrix4(U.uInv.value); hole.getWorldPosition(uHole.value);
    a.copy(uHole.value).project(cam); right.setFromMatrixColumn(cam.matrixWorld, 0);
    b.copy(uHole.value).addScaledVector(right, RS * BOUND * s).project(cam);
    const A = (uAspect.value = innerWidth / innerHeight), quad = Math.abs(b.x - a.x) * A; uLens.value = (quad * 4.2) / BOUND;
    // the pointer: where it is on the square and on the disc
    mouse.value.set(m.x * 2, -m.y * 2, m.k * (0.7 + 0.3 * m.stir), A); ray.setFromCamera(mouse.value, cam);
    R.uMouseAt.value.set(((mouse.value.x - a.x) * A) / quad, (mouse.value.y - a.y) / quad); R.uMouseR.value = 0.115 / quad; R.uSpan.value = RS * BOUND * s;
    if (ray.ray.intersectPlane(plane.setFromNormalAndCoplanarPoint(v.set(0, 1, 0).applyQuaternion(frame.quaternion), uHole.value), hit)) { frame.worldToLocal(hit); U.uSpot.value.set(hit.x, hit.z, m.k * (0.25 + 0.45 * m.stir)); }
    else U.uSpot.value.z = 0;
    sparks.tick(m, rawPointer, cam);
  };
  const burst = () => { const p = lens.material.uniforms.uMouseAt.value, on = mouse.value.z > 0.05; boom = 1; U.uRip.value.set(on ? p.x : 0, on ? p.y : 0, 0); sparks.burst(soft ? 60 : 110); };
  return { group, tick, burst, pixelRatio: px, space: true, sharpness: (r) => (uPx.value = r), dispose: () => { streaks.dispose(); table.dispose(); } };
}

function makeScene(t, wide, renderer, soft) {
  const group = new THREE.Group(), c1 = new THREE.Color(t.accent), c2 = new THREE.Color(t.accent2);
  const blend = () => c1.clone().lerp(c2, Math.random());
  const shapes = t.shape === "mix" ? Object.keys(GEO) : [t.shape];
  const side = wide ? { right: 5.2, left: -5.2, center: 0 }[t.scenePos] : 0;
  let tick = () => {}, burst = () => {};
  if (t.scene === "galaxy") return galaxyScene(t, wide, side, renderer, soft);
  if (t.scene === "black-hole") return blackHoleScene(t, wide, side, renderer, soft);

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

// The builder sends the page again on every key press. The scene is slow to set up, so it keeps running unless something it depends on has changed.
const sceneKey = (t) => JSON.stringify(["scene", "shape", "material", "density", "sceneSpeed", "sceneMouse", "scenePos", "hero", "bg", "ink", "accent", "accent2"].map((k) => t[k]).concat(innerWidth >= 820, ownSky(t)));
let running = null;
export const keepsScene = (data) => !!running && running.key === sceneKey(cleanTheme(data.theme));

function startScene(canvas, t) {
  if (t.scene === "none" || !canvas) return () => {};
  const offs = [], off = (fn) => offs.push(fn);
  let renderer;
  // the space scenes are points and traced light: no edges to smooth, so no antialiasing to pay for
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: t.scene !== "galaxy" && t.scene !== "black-hole", alpha: true }); } catch { return () => {}; }
  const wide = innerWidth >= 820, gl = renderer.getContext(), info = gl.getExtension("WEBGL_debug_renderer_info");
  // with graphics acceleration switched off in the browser, the processor draws everything: the space scenes then use fewer stars and pixels
  const soft = /swiftshader|software|llvmpipe|basic render|warp/i.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
  const { group, tick, burst, pixelRatio, dispose, space, sharpness } = makeScene(t, wide, renderer, soft);
  let ratio = Math.min(devicePixelRatio, pixelRatio || (wide ? 2 : 1.5)); renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  const sky = ownSky(t) && renderer.capabilities.isWebGL2 ? skyCopy(renderer, t, soft) : null;
  document.documentElement.classList.toggle("ownsky", !!sky);      // the page's own backdrop is then hidden, so it is not drawn for nothing
  camera.position.set(0, 0, 14);
  scene.add(group, new THREE.HemisphereLight(0xffffff, new THREE.Color(t.bg), 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(4, 8, 6);
  const glow = new THREE.PointLight(new THREE.Color(t.accent2), 120); glow.position.set(-6, -3, 6);
  scene.add(sun, glow);

  const pointer = { x: 0, y: 0, here: false }, eased = { x: 0, y: 0 };
  off(on(window, "pointermove", (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; pointer.here = true; }));
  off(on(document.documentElement, "pointerleave", () => (pointer.here = false)));
  off(on(window, "pointerdown", burst));
  const size = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  off(on(window, "resize", size)); size();

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, speed = t.sceneSpeed / 100;
  let raf = 0, alive = true, last = performance.now(), time = 0;
  const frame = (now = performance.now()) => {
    if (!alive) return;
    const real = Math.min(0.05, Math.max(0, now - last) / 1000), dt = real * speed, ease = 1 - 0.94 ** (real * 60); last = now; time += still ? 0 : dt;
    const scroll = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (t.sceneMouse) { eased.x += (pointer.x - eased.x) * ease; eased.y += (pointer.y - eased.y) * ease; }   // the same at any frame rate
    tick(time, scroll, eased, dt, pointer);
    camera.position.x = eased.x * 2.4; camera.position.y = -eased.y * 1.6; camera.lookAt(0, 0, 0);
    sky?.draw(); renderer.render(scene, camera);
  };
  // The space scenes drift slowly, so on a fast screen (120 Hz and up) they draw on every second or third refresh, evenly
  // spaced: 55 to 80 times a second, or 30 to 40 where the processor has to draw. A device that cannot keep up gets a softer picture instead.
  const start = performance.now();
  let count = 0, drawn = 0, from = 0, hz = 60, slow = 0, busy = start + 4000, rolled = 0;      // busy, rolled: when the pointer and the page last moved
  if (soft) { for (const what of ["pointermove", "pointerdown"]) off(on(window, what, () => (busy = performance.now()))); off(on(window, "scroll", () => (rolled = performance.now()))); }
  const loop = (now) => {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    if (!space) return frame(now);
    if (!from) from = now;
    else if (now - from > 1000) {
      const rate = (count * 1000) / (now - from); hz = Math.max(rate, hz * 0.6);   // falls again if the window moves to a slower screen
      slow = rate < 45 && now - from < 1500 ? slow + 1 : 0;
      if (slow > 1 && now - start > 3000 && ratio > 0.6 && sharpness) { slow = 0; ratio = Math.max(0.6, ratio * 0.8); renderer.setPixelRatio(ratio); sharpness(ratio); size(); }
      count = 0; from = now;
    }
    count++;
    if (soft ? now - last > (now - rolled < 250 ? 28 : now - busy > 1500 ? 31 : 22) : ++drawn >= Math.max(1, Math.floor((hz + 2) / 60))) { drawn = 0; frame(now); }   // without a graphics card the clock sets the pace, so a busy computer never draws more
  };
  try { renderer.compile(scene, camera); } catch {}   // build the shaders now, so the first moving frames do not stall
  frame();
  if (still) off(on(window, "scroll", () => frame())); else raf = requestAnimationFrame(loop);
  return () => {
    alive = false; cancelAnimationFrame(raf); offs.forEach((fn) => fn());
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    dispose?.(); sky?.dispose(); document.documentElement.classList.remove("ownsky");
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
  // stardust: the letters light up one by one in no set order, like stars coming out;
  // gravity: they come out of the middle of the name, the middle ones first
  if (t.headfx === "stardust") for (const l of letters) l.style.setProperty("--r", `${Math.round(rnd(0, 900))}ms`);
  if (t.headfx === "gravity") letters.forEach((l, i) => { const m = (letters.length - 1) / 2; l.style.setProperty("--pull", `${((m - i) * 0.6).toFixed(2)}em`); l.style.setProperty("--o", Math.abs(i - m).toFixed(1)); });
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
    // a small glowing star on the pointer and a thin ring that drifts after it, opening up over anything clickable
    const star = el("div", { class: "cur comet" }), ring = el("div", { class: "cur orbit" });
    document.body.append(ring, star); document.documentElement.classList.add("hide-cursor");
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0, last = performance.now();
    const loop = (now = performance.now()) => {
      const k = 1 - Math.exp(-Math.min(0.05, (now - last) / 1000) * 14); last = now;   // the same feel at any frame rate
      rx += (x - rx) * k; ry += (y - ry) * k;
      star.style.transform = `translate(${x}px, ${y}px)`; ring.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(loop) : 0;     // rests once the ring has caught up
    };
    loop();
    off(on(window, "pointermove", (e) => { x = e.clientX; y = e.clientY; ring.classList.toggle("big", !!e.target.closest?.("a, button, .card")); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }));
    off(() => { cancelAnimationFrame(raf); star.remove(); ring.remove(); document.documentElement.classList.remove("hide-cursor"); });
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
    if (t.click === "nova") {          // a soft flash and one thin ring of light; the galaxy answers with its own ring
      bit({ width: "40px", height: "40px", margin: "-20px", borderRadius: "50%", background: `radial-gradient(circle, #fff 0 8%, color-mix(in srgb, ${t.accent2} 55%, transparent) 30%, transparent 68%)` },
        [{ transform: `${at} scale(.4)`, opacity: 0.9 }, { transform: `${at} scale(1.6)`, opacity: 0 }], 520);
      bit({ width: "20px", height: "20px", margin: "-10px", borderRadius: "50%", border: `1px solid ${t.accent2}` },
        [{ transform: `${at} scale(.5)`, opacity: 0.9 }, { transform: `${at} scale(6)`, opacity: 0 }], 750);
      return;
    }
    if (t.click === "implode") {       // a thin ring closes on the point and a tiny black hole blinks there
      bit({ width: "120px", height: "120px", margin: "-60px", borderRadius: "50%", border: `1px solid ${t.accent}` },
        [{ transform: `${at} scale(1)`, opacity: 0 }, { transform: `${at} scale(.7)`, opacity: 0.85, offset: 0.25 }, { transform: `${at} scale(0)`, opacity: 0.2 }], 620);
      bit({ width: "10px", height: "10px", margin: "-5px", borderRadius: "50%", background: "#000", boxShadow: `0 0 0 1.5px ${t.accent}, 0 0 14px ${t.accent}` },
        [{ transform: `${at} scale(0)` }, { transform: `${at} scale(0)`, offset: 0.5 }, { transform: `${at} scale(1.2)`, offset: 0.75 }, { transform: `${at} scale(0)` }], 900);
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
    "--radius": `${t.radius}px`, "--btn-r": { pill: "99px", soft: "12px", square: "1px" }[t.buttons], "--dur": `${1500 - t.speed * 12}ms`,
  };
  for (const [k, v] of Object.entries(vars)) css.setProperty(k, v);
  document.title = [data.name, data.role].filter(Boolean).join(" · ") || "Portfolio";

  const backdrop = document.getElementById("backdrop");
  if (backdrop) { backdrop.className = t.backdrop === "none" ? "" : `bg-${t.backdrop}`; backdrop.replaceChildren(...(t.backdrop === "mesh" ? [el("i"), el("i"), el("i")] : t.backdrop === "nebula" ? [el("i"), el("i"), el("s"), el("s")] : [])); }
  root.textContent = "";
  root.className = `b-${t.btnStyle} c-${t.cards} h-${t.hover}`;
  document.documentElement.classList.toggle("space", t.scene === "galaxy" || t.scene === "black-hole");
  buildPage(data, t, root);
  const strip = root.querySelector(".marquee");                        // the moving strip rests while it is off screen
  if (strip) { const io = new IntersectionObserver(([e]) => strip.classList.toggle("away", !e.isIntersecting)); io.observe(strip); off(() => io.disconnect()); }
  interactions(root, t, off);
  if (t.card) playCard(root, data, off);
  if (t.playName) playName(root, off);
  const key = sceneKey(t);
  if (running?.key !== key || running.canvas !== canvas) { running?.stop(); running = { key, canvas, stop: startScene(canvas, t) }; }
  return (keepScene) => { offs.splice(0).forEach((fn) => fn()); if (!keepScene) { running?.stop(); running = null; } };
}
