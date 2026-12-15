// The landing page. Its examples are not pictures: each frame holds p.html, the same page a share link
// opens, and is handed a portfolio the way the builder hands one to its preview.
import { VIBES, vibeTheme } from "./looks.js";
import { renderSVG } from "./vendor/uqr.mjs";

const $ = (id) => document.getElementById(id);
const h = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = matchMedia("(pointer: coarse)").matches;

// ---------- the made-up people ----------
const quiet = { badge: false, progress: false };
const MAYA = {
  name: "Maya Fernandes", role: "Creative developer", location: "Goa, India",
  tagline: "I make websites that move: playful interfaces, 3D on the web and brand sites people remember.",
  about: "Five years of building for studios and small brands. I sit between design and code, which mostly means I get to make the fun parts work.",
  skills: "Three.js, React, GSAP, TypeScript, Figma, Blender", marquee: "Websites, 3D, Motion, Brand, Play", email: "maya@example.com",
  stats: [{ value: "48", label: "projects shipped" }, { value: "5", label: "years building" }, { value: "12", label: "happy clients" }],
  projects: [
    { title: "Tidewater", desc: "Booking site for a surf school, with a wave you can drag around.", tags: "Three.js, Next.js" },
    { title: "Loud Coffee", desc: "A brand site that plays like a toy. Every bag of beans spins.", tags: "WebGL, Shopify" },
    { title: "Night Market", desc: "An interactive map of street food stalls, drawn by hand.", tags: "React, SVG" },
  ],
  experience: [{ title: "Creative developer", place: "Studio Kite", when: "2023 to now", desc: "Lead the build on launch sites for consumer brands." }],
  links: [{ label: "GitHub", url: "https://example.com" }, { label: "Instagram", url: "https://example.com" }],
};
const PEOPLE = [
  { look: "Arcade", note: "Full portfolio", data: {
    name: "Arjun Mehta", role: "Backend developer", location: "Bengaluru",
    tagline: "I build the boring parts that keep the fun parts up: queues, caches and APIs.",
    about: "Final-year CS student. I like systems you can reason about and logs you can read at 3 am.",
    skills: "Go, Rust, Postgres, Redis, Docker", marquee: "APIs, Systems, Open source", email: "arjun@example.com",
    stats: [{ value: "31", label: "pull requests merged" }, { value: "4", label: "hackathons" }],
    projects: [
      { title: "Chai Queue", desc: "A small job queue on Postgres, with retries that make sense.", tags: "Go, Postgres" },
      { title: "Gully Chess", desc: "A chess engine that plays like your neighbourhood uncle.", tags: "Rust" },
    ],
    education: [{ degree: "B.Tech, Computer Science", school: "City Institute of Technology", when: "2023 to 2027", desc: "" }],
    links: [{ label: "GitHub", url: "https://example.com" }],
    theme: { card: true } } },
  { look: "Dreamy", note: "Link-in-bio mode", data: {
    name: "Zoe Lindqvist", role: "Illustrator", location: "Malmö",
    tagline: "Picture books, posters and the odd mural. Commissions open from March.",
    email: "zoe@example.com",
    projects: [],
    links: [{ label: "Shop: prints and zines", url: "https://example.com" }, { label: "Instagram", url: "https://example.com" }, { label: "Commission me", url: "https://example.com" }, { label: "Newsletter", url: "https://example.com" }],
    theme: { layout: "link-in-bio", scene: "shapes", material: "shiny", density: 30 } } },
  { look: "Brutal", note: "Full portfolio", data: {
    name: "Kabir Rao", role: "Product designer", location: "Mumbai",
    tagline: "I design apps for people in a hurry: payments, tickets, forms.",
    about: "Six years in fintech and travel. I test early, cut features and write my own microcopy.",
    skills: "Figma, Prototyping, Research, Design systems", marquee: "Payments, Travel, Systems", email: "kabir@example.com",
    stats: [{ value: "9", label: "apps shipped" }, { value: "2M+", label: "people using them" }],
    projects: [
      { title: "Tatkal", desc: "Train tickets in three taps, built for one-handed use.", tags: "iOS, Android" },
      { title: "Khata", desc: "A ledger app for shopkeepers who do not want an app.", tags: "Research, UX" },
    ],
    experience: [{ title: "Senior designer", place: "Paisa", when: "2022 to now", desc: "Checkout and onboarding for 2 million users." }],
    links: [{ label: "LinkedIn", url: "https://example.com" }],
    theme: { playName: true } } },
];
const withLook = (data, look) => ({ ...data, theme: { ...vibeTheme(look), ...quiet, ...data.theme } });

// ---------- live frames ----------
// A frame draws its page at a real screen size (data-w × data-h, or the phone size on a narrow screen)
// and is scaled to fit its box, so the page inside lays itself out as it would on that screen.
const frames = new Map();                                  // the frame's window -> its record
const records = [];
function live(box, getData) {
  const rec = { box, getData, frame: null, ready: false, wide: null };
  const size = () => {
    const narrow = innerWidth < 760 && box.dataset.mw;
    const w = +(narrow ? box.dataset.mw : box.dataset.w), ht = +(narrow ? box.dataset.mh : box.dataset.h), k = box.clientWidth / w;
    box.style.height = `${Math.round(ht * k)}px`;
    if (rec.frame) Object.assign(rec.frame.style, { width: `${w}px`, height: `${ht}px`, transform: `scale(${k})` });
    if (rec.wide !== null && rec.wide !== !narrow) setTimeout(() => send(rec), 50);     // the page inside lays itself out for a width once, when drawn
    rec.wide = !narrow;
  };
  const open = () => {
    if (rec.frame) return;
    rec.frame = h("iframe", { src: "p.html", title: `A live example page: ${getData().name}`, loading: "lazy" });
    box.append(rec.frame);
    if (touch) {
      // On a touch screen a page inside a page swallows the scroll, so it wakes up only when asked.
      const wake = h("button", { type: "button", className: "wake", textContent: "Tap to try it" });
      wake.onclick = () => { box.classList.add("awake"); wake.remove(); };
      box.append(wake);
    } else box.classList.add("awake");
    frames.set(rec.frame.contentWindow, rec);
    size();
  };
  // Only frames on screen are kept running: one that has scrolled away is not drawn at all.
  new IntersectionObserver(([e]) => { if (e.isIntersecting) open(); box.classList.toggle("away", !e.isIntersecting); }, { rootMargin: "200px" }).observe(box);
  new ResizeObserver(size).observe(box);
  size(); records.push(rec);
  return rec;
}
function send(rec) { if (rec.ready) rec.frame.contentWindow.postMessage({ portfolio: rec.getData() }, location.origin); }
addEventListener("message", (e) => {
  if (e.origin !== location.origin || !e.data?.ready) return;
  const rec = frames.get(e.source);
  if (rec) { rec.ready = true; rec.box.classList.add("on"); send(rec); }
});

// ---------- hero: one person, eight looks ----------
const names = Object.keys(VIBES);
let current = Math.max(0, names.indexOf("Pop")), cycle = 0;   // a bright look first, to sit with the blue hero; then the others take turns
const hero = live($("hero-frame"), () => withLook({ ...MAYA, theme: { playName: true } }, names[current]));
const chips = names.map((name, i) => h("button", { type: "button", textContent: name, onclick: () => { clearInterval(cycle); pick(i); } }));
function pick(i) {
  current = i;
  chips.forEach((c, j) => c.setAttribute("aria-pressed", j === i));
  send(hero);
}
$("looks").append(...chips);
chips[current].setAttribute("aria-pressed", "true");
// The looks change on their own until the visitor touches the example or picks one.
if (!calm) {
  cycle = setInterval(() => { if (!document.hidden && hero.ready && !hero.box.classList.contains("away")) pick((current + 1) % names.length); }, 7000);
  const stop = () => clearInterval(cycle);
  $("hero-frame").addEventListener("pointerenter", stop); $("hero-frame").addEventListener("pointerdown", stop);
  addEventListener("blur", () => { if (document.activeElement === hero.frame) stop(); });    // a click inside the frame
}

// ---------- three more people, on phones ----------
for (const p of PEOPLE) {
  const box = h("div", { className: "frame" });
  Object.assign(box.dataset, { w: 390, h: 720 });
  $("phones").append(h("figure", {}, h("div", { className: "phone" }, box),
    h("figcaption", {}, h("b", { textContent: `${p.look} look` }), h("span", { textContent: p.note }),
      h("a", { href: `build?look=${p.look}`, textContent: "Start with this look →" }))));
  box.append(h("p", { className: "wait", textContent: "Loading…" }));
  live(box, () => withLook(p.data, p.look));
}

// ---------- small things ----------
// The visiting card in "What you get" carries a real code for this site.
try { $("qr").innerHTML = renderSVG("https://folio3d-three.vercel.app/", { ecc: "M", border: 1 }); } catch {}
$("flip").onclick = () => $("flip").classList.toggle("back");
// Someone who has already started gets taken back to their work; where the visitor came from goes along.
let started = false;
try { started = !!JSON.parse(localStorage.getItem("folio3d-v2"))?.name; } catch {}
const ref = new URLSearchParams(location.search).get("ref");
for (const a of document.querySelectorAll("[data-build]")) {
  if (ref) a.href += `${a.getAttribute("href").includes("?") ? "&" : "?"}ref=${encodeURIComponent(ref)}`;
  if (started && a.classList.contains("cta")) a.firstChild.textContent = a.classList.contains("small") ? "Keep building" : "Keep building ";
}

// ---------- custom work ----------
// The email address and the LinkedIn link live on the section itself (data-email, data-linkedin in index.html).
// A button without its link is hidden; with neither, the whole section and its menu link are hidden on the live
// site. Locally and on Vercel previews the empty section still shows, so its design can be reviewed.
{
  const sec = $("custom");
  const email = (sec?.dataset.email || "").trim();
  const linkedin = (sec?.dataset.linkedin || "").trim();
  const okMail = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email);
  const okIn = /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\//i.test(linkedin);
  const review = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || (location.hostname.endsWith(".vercel.app") && location.hostname !== "folio3d-three.vercel.app");
  if (sec) {
    const mail = sec.querySelector('[data-contact="email"]'), link = sec.querySelector('[data-contact="linkedin"]');
    if (okMail) {
      mail.href = `mailto:${email}?subject=${encodeURIComponent("A custom website")}`;
      // many computers have no mail app, so the address is also written out, with a Copy button
      const line = sec.querySelector(".hire-mail"), addr = line.querySelector(".addr"), copy = line.querySelector(".copy");
      addr.textContent = email; addr.href = mail.href; line.hidden = false;
      if (navigator.clipboard?.writeText) copy.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(email); copy.textContent = "Copied"; } catch { copy.textContent = "Select it and copy"; }
        clearTimeout(copy.t); copy.t = setTimeout(() => { copy.textContent = "Copy"; }, 2200);
      });
      else copy.remove();
    } else if (review) mail.title = "Email address not set yet (data-email in index.html)";
    else mail.remove();
    if (okIn) link.href = linkedin;
    else if (review) { link.removeAttribute("target"); link.title = "LinkedIn link not set yet (data-linkedin in index.html)"; }
    else link.remove();
    // count the clicks in Vercel Analytics (custom events show only on plans that have them; nothing personal is sent)
    sec.addEventListener("click", (e) => { const via = e.target.closest("[data-contact], .addr, .copy"); if (via && window.va) window.va("event", { name: "Contact", data: { via: via.dataset.contact || via.className } }); });
    if (!okMail && !okIn && !review) {
      sec.remove();
      document.querySelector('.nav a[href="#custom"]')?.remove();
    }
  }
}
