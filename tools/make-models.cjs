// Builds the asset library: every model in tools/models.mjs becomes assets/models/<id>.glb, gets a
// thumbnail in assets/thumbs/, and is listed in assets/manifest.json; the lot is zipped too.
//
//   node tools/make-models.cjs            all models
//   node tools/make-models.cjs rocket gem only these (the manifest keeps the rest as they were)
//
// It needs Playwright with Chromium (three.js's GLTFExporter wants a browser). If Playwright is not
// installed in this folder, point PLAYWRIGHT at it: PLAYWRIGHT=/path/to/node_modules/playwright
const fs = require("fs"), path = require("path"), http = require("http"), zlib = require("zlib");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");

const ROOT = path.join(__dirname, ".."), OUT = path.join(ROOT, "assets");
const SITE = "https://folio3d-three.vercel.app/assets/";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".glb": "model/gltf-binary", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml" };

function serve() {
  const server = http.createServer((req, res) => {
    const file = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server)));
}

// A plain .zip, written by hand so the tool needs nothing installed.
function zip(files) {
  const parts = [], central = []; let offset = 0;
  for (const { name, data } of files) {
    const n = Buffer.from(name), body = zlib.deflateRawSync(data, { level: 9 }), crc = zlib.crc32(data);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6); head.writeUInt16LE(8, 8);
    head.writeUInt16LE(0, 10); head.writeUInt16LE(0x21, 12);                      // a fixed date, so the same models give the same zip
    head.writeUInt32LE(crc, 14); head.writeUInt32LE(body.length, 18); head.writeUInt32LE(data.length, 22); head.writeUInt16LE(n.length, 26);
    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50, 0); dir.writeUInt16LE(20, 4); head.copy(dir, 6, 4, 30); dir.writeUInt32LE(offset, 42);
    parts.push(head, n, body); central.push(dir, n); offset += 30 + n.length + body.length;
  }
  const dirSize = central.reduce((s, b) => s + b.length, 0), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(dirSize, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, ...central, end]);
}

(async () => {
  const only = process.argv.slice(2);
  fs.mkdirSync(path.join(OUT, "models"), { recursive: true }); fs.mkdirSync(path.join(OUT, "thumbs"), { recursive: true });
  const server = await serve(), browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage(), noise = [];
  page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") noise.push(m.text()); });
  page.on("pageerror", (e) => noise.push(String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/tools/make-models.html`);
  await page.waitForFunction("window.ready", null, { timeout: 60000 });
  const { categories, models } = await page.evaluate("list()");
  const manifestFile = path.join(OUT, "manifest.json");
  const old = fs.existsSync(manifestFile) ? Object.fromEntries(JSON.parse(fs.readFileSync(manifestFile)).assets.map((a) => [a.id, a])) : {};
  const assets = []; let bad = 0;
  for (const m of models) {
    if (only.length && !only.includes(m.id)) { if (old[m.id]) assets.push({ ...old[m.id], name: m.name, category: m.category, tags: m.tags }); continue; }
    noise.length = 0;
    const made = await page.evaluate((id) => make(id), m.id);
    const glb = Buffer.from(made.glb, "base64");
    fs.writeFileSync(path.join(OUT, "models", m.id + ".glb"), glb);
    const seen = await page.evaluate((id) => check(id, 480), m.id);
    fs.writeFileSync(path.join(OUT, "thumbs", m.id + ".webp"), Buffer.from(seen.thumb, "base64"));
    assets.push({ id: m.id, name: m.name, category: m.category, tags: m.tags, file: `models/${m.id}.glb`, thumb: `thumbs/${m.id}.webp`, bytes: glb.length, triangles: seen.triangles, meshes: seen.meshes, size: made.size, materials: seen.materials, recolor: seen.recolor });
    console.log(`${m.id.padEnd(18)} ${(glb.length / 1024).toFixed(1).padStart(7)} KB ${String(seen.triangles).padStart(6)} tris ${String(seen.meshes).padStart(3)} meshes${noise.length ? "  !! " + noise.join(" | ") : ""}`);
    if (noise.length || glb.length > 300 * 1024) bad++;
  }
  await browser.close(); server.close();
  const manifest = { name: "Folio3D assets", license: "CC0-1.0", base: SITE, count: assets.length, categories, assets };
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 1) + "\n");
  const files = assets.map((a) => ({ name: `folio3d-assets/${a.id}.glb`, data: fs.readFileSync(path.join(OUT, a.file)) }));
  files.push({ name: "folio3d-assets/LICENSE-ASSETS.md", data: fs.readFileSync(path.join(OUT, "models", "LICENSE-ASSETS.md")) });
  files.push({ name: "folio3d-assets/manifest.json", data: fs.readFileSync(manifestFile) });
  const z = zip(files); fs.writeFileSync(path.join(OUT, "folio3d-assets.zip"), z);
  const total = assets.reduce((s, a) => s + a.bytes, 0);
  console.log(`${assets.length} models, ${(total / 1024).toFixed(0)} KB of .glb, zip ${(z.length / 1024).toFixed(0)} KB${bad ? `, ${bad} with problems` : ""}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
