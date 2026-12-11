// The /assets page: reads manifest.json, draws the gallery, and hands out downloads and snippets.
// The 3D part (viewer.js, three.js) is loaded only if the browser can do WebGL; without it the
// thumbnails stay and everything else works.
const HERE = new URL(".", import.meta.url);
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const still = matchMedia("(prefers-reduced-motion: reduce)");
const kb = (bytes) => (bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + " MB" : Math.round(bytes / 1024) + " KB");
const num = (n) => n.toLocaleString("en");

const COLOURS = [["Original", null], ["Orange", "#ff5a36"], ["Violet", "#7b2ff7"], ["Gold", "#ffbe3b"], ["Sky", "#3db9ff"], ["Mint", "#2fd6a3"], ["Pink", "#ff4f93"], ["Cream", "#f6f0ff"], ["Ink", "#2a2145"]];
const BACKGROUNDS = [["Dark", "dark"], ["Light", "light"], ["Gradient", "gradient"], ["None", "none"]];

/* ---------- snippets ---------- */

const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0";
const recolourLine = (hex, pad) => (hex ? `\n${pad}model.traverse((part) => { if (part.isMesh && part.material.name === "Primary") { part.material.vertexColors = false; part.material.color.set("${hex}"); } });` : "");

export const SNIPPETS = {
  html: {
    label: "HTML",
    note: "A complete block. Paste it into the body of any page.",
    make: (a, url, hex) => `<!-- ${a.name}, a free 3D model from Folio3D (CC0) -->
<div id="folio3d-${a.id}" style="width:100%; max-width:420px; aspect-ratio:1"></div>

<script type="importmap">
{ "imports": {
  "three": "${THREE_CDN}/build/three.module.js",
  "three/addons/": "${THREE_CDN}/examples/jsm/"
} }
</script>
<script type="module">
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const box = document.getElementById("folio3d-${a.id}");
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
box.append(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
camera.position.set(0, 0.8, 2.7);
camera.lookAt(0, 0, 0);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7fb0, 1.7));
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.position.set(-2.5, 3.5, 5);
scene.add(sun);

let model;
new GLTFLoader().load("${url}", (gltf) => {
  model = gltf.scene;${recolourLine(hex, "  ")}
  scene.add(model);
});

function fit() {
  renderer.setSize(box.clientWidth, box.clientHeight);
  camera.aspect = box.clientWidth / box.clientHeight;
  camera.updateProjectionMatrix();
}
new ResizeObserver(fit).observe(box);
fit();

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
renderer.setAnimationLoop((time) => {
  if (model) model.rotation.y = calm ? -0.5 : time / 1600;
  renderer.render(scene, camera);
});
</script>`,
  },
  three: {
    label: "three.js",
    note: "For a page that already has a three.js scene and an import map.",
    make: (a, url, hex) => `import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// ${a.name}: centred on 0, 0, 0, longest side 1 unit.
const url = "${url}";
new GLTFLoader().load(url, (gltf) => {
  const model = gltf.scene;${recolourLine(hex, "  ")}
  scene.add(model);
});`,
  },
  viewer: {
    label: "<model-viewer>",
    note: "Two lines, using Google's model-viewer element. It brings its own lights and controls, so the colours look a little different.",
    make: (a, url) => `<script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js"></script>
<model-viewer src="${url}" alt="${a.name}, a 3D model" auto-rotate camera-controls style="width:100%; max-width:420px; height:auto; aspect-ratio:1"></model-viewer>`,
  },
};

/* ---------- small things ---------- */

let toastTimer;
function toast(text) {
  const t = $("toast");
  t.textContent = text; t.classList.add("on");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 2600);
}
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = el("textarea", { value: text }); ta.style.cssText = "position:fixed;opacity:0";
    (document.querySelector("dialog[open]") || document.body).append(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch {}
    ta.remove();
    if (!ok) return toast("Could not copy. Select the code and copy it by hand.");
  }
  toast(done);
}

/* ---------- live views ---------- */
// A view is one 2D canvas showing one model. All of them share the single renderer in viewer.js.

let stage = null, DEFAULT_VIEW = { yaw: -0.5, pitch: 0.3 };
const models = new Map(), views = new Set();
let spinning = !still.matches, frame = 0, last = 0, modal = null;

function loadModel(asset) {
  if (!models.has(asset.id)) models.set(asset.id, stage.load(new URL(asset.file, HERE).href).catch((e) => { models.delete(asset.id); throw e; }));
  return models.get(asset.id);
}

function makeView(canvas, holder, { free = false } = {}) {
  const view = { canvas, holder, asset: null, model: null, yaw: DEFAULT_VIEW.yaw, pitch: DEFAULT_VIEW.pitch, seen: false, dirty: true, held: false, free, sway: 0, phase: views.size * 0.9 };
  view.show = (asset) => {
    view.asset = asset; view.model = null; view.yaw = DEFAULT_VIEW.yaw; view.pitch = DEFAULT_VIEW.pitch;
    holder.classList.remove("live");
    if (view.seen) view.wake();
  };
  view.wake = () => {
    const asset = view.asset;
    if (!stage || !asset || view.model) return;
    loadModel(asset).then((m) => { if (view.asset === asset) { view.model = m; view.dirty = true; kick(); } }, () => {});
  };
  if (!stage) return view;
  views.add(view);
  watcher.observe(canvas); sizer.observe(canvas);

  // Drag to turn. On a card a touch may only turn sideways, so the page still scrolls.
  let from = null, moved = 0;
  holder.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    from = { x: e.clientX, y: e.clientY }; moved = 0; view.held = true;
    try { holder.setPointerCapture(e.pointerId); } catch {}
  });
  holder.addEventListener("pointermove", (e) => {
    if (!from) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    from = { x: e.clientX, y: e.clientY }; moved += Math.abs(dx) + Math.abs(dy);
    view.yaw += dx * 0.012;
    if (free || e.pointerType === "mouse") view.pitch = Math.max(-0.7, Math.min(1.2, view.pitch + dy * 0.008));
    view.dirty = true; kick();
  });
  const let_go = () => { from = null; view.held = false; kick(); };
  holder.addEventListener("pointerup", let_go); holder.addEventListener("pointercancel", let_go);
  holder.addEventListener("click", (e) => { if (moved > 8) { e.preventDefault(); e.stopImmediatePropagation(); } moved = 0; }, true);
  holder.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
    if (!step || (!free && step[1])) return;
    e.preventDefault();
    view.yaw += step[0]; view.pitch = Math.max(-0.7, Math.min(1.2, view.pitch + step[1])); view.dirty = true; kick();
  });
  return view;
}

const watcher = new IntersectionObserver((entries) => {
  for (const e of entries) for (const v of views) if (v.canvas === e.target) { v.seen = e.isIntersecting; if (v.seen) { v.wake(); v.dirty = true; kick(); } }
}, { rootMargin: "200px" });
const sizer = new ResizeObserver((entries) => {
  for (const e of entries) {
    const c = e.target, dpr = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, 1024 / (Math.max(c.clientWidth, c.clientHeight) * dpr || 1));
    const w = Math.round(c.clientWidth * dpr * k), h = Math.round(c.clientHeight * dpr * k);
    if (!w || !h || (c.width === w && c.height === h)) continue;
    c.width = w; c.height = h;
    for (const v of views) if (v.canvas === c) v.dirty = true;
    kick();
  }
});

function kick() { if (!frame && stage) frame = requestAnimationFrame(tick); }
function tick(now) {
  frame = 0;
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  let again = false;
  for (const v of views) {
    if (!v.seen || !v.model || !v.canvas.width) continue;
    if (modal ? v !== modal : false) continue;                      // while the detail view is open, only it moves
    // Cards rock from side to side, so each model keeps its best side forward; the detail view turns all the way round.
    if (spinning && !v.held) {
      if (v.free) v.yaw += dt * 0.5; else v.sway = 0.1 + Math.sin(now / 1400 + v.phase) * 0.38;
      v.dirty = true; again = true;
    }
    if (!v.dirty) continue;
    if (stage.draw(v.model, { yaw: v.yaw + v.sway, pitch: v.pitch }, v.canvas)) { v.dirty = false; v.holder.classList.add("live"); }
  }
  if (again) kick();
}

/* ---------- the page ---------- */

const manifest = await (await fetch(new URL("manifest.json", HERE))).json();
const assets = manifest.assets, byId = new Map(assets.map((a) => [a.id, a]));
const modelUrl = (a) => manifest.base + a.file;                    // the address a snippet uses: always the live site
const fileUrl = (a) => new URL(a.file, HERE).href;
const thumbUrl = (a) => new URL(a.thumb, HERE).href;

let webgl = false;
try {
  const viewer = await import("./viewer.js");
  if (viewer.webglWorks()) { stage = new viewer.Stage(1024); DEFAULT_VIEW = viewer.DEFAULT_VIEW; webgl = true; }
} catch (e) { console.warn("3D viewer not available:", e.message); stage = null; }
if (!webgl) { document.body.classList.add("no-webgl"); $("nogl").hidden = false; $("spin").hidden = true; }

$("f-count").textContent = assets.length;
$("f-size").textContent = kb(assets.reduce((s, a) => s + a.bytes, 0));
$("quick").textContent = SNIPPETS.three.make(byId.get("rocket") || assets[0], modelUrl(byId.get("rocket") || assets[0]));

// hero
const heroStage = $("hero-stage"), heroView = makeView(heroStage.querySelector("canvas"), heroStage);
const heroPicks = ["rocket", "laptop", "torus-knot", "trophy", "globe-earth", "game-controller", "coffee-cup"].map((id) => byId.get(id)).filter(Boolean);
let heroAt = 0;
function showHero(a) {
  heroStage.querySelector("img").src = thumbUrl(a);
  heroStage.setAttribute("aria-label", `${a.name}: open details`);
  heroStage.dataset.id = a.id; $("hero-name").textContent = a.name;
  heroView.show(a);
}
showHero(heroPicks[0] || assets[0]);
$("hero-next").addEventListener("click", () => { heroAt = (heroAt + 1) % heroPicks.length; showHero(heroPicks[heroAt]); });
heroStage.addEventListener("click", () => openDetail(byId.get(heroStage.dataset.id), heroStage));

// gallery
const grid = $("grid"), cards = new Map();
for (const a of assets) {
  const stageBtn = el("button", { className: "stage", type: "button" },
    el("img", { src: thumbUrl(a), alt: "", width: 480, height: 480, loading: "lazy", decoding: "async" }), el("canvas"));
  stageBtn.setAttribute("aria-label", `${a.name}: open details`);
  stageBtn.querySelector("canvas").setAttribute("aria-hidden", "true");
  const copyBtn = el("button", { className: "btn small", type: "button" }, "Copy snippet");
  copyBtn.setAttribute("aria-label", `Copy snippet for ${a.name}`);
  const dl = el("a", { className: "btn small primary", href: fileUrl(a), download: `${a.id}.glb` }, "Download");
  dl.setAttribute("aria-label", `Download ${a.name} (.glb, ${kb(a.bytes)})`);
  const card = el("li", { className: "card" }, stageBtn,
    el("div", { className: "meta" }, el("h3", {}, a.name), el("span", { className: "cat" }, a.category)),
    el("p", { className: "sub" }, `${kb(a.bytes)} · ${num(a.triangles)} triangles`),
    el("div", { className: "actions" }, dl, copyBtn));
  stageBtn.addEventListener("click", () => openDetail(a, stageBtn));
  copyBtn.addEventListener("click", () => copy(SNIPPETS.html.make(a, modelUrl(a)), `Snippet for ${a.name} copied. Paste it into your page.`));
  makeView(stageBtn.querySelector("canvas"), stageBtn).show(a);
  cards.set(a.id, card); grid.append(card);
}

// search and categories
let category = "All";
const chips = $("chips");
for (const c of ["All", ...manifest.categories]) {
  const n = c === "All" ? assets.length : assets.filter((a) => a.category === c).length;
  const b = el("button", { className: "chip", type: "button" }, c, el("span", {}, String(n)));
  b.setAttribute("aria-pressed", String(c === "All"));
  b.addEventListener("click", () => { category = c; for (const x of chips.children) x.setAttribute("aria-pressed", String(x === b)); filter(); });
  chips.append(b);
}
function filter() {
  const words = $("q").value.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const a of assets) {
    const text = [a.name, a.id, a.category, ...a.tags].join(" ").toLowerCase();
    const ok = (category === "All" || a.category === category) && words.every((w) => text.includes(w));
    cards.get(a.id).hidden = !ok; shown += ok;
  }
  $("count").textContent = shown === assets.length ? `All ${shown} models` : `${shown} of ${assets.length} models`;
  $("empty").hidden = shown > 0;
}
$("q").addEventListener("input", filter);
$("clear").addEventListener("click", () => { $("q").value = ""; chips.firstChild.click(); $("q").focus(); });
filter();

// spin on / off
const spinBtn = $("spin");
function setSpin(on) { spinning = on; spinBtn.setAttribute("aria-pressed", String(on)); spinBtn.textContent = on ? "Motion: on" : "Motion: off"; kick(); }
setSpin(spinning);
spinBtn.addEventListener("click", () => setSpin(!spinning));
still.addEventListener("change", () => setSpin(!still.matches));

for (const b of document.querySelectorAll("[data-copy-el]")) b.addEventListener("click", () => copy($(b.dataset.copyEl).textContent, "Copied."));

/* ---------- detail view ---------- */

const dialog = $("detail"), dView = $("d-view"), detailView = makeView($("d-canvas"), dView, { free: true });
let current = null, colour = null, tab = "html", opener = null;

function radios(box, name, options, onPick) {
  options.forEach(([label, value], i) => {
    const input = el("input", { type: "radio", name, value: value ?? "", checked: i === 0, className: "sr" });
    const sw = el("span", { className: "sw" }); if (name === "colour") sw.style.setProperty("--c", value || "transparent"); else sw.dataset.bg = value;
    if (value === null) sw.classList.add("orig");
    input.addEventListener("change", () => onPick(value));
    box.append(el("label", { title: label }, input, sw, el("span", { className: "sr" }, label)));
  });
}
radios($("d-swatches"), "colour", COLOURS, (hex) => { colour = hex; paint(); writeCode(); });
radios($("d-bgs"), "bg", BACKGROUNDS, (bg) => { dView.dataset.bg = bg; });

const tabs = $("d-tabs");
for (const [key, s] of Object.entries(SNIPPETS)) {
  const b = el("button", { type: "button", id: "tab-" + key }, s.label);
  b.setAttribute("role", "tab"); b.dataset.key = key;
  b.addEventListener("click", () => { tab = key; writeCode(); });
  tabs.append(b);
}
tabs.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  const list = [...tabs.children], next = list[(list.indexOf(document.activeElement) + (e.key === "ArrowRight" ? 1 : -1) + list.length) % list.length];
  next.focus(); next.click();
});
function writeCode() {
  if (!current) return;
  for (const b of tabs.children) { const on = b.dataset.key === tab; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; }
  $("d-pre").setAttribute("aria-labelledby", "tab-" + tab);
  $("d-code").textContent = SNIPPETS[tab].make(current, modelUrl(current), colour);
  $("d-note").textContent = SNIPPETS[tab].note + (colour && tab === "viewer" ? " The colour choice is not carried into this one." : "");
  $("d-pre").scrollTop = 0;
}
function paint() {
  const a = current;
  if (!stage || !a) return;
  loadModel(a).then((m) => { if (current === a) { stage.recolor(m, colour); detailView.dirty = true; kick(); } }, () => {});
}

function openDetail(a, from) {
  if (!a) return;
  opener = from || null; current = a; colour = null;
  $("d-cat").textContent = a.category; $("d-name").textContent = a.name;
  $("d-tags").replaceChildren(...a.tags.map((t) => el("li", {}, t)));
  $("d-size").textContent = kb(a.bytes); $("d-tris").textContent = num(a.triangles); $("d-parts").textContent = num(a.meshes);
  $("d-img").src = thumbUrl(a);
  $("d-canvas").setAttribute("aria-label", `${a.name}, a 3D model. Use the arrow keys to turn it.`);
  $("d-download").href = fileUrl(a); $("d-download").download = `${a.id}.glb`;
  $("d-colours").hidden = !webgl || !a.recolor;
  $("d-hint").hidden = !webgl;
  $("d-swatches").querySelector("input").checked = true;
  writeCode();
  detailView.show(a);
  if (!dialog.open) dialog.showModal();
  modal = detailView; detailView.seen = true; detailView.wake(); kick();
  if (location.hash.slice(1) !== a.id) history.replaceState(null, "", "#" + a.id);
}
dialog.addEventListener("close", () => {
  const a = current;
  if (stage && a && colour) loadModel(a).then((m) => stage.recolor(m, null), () => {});
  modal = null; current = null; colour = null; detailView.asset = null; detailView.model = null;
  for (const v of views) v.dirty = true;
  kick();
  if (byId.has(location.hash.slice(1))) history.replaceState(null, "", location.pathname + location.search);
  opener?.focus?.();
});
$("d-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });   // a click on the dimmed part
$("d-copy").addEventListener("click", () => copy($("d-code").textContent, `Snippet for ${current.name} copied. Paste it into your page.`));

// A link such as /assets#rocket opens that model.
function fromHash() { const a = byId.get(decodeURIComponent(location.hash.slice(1))); if (a) openDetail(a, cards.get(a.id)?.querySelector(".stage")); }
addEventListener("hashchange", fromHash);
fromHash();
document.documentElement.classList.add("ready");
