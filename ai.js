// The AI helper. It runs on the visitor's own free Groq key, which stays in this browser
// and is sent only to api.groq.com. There is no server of ours in between.
import { DISPLAY_FONTS, BODY_FONTS, OPTIONS, cleanTheme } from "./site.js";

// Groq retires models every few months, and then a request for that name fails (404). So keep a list
// of its production models in order of preference, move on when one is gone, and as a last resort
// ask Groq which models the key can use. https://console.groq.com/docs/deprecations
const MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
const NOT_CHAT = /whisper|tts|orpheus|playai|guard|compound|distil/i;
const API = "https://api.groq.com/openai/v1";
let working = null;                       // the model that answered last time, tried first next time
const LIMITS = { name: 60, role: 60, location: 40, tagline: 140, about: 900, skills: 300, marquee: 200, email: 80 };
const ITEMS = { stats: { value: 10, label: 40 }, projects: { title: 60, desc: 220, url: 200, image: 300, tags: 80 }, experience: { title: 60, place: 60, when: 40, desc: 260 }, links: { label: 24, url: 200 },
  education: { degree: 80, school: 80, when: 40, desc: 200 }, achievements: { title: 80, when: 40, desc: 200 } };

const SYSTEM = `You edit the data of a personal portfolio website. You get the current data as JSON and a request. Reply with ONE JSON object:
{"content": {...only the content fields you change...}, "theme": {...only the theme fields you change...}, "note": "one short sentence saying what you did"}

Content fields: name, role, location, tagline (one line, under 140 characters), about (1-2 short paragraphs), skills (comma separated), marquee (3-6 short words, comma separated), email,
stats [{value,label}], projects [{title,desc,url,tags}], experience [{title,place,when,desc}], education [{degree,school,when,desc}],
achievements [{title,when,desc}] (awards, certificates, hackathons, ranks), links [{label,url}]. When you change a list, send the whole list.

Theme fields and the only values allowed:
bg, ink, accent, accent2: hex colours like "#1b1035". ink must read clearly on bg. accent and accent2 must stand out from bg and differ from each other.
display (heading font): ${Object.keys(DISPLAY_FONTS).join(", ")}
body (text font): ${BODY_FONTS.join(", ")}
${Object.entries(OPTIONS).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n")}
heavy, upper, tilt, magnetic, progress, sceneMouse: true or false
playName (visitors can pick up and throw the letters of the name), card (a 3D visiting card above the contact section): true or false. Leave both as they are unless the request asks for them.
tracking -8..20, scale 75..135, radius 0..44, speed 0..100, density 5..100, sceneSpeed 0..300, marqueeTilt -6..6, emoji: one emoji

Rules:
- Use ONLY facts found in the request or the current data. Never invent employers, numbers, projects, links, dates or an email. If something is not given, leave that field out.
- Write like the person would: plain, specific, no buzzwords, no exclamation marks.
- If the request is about the look, change the theme and leave the content alone. If it is a resume or a description of the person, fill the content, and pick a theme only if the current one is the default.
- Be bold with the theme: choose colours with character and options that fit the person's field.
- Leave layout as it is unless the request asks for a link-in-bio page or a full portfolio.`;

async function post(key, body) {
  const res = await fetch(`${API}/chat/completions`, {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  return { status: res.status, json: await res.json().catch(() => ({})) };
}
async function call(key, model, messages) {
  const plain = { model, messages, temperature: 0.7, response_format: { type: "json_object" } };
  // GPT-OSS thinks before it answers: keep that short, and out of the answer so the answer stays plain JSON.
  // Groq takes include_reasoning for these models, not reasoning_format.
  if (!model.startsWith("openai/gpt-oss")) return post(key, plain);
  const r = await post(key, { ...plain, reasoning_effort: "low", include_reasoning: false });
  // A setting the model no longer takes (Groq changes them): ask again without the extras.
  const refused = r.status === 400 && r.json.error?.code !== "json_validate_failed" && /reasoning|not supported|unsupported|property/i.test(r.json.error?.message || "");
  return refused ? post(key, plain) : r;
}

// The chat models this key can use right now, as Groq lists them.
async function listed(key) {
  const res = await fetch(`${API}/models`, { headers: { Authorization: `Bearer ${key}` } }).catch(() => null);
  if (!res?.ok) return [];
  const { data = [] } = await res.json().catch(() => ({}));
  return data.filter((m) => m.active !== false && !NOT_CHAT.test(m.id)).map((m) => m.id);
}

const retired = (status, error = {}) => status === 404 || /model_not_found|decommissioned|does not exist/i.test(`${error.code} ${error.message}`);

async function ask(key, messages) {
  const tried = new Set();
  let queue = [working, ...MODELS].filter(Boolean), askedGroq = false;
  for (;;) {
    const model = queue.find((m) => !tried.has(m));
    if (!model) {
      if (askedGroq) throw new Error("Groq has no model this page can use right now. Please try again later.");
      askedGroq = true; queue = await listed(key); continue;
    }
    tried.add(model);
    let { status, json } = await call(key, model, messages);
    if (status === 400 && json.error?.code === "json_validate_failed") ({ status, json } = await call(key, model, messages)); // it wrote broken JSON: one more try
    if (status === 401) throw new Error("Groq did not accept that key.");
    if (status === 429) throw new Error("Groq's free limit was reached. Wait a minute and try again.");
    if (retired(status, json.error)) continue;
    if (status < 200 || status >= 300) throw new Error(`Groq answered with an error (${status})${json.error?.message ? `: ${String(json.error.message).slice(0, 160)}` : "."}`);
    working = model;
    try { return JSON.parse(json.choices[0].message.content); }
    catch { throw new Error("The AI's answer came back incomplete. Please try again."); }
  }
}

// A second opinion on the whole portfolio: what works, and specific things to fix.
const REVIEWER = `You review a personal portfolio website for the person who owns it. You get its data as JSON.
Reply with ONE JSON object: {"good": ["..."], "fix": ["..."]}
- good: 1 or 2 short points about what already works.
- fix: 3 to 6 specific changes, most useful first. Name the field or section and say exactly what to change, e.g.
  "Projects: 'Chess engine' has no description. Say what it does and one result, like how fast it plays."
- Judge what a recruiter or client sees in 30 seconds: a clear role, proof of work, a way to get in touch.
- Do not invent facts about the person. Plain words, no buzzwords, no exclamation marks.`;
export async function review(key, data) {
  const { theme, ...content } = data;
  const answer = await ask(key, [{ role: "system", content: REVIEWER }, { role: "user", content: JSON.stringify({ ...content, layout: theme?.layout }) }]);
  const list = (v, n) => (Array.isArray(v) ? v : []).filter((x) => typeof x === "string" && x.trim()).slice(0, n).map((x) => x.trim().slice(0, 260));
  return { good: list(answer.good, 2), fix: list(answer.fix, 6) };
}

// Contrast ratio between two hex colours, as WCAG defines it.
export function contrast(a, b) {
  const lum = (c) => { const [r, g, bl] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
// What is wrong with a theme, in words the model can act on. Empty when it is fine.
export function problems(t) {
  const out = [];
  if (contrast(t.bg, t.ink) < 4.5) out.push(`ink ${t.ink} is hard to read on bg ${t.bg} (contrast ${contrast(t.bg, t.ink).toFixed(1)}, needs 4.5 or more)`);
  if (contrast(t.bg, t.accent) < 2) out.push(`accent ${t.accent} disappears into bg ${t.bg}`);
  if (contrast(t.bg, t.accent2) < 1.6) out.push(`accent2 ${t.accent2} disappears into bg ${t.bg}`);
  return out;
}

// Keep only fields we know, as trimmed text of a sensible length. The model's answer is data, not trusted input.
export function cleanContent(c = {}) {
  const out = {}, text = (v, max) => String(v ?? "").trim().slice(0, max);
  for (const [k, max] of Object.entries(LIMITS)) if (typeof c[k] === "string" || Array.isArray(c[k])) out[k] = text(Array.isArray(c[k]) ? c[k].join(", ") : c[k], max);
  for (const [k, fields] of Object.entries(ITEMS)) {
    if (!Array.isArray(c[k])) continue;
    out[k] = c[k].slice(0, 12).filter((x) => x && typeof x === "object").map((x) => Object.fromEntries(Object.entries(fields).map(([f, max]) => [f, text(Array.isArray(x[f]) ? x[f].join(", ") : x[f], max)])));
  }
  return out;
}

// One request = up to three model calls: the edit, then a second look if the colours fail the
// contrast check, then (if they still fail) the text colour is fixed by hand.
export async function edit(key, data, request, onStep = () => {}) {
  const messages = [{ role: "system", content: SYSTEM }, { role: "user", content: `Current data:\n${JSON.stringify(data)}\n\nRequest:\n${request}` }];
  onStep("Thinking…");
  let answer = await ask(key, messages);
  let theme = cleanTheme({ ...data.theme, ...(answer.theme || {}) }), bad = answer.theme ? problems(theme) : [];
  if (bad.length) {
    onStep("Checking the colours…");
    messages.push({ role: "assistant", content: JSON.stringify(answer) }, { role: "user", content: `The colours have problems: ${bad.join("; ")}. Send the same JSON again with the colours fixed and nothing else changed.` });
    const again = await ask(key, messages);
    const fixed = cleanTheme({ ...theme, ...(again.theme || {}) });
    if (problems(fixed).length < bad.length) { theme = fixed; answer = { ...answer, note: again.note || answer.note }; }
    if (contrast(theme.bg, theme.ink) < 4.5) theme.ink = contrast(theme.bg, "#14110f") > contrast(theme.bg, "#ffffff") ? "#14110f" : "#ffffff";
  }
  return { content: cleanContent(answer.content), theme, note: String(answer.note || "Done.").slice(0, 200) };
}
