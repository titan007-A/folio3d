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
  hero: ["left", "center", "split", "giant"], headfx: ["rise", "drop", "type", "flow", "outline", "none"],
  backdrop: ["none", "gradient", "mesh", "grid", "dots", "stripes"], nav: ["glass", "float", "plain", "none"],
  scene: ["shapes", "object", "blob", "rings", "particles", "waves", "stars", "none"],
  shape: ["mix", "ico", "box", "torus", "knot", "sphere", "cone", "capsule", "octa"], material: ["flat", "shiny", "toon", "glass", "wire"],
  scenePos: ["center", "right", "left"], cursor: ["default", "ring", "dot", "blob", "emoji"], click: ["confetti", "ripple", "emoji", "sparks", "none"],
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

function makeScene(t, wide) {
  const group = new THREE.Group(), c1 = new THREE.Color(t.accent), c2 = new THREE.Color(t.accent2);
  const blend = () => c1.clone().lerp(c2, Math.random());
  const shapes = t.shape === "mix" ? Object.keys(GEO) : [t.shape];
  const side = wide ? { right: 5.2, left: -5.2, center: 0 }[t.scenePos] : 0;
  let tick = () => {}, burst = () => {};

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
  renderer.setPixelRatio(Math.min(devicePixelRatio, wide ? 2 : 1.5));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  camera.position.set(0, 0, 14);
  const { group, tick, burst } = makeScene(t, wide);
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
  for (const l of letters) {
    off(on(l, "animationend", (e) => { if (e.animationName === "rise" || e.animationName === "drop") l.classList.add("done"); }));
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
  if (fine && t.cursor !== "default") {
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
  if (backdrop) { backdrop.className = t.backdrop === "none" ? "" : `bg-${t.backdrop}`; backdrop.replaceChildren(...(t.backdrop === "mesh" ? [el("i"), el("i"), el("i")] : [])); }
  root.textContent = "";
  root.className = `b-${t.btnStyle} c-${t.cards} h-${t.hover}`;
  buildPage(data, t, root);
  interactions(root, t, off);
  if (t.card) playCard(root, data, off);
  if (t.playName) playName(root, off);
  off(startScene(canvas, t, off));
  return () => offs.splice(0).forEach((fn) => fn());
}
