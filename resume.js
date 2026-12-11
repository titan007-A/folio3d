// A plain, one-column resume from the same data as the portfolio, made to be printed or saved as a PDF.
// Real text only (no pictures of text), so job sites can read it. Everything is set as text, and links
// are limited to web and mail addresses, because the data in the link may have been written by someone else.
import { decode } from "./codec.js";

const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (v != null && v !== "") k === "text" ? (n.textContent = v) : n.setAttribute(k, v);
  n.append(...kids.flat().filter(Boolean));
  return n;
};
function safeUrl(url) {
  url = String(url || "").trim();
  if (!url) return "";
  if (/^mailto:[^\s]+@[^\s]+$/i.test(url)) return url;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url)) return `mailto:${url}`;
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try { const u = new URL(url); return u.protocol === "http:" || u.protocol === "https:" ? u.href : ""; } catch { return ""; }
}
const short = (url) => url.replace(/^mailto:/i, "").replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
// The theme's accent colour for headings, only when it is dark enough to read on white paper.
function readable(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || "")) return "";
  const lum = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const l = 0.2126 * lum[0] + 0.7152 * lum[1] + 0.0722 * lum[2];
  return 1.05 / (l + 0.05) >= 4.5 ? hex : "";
}

function build(d) {
  const page = document.getElementById("page"), list = (v) => (v || []).filter(Boolean);
  const accent = readable(d.theme?.accent) || readable(d.theme?.accent2) || readable(d.theme?.ink);
  if (accent) document.documentElement.style.setProperty("--accent", accent);
  document.title = `${d.name || "Resume"} · Resume`;
  const mail = safeUrl(d.email);
  const links = list(d.links).map((l) => ({ label: l.label, url: safeUrl(l.url) })).filter((l) => l.url);
  const section = (title, ...kids) => (kids.flat().filter(Boolean).length ? [el("h2", { text: title }), ...kids.flat().filter(Boolean)] : []);
  const item = (title, when, sub, text, url) => el("div", { class: "item" },
    el("div", { class: "top" }, el("b", { text: title }), when && el("span", { text: when })),
    sub && el("p", { class: "sub", text: sub }), text && el("p", { text }), url && el("a", { href: url, text: short(url) }));

  page.replaceChildren(
    el("h1", { text: d.name || "Your name" }),
    el("p", { class: "role", text: [d.role, d.location].filter(Boolean).join("  ·  ") }),
    el("ul", { class: "contact" }, mail && el("li", {}, el("a", { href: mail, text: short(mail) })),
      links.map((l) => el("li", {}, `${l.label}: `, el("a", { href: l.url, text: short(l.url) })))),
    ...section("Summary", (d.tagline || d.about) && el("div", { class: "summary" }, d.tagline && el("p", { text: d.tagline }), d.about && el("p", { text: d.about }))),
    ...section("Experience", list(d.experience).filter((j) => j.title).map((j) => item(j.title, j.when, j.place, j.desc))),
    ...section("Projects", list(d.projects).filter((p) => p.title).map((p) => item(p.title, "", p.tags, p.desc, safeUrl(p.url)))),
    ...section("Education", list(d.education).filter((e) => e.degree || e.school).map((e) => item(e.degree || e.school, e.when, e.degree ? e.school : "", e.desc))),
    ...section("Achievements", list(d.achievements).filter((a) => a.title).map((a) => item(a.title, a.when, "", a.desc))),
    ...section("Skills", d.skills && el("p", { class: "skills", text: String(d.skills).split(",").map((s) => s.trim()).filter(Boolean).join("  ·  ") })),
  );
}

document.getElementById("print").onclick = () => print();
try {
  if (location.hash.length < 2) throw new Error("no data");
  build(await decode(location.hash.slice(1)));
} catch {
  document.getElementById("page").replaceChildren(el("p", { class: "empty" }, "This resume link is broken or incomplete. ", el("a", { href: "build", text: "Open the builder" }), " and press Resume (PDF) again."));
}
