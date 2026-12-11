// The Folio3D asset library, as code. Every model is built here from three.js geometry and exported
// to assets/models/<id>.glb by tools/make-models.cjs. To add a model: write a function that returns a
// THREE.Group, add it to MODELS at the bottom, and run the tool again.
//
// House style: smooth, toy-like shapes, a small shared palette, no textures, low metalness (so a model
// looks right under two plain lights, with no environment map). The material a person is most likely to
// recolour is always named "Primary". The exporter centres each model and scales it so that its largest
// side is 1 unit.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

export const PALETTE = {
  orange: 0xff5a36, violet: 0x7b2ff7, cream: 0xf6f0ff, ink: 0x2a2145, gold: 0xffbe3b, sky: 0x3db9ff,
  mint: 0x2fd6a3, pink: 0xff4f93, steel: 0xc9c4dc, grey: 0x8d86a8, wood: 0xf0c59a, coffee: 0x5b3423,
};
const PI = Math.PI;

/* ---------- helpers ---------- */

// One set of named materials per model, so each .glb carries only what it uses.
function kit() {
  const made = {};
  return (name, color, o = {}) => made[name] || (made[name] = Object.assign(new THREE.MeshStandardMaterial({
    color: typeof color === "string" ? PALETTE[color] : color, roughness: 0.5, metalness: 0, ...o,
  }), { name }));
}
function glow(m, amount = 0.35) { m.emissive = m.color.clone().multiplyScalar(amount); return m; }

function mesh(name, geo, mat, pos, rot) {
  const m = new THREE.Mesh(geo, mat);
  m.name = name;
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  return m;
}
function group(name, ...kids) { const g = new THREE.Group(); g.name = name; kids.length && g.add(...kids); return g; }

const rbox = (w, h, d, r = 0.03, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, r);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, seg = 28) => new THREE.CylinderGeometry(rt, rb, h, seg);
const sph = (r, ws = 28, hs = 18) => new THREE.SphereGeometry(r, ws, hs);
const tor = (R, r, rs = 10, ts = 40, arc = PI * 2) => new THREE.TorusGeometry(R, r, rs, ts, arc);
const flat = (geo) => { const g = geo.toNonIndexed(); g.computeVertexNormals(); return g; };

function rrect(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  r = Math.min(r, x, y);
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0);
  s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI);
  s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5);
  return s;
}
function poly(points) { return new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))); }

// A shape pushed out along z with rounded edges. `thick` is the whole thickness, bevel included, and
// the outline grows by `bevel`, so draw the shape that much smaller.
function extr(shape, thick, bevel = 0.02, bevelSegments = 3, curveSegments = 8) {
  const depth = Math.max(thick - bevel * 2, 0.001);
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments, curveSegments });
  g.translate(0, 0, -depth / 2);
  return toCreasedNormals(g, 0.9);          // round the bevels and curves, keep real corners sharp
}
// A rounded slab facing +z: outer size w x h x d, corner radius r.
const slab = (w, h, d, r, bevel = 0.012) => extr(rrect(w - bevel * 2, h - bevel * 2, Math.max(r - bevel, 0.002)), d, bevel, 2, 6);
// A flat tile for screen details.
const tile = (w, h, r = 0.012) => extr(rrect(w, h, r), 0.006, 0, 0, 4);

function lathe(points, seg = 32, smooth = true) {
  let pts = points.map(([x, y]) => new THREE.Vector2(x, y));
  if (smooth) pts = new THREE.SplineCurve(pts).getPoints(points.length * 5).map((p) => (p.x < 0 ? p.setX(0) : p));
  return new THREE.LatheGeometry(pts, seg);
}
// A round-ended bar from a to b in the xy plane.
function bar(a, b, t, depth, bevel = 0.02) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + t;
  const g = slab(len, t, depth, t / 2, bevel);
  g.rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0]));
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
  return g;
}

// Smooth value noise, for the blob and the low-poly earth.
function hash(x, y, z) { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); }
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const f = (t) => t * t * (3 - 2 * t), u = f(x - xi), v = f(y - yi), w = f(z - zi), mix = (a, b, t) => a + (b - a) * t;
  const at = (i, j, k) => hash(xi + i, yi + j, zi + k);
  return mix(mix(mix(at(0, 0, 0), at(1, 0, 0), u), mix(at(0, 1, 0), at(1, 1, 0), u), v),
             mix(mix(at(0, 0, 1), at(1, 0, 1), u), mix(at(0, 1, 1), at(1, 1, 1), u), v), w);
}
const fbm = (x, y, z) => (noise(x, y, z) + 0.5 * noise(x * 2, y * 2, z * 2) + 0.25 * noise(x * 4, y * 4, z * 4)) / 1.75;

// The Folio3D gradient, orange through pink to violet and back, as vertex colours.
const RAMP = [PALETTE.orange, PALETTE.pink, PALETTE.violet, PALETTE.pink, PALETTE.orange].map((c) => new THREE.Color(c));
function ramp(t, out = new THREE.Color()) {
  t = ((t % 1) + 1) % 1 * (RAMP.length - 1);
  const i = Math.min(Math.floor(t), RAMP.length - 2);
  return out.copy(RAMP[i]).lerp(RAMP[i + 1], t - i);
}
function paint(geo, fn) {
  const p = geo.attributes.position, c = new Float32Array(p.count * 3), col = new THREE.Color();
  for (let i = 0; i < p.count; i++) { fn(col, p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
  geo.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return geo;
}

/* ---------- tech ---------- */

function laptop() {
  const M = kit(), body = M("Primary", "steel", { roughness: 0.35, metalness: 0.15 }), dark = M("Dark", "ink");
  const g = group("Laptop");
  g.add(mesh("Base", rbox(1.5, 0.07, 1.0, 0.03), body, [0, 0.035, 0]));
  g.add(mesh("Keyboard", box(1.26, 0.01, 0.44), dark, [0, 0.071, -0.16]));
  const keys = M("Keys", 0x453a6b);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) {
    if (r === 3 && c > 2 && c < 8) { if (c === 3) g.add(mesh("Space", box(0.535, 0.012, 0.08), keys, [0, 0.078, -0.16 - 0.165 + r * 0.11])); continue; }
    g.add(mesh("Key", box(0.085, 0.012, 0.08), keys, [-0.565 + c * 0.113, 0.078, -0.325 + r * 0.11]));
  }
  g.add(mesh("Trackpad", box(0.42, 0.006, 0.24), M("Pad", 0xb3adc9, { roughness: 0.3 }), [0, 0.07, 0.31]));
  const lid = group("Lid");
  lid.position.set(0, 0.07, -0.47); lid.rotation.x = -0.3;
  lid.add(mesh("LidShell", rbox(1.5, 0.98, 0.05, 0.025), body, [0, 0.49, 0]));
  lid.add(mesh("Screen", tile(1.4, 0.88, 0.02), M("Screen", 0x1c1433, { roughness: 0.25 }), [0, 0.49, 0.0255]));
  const z = 0.031, line = (name, x, y, w, mat, h = 0.04) => lid.add(mesh(name, tile(w, h, h / 2), mat, [x + w / 2, y, z]));
  const o = glow(M("CodeOrange", "orange")), v = glow(M("CodeViolet", 0x9b6bff)), c = glow(M("CodeLight", "cream"), 0.2), m = glow(M("CodeMint", "mint"));
  [["orange", o], ["gold", glow(M("CodeGold", "gold"))], ["mint", m]].forEach(([, mat], i) => lid.add(mesh("Dot", new THREE.CircleGeometry(0.02, 16), mat, [-0.62 + i * 0.07, 0.86, z])));
  line("Code", -0.62, 0.74, 0.3, v); line("Code", -0.28, 0.74, 0.42, c);
  line("Code", -0.54, 0.65, 0.22, o); line("Code", -0.28, 0.65, 0.2, c); line("Code", -0.04, 0.65, 0.3, m);
  line("Code", -0.54, 0.56, 0.5, c); line("Code", 0.0, 0.56, 0.16, v);
  line("Code", -0.54, 0.47, 0.16, m); line("Code", -0.34, 0.47, 0.36, o);
  line("Code", -0.62, 0.38, 0.12, v);
  line("Code", -0.62, 0.25, 0.26, o); line("Code", -0.32, 0.25, 0.5, c);
  line("Code", -0.54, 0.16, 0.34, v); line("Code", -0.16, 0.16, 0.18, c);
  lid.add(mesh("Logo", new THREE.CircleGeometry(0.09, 6), M("Logo", 0xe9e5f5, { roughness: 0.25 }), [0, 0.49, -0.0255], [0, PI, PI / 6]));
  g.add(lid);
  return g;
}

function phone() {
  const M = kit(), g = group("Phone");
  g.add(mesh("Body", slab(0.54, 1.08, 0.07, 0.085, 0.018), M("Primary", "ink", { roughness: 0.3, metalness: 0.2 })));
  g.add(mesh("Screen", extr(rrect(0.49, 1.03, 0.065), 0.006, 0, 0, 6), M("Screen", "violet", { roughness: 0.3 }), [0, 0, 0.0335]));
  const z = 0.039, cream = glow(M("UiLight", "cream"), 0.15), put = (name, geo, mat, x, y) => g.add(mesh(name, geo, mat, [x, y, z]));
  put("Island", tile(0.14, 0.036, 0.018), M("Dark", 0x140d26), 0, 0.455);
  put("Avatar", new THREE.CircleGeometry(0.075, 24), glow(M("UiOrange", "orange")), -0.13, 0.31);
  put("Name", tile(0.2, 0.034, 0.017), cream, 0.07, 0.335);
  put("Role", tile(0.13, 0.026, 0.013), M("UiSoft", 0xb79bff), 0.035, 0.28);
  put("Card", tile(0.41, 0.24, 0.035), glow(M("UiSky", "sky"), 0.25), 0, 0.07);
  put("Tile", tile(0.195, 0.19, 0.03), glow(M("UiPink", "pink"), 0.25), -0.1075, -0.17);
  put("Tile", tile(0.195, 0.19, 0.03), glow(M("UiGold", "gold"), 0.25), 0.1075, -0.17);
  put("Button", tile(0.41, 0.085, 0.042), M("UiOrange"), 0, -0.345);
  put("Home", tile(0.16, 0.014, 0.007), cream, 0, -0.475);
  g.add(mesh("SideButton", box(0.012, 0.14, 0.022), M("Primary"), [0.272, 0.18, 0]));
  g.add(mesh("CameraBump", slab(0.22, 0.22, 0.024, 0.06, 0.008), M("Bump", 0x3a3060, { roughness: 0.35 }), [0.11, 0.37, -0.04]));
  for (const [x, y] of [[0.065, 0.415], [0.155, 0.325]]) {
    g.add(mesh("LensRing", cyl(0.042, 0.042, 0.012, 20), M("Dark", 0x140d26), [x, y, -0.055], [PI / 2, 0, 0]));
    g.add(mesh("Lens", cyl(0.024, 0.024, 0.014, 16), M("LensGlass", 0x2c5cff, { roughness: 0.1 }), [x, y, -0.056], [PI / 2, 0, 0]));
  }
  g.add(mesh("FlashLight", cyl(0.016, 0.016, 0.012, 12), M("UiLight"), [0.16, 0.42, -0.053], [PI / 2, 0, 0]));
  return g;
}

function browser() {
  const M = kit(), g = group("BrowserWindow");
  g.add(mesh("Frame", slab(1.5, 1.06, 0.08, 0.07, 0.016), M("Primary", "cream", { roughness: 0.4 })));
  const z = 0.0405;
  g.add(mesh("Page", tile(1.42, 0.84, 0.035), M("Page", 0x1c1433, { roughness: 0.35 }), [0, -0.07, z]));
  [["orange"], ["gold"], ["mint"]].forEach(([c], i) => g.add(mesh("Dot", new THREE.CircleGeometry(0.03, 20), glow(M("Dot" + i, c), 0.2), [-0.63 + i * 0.09, 0.44, z + 0.003])));
  g.add(mesh("AddressBar", tile(0.82, 0.075, 0.037), M("Bar", 0xddd5f0), [0.12, 0.44, z + 0.003]));
  const zz = z + 0.007, cream = glow(M("UiLight", "cream"), 0.15), put = (name, w, h, x, y, mat, r) => g.add(mesh(name, tile(w, h, r ?? Math.min(h / 2, 0.03)), mat, [x + w / 2, y, zz]));
  put("Headline", 0.52, 0.07, -0.62, 0.22, cream); put("Headline", 0.36, 0.07, -0.62, 0.12, glow(M("UiOrange", "orange")));
  put("Text", 0.46, 0.03, -0.62, 0.03, M("UiSoft", 0x8f7fc2)); put("Text", 0.34, 0.03, -0.62, -0.02, M("UiSoft"));
  put("Button", 0.24, 0.08, -0.62, -0.12, M("UiOrange")); put("Button", 0.2, 0.08, -0.35, -0.12, M("UiGhost", 0x3b2d66));
  put("Picture", 0.58, 0.5, 0.06, 0.055, glow(M("UiViolet", "violet"), 0.3), 0.04);
  g.add(mesh("Sun", new THREE.CircleGeometry(0.085, 24), glow(M("UiGold", "gold")), [0.47, 0.16, zz + 0.004]));
  g.add(mesh("Hill", new THREE.CircleGeometry(0.2, 24, 0, PI), glow(M("UiPink", "pink"), 0.3), [0.27, -0.19, zz + 0.004]));
  [glow(M("UiSky", "sky"), 0.25), glow(M("UiMint", "mint"), 0.25), M("UiGold")].forEach((mat, i) => put("Feature", 0.4, 0.15, -0.62 + i * 0.44, -0.36, mat, 0.03));
  return g;
}

function codeBrackets() {
  const M = kit(), a = M("Primary", "orange", { roughness: 0.35 }), b = M("Slash", "violet", { roughness: 0.35 });
  const t = 0.15, d = 0.2;
  return group("CodeBrackets",
    mesh("Open", bar([-0.34, 0.3], [-0.68, 0], t, d), a), mesh("Open", bar([-0.68, 0], [-0.34, -0.3], t, d), a),
    mesh("Slash", bar([0.11, 0.4], [-0.11, -0.4], t, d), b),
    mesh("Close", bar([0.34, 0.3], [0.68, 0], t, d), a), mesh("Close", bar([0.68, 0], [0.34, -0.3], t, d), a));
}

function keyboardKey() {
  const M = kit(), g = group("KeyboardKey");
  const cap = rbox(0.92, 0.5, 0.92, 0.11, 5), p = cap.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 - 0.2 * ((p.getY(i) + 0.25) / 0.5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  cap.computeVertexNormals();
  g.add(mesh("Cap", cap, M("Primary", "orange", { roughness: 0.4 }), [0, 0.3, 0]));
  g.add(mesh("Plate", rbox(1.06, 0.12, 1.06, 0.045), M("Dark", "ink"), [0, 0.02, 0]));
  const arrow = poly([[0, 0.24], [0.22, 0.0], [0.09, 0.0], [0.09, -0.22], [-0.09, -0.22], [-0.09, 0.0], [-0.22, 0.0]]);
  g.add(mesh("Legend", extr(arrow, 0.03, 0.008, 2), M("Legend", "cream"), [0, 0.552, 0.01], [-PI / 2, 0, 0]));
  return g;
}

function cursor() {
  const M = kit();
  const s = poly([[0, 0], [0, -0.86], [0.21, -0.67], [0.35, -0.98], [0.49, -0.92], [0.35, -0.61], [0.63, -0.61]]);
  const g = group("Cursor", mesh("Outline", extr(s, 0.16, 0.05, 4), M("Outline", "ink", { roughness: 0.4 })));
  const inner = poly([[0.035, -0.085], [0.035, -0.78], [0.2, -0.625], [0.215, -0.62], [0.365, -0.935], [0.445, -0.9], [0.3, -0.585], [0.305, -0.575], [0.545, -0.575]]);
  g.add(mesh("Arrow", extr(inner, 0.2, 0.03, 4), M("Primary", "cream", { roughness: 0.35 })));
  g.rotation.z = 0.12;
  return g;
}

function folder() {
  const M = kit(), g = group("Folder");
  const back = new THREE.Shape();
  back.moveTo(-0.55, -0.4); back.lineTo(0.55, -0.4); back.lineTo(0.55, 0.3); back.lineTo(-0.02, 0.3); back.lineTo(-0.1, 0.4); back.lineTo(-0.5, 0.4); back.lineTo(-0.55, 0.35);
  g.add(mesh("Back", extr(back, 0.07, 0.025, 3), M("Back", 0xf09a1a)));
  g.add(mesh("Paper", slab(0.96, 0.72, 0.014, 0.02, 0.004), M("Paper", "cream"), [0.02, 0.0, 0.06], [0.05, 0, 0.03]));
  g.add(mesh("Paper", slab(0.96, 0.72, 0.014, 0.02, 0.004), M("Paper2", 0xd9d0ee), [-0.02, -0.03, 0.085], [0.09, 0, -0.025]));
  const front = group("FrontHinge", mesh("Front", slab(1.15, 0.7, 0.06, 0.06, 0.02), M("Primary", "gold", { roughness: 0.45 }), [0, 0.35, 0]));
  front.add(mesh("Label", tile(0.34, 0.1, 0.02), M("Label", "cream"), [-0.3, 0.52, 0.031]));
  front.position.set(0, -0.425, 0.1); front.rotation.x = 0.1;
  g.add(front);
  return g;
}

function database() {
  const M = kit(), g = group("Database"), body = M("Primary", "violet", { roughness: 0.4 });
  const disc = lathe([[0, -0.12], [0.39, -0.12], [0.42, -0.09], [0.42, 0.09], [0.39, 0.12], [0, 0.12]], 40, false);
  for (let i = 0; i < 3; i++) {
    const y = (i - 1) * 0.3;
    g.add(mesh("Disk", disc, body, [0, y, 0]));
    g.add(mesh("Band", cyl(0.424, 0.424, 0.035, 40), M("Band", 0xb79bff), [0, y - 0.02, 0]));
    g.add(mesh("Light", sph(0.026, 12, 8), glow(M(i === 2 ? "LightOn" : "LightIdle", i === 2 ? "mint" : "gold"), 0.6), [0.15, y + 0.05, 0.394]));
    g.add(mesh("Light", sph(0.026, 12, 8), glow(M("LightIdle", "gold"), 0.6), [0.24, y + 0.05, 0.345]));
  }
  g.add(mesh("Spacer", cyl(0.34, 0.34, 0.62, 32), M("Dark", "ink")));
  return g;
}

function cloud() {
  const M = kit(), m = M("Primary", "cream", { roughness: 0.6 }), g = group("Cloud");
  [[-0.34, 0.0, 0, 0.2], [-0.12, 0.13, 0.02, 0.27], [0.17, 0.06, -0.02, 0.23], [0.02, 0.02, 0.12, 0.2], [0.38, -0.02, 0, 0.17]].forEach(([x, y, z, r]) => g.add(mesh("Puff", sph(r, 24, 16), m, [x, y, z])));
  g.add(mesh("Base", new THREE.CapsuleGeometry(0.19, 0.72, 8, 20), m, [0.01, -0.09, 0], [0, 0, PI / 2]));
  return g;
}

function chartBars() {
  const M = kit(), g = group("ChartBars");
  g.add(mesh("Base", rbox(1.14, 0.07, 0.42, 0.03), M("Dark", "ink"), [0, 0.035, 0]));
  [["Primary", "orange", 0.92], ["BarGold", "gold", 0.5], ["BarSky", "sky", 0.7], ["BarViolet", "violet", 0.3]].reverse()
    .forEach(([n, c, h], i) => g.add(mesh("Bar", rbox(0.2, h, 0.2, 0.035), M(n, c, { roughness: 0.4 }), [-0.39 + i * 0.26, 0.06 + h / 2, 0])));
  return g;
}

function chatBubble() {
  const M = kit(), r = 0.2, s = new THREE.Shape();
  s.moveTo(-0.36, -0.36); s.lineTo(-0.44, -0.64); s.lineTo(-0.08, -0.36);
  s.lineTo(0.6 - r, -0.36); s.absarc(0.6 - r, -0.36 + r, r, -PI / 2, 0);
  s.lineTo(0.6, 0.36 - r); s.absarc(0.6 - r, 0.36 - r, r, 0, PI / 2);
  s.lineTo(-0.6 + r, 0.36); s.absarc(-0.6 + r, 0.36 - r, r, PI / 2, PI);
  s.lineTo(-0.6, -0.36 + r); s.absarc(-0.6 + r, -0.36 + r, r, PI, PI * 1.5);
  const g = group("ChatBubble", mesh("Bubble", extr(s, 0.24, 0.06, 4), M("Primary", "violet", { roughness: 0.35 })));
  for (let i = -1; i <= 1; i++) g.add(mesh("Dot", sph(0.075, 20, 12), M("Dots", "cream"), [i * 0.27, 0, 0.105]));
  return g;
}

function gear() {
  const M = kit(), n = 10, step = (PI * 2) / n, s = new THREE.Shape(), pts = [];
  for (let i = 0; i < n; i++) for (const [f, r] of [[0, 0.4], [0.24, 0.4], [0.34, 0.5], [0.66, 0.5], [0.76, 0.4]]) pts.push(new THREE.Vector2(Math.cos((i + f) * step) * r, Math.sin((i + f) * step) * r));
  s.setFromPoints(pts);
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.13, 0, PI * 2, true); s.holes.push(hole);
  const g = group("Gear", mesh("Teeth", extr(s, 0.2, 0.025, 2, 16), M("Primary", "orange", { roughness: 0.35, metalness: 0.15 })));
  const ring = new THREE.Shape(); ring.absarc(0, 0, 0.27, 0, PI * 2);
  const inner = new THREE.Path(); inner.absarc(0, 0, 0.13, 0, PI * 2, true); ring.holes.push(inner);
  g.add(mesh("Hub", extr(ring, 0.27, 0.02, 2, 16), M("Dark", "ink")));
  return g;
}

function lock() {
  const M = kit(), g = group("Lock"), steel = M("Shackle", "steel", { roughness: 0.3, metalness: 0.25 });
  g.add(mesh("Body", slab(0.74, 0.58, 0.3, 0.12, 0.045), M("Primary", "gold", { roughness: 0.4 }), [0, -0.2, 0]));
  g.add(mesh("Shackle", tor(0.2, 0.058, 12, 24, PI), steel, [0, 0.24, 0]));
  for (const x of [-0.2, 0.2]) g.add(mesh("ShackleLeg", cyl(0.058, 0.058, 0.2, 16), steel, [x, 0.14, 0]));
  g.add(mesh("Keyhole", cyl(0.06, 0.06, 0.02, 20), M("Dark", "ink"), [0, -0.15, 0.15], [PI / 2, 0, 0]));
  g.add(mesh("Keyhole", tile(0.05, 0.16, 0.02), M("Dark"), [0, -0.24, 0.154]));
  return g;
}

/* ---------- objects ---------- */

function rocket() {
  const M = kit(), g = group("Rocket");
  const prof = new THREE.SplineCurve([[0.14, -0.42], [0.2, -0.3], [0.235, -0.1], [0.235, 0.08], [0.2, 0.3], [0.13, 0.48], [0.05, 0.6], [0, 0.63]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48);
  const cut = prof.findIndex((p) => p.y > 0.33);
  g.add(mesh("Body", new THREE.LatheGeometry(prof.slice(0, cut + 1), 32), M("Body", "cream", { roughness: 0.35 })));
  g.add(mesh("Nose", new THREE.LatheGeometry(prof.slice(cut).map((p) => (p.x < 0.001 ? p.setX(0) : p)), 32), M("Primary", "orange", { roughness: 0.35 })));
  g.add(mesh("Band", cyl(0.203, 0.213, 0.035, 32), M("Primary"), [0, -0.27, 0]));
  g.add(mesh("WindowRim", tor(0.085, 0.024, 10, 28), M("Dark", "ink"), [0, 0.08, 0.225]));
  g.add(mesh("Window", sph(0.08, 20, 12), M("Glass", "sky", { roughness: 0.15 }), [0, 0.08, 0.2]).translateZ(0));
  g.children[g.children.length - 1].scale.z = 0.45;
  const fin = extr(poly([[0.17, -0.08], [0.43, -0.44], [0.43, -0.62], [0.3, -0.5], [0.15, -0.42]]), 0.05, 0.02, 3);
  for (let i = 0; i < 3; i++) g.add(mesh("Fin", fin, M("Primary"), null, [0, (i * PI * 2) / 3 + PI / 6, 0]));
  g.add(mesh("Nozzle", cyl(0.12, 0.155, 0.09, 28), M("Dark"), [0, -0.46, 0]));
  g.add(mesh("Flame", lathe([[0, -0.3], [0.07, -0.16], [0.11, -0.04], [0.09, 0.04], [0, 0.06]], 20), glow(M("Flame", "gold"), 0.7), [0, -0.56, 0]));
  return g;
}

function trophy() {
  const M = kit(), gold = M("Primary", "gold", { roughness: 0.3, metalness: 0.3 }), g = group("Trophy");
  g.add(mesh("Cup", lathe([[0, 0.02], [0.1, 0.03], [0.22, 0.12], [0.3, 0.3], [0.33, 0.52], [0.335, 0.6], [0.31, 0.6], [0.3, 0.52], [0.27, 0.32], [0.19, 0.17], [0, 0.12]], 36), gold));
  g.add(mesh("Stem", lathe([[0.1, -0.3], [0.05, -0.22], [0.04, -0.1], [0.06, 0.0], [0.1, 0.05]], 24), gold));
  g.add(mesh("Foot", cyl(0.17, 0.2, 0.05, 32), gold, [0, -0.31, 0]));
  g.add(mesh("Plinth", rbox(0.52, 0.17, 0.52, 0.03), M("Dark", "ink"), [0, -0.415, 0]));
  g.add(mesh("Plate", tile(0.26, 0.08, 0.015), M("Plate", "cream"), [0, -0.415, 0.2605]));
  for (const s of [-1, 1]) g.add(mesh("Handle", tor(0.13, 0.03, 10, 20, PI), gold, [s * 0.3, 0.36, 0], [0, 0, -s * PI / 2]));
  return g;
}

function coffeeCup() {
  const M = kit(), g = group("CoffeeCup"), cup = M("Primary", "orange", { roughness: 0.35 });
  g.add(mesh("Saucer", lathe([[0, 0], [0.26, 0], [0.4, 0.035], [0.47, 0.07], [0.46, 0.085], [0.38, 0.06], [0.24, 0.035], [0, 0.035]], 40), M("Saucer", "cream", { roughness: 0.35 })));
  g.add(mesh("Cup", lathe([[0, 0.03], [0.16, 0.03], [0.23, 0.08], [0.28, 0.24], [0.3, 0.44], [0.3, 0.5], [0.278, 0.5], [0.27, 0.44], [0.25, 0.26], [0.2, 0.12], [0, 0.1]], 36), cup));
  g.add(mesh("Coffee", cyl(0.272, 0.272, 0.01, 36), M("Coffee", "coffee", { roughness: 0.2 }), [0, 0.43, 0]));
  g.add(mesh("Foam", new THREE.CircleGeometry(0.11, 24), M("Foam", 0xe8c9a4), [0.02, 0.4365, 0.01], [-PI / 2, 0, 0]));
  g.add(mesh("Handle", tor(0.115, 0.032, 10, 22, PI * 1.1), cup, [0.285, 0.27, 0], [0, 0, -PI * 0.55]));
  const steam = M("Steam", "cream", { transparent: true, opacity: 0.55 });
  [[-0.08, 0], [0.07, 1.6]].forEach(([x, ph], i) => {
    const pts = []; for (let k = 0; k <= 8; k++) pts.push(new THREE.Vector3(x + Math.sin(k * 0.9 + ph) * 0.035, 0.52 + k * 0.035 + i * 0.03, Math.cos(k * 0.9 + ph) * 0.02));
    g.add(mesh("Steam", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.014, 6), steam));
  });
  return g;
}

function lightbulb() {
  const M = kit(), g = group("Lightbulb"), steel = M("Base", "steel", { roughness: 0.3, metalness: 0.25 });
  g.add(mesh("Glass", lathe([[0.125, -0.14], [0.14, -0.04], [0.22, 0.09], [0.3, 0.25], [0.31, 0.38], [0.25, 0.52], [0.13, 0.6], [0, 0.62]], 32), glow(M("Primary", "gold", { roughness: 0.2 }), 0.45)));
  g.add(mesh("Core", cyl(0.115, 0.1, 0.2, 24), steel, [0, -0.24, 0]));
  for (let i = 0; i < 3; i++) g.add(mesh("Thread", tor(0.115, 0.03, 8, 28), steel, [0, -0.17 - i * 0.065, 0], [PI / 2, 0, 0]));
  g.add(mesh("Tip", lathe([[0, -0.07], [0.05, -0.06], [0.09, 0.0], [0.1, 0.02]], 20), M("Dark", "ink"), [0, -0.36, 0]));
  return g;
}

function camera() {
  const M = kit(), g = group("Camera"), dark = M("Primary", "ink", { roughness: 0.55 }), steel = M("Top", "steel", { roughness: 0.3, metalness: 0.2 }), orange = M("Accent", "orange", { roughness: 0.35 });
  g.add(mesh("Body", rbox(1.12, 0.62, 0.36, 0.07, 4), dark, [0, -0.04, 0]));
  g.add(mesh("TopPlate", rbox(1.12, 0.14, 0.36, 0.05, 3), steel, [0, 0.27, 0]));
  g.add(mesh("Viewfinder", rbox(0.36, 0.16, 0.3, 0.05), steel, [0, 0.39, 0]));
  g.add(mesh("Shutter", cyl(0.06, 0.06, 0.05, 20), orange, [0.38, 0.36, 0.02]));
  g.add(mesh("Dial", cyl(0.085, 0.085, 0.045, 24), dark, [-0.38, 0.36, 0]));
  g.add(mesh("Grip", rbox(0.2, 0.52, 0.1, 0.045), orange, [-0.44, -0.05, 0.16]));
  const lens = group("Lens"); lens.position.set(0.06, -0.04, 0.18); lens.rotation.x = PI / 2;
  lens.add(mesh("LensMount", cyl(0.29, 0.29, 0.08, 36), steel, [0, 0.02, 0]));
  lens.add(mesh("LensBarrel", cyl(0.235, 0.255, 0.2, 36), M("Barrel", 0x1a1330, { roughness: 0.45 }), [0, 0.13, 0]));
  lens.add(mesh("LensRing", tor(0.235, 0.022, 8, 36), orange, [0, 0.23, 0], [PI / 2, 0, 0]));
  const glass = mesh("Glass", sph(0.2, 28, 14), M("Glass", 0x2c5cff, { roughness: 0.08, metalness: 0.2 }), [0, 0.2, 0]); glass.scale.y = 0.3;
  lens.add(glass);
  g.add(lens);
  g.add(mesh("Flash", tile(0.16, 0.08, 0.02), M("Flash", "cream"), [0.4, 0.27, 0.181]));
  g.add(mesh("BackScreen", tile(0.62, 0.4, 0.03), M("Barrel"), [0.1, -0.06, -0.181], [0, PI, 0]));
  g.add(mesh("Eyepiece", rbox(0.2, 0.1, 0.04, 0.018, 2), M("Barrel"), [0, 0.39, -0.16]));
  return g;
}

function headphones() {
  const M = kit(), g = group("Headphones"), dark = M("Dark", "ink", { roughness: 0.5 }), col = M("Primary", "orange", { roughness: 0.35 });
  const R = 0.44;
  const band = tor(R, 0.03, 8, 40, PI); band.scale(1, 1, 2.2);
  g.add(mesh("Band", band, dark, [0, 0.1, 0]));
  const pad = tor(R + 0.005, 0.05, 10, 20, PI * 0.42); pad.scale(1, 1, 1.5);
  g.add(mesh("BandPad", pad, col, [0, 0.1, 0], [0, 0, PI * 0.29]));
  for (const s of [-1, 1]) {
    const ear = group(s < 0 ? "EarLeft" : "EarRight"); ear.position.set(s * (R - 0.01), -0.12, 0); ear.rotation.z = s * 0.1;
    ear.add(mesh("Yoke", cyl(0.028, 0.028, 0.3, 12), M("Steel", "steel", { roughness: 0.3, metalness: 0.2 }), [s * 0.015, 0.13, 0]));
    ear.add(mesh("Cup", lathe([[0, -0.08], [0.17, -0.08], [0.21, -0.05], [0.22, 0.04], [0.2, 0.07], [0, 0.07]], 32), col, null, [0, 0, -s * PI / 2]));
    ear.add(mesh("Cap", cyl(0.12, 0.12, 0.02, 28), dark, [s * 0.082, 0, 0], [0, 0, PI / 2]));
    ear.add(mesh("Cushion", tor(0.14, 0.065, 10, 28), dark, [-s * 0.085, 0, 0], [0, PI / 2, 0]));
    g.add(ear);
  }
  return g;
}

function gameController() {
  const M = kit(), g = group("GameController"), dark = M("Dark", "ink");
  const half = [[0, 0.3], [0.28, 0.31], [0.52, 0.3], [0.68, 0.2], [0.76, -0.02], [0.75, -0.28], [0.65, -0.42], [0.52, -0.4], [0.4, -0.25], [0.22, -0.17], [0, -0.16]];
  const loop = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => new THREE.Vector3(x, y, 0));
  const outline = new THREE.CatmullRomCurve3(loop, true, "centripetal").getPoints(72).map((p) => new THREE.Vector2(p.x, p.y));
  g.add(mesh("Body", extr(new THREE.Shape(outline), 0.26, 0.085, 4), M("Primary", "cream", { roughness: 0.4 })));
  const z = 0.13;
  g.add(mesh("DPad", slab(0.24, 0.08, 0.05, 0.02, 0.01), dark, [-0.44, 0.1, z]));
  g.add(mesh("DPad", slab(0.08, 0.24, 0.05, 0.02, 0.01), dark, [-0.44, 0.1, z]));
  [["orange", 0.1, 0], ["sky", -0.1, 0], ["gold", 0, 0.1], ["mint", 0, -0.1]].forEach(([c, x, y]) =>
    g.add(mesh("Button", cyl(0.052, 0.052, 0.05, 20), M("Button" + c, c, { roughness: 0.3 }), [0.44 + x, 0.1 + y, z], [PI / 2, 0, 0])));
  for (const s of [-1, 1]) {
    g.add(mesh("StickBase", cyl(0.095, 0.095, 0.03, 24), dark, [s * 0.19, -0.03, z], [PI / 2, 0, 0]));
    g.add(mesh("Stick", sph(0.075, 20, 12), M("Stick", 0x453a6b), [s * 0.19, -0.03, z + 0.03]));
    g.children[g.children.length - 1].scale.z = 0.6;
    g.add(mesh("Menu", tile(0.07, 0.03, 0.015), M("Menu", "steel"), [s * 0.07, 0.17, z + 0.002]));
  }
  for (const s of [-1, 1]) g.add(mesh("Bumper", slab(0.3, 0.07, 0.16, 0.03, 0.012), dark, [s * 0.44, 0.31, 0], [0, 0, -s * 0.13]));
  return g;
}

function paperPlane() {
  const M = kit(), g = group("PaperPlane");
  // A folded dart: two wings lifted a little, two keel panels under the centre fold, all with
  // the thickness of a sheet so the edges catch the light.
  const N = [0, 0.02, 0.95], L = [-0.52, 0.2, -0.48], R = [0.52, 0.2, -0.48], CL = [-0.06, 0.08, -0.5], CR = [0.06, 0.08, -0.5], K = [0, -0.22, -0.46];
  const T = 0.012;
  const sheet = (name, a, b, c, mat) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), C = new THREE.Vector3(...c);
    const n = new THREE.Vector3().subVectors(B, A).cross(new THREE.Vector3().subVectors(C, A)).normalize().multiplyScalar(T / 2);
    const [a1, b1, c1] = [A, B, C].map((v) => v.clone().add(n)), [a2, b2, c2] = [A, B, C].map((v) => v.clone().sub(n));
    const faces = [[a1, b1, c1], [a2, c2, b2], [a1, a2, b2], [a1, b2, b1], [b1, b2, c2], [b1, c2, c1], [c1, c2, a2], [c1, a2, a1]];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(faces.flat().flatMap((v) => [v.x, v.y, v.z]), 3));
    geo.computeVertexNormals();
    g.add(mesh(name, geo, mat));
  };
  const paper = M("Primary", "cream", { roughness: 0.55 }), fold = M("Fold", 0xc9bdf0, { roughness: 0.6 });
  sheet("WingLeft", N, CL, L, paper); sheet("WingRight", N, R, CR, paper);
  sheet("KeelLeft", N, K, CL, fold); sheet("KeelRight", N, CR, K, fold);
  // The flight so far: a dashed swoosh from the tail, each dash thinner than the one before.
  const path = new THREE.CatmullRomCurve3([[0, 0.06, -0.62], [0.08, 0.04, -0.92], [0.3, -0.02, -1.18], [0.62, -0.06, -1.3]].map((v) => new THREE.Vector3(...v)));
  const trail = M("Trail", "violet", { roughness: 0.4 }), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 7; i++) {
    const a = i / 7, b = a + 0.085, r = 0.022 * (1 - a * 0.6);
    const p0 = path.getPoint(a), p1 = path.getPoint(b), len = p0.distanceTo(p1);
    const dash = mesh("TrailDash", new THREE.CapsuleGeometry(r, Math.max(len - 2 * r, 0.001), 4, 10), trail, p0.clone().lerp(p1, 0.5).toArray());
    dash.quaternion.setFromUnitVectors(up, p1.clone().sub(p0).normalize());
    g.add(dash);
  }
  g.rotation.set(0.95, 2.35, 0.15);
  const wrap = group("PaperPlaneRoot", g); wrap.rotation.z = 0.35;
  return wrap;
}

function pencil() {
  const M = kit(), g = group("Pencil");
  g.add(mesh("Body", flat(cyl(0.1, 0.1, 0.8, 6)), M("Primary", "gold", { roughness: 0.45 })));
  g.add(mesh("Wood", flat(cyl(0.1, 0.035, 0.2, 6)), M("Wood", "wood", { roughness: 0.7 }), [0, -0.5, 0]));
  g.add(mesh("Lead", new THREE.ConeGeometry(0.035, 0.09, 12), M("Dark", "ink"), [0, -0.645, 0], [PI, 0, 0]));
  g.add(mesh("Ferrule", cyl(0.104, 0.104, 0.11, 20), M("Ferrule", "steel", { roughness: 0.3, metalness: 0.25 }), [0, 0.455, 0]));
  for (const y of [0.43, 0.48]) g.add(mesh("FerruleRing", tor(0.104, 0.008, 6, 20), M("Ferrule"), [0, y, 0], [PI / 2, 0, 0]));
  g.add(mesh("Eraser", lathe([[0.098, 0], [0.098, 0.09], [0.08, 0.125], [0, 0.135]], 20), M("Eraser", "pink", { roughness: 0.6 }), [0, 0.51, 0]));
  g.rotation.z = -0.7;
  return g;
}

function target() {
  const M = kit(), g = group("Target"), a = M("Primary", "orange", { roughness: 0.45 }), b = M("Rings", "cream", { roughness: 0.45 });
  [[0.5, 0.06, a], [0.39, 0.085, b], [0.28, 0.11, a], [0.17, 0.135, b], [0.07, 0.16, a]].forEach(([r, d, m]) => g.add(mesh("Ring", cyl(r, r, d, 40), m, null, [PI / 2, 0, 0])));
  const dart = group("Dart"), steel = M("Shaft", "steel", { roughness: 0.3, metalness: 0.2 });
  dart.add(mesh("Shaft", cyl(0.018, 0.018, 0.56, 10), steel, [0, 0.28, 0]));
  dart.add(mesh("Grip", cyl(0.034, 0.026, 0.2, 12), M("Dark", "ink"), [0, 0.2, 0]));
  const fin = extr(poly([[0, 0], [0.11, 0.06], [0.11, 0.2], [0, 0.15]]), 0.01, 0.003, 1);
  for (let i = 0; i < 4; i++) dart.add(mesh("Flight", fin, M("Flight", "violet"), [0, 0.42, 0], [0, (i * PI) / 2, 0]));
  dart.position.set(0.015, 0.01, 0.07);
  dart.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.62, 0.42, 0.66).normalize());
  g.add(dart);
  return g;
}

/* ---------- symbols ---------- */

function star() {
  const M = kit(), pts = [];
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.25 : 0.5, a = PI / 2 + (i * PI) / 5; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  return group("Star", mesh("Star", extr(poly(pts), 0.26, 0.085, 5), M("Primary", "gold", { roughness: 0.3 })));
}

function heart() {
  const M = kit(), pts = [];
  for (let i = 0; i < 72; i++) { const t = (i / 72) * PI * 2; pts.push([(16 * Math.sin(t) ** 3) / 36, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 36]); }
  return group("Heart", mesh("Heart", extr(poly(pts), 0.34, 0.12, 6), M("Primary", "pink", { roughness: 0.3 })));
}

function lightningBolt() {
  const M = kit();
  const s = poly([[0.2, 0.62], [-0.14, 0.62], [-0.34, -0.04], [-0.06, -0.04], [-0.18, -0.62], [0.36, 0.14], [0.07, 0.14]]);
  return group("LightningBolt", mesh("Bolt", extr(s, 0.22, 0.05, 4), M("Primary", 0xffd43b, { roughness: 0.3 })));
}

function gem() {
  const M = kit();
  const geo = flat(lathe([[0, -0.56], [0.5, 0.1], [0.32, 0.34], [0, 0.34]], 8, false));
  paint(geo, (c, x, y, z, i) => { const f = Math.floor(i / 3); c.set(PALETTE.sky).lerp(new THREE.Color(0xd4f1ff), hash(f, 3, 7) * 0.45); });
  return group("Gem", mesh("Gem", geo, M("Primary", 0xffffff, { vertexColors: true, roughness: 0.12, metalness: 0.1 })));
}

function cubeStack() {
  const M = kit(), g = group("CubeStack"), c = rbox(0.46, 0.46, 0.46, 0.06, 4);
  g.add(mesh("Cube", c, M("CubeViolet", "violet", { roughness: 0.35 }), [-0.26, 0.23, 0.02], [0, 0.12, 0]));
  g.add(mesh("Cube", c, M("CubeGold", "gold", { roughness: 0.35 }), [0.25, 0.23, -0.02], [0, -0.2, 0]));
  g.add(mesh("Cube", c, M("Primary", "orange", { roughness: 0.35 }), [0.0, 0.69, 0], [0, 0.6, 0]));
  return g;
}

/* ---------- space ---------- */

function globeWire() {
  const M = kit(), g = group("GlobeWire"), wire = glow(M("Primary", "orange", { roughness: 0.4 }), 0.25), R = 0.5;
  for (let i = 0; i < 4; i++) g.add(mesh("Meridian", tor(R, 0.011, 6, 64), wire, null, [0, (i * PI) / 4, 0]));
  for (const lat of [-60, -30, 0, 30, 60]) { const a = (lat * PI) / 180; g.add(mesh("Parallel", tor(R * Math.cos(a), 0.011, 6, 64), wire, [0, R * Math.sin(a), 0], [PI / 2, 0, 0])); }
  g.add(mesh("Core", sph(0.485, 32, 20), M("Core", "violet", { transparent: true, opacity: 0.28, roughness: 0.3 })));
  g.rotation.z = 0.36;
  return g;
}

function globeSolid() {
  const M = kit(), geo = new THREE.IcosahedronGeometry(0.5, 9), p = geo.attributes.position, v = new THREE.Vector3();
  const land = (x, y, z) => fbm(x * 3.1 + 5, y * 3.1 + 1, z * 3.1 + 9);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = land(v.x, v.y, v.z); v.multiplyScalar(n > 0.52 ? 1.03 + (n - 0.52) * 0.25 : 1); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  const sea = new THREE.Color(0x2f86ff), deep = new THREE.Color(0x2566e8), grass = new THREE.Color(0x35cf8f), hill = new THREE.Color(0x8fe06b), ice = new THREE.Color(PALETTE.cream), sand = new THREE.Color(0xffd98a);
  paint(geo, (c, x, y, z, i) => {
    const f = i - (i % 3), cx = (p.getX(f) + p.getX(f + 1) + p.getX(f + 2)) / 3, cy = (p.getY(f) + p.getY(f + 1) + p.getY(f + 2)) / 3, cz = (p.getZ(f) + p.getZ(f + 1) + p.getZ(f + 2)) / 3;
    const r = Math.hypot(cx, cy, cz), n = land(cx / r * 0.5, cy / r * 0.5, cz / r * 0.5);
    if (Math.abs(cy) > 0.455 + (n - 0.5) * 0.1) c.copy(ice);
    else if (n > 0.6) c.copy(hill); else if (n > 0.535) c.copy(grass); else if (n > 0.52) c.copy(sand);
    else c.copy(sea).lerp(deep, Math.min(1, (0.52 - n) * 6));
  });
  const g = group("GlobeEarth", mesh("Earth", geo, M("Primary", 0xffffff, { vertexColors: true, roughness: 0.55 })));
  g.rotation.z = 0.36;
  return g;
}

function planet() {
  const M = kit(), g = group("Planet"), geo = sph(0.37, 40, 26);
  const bands = [0xff5a36, 0xff7d4d, 0xffbe3b, 0xff8a5c, 0xff4f93, 0xff5a36, 0xffa25e, 0xffbe3b].map((c) => new THREE.Color(c));
  paint(geo, (c, x, y, z) => {
    const t = ((y / 0.37 + 1) / 2 + (noise(x * 5, y * 9, z * 5) - 0.5) * 0.07) * (bands.length - 1), i = Math.max(0, Math.min(bands.length - 2, Math.floor(t)));
    const k = Math.min(1, Math.max(0, (t - i - 0.3) / 0.4));
    c.copy(bands[i]).lerp(bands[i + 1], k * k * (3 - 2 * k));
  });
  g.add(mesh("Planet", geo, M("Primary", 0xffffff, { vertexColors: true, roughness: 0.5 })));
  const ring = (a, b) => lathe([[a, -0.007], [b, -0.007], [b, 0.007], [a, 0.007], [a, -0.007]], 72, false);
  g.add(mesh("RingInner", ring(0.47, 0.56), M("RingInner", "violet", { roughness: 0.4 })));
  g.add(mesh("RingOuter", ring(0.585, 0.74), M("RingOuter", "cream", { roughness: 0.4 })));
  g.add(mesh("Moon", sph(0.055, 16, 10), M("Moon", "steel"), [0.5, 0.33, 0.1]));
  g.rotation.set(0.28, 0, 0.3);
  return g;
}

/* ---------- abstract ---------- */

function torusKnot() {
  const M = kit(), ts = 140, rs = 14, geo = new THREE.TorusKnotGeometry(0.36, 0.125, ts, rs, 2, 3);
  paint(geo, (c, x, y, z, i) => ramp(Math.floor(i / (rs + 1)) / ts, c));
  return group("TorusKnot", mesh("Knot", geo, M("Primary", 0xffffff, { vertexColors: true, roughness: 0.28, metalness: 0.1 })));
}

function blob() {
  const M = kit(), geo = sph(0.45, 64, 44), p = geo.attributes.position, v = new THREE.Vector3();
  const R = (x, y, z) => 1 + (noise(x * 1.5 + 3, y * 1.5 + 8, z * 1.5 + 1) - 0.5) * 0.7 + (noise(x * 2.9 + 7, y * 2.9, z * 2.9 + 4) - 0.5) * 0.16;
  const at = (dir, out) => out.copy(dir).multiplyScalar(0.45 * R(dir.x, dir.y, dir.z));
  // Normals from the surface itself, so the seam of the sphere does not show.
  const n = new Float32Array(p.count * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), e = 0.004;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    t1.set(-v.z, 0, v.x); if (t1.lengthSq() < 1e-6) t1.set(1, 0, 0); t1.normalize(); t2.crossVectors(v, t1).normalize();
    at(v, a); b.copy(v).addScaledVector(t1, e).normalize(); at(b.clone(), b); c.copy(v).addScaledVector(t2, e).normalize(); at(c.clone(), c);
    const nn = b.sub(a).cross(c.sub(a)).normalize(); if (nn.dot(v) < 0) nn.negate();
    p.setXYZ(i, a.x, a.y, a.z); n.set([nn.x, nn.y, nn.z], i * 3);
  }
  geo.setAttribute("normal", new THREE.BufferAttribute(n, 3));
  paint(geo, (col, x, y) => ramp(0.02 + (y * 0.9 + x * 0.5 + 0.6) * 0.42, col));
  return group("Blob", mesh("Blob", geo, M("Primary", 0xffffff, { vertexColors: true, roughness: 0.25 })));
}

function ribbon() {
  const M = kit(), N = 220, K = 12, w = 0.14, th = 0.022, pts = [];
  for (let i = 0; i < 120; i++) { const t = (i / 120) * PI * 2; pts.push(new THREE.Vector3(0.52 * Math.sin(t), 0.3 * Math.sin(2 * t), 0.3 * Math.cos(t) + 0.08 * Math.sin(3 * t))); }
  const curve = new THREE.CatmullRomCurve3(pts, true), fr = curve.computeFrenetFrames(N, true);
  const pos = [], col = [], idx = [], c = new THREE.Color(), P = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    curve.getPointAt(i / N, P);
    const tw = (i / N) * PI * 2, ct = Math.cos(tw), st = Math.sin(tw), n = fr.normals[i], b = fr.binormals[i];
    for (let j = 0; j < K; j++) {
      const a = (j / K) * PI * 2, x = Math.cos(a) * w, y = Math.sin(a) * th * (0.55 + 0.45 * Math.abs(Math.sin(a)));
      q.copy(P).addScaledVector(n, x * ct - y * st).addScaledVector(b, x * st + y * ct);
      pos.push(q.x, q.y, q.z); ramp(i / N, c); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) {
    const a = i * K + j, b2 = i * K + ((j + 1) % K), c2 = (i + 1) * K + j, d = (i + 1) * K + ((j + 1) % K);
    idx.push(a, c2, b2, b2, c2, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  // The first and last rings sit on the same spot: give them the same normals so the join is invisible.
  const nn = geo.attributes.normal;
  for (let j = 0; j < K; j++) { const x = nn.getX(j) + nn.getX(N * K + j), y = nn.getY(j) + nn.getY(N * K + j), z = nn.getZ(j) + nn.getZ(N * K + j), l = Math.hypot(x, y, z); nn.setXYZ(j, x / l, y / l, z / l); nn.setXYZ(N * K + j, x / l, y / l, z / l); }
  const g = group("Ribbon", mesh("Ribbon", geo, M("Primary", 0xffffff, { vertexColors: true, roughness: 0.3 })));
  g.rotation.x = 0.25;
  return g;
}

/* ---------- the list ---------- */

export const CATEGORIES = ["Tech", "Objects", "Symbols", "Space", "Abstract"];

export const MODELS = [
  { id: "laptop", name: "Laptop", category: "Tech", tags: ["computer", "macbook", "code", "developer", "screen"], build: laptop },
  { id: "phone", name: "Phone", category: "Tech", tags: ["mobile", "app", "smartphone", "screen"], build: phone },
  { id: "browser-window", name: "Browser window", category: "Tech", tags: ["website", "web", "landing page", "ui"], build: browser },
  { id: "code-brackets", name: "Code brackets", category: "Tech", tags: ["html", "developer", "tag", "programming"], build: codeBrackets },
  { id: "keyboard-key", name: "Keyboard key", category: "Tech", tags: ["keycap", "shift", "shortcut", "type"], build: keyboardKey },
  { id: "cursor", name: "Cursor", category: "Tech", tags: ["pointer", "mouse", "click", "arrow"], build: cursor },
  { id: "folder", name: "Folder", category: "Tech", tags: ["files", "projects", "documents", "work"], build: folder },
  { id: "database", name: "Database", category: "Tech", tags: ["server", "storage", "backend", "data"], build: database },
  { id: "cloud", name: "Cloud", category: "Tech", tags: ["hosting", "deploy", "weather", "sky"], build: cloud },
  { id: "chart-bars", name: "Bar chart", category: "Tech", tags: ["analytics", "stats", "growth", "data"], build: chartBars },
  { id: "chat-bubble", name: "Chat bubble", category: "Tech", tags: ["message", "contact", "talk", "comment"], build: chatBubble },
  { id: "gear", name: "Gear", category: "Tech", tags: ["settings", "cog", "engineering", "tools"], build: gear },
  { id: "lock", name: "Lock", category: "Tech", tags: ["security", "padlock", "private", "safe"], build: lock },
  { id: "rocket", name: "Rocket", category: "Objects", tags: ["launch", "startup", "ship", "space"], build: rocket },
  { id: "trophy", name: "Trophy", category: "Objects", tags: ["award", "winner", "achievement", "cup"], build: trophy },
  { id: "coffee-cup", name: "Coffee cup", category: "Objects", tags: ["mug", "drink", "break", "cafe"], build: coffeeCup },
  { id: "lightbulb", name: "Lightbulb", category: "Objects", tags: ["idea", "creative", "light", "think"], build: lightbulb },
  { id: "camera", name: "Camera", category: "Objects", tags: ["photo", "photography", "lens", "picture"], build: camera },
  { id: "headphones", name: "Headphones", category: "Objects", tags: ["music", "audio", "sound", "podcast"], build: headphones },
  { id: "game-controller", name: "Game controller", category: "Objects", tags: ["gamepad", "gaming", "play", "joystick"], build: gameController },
  { id: "paper-plane", name: "Paper plane", category: "Objects", tags: ["send", "email", "message", "contact"], build: paperPlane },
  { id: "pencil", name: "Pencil", category: "Objects", tags: ["write", "design", "draw", "edit"], build: pencil },
  { id: "target", name: "Target", category: "Objects", tags: ["goal", "dart", "aim", "focus"], build: target },
  { id: "star", name: "Star", category: "Symbols", tags: ["favourite", "rating", "award"], build: star },
  { id: "heart", name: "Heart", category: "Symbols", tags: ["like", "love", "favourite"], build: heart },
  { id: "lightning-bolt", name: "Lightning bolt", category: "Symbols", tags: ["fast", "energy", "power", "flash"], build: lightningBolt },
  { id: "gem", name: "Gem", category: "Symbols", tags: ["diamond", "premium", "value", "crystal"], build: gem },
  { id: "cube-stack", name: "Cube stack", category: "Symbols", tags: ["blocks", "build", "boxes", "stack"], build: cubeStack },
  { id: "globe-wire", name: "Wire globe", category: "Space", tags: ["world", "internet", "network", "wireframe"], build: globeWire },
  { id: "globe-earth", name: "Low-poly Earth", category: "Space", tags: ["world", "globe", "planet", "travel"], build: globeSolid },
  { id: "planet", name: "Ringed planet", category: "Space", tags: ["saturn", "orbit", "space", "ring"], build: planet },
  { id: "torus-knot", name: "Torus knot", category: "Abstract", tags: ["shape", "gradient", "loop", "hero"], build: torusKnot },
  { id: "blob", name: "Blob", category: "Abstract", tags: ["organic", "gradient", "shape", "hero"], build: blob },
  { id: "ribbon", name: "Ribbon", category: "Abstract", tags: ["twist", "gradient", "loop", "flow"], build: ribbon },
];
