// GET /s/<id> (rewritten to /api/s?id=<id>). Serves the portfolio page with the code built in, and
// with the person's own name in the link preview that chat apps and social sites show.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { get } from "@vercel/blob";
import { ID, path, read } from "../lib/portfolio.js";

const file = (name) => readFileSync(join(process.cwd(), name), "utf8");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function page(code, data) {
  const title = [data.name, data.role].filter(Boolean).join(" · ") || "Portfolio";
  const about = String(data.tagline || "").slice(0, 200) || "A portfolio in 3D, made with Folio3D.";
  const swap = (html, from, to) => { if (!html.includes(from)) throw new Error(`p.html no longer has ${from}`); return html.replace(from, to); };
  let html = file("p.html");
  html = swap(html, "<head>", '<head>\n<base href="/">');        // so site.css and the rest load from the root, not from /s/
  html = swap(html, "<title>Portfolio</title>", `<title>${esc(title)}</title>\n<meta name="description" content="${esc(about)}">`);
  html = swap(html, '<meta property="og:title" content="My portfolio, in 3D">', `<meta property="og:title" content="${esc(title)}">`);
  html = swap(html, '<meta property="og:description" content="Open it to see my work. Made with Folio3D.">', `<meta property="og:description" content="${esc(about)}">`);
  return swap(html, '<script type="module">', `<script>window.FOLIO3D_CODE = ${JSON.stringify(code)};</script>\n<script type="module">`);
}

export default async function handler(req, res) {
  const id = String(req.query.id || "");
  try {
    const found = ID.test(id) ? await get(path(id), { access: "private" }) : null;
    const code = found?.statusCode === 200 ? await new Response(found.stream).text() : "";
    const data = code && read(code);
    if (!data) {
      res.status(404).setHeader("content-type", "text/html; charset=utf-8").setHeader("cache-control", "public, max-age=60");
      return res.send(file("404.html").replace("<head>", '<head>\n<base href="/">'));
    }
    // The id comes from the code, so this page never changes: let Vercel's network keep it.
    res.setHeader("content-type", "text/html; charset=utf-8");
    res.setHeader("cache-control", "public, max-age=3600, s-maxage=31536000, stale-while-revalidate=86400");
    res.status(200).send(page(code, data));
  } catch (err) {
    console.error("short link page failed:", err?.message);
    res.status(503).setHeader("content-type", "text/html; charset=utf-8").setHeader("retry-after", "30");
    res.send('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Try again soon</title><p style="font:16px system-ui;padding:2rem">This portfolio could not be loaded just now. Please reload in a minute.</p>');
  }
}
