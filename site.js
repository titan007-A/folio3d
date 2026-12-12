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
    const here = wanted && raw?.here, f = m.k < 0.02 ? 1 : 1 - Math.exp(-m.dt * 13), dx = ((raw?.x || 0) - m.x) * f, dy = ((raw?.y || 0) - m.y) * f;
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

// ===== Galaxy =====
// Density-wave model: a star at distance a goes round an ellipse whose tilt grows with a. Neighbouring
// ellipses crowd together into two arms, so the arms keep their shape while every star keeps moving.
// The light of the disc (gas, dust, pink star-forming regions) is painted once into a picture when the page opens,
// from the stars' own crowding; after that each frame only looks it up, so the fine detail costs nothing.
// The pointer has gravity: it winds stars, gas and dust into a small whirl, and moving it leaves a lit wake.
const TRAIL = 6;
function galaxyScene(t, wide, side, renderer) {
  const group = new THREE.Group(), disc = new THREE.Group(), spin = new THREE.Group(), px = Math.min(devicePixelRatio, 1.5);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cream = srgb("#fff3e2"), warm = srgb("#ffcf94"), ice = srgb("#c4d9ff"), c1 = srgb(t.accent), c2 = srgb(t.accent2);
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
  // what a click and the pointer do to a place in the disc. uPtr: x, z, presence, how fast it is stirring; uTrail: x, z and the push left there
  const TOUCH = `uniform float uWave; uniform vec2 uWaveAt; uniform vec4 uPtr, uTrail[${TRAIL}];
float wave(vec2 p) { float d = length(p - uWaveAt) - uWave * 6.5; return exp(-d * d * 2.2) * exp(-uWave * 1.1); }
vec2 whirl(vec2 p, float dir) { vec2 d = p - uPtr.xy; float g = exp(-dot(d, d) * .42) * uPtr.z, a = dir * g * (.25 + .6 * uPtr.w), c = cos(a), s = sin(a);
  return uPtr.xy + vec2(d.x * c - d.y * s, d.x * s + d.y * c) * (1. - dir * .2 * g); }
vec3 wake(vec2 p) { vec3 o = vec3(0.); for (int i = 0; i < ${TRAIL}; i++) { vec2 d = p - uTrail[i].xy; float g = exp(-dot(d, d) * .6); o += vec3(uTrail[i].zw, length(uTrail[i].zw)) * g; } return o / (1. + length(o.xy) * 1.3 + o.z * .5); }   // levels off, so nothing is torn out of the disc
float near(vec2 p) { vec2 d = p - uPtr.xy; return exp(-dot(d, d) * .8) * uPtr.z; }`;

  // ---- the stars: most are faint, a few are bright, as in a photograph
  const n = Math.round(t.density * (wide ? 1750 : 700)), hR = 3.6, cut = 1 - Math.exp(-R / hR);
  const A = new Float32Array(n), P = new Float32Array(n), Y = new Float32Array(n), S = new Float32Array(n), J = new Float32Array(n * 2), col = new Float32Array(n * 3);
  const mixc = (a, b, k) => [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k];
  for (let i = 0; i < n; i++) {
    const bulge = Math.random() < 0.13;
    A[i] = Math.min(R * 1.04, bulge ? Math.abs(gauss()) * 2.1 + 0.04 : -Math.log(1 - Math.random() * cut) * hR + 0.2);
    P[i] = rnd(0, Math.PI * 2); J[i * 2] = gauss() * 0.04; J[i * 2 + 1] = gauss() * (Math.random() < 0.38 ? 0.62 : 0.17);
    Y[i] = gauss() * (bulge ? 0.75 * Math.exp(-A[i] / 1.5) + 0.05 : 0.06 + 0.08 * (A[i] / R));
    S[i] = Math.random() ** 4;                                           // its brightness, 0..1
    const x = A[i] / R;
    col.set(bulge || x < 0.16 ? mixc(warm, cream, rnd(0, 0.8)) : Math.random() < 0.7 - x * 0.4 ? mixc(cream, ice, rnd(0, 1)) : mixc(ice, c2, rnd(0.15, 0.6)), i * 3);
  }
  const stars = pointsOf(n, { aA: A, aP: P, aY: Y, aS: S, aC: col, aJ: J }, glowMat(`${ORBIT}${TOUCH}
attribute float aA, aP, aY, aS; attribute vec2 aJ; attribute vec3 aC;
uniform float uTime, uForm, uPx, uDim; uniform vec3 uC2; varying vec3 vColor; varying float vAlpha;
void main() {
  float late = min(.5, aA * .04 + fract(aP * 53.1) * .12), f = smoothstep(late, late + .5, uForm), g = 1. - f; g = g * g;     // g: still part of the swirl it forms from
  vec3 p = orbit(aA * (1. + g * 1.4), aP + uTime * .5 / (.6 + aA) - g * 2.8, aY * (1. + g * 5.), aJ.x, aJ.y);
  float w = wave(p.xz); p.xz += normalize(p.xz - uWaveAt + 1e-4) * w * .22;
  float by = near(p.xz); vec3 k = wake(p.xz); p.xz = whirl(p.xz, 1.) + k.xy; p.y += (aS - .25) * (k.z * .55 + by * .3);   // stirred stars lift out of the plane
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  float lit = min(w * 1.3 + k.z * 1.5 + by * .4, 1.3) * (.15 + .85 * smoothstep(.5, 3., aA));   // the core is bright enough already
  vColor = mix(aC, uC2, min(lit * .3, .45)) * (1. + lit * .8) * uDim;                       // stirred stars take the accent colour, not plain white
  vAlpha = (.16 + .84 * aS) * (1. + lit * .55) * f;
  gl_PointSize = (.95 + aS * 1.5 + lit * aS * .35) * uPx * clamp(15. / -mv.z, .8, 1.7);
}`, DOT_FS, { ...U, uC2: { value: c2 } }), 3);

  // ---- where the arms are: the stars' own crowding on a grid, smoothed
  const G = 256, light = new Float32Array(G * G), arms = new Float32Array(G * G);
  const cellOf = (x, z) => { const gx = Math.floor((x / half * 0.5 + 0.5) * G), gz = Math.floor((z / half * 0.5 + 0.5) * G); return gx < 0 || gz < 0 || gx >= G || gz >= G ? -1 : gz * G + gx; };
  for (let i = 0; i < n; i++) { const [x, z] = orbit(A[i], P[i], J[i * 2], J[i * 2 + 1]), c = cellOf(x, z); if (c >= 0) { light[c] += 1; if (A[i] > 1.6) arms[c] += 1; } }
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
  const map = new THREE.DataTexture(pix, G, G); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;

  // ---- the painting: light in rgb (as square roots, so dark shades keep their steps), dust in alpha
  const RES = wide ? 1024 : 512, picture = new THREE.WebGLRenderTarget(RES, RES, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  picture.texture.anisotropy = 4;
  const brush = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { uMap: { value: map }, uWarm: { value: warm }, uIce: { value: ice }, uC1: { value: c1 }, uC2: { value: c2 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `${NOISE} uniform sampler2D uMap; uniform vec3 uWarm, uIce, uC1, uC2; varying vec2 vUv;
void main() {
  vec2 p = (vUv - .5) * ${(half * 2).toFixed(3)}; float r = length(p) + 1e-4, w = r * ${TWIST};
  vec2 e = vec2(p.x * cos(w) + p.y * sin(w), p.y * cos(w) - p.x * sin(w)) / r;                  // the direction, unwound: the same all along an arm
  vec2 bend = vec2(fbm(p * 1.1 + 1.7), fbm(p * 1.1 + 8.3)) - .47, q = p + bend * 1.6;
  vec4 m = texture2D(uMap, vUv + bend * .035);
  float clump = fbm(q * 1.7), fine = fbm(q * 5.5 + 5.), streak = fbm3(vec3(e * 4.5, r * 1.5 + bend.x * 2.));
  float body = pow(m.r, 1.5), arm = m.g * smoothstep(1.2, 3., r) * smoothstep(.1, .3, m.r);
  vec3 c = mix(uWarm, uIce, smoothstep(.8, 4.6, r)); c = mix(c, uC2, clamp(arm * .5 + smoothstep(5., 9., r) * .25, 0., .7));
  vec3 lit = c * body * (.8 + arm * (.6 + 4.2 * clump * clump)) * (.45 + 1.15 * streak);
  lit += uC1 * arm * smoothstep(.5, .78, fine) * smoothstep(.42, .62, clump) * smoothstep(2., 3.4, r) * (1. - smoothstep(6.5, 8.5, r)) * .6;       // star-forming regions
  lit += uIce * arm * smoothstep(.62, .8, fbm(q * 9. + 2.)) * .16;                                                // knots of young stars
  float veins = smoothstep(.5, .72, fbm3(vec3(e * 8., r * 2.6 + bend.y * 3.)));                                     // thin feathers of dust across the disc
  float dust = clamp(m.b * (.35 + 1.3 * fine) + veins * .42 * smoothstep(.9, 2.2, r) * (1. - smoothstep(6., 8.5, r)), 0., .88);
  gl_FragColor = vec4(sqrt(clamp(lit, 0., 1.)), dust);
}` }));
  const easel = new THREE.Scene(); easel.add(brush);
  renderer.setRenderTarget(picture); renderer.render(easel, new THREE.Camera()); renderer.setRenderTarget(null);
  map.dispose(); brush.geometry.dispose(); brush.material.dispose();

  // the painting lies in the disc on a fine net, so the whirl, wakes and waves are worked out per corner, not per pixel
  const net = new THREE.PlaneGeometry(half * 2, half * 2, 90, 90); net.rotateX(-Math.PI / 2);
  const NET_VS = `${TOUCH} varying vec2 vUv; varying float vLit;
void main() { vec2 p = position.xz, s = whirl(p, -1.) - wake(p).xy; vLit = wave(p) * .8 + wake(p).z * 1.2 + near(p) * .3;
  vUv = s / ${(half * 2).toFixed(3)} + .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
  const uPic = { value: picture.texture };
  const gas = new THREE.Mesh(net, glowMat(NET_VS, `uniform sampler2D uPic; uniform float uForm, uDim; uniform vec3 uC2; varying vec2 vUv; varying float vLit;
void main() { vec3 c = texture2D(uPic, vUv).rgb; c *= c;
  c = c * (1. + vLit) + uC2 * vLit * (.035 + dot(c, vec3(.4)));                                  // the pointer lights the gas
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;         // hides steps in the dark shades
  gl_FragColor = glow(c * smoothstep(.2, 1., uForm) * uDim + grain / 255.); }`, { ...U, uPic, uC2: { value: c2 } }));
  const dust = new THREE.Mesh(net, shadeMat(NET_VS, `uniform sampler2D uPic; uniform float uForm; varying vec2 vUv; varying float vLit;
void main() { gl_FragColor = vec4(0., 0., 0., texture2D(uPic, vUv).a * smoothstep(.55, 1., uForm) / (1. + vLit)); }`, { ...U, uPic }));
  gas.renderOrder = 1; dust.renderOrder = 5;
  for (const m of [gas, dust]) { m.material.side = THREE.DoubleSide; m.frustumCulled = false; }

  // young blue stars and pink knots stay in the arms (they are born there and do not live long)
  const young = [];
  for (let k = 0; k < n * 3 && young.length < n * 0.1; k++) {
    const i = Math.floor(Math.random() * n); if (A[i] < 1.8) continue;
    const [x, z] = orbit(A[i], P[i], J[i * 2], J[i * 2 + 1]), c = cellOf(x, z); if (c < 0) continue;
    if (Math.random() < Math.min(1, Math.max(0, contrast[c] - 0.9) / 1.2) ** 2) young.push([x + gauss() * 0.1, z + gauss() * 0.1]);
  }
  const ny = young.length, ypos = new Float32Array(ny * 3), yseed = new Float32Array(ny);
  young.forEach(([x, z], i) => { ypos.set([x, gauss() * 0.05, z], i * 3); yseed[i] = Math.random(); });
  const blue = pointsOf(ny, { position: ypos, aSeed: yseed }, glowMat(`${TOUCH} attribute float aSeed; uniform float uTime, uForm, uPx, uDim; uniform vec3 uIce, uC1, uC2;
varying vec3 vColor; varying float vAlpha;
void main() { vec3 p = position, k = wake(p.xz); float lit = min(wave(p.xz) * 2. + k.z * 1.5 + near(p.xz) * .6, 1.6); p.xz = whirl(p.xz, 1.) + k.xy; p.y += (fract(aSeed * 7.) - .3) * k.z * .5;
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  bool knot = aSeed > .95; float b = pow(fract(aSeed * 13.), 3.);
  vColor = (knot ? mix(uC1, vec3(1.), .25) : mix(uIce, uC2, aSeed * .5)) * (1. + lit) * uDim;
  vAlpha = (knot ? .6 + .2 * sin(uTime * .7 + aSeed * 40.) : .22 + .78 * b) * smoothstep(.6, 1., uForm);
  gl_PointSize = uPx * (knot ? 2.4 : 1. + b * 1.5) * clamp(15. / -mv.z, .8, 1.7); }`, DOT_FS, { ...U, uIce: { value: ice }, uC1: { value: c1 }, uC2: { value: c2 } }), 4);
  // the core: a soft warm light, never burnt out
  const core = billboard(`uniform vec3 uCream, uWarm; uniform float uForm, uDim; varying vec2 vP;
void main() { float r2 = dot(vP, vP), r = sqrt(r2);
  float g = exp(-r2 * 150.) * .5 + exp(-r * 9.) * .42 + exp(-r * 3.6) * .1 * smoothstep(1., .5, r);
  gl_FragColor = glow(mix(uWarm, uCream, exp(-r2 * 60.)) * g * smoothstep(.35, .9, uForm) * uDim); }`,
  { uSize: { value: 5 }, uCream: { value: cream }, uWarm: { value: warm }, uForm: U.uForm, uDim: U.uDim }, 2);

  spin.add(gas, core, stars, blue, dust); disc.add(spin); disc.scale.setScalar(wide ? 1.25 : 1);
  const mouse = mouseLens();
  group.add(farStars(wide ? 2200 : 1000, 70, U.uTime, U.uPx, mouse), disc);

  const base = wide ? new THREE.Vector3(side, -4.7, 0) : new THREE.Vector3(0, -5.6, -7);
  const camOf = pageCamera(), ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3(), up = new THREE.Vector3(), q = new THREE.Quaternion(), o = new THREE.Vector3();
  const follow = spacePointer(t.sceneMouse && !calm), last = new THREE.Vector2(99, 99);
  let born = 0, sm = -1, on = false, next = 0;
  const tick = (time, scroll, pointer, dt, raw) => {
    dt = Math.max(0, dt);
    if (!born) born = performance.now();                                // the intro starts with the first frame drawn
    const k = Math.min(1, (performance.now() - born) / 3600), m = follow(raw);
    U.uForm.value = calm ? 1 : 1 - Math.pow(1 - k, 3);                   // by the clock, eased out
    U.uTime.value = time; U.uWave.value += m.dt;
    sm = sm < 0 || calm ? scroll : sm + (scroll - sm) * (1 - Math.exp(-m.dt * 3));   // follow the scroll softly
    // the flight: tilted below the name, then closer and more face-on, then turning away; the disc leans towards the pointer
    disc.position.set(keyed(sm, [[0, base.x], [0.35, 0]]), keyed(sm, [[0, base.y], [0.35, wide ? -1.6 : -2.6], [1, wide ? -0.8 : -1.8]]), base.z + keyed(sm, [[0, 0], [0.35, 2.6], [1, 4.2]]));
    disc.rotation.set(keyed(sm, [[0, -1.1], [0.35, -0.72], [0.7, -1.3], [1, -0.95]]) + pointer.y * 0.22, pointer.x * 0.18 + sm * 1.1, 0.28 - pointer.x * 0.1);
    spin.rotation.y = -time * 0.03;
    U.uDim.value = 1 - (wide ? 0.35 : 0.6) * sstep(0.1, 0.3, sm) + (wide ? 0.15 : 0) * sstep(0.8, 1, sm);   // dimmer behind the text, most of all on a phone
    mouse.value.set(m.x * 2, -m.y * 2, m.k * (0.65 + 0.35 * m.stir), innerWidth / innerHeight);
    // where the pointer meets the disc
    const cam = camOf(pointer); spin.updateWorldMatrix(true, false); spin.getWorldQuaternion(q); spin.getWorldPosition(o);
    plane.setFromNormalAndCoplanarPoint(up.set(0, 1, 0).applyQuaternion(q), o);
    ray.setFromCamera(mouse.value, cam);
    on = !!ray.ray.intersectPlane(plane, hit) && spin.worldToLocal(hit).length() < R * 1.5;
    const fade = Math.exp(-m.dt * 1.25); for (const s of trail) { s.z *= fade; s.w *= fade; }
    if (on) {
      U.uPtr.value.set(hit.x, hit.z, m.k, m.stir);
      const dx = hit.x - last.x, dz = hit.z - last.y, d = Math.hypot(dx, dz);
      if (d > 0.75) { const push = d < 4 ? 0.42 * m.k * Math.min(1, 0.35 + m.stir) / d : 0; trail[next].set(hit.x, hit.z, dx * push, dz * push); next = (next + 1) % TRAIL; last.set(hit.x, hit.z); }
    } else U.uPtr.value.z *= 0.9;
  };
  const burst = () => {
    const at = on && hit.length() < R ? hit : { x: rnd(-3, 3), z: rnd(-3, 3) };
    U.uWaveAt.value.set(at.x, at.z); U.uWave.value = 0;
  };
  return { group, tick, burst, pixelRatio: 1.5, calmRate: true, sharpness: (r) => (U.uPx.value = r), dispose: () => picture.dispose() };
}

// ===== Black hole =====
// Traced, not faked: for every pixel near the hole a ray of light is stepped through the hole's gravity
// (Schwarzschild, in units of its radius). Rays that dip below the photon sphere fall in and leave the
// shadow; others bend round and can cross the disc two or three times, which draws the arcs over and under
// the hole and the thin photon ring. The disc's gas goes round faster inside, the side coming towards us is
// brighter and hotter (Doppler), light from deep down is dimmed (gravitational redshift). The stars behind
// are lensed into an Einstein ring. It lights up from the outside in; a click sends a ripple through space.
function blackHoleScene(t, wide, side) {
  const group = new THREE.Group(), hole = new THREE.Group(), mouse = mouseLens(), uPx = { value: Math.min(devicePixelRatio, wide ? 1.5 : 1.25) };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RS = wide ? 0.6 : 0.46, BOUND = 13;   // the hole's radius in scene units, and how far round it gravity is traced
  const hot = srgb("#fff6ea"), c1 = srgb(t.accent), c2 = srgb(t.accent2);
  const U = { uTime: { value: 0 }, uIgnite: { value: calm ? 1 : 0 }, uBoom: { value: 0 }, uWave: { value: 1 }, uDim: { value: 1 }, uSteps: { value: wide ? 110 : 80 }, uMouse: mouse, uHeat: { value: Array.from({ length: TRAIL }, () => new THREE.Vector4(99, 99, 0, 0)) }, uInv: { value: new THREE.Matrix4() } };
  const lens = billboard(`${NOISE}
#define MAXSTEPS 170
uniform mat4 uInv; uniform vec4 uMouse, uHeat[${TRAIL}]; uniform float uTime, uIgnite, uBoom, uWave, uDim; uniform int uSteps; uniform vec3 uHot, uC1, uC2; uniform vec2 uMouseAt; uniform float uMouseR, uSpan; varying vec2 vP; varying vec3 vWorld;
vec3 sky(vec3 d) {
  vec3 p = d * 130., i = floor(p), f = fract(p), o = vec3(hash3(i + 1.7), hash3(i + 3.1), hash3(i + 5.3));
  float h = hash3(i), s = smoothstep(.13, 0., length(f - o)) * step(.982, h) * (h - .982) * 60.;
  return mix(vec3(.75, .82, 1.), vec3(1., .86, .7), hash3(i + 9.)) * s;
}
vec4 disc(vec3 c, vec3 v) {
  float r = length(c.xz), f = (r - 3.) / 6.5;                     // from the innermost stable orbit (3) out to 9.5
  if (f < 0. || f > 1.) return vec4(0.);
  float lit = smoothstep(0., .2, uIgnite * 1.25 - (1. - f));        // lights up from the outside in
  // where the pointer has passed, the gas is hotter and churned up
  float heat = 0.; for (int i = 0; i < ${TRAIL}; i++) { vec2 q = c.xz - uHeat[i].xy; heat += uHeat[i].z * exp(-dot(q, q) * .22); }
  heat = heat / (1. + heat * .45);
  float a = atan(c.z, c.x) + uTime * 4. * pow(r, -1.5);              // inner gas laps faster
  // fine streaks of gas drawn out along the orbit (noise on a cylinder: no seam), kept low in contrast
  vec3 cyl = vec3(cos(a) * 1.4, sin(a) * 1.4, log(r) * 16.);
  float n = fbm3(cyl + heat * vec3(.5, .9, 1.6));
  float fil = fbm3(vec3(cos(a) * 3.2, sin(a) * 3.2, log(r) * 46.));   // finer threads inside the streaks
  float temp = pow(3. / r, .75) * pow(max(1. - .9 * sqrt(3. / r), 0.), .25) * 1.9;
  vec3 tang = normalize(vec3(-c.z, 0., c.x)); float beta = sqrt(.5 / r), cosT = dot(tang, -normalize(v));
  float D = sqrt(1. - beta * beta) / (1. - beta * cosT);           // Doppler factor
  float dens = (.62 + (.75 + heat) * (n - .5) + .5 * (fil - .47)) * smoothstep(0., .04, f) * pow(1. - f, 1.7);
  float I = temp * pow(D, 2.5) * sqrt(1. - 1. / r) * dens * lit * (1. + uBoom * 1.4 + heat * 1.5) * uDim;
  float tc = clamp(temp * D * .75 + heat * .3, 0., 1.6);
  vec3 col = tc > .85 ? mix(uC1, uHot, min((tc - .85) * 1.6, 1.)) : mix(uC2, uC1, tc / .85);
  return vec4(col * I * 1.25, clamp(dens * 1.6 * lit, 0., .95));
}
void main() {
  // the pointer is a small mass of its own: it bends the rays passing near it, so the disc and the stars flow round it
  vec2 dm = vP - uMouseAt; float lm = length(dm) + 1e-4, em = uMouse.z * uMouseR, pull = min(em * em / lm * exp(-lm / (uMouseR * 2.4)), lm * 1.9);
  vec2 sh = dm / lm * pull * uSpan;
  vec3 at = vWorld - sh.x * vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) - sh.y * vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 ro = (uInv * vec4(cameraPosition, 1.)).xyz, rd = normalize((uInv * vec4(at, 1.)).xyz - ro);
  float b = dot(ro, rd), k = b * b - dot(ro, ro) + ${BOUND * BOUND}.;
  if (k < 0.) discard;                                                // this ray never comes near
  vec3 p = ro + rd * max(-b - sqrt(k), 0.), v = rd, L = cross(p, v);
  float h2 = dot(L, L), tr = 1.; vec3 col = vec3(0.); bool fell = false;
  for (int i = 0; i < MAXSTEPS; i++) {
    if (i >= uSteps) break;
    float r = length(p);
    if (r < 1.5 && dot(p, v) < 0. || r < 1.) { fell = true; break; }   // nothing that gets this low comes back
    if (r > ${BOUND}.5 && dot(p, v) > 0.) break;
    float dt = clamp(.115 * r - .06, .05, 1.3);
    vec3 hp = p + v * dt * .5; float hr = length(hp);          // half a step, turn, half a step: keeps the light's energy, so the shadow comes out its true size
    vec3 acc = -1.5 * h2 * hp / pow(hr, 5.);
    float wr = 2. + uWave * 15.; acc += normalize(p) * (1. - uWave) * (1. - uWave) * .16 * exp(-(r - wr) * (r - wr) * 1.2);
    v += acc * dt; vec3 pn = hp + v * dt * .5;
    if (p.y * pn.y < 0.) { vec4 d = disc(mix(p, pn, p.y / (p.y - pn.y)), v); col += d.rgb * tr; tr *= 1. - d.a; if (tr < .02) break; }
    p = pn;
  }
  if (!fell) {
    col += tr * sky(normalize(v)) * (1. - smoothstep(.7, .98, length(vP)));
    // light that skims the photon sphere (impact parameter near 2.6) piles up into a thin bright ring and a soft halo
    float bq = sqrt(h2) - 2.598;
    col += mix(uC1, uHot, .6) * (exp(-bq * bq * 1400.) * .7 * smoothstep(.75, 1., uWave) + exp(-max(bq, 0.) * 1.4) * .07) * uIgnite * uDim * tr;
    col += uC2 * exp(-max(bq, 0.) * .42) * .05 * (1. - smoothstep(.5, .98, length(vP))) * uIgnite * uDim * tr;         // the glow of the gas on the dark around it
  }
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;      // hides steps in the dark shades
  gl_FragColor = glow(max(col, 0.));
}`, { ...U, uSize: { value: RS * BOUND }, uMouseAt: { value: new THREE.Vector2(9, 9) }, uMouseR: { value: 0.12 }, uSpan: { value: 1 }, uHot: { value: hot }, uC1: { value: c1 }, uC2: { value: c2 } }, 2);
  const frame = new THREE.Object3D();          // the hole's own frame: disc in its x-z plane, one unit = its radius
  frame.scale.setScalar(RS); hole.add(frame, lens);

  // gas torn off at the pointer: every grain spirals down on to the disc and out of sight. Only its start is stored; the path is worked out on the graphics card
  const ng = wide ? 1000 : 300, from = new Float32Array(ng * 3).fill(5), when = new Float32Array(ng).fill(-99), gseed = new Float32Array(ng).map(Math.random), uClock = { value: 0 };
  const gas = pointsOf(ng, { aFrom: from, aWhen: when, aSeed: gseed }, glowMat(`attribute vec3 aFrom; attribute float aWhen, aSeed; uniform float uClock, uPx, uDim; uniform vec3 uHot, uC1, uC2; varying vec3 vColor; varying float vAlpha;
void main() {
  float life = 1.9 + aSeed * 1.5, k = clamp((uClock - aWhen) / life, 0., 1.), R0 = length(aFrom), R = mix(2.4, R0, pow(1. - k, .62)) * (1. + (fract(aSeed * 31.) - .5) * .5 * k * (1. - k) * 2.);
  float az = atan(aFrom.z, aFrom.x) - k * .7 - k * k * k * 3.6, el = asin(clamp(aFrom.y / R0, -1., 1.)) * pow(1. - k, 1.2) + (fract(aSeed * 17.) - .5) * .22 * k * (1. - k);
  vec3 p = R * vec3(cos(az) * cos(el), sin(el), sin(az) * cos(el));
  vec4 mv = modelViewMatrix * vec4(p, 1.), c = modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = projectionMatrix * mv;
  float unit = length(modelViewMatrix[0].xyz), hidden = step(mv.z, c.z) * step(length(mv.xy - c.xy), 2.7 * unit);      // behind the shadow
  vColor = mix(uC2, mix(uC1, uHot, smoothstep(.45, 1., k)), smoothstep(0., .5, k)) * uDim;
  float puff = step(.72, fract(aSeed * 7.));                                                                   // some grains are soft puffs of glowing gas
  vAlpha = smoothstep(0., .06, k) * (1. - smoothstep(.86, 1., k)) * mix(.35 + .65 * aSeed, .1, puff) * (1. - hidden);
  gl_PointSize = uPx * mix(1. + 1.5 * fract(aSeed * 13.), 11., puff) * clamp(14. / -mv.z, .8, 1.6);
}`, DOT_FS, { uClock, uPx, uDim: U.uDim, uHot: { value: hot }, uC1: { value: c1 }, uC2: { value: c2 } }), 3);
  frame.add(gas);

  // the page's stars: pushed away from the hole the way its gravity bends their light, and left to the
  // traced square near the hole (they fade out where it takes over)
  const ns = wide ? 2600 : 1000, spos = new Float32Array(ns * 3), sseed = new Float32Array(ns);
  for (let i = 0; i < ns; i++) { spos.set([rnd(-75, 75), rnd(-45, 45), rnd(-80, -40)], i * 3); sseed[i] = Math.random(); }
  const uHole = { value: new THREE.Vector3() }, uLens = { value: 0.2 }, uAspect = { value: 1 }, uQuad = { value: 1 };
  const sky = pointsOf(ns, { position: spos, aSeed: sseed }, glowMat(`${MOUSE_LENS} attribute float aSeed; uniform float uTime, uPx, uLens, uAspect, uQuad; uniform vec3 uHole;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.), h = projectionMatrix * viewMatrix * vec4(uHole, 1.);
  vec2 hs = h.xy / h.w, d = (c.xy / c.w - hs) * vec2(uAspect, 1.); float L = length(d) + 1e-4, L2 = L + uLens * uLens / L;
  c.xy = (hs + d / L * L2 / vec2(uAspect, 1.)) * c.w; float ring = lensed(c), big = pow(aSeed, 6.); gl_Position = c;
  vColor = mix(vec3(.78, .84, 1.), vec3(1., .88, .74), aSeed);
  vAlpha = (.3 + .7 * aSeed) * (.6 + .4 * sin(uTime * (1. + aSeed * 2.) + aSeed * 50.)) * smoothstep(uQuad * .72, uQuad * .98, L2) * (1. + ring);
  gl_PointSize = uPx * (1.1 + aSeed + big * 1.6 + ring);
}`, DOT_FS, { uTime: U.uTime, uPx, uMouse: mouse, uLens, uAspect, uQuad, uHole }), 1);
  group.add(sky, hole);

  const base = wide ? new THREE.Vector3(side || 0, 0.25, 0) : new THREE.Vector3(1.1, 3.4, -4);
  const camOf = pageCamera(), a = new THREE.Vector3(), b = new THREE.Vector3(), right = new THREE.Vector3();
  const follow = spacePointer(t.sceneMouse && !calm), ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3(), v = new THREE.Vector3(), prev = new THREE.Vector2(9, 9), heats = U.uHeat.value;
  let born = 0, ignite = U.uIgnite.value, boom = 0, frames = 0, slow = 0, last = 0, sm = -1, next = 0, grain = 0, owed = 0;
  // sends n grains off from the pointer, on the plane through the hole that faces the visitor
  const shed = (n, spread) => {
    if (!ray.ray.intersectPlane(plane.setFromNormalAndCoplanarPoint(v.copy(facing), uHole.value), hit)) return;
    const a0 = gas.geometry.attributes.aFrom, a1 = gas.geometry.attributes.aWhen;
    for (let i = 0; i < n; i++) {
      v.set(hit.x + gauss() * spread, hit.y + gauss() * spread, hit.z + gauss() * spread); frame.worldToLocal(v);
      if (v.length() < 3) v.setLength(3);
      a0.setXYZ(grain, v.x, v.y, v.z); a1.setX(grain, uClock.value - Math.random() * 0.05); grain = (grain + 1) % ng;
    }
    a0.needsUpdate = a1.needsUpdate = true;
  }, facing = new THREE.Vector3(0, 0, -1);
  const tick = (time, raw, pointer, dt, rawPointer) => {
    dt = Math.max(0, dt); const m = follow(rawPointer); uClock.value += m.dt;
    if (!born) last = born = performance.now();
    const scroll = sm = sm < 0 || calm ? raw : sm + (raw - sm) * (1 - Math.exp(-dt * 3));   // follow the scroll softly
    ignite = calm ? 1 : Math.min(1, (performance.now() - born) / 2800); U.uIgnite.value = ignite;
    boom *= Math.exp(-m.dt * 2.4); U.uBoom.value = boom * 0.6; U.uTime.value = time; U.uWave.value = Math.min(1, U.uWave.value + dt * 0.5);
    // scrolling pulls the page in: the hole comes to the middle, closer and bigger, the disc turns edge-on
    const s = keyed(scroll, [[0, 1], [0.5, 1.2], [1, 1.45]]);
    hole.position.set(keyed(scroll, [[0, base.x], [0.6, base.x * 0.35], [1, 0]]), keyed(scroll, [[0, base.y], [1, wide ? -0.3 : 1.2]]), base.z + keyed(scroll, [[0, 0], [1, 2.5]]));
    hole.scale.setScalar(s); U.uDim.value = 1 - 0.4 * sstep(0.08, 0.3, scroll);
    frame.rotation.set(keyed(scroll, [[0, 0.24], [0.6, 0.07], [1, 0.3]]) + pointer.y * 0.2, 0, 0.1 + pointer.x * 0.1);
    lens.material.uniforms.uSize.value = RS * BOUND * s;
    frame.updateWorldMatrix(true, false); U.uInv.value.copy(frame.matrixWorld).invert();
    // where the hole and the traced square are on screen, for the page's stars
    const cam = camOf(pointer); hole.getWorldPosition(uHole.value);
    a.copy(uHole.value).project(cam); right.setFromMatrixColumn(cam.matrixWorld, 0);
    b.copy(uHole.value).addScaledVector(right, RS * BOUND * s).project(cam);
    uAspect.value = innerWidth / innerHeight; uQuad.value = Math.abs(b.x - a.x) * uAspect.value;
    uLens.value = uQuad.value * 0.2;
    // the pointer: where it is on the traced square and on the disc, and the gas it tears off
    const R = lens.material.uniforms, A = uAspect.value;
    mouse.value.set(m.x * 2, -m.y * 2, m.k * (0.7 + 0.3 * m.stir), A); ray.setFromCamera(mouse.value, cam); cam.getWorldDirection(facing);
    R.uMouseAt.value.set(((mouse.value.x - a.x) * A) / uQuad.value, (mouse.value.y - a.y) / uQuad.value); R.uMouseR.value = 0.085 / uQuad.value; R.uSpan.value = RS * BOUND * s;
    const cool = Math.exp(-m.dt * 1.1); for (const h of heats) h.z *= cool;
    if (m.k > 0.05 && ignite > 0.5) {
      if (Math.hypot((m.x - prev.x) * A, m.y - prev.y) > 0.025) {
        prev.set(m.x, m.y);
        if (ray.ray.intersectPlane(plane.setFromNormalAndCoplanarPoint(v.set(0, 1, 0).applyQuaternion(frame.quaternion), uHole.value), hit) && frame.worldToLocal(hit).length() < 14) {
          heats[next].set(hit.x, hit.z, 0.2 + 0.35 * m.stir, 0); next = (next + 1) % TRAIL;
        }
      }
      owed = Math.min(90, owed + m.dt * 260 * m.stir * m.k);   // a wisp while moving, nothing at rest
      if (owed >= 1) { shed(Math.floor(owed), 0.09); owed %= 1; }
    }
    // a slow device gets fewer steps per ray rather than a stuttering page
    const now = performance.now(); if (now - last > 40) slow++; last = now;
    if (++frames === 90) { if (slow > 30) U.uSteps.value = Math.max(60, Math.round(U.uSteps.value * 0.6)); frames = slow = 0; }
  };
  const burst = () => { boom = 1; U.uWave.value = 0; if (mouse.value.z > 0.05) shed(wide ? 90 : 40, 0.2); };
  return { group, tick, burst, pixelRatio: wide ? 1.5 : 1.25, calmRate: true, sharpness: (r) => (uPx.value = r) };
}

function makeScene(t, wide, renderer) {
  const group = new THREE.Group(), c1 = new THREE.Color(t.accent), c2 = new THREE.Color(t.accent2);
  const blend = () => c1.clone().lerp(c2, Math.random());
  const shapes = t.shape === "mix" ? Object.keys(GEO) : [t.shape];
  const side = wide ? { right: 5.2, left: -5.2, center: 0 }[t.scenePos] : 0;
  let tick = () => {}, burst = () => {};
  if (t.scene === "galaxy") return galaxyScene(t, wide, side, renderer);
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
  // the space scenes are points and traced light: no edges to smooth, so no antialiasing to pay for
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: t.scene !== "galaxy" && t.scene !== "black-hole", alpha: true }); } catch { return () => {}; }
  const wide = innerWidth >= 820;
  const { group, tick, burst, pixelRatio, dispose, calmRate, sharpness } = makeScene(t, wide, renderer);
  let ratio = Math.min(devicePixelRatio, pixelRatio || (wide ? 2 : 1.5)); renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  camera.position.set(0, 0, 14);
  scene.add(group, new THREE.HemisphereLight(0xffffff, new THREE.Color(t.bg), 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(4, 8, 6);
  const glow = new THREE.PointLight(new THREE.Color(t.accent2), 120); glow.position.set(-6, -3, 6);
  scene.add(sun, glow);

  const pointer = { x: 0, y: 0, here: false }, eased = { x: 0, y: 0 };
  let busy = 0;                                                       // when the page last scrolled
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
    renderer.render(scene, camera);
  };
  // The space scenes drift slowly, so on a fast screen (120 Hz and up) they draw on every second or third refresh, evenly
  // spaced: about 60 to 80 times a second while the page scrolls, 50 to 60 otherwise. A device that cannot keep up gets a softer picture instead.
  let count = 0, drawn = 0, from = 0, hz = 60, lastScroll = scrollY;
  const loop = (now) => {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    if (!calmRate) return frame(now);
    if (scrollY !== lastScroll) { lastScroll = scrollY; busy = now; }
    if (!from) from = now;
    else if (now - from > 1000) {
      const rate = (count * 1000) / (now - from); hz = Math.max(rate, hz * 0.6);   // falls again if the window moves to a slower screen
     
      if (rate < 42 && now - from < 1500 && ratio > 0.8 && sharpness) { ratio = Math.max(0.8, ratio * 0.8); renderer.setPixelRatio(ratio); sharpness(ratio); size(); }
      count = 0; from = now;
    }
    count++;
    if (++drawn >= Math.max(1, Math.floor((hz + 2) / (now - busy < 1500 ? 60 : 50)))) { drawn = 0; frame(now); }
  };
  try { renderer.compile(scene, camera); } catch {}   // build the shaders now, so the first moving frames do not stall
  frame();
  if (still) off(on(window, "scroll", () => frame())); else raf = requestAnimationFrame(loop);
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
  off(startScene(canvas, t, off));
  return () => offs.splice(0).forEach((fn) => fn());
}
