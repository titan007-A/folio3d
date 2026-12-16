# Folio3D

A builder for 3D portfolio websites. You fill in your details, choose how it should look and move, and get a finished site.

**Try it: https://folio3d-three.vercel.app** (the landing page; the builder itself is at [/build](https://folio3d-three.vercel.app/build))

There is no account. The portfolio is a small JSON object. **Copy share link** saves it once and gives a short link (`/s/k7Qx2aB9c1`); the long form of the link carries it after the `#` and needs no server at all. The download is one HTML file you can host anywhere. The link can also be shown as a QR code, for a resume or a visiting card.

## What you can change

The builder is a row of steps beside a large live preview, which can be shown as a wide screen or as a phone.

| Step | Controls |
|---|---|
| Start | the ways in: type it in, hand over a resume (AI), import from GitHub, or play with the looks first |
| Content | name, role, about, skills, a moving strip of words, numbers that count up, projects (or import them from GitHub), experience, education, achievements, links, and the order of the sections |
| Look | a full portfolio or a short link-in-bio page, 14 colour sets or your own four colours, 28 heading fonts (or any Google Font by name), text font, size, spacing, hero layout, menu style, card and button styles, background pattern |
| 3D | scene (floating shapes, one large object, blob, rings, particles that change form as you scroll, waves, stars, a galaxy, a black hole), shape, surface, amount, speed, position |
| Motion | how the name animates, how sections arrive, card hover, 3D tilt, magnetic buttons, custom cursor, click effects |
| Extras | two optional parts, both off unless switched on (below), and the "Made with Folio3D" link |
| AI | resume or a description in, portfolio out; changes in plain words; a review |
| Publish | share link, Deploy on Vercel, HTML download, QR code, visiting card, resume |

**Extras.** *Playable name*: visitors can pick up the letters of the name, throw them and leave them in a heap at the bottom of the first screen; a button puts the name back. The letters are moved with the CSS `translate` and `rotate` properties, so the heading's layout and its intro animation are untouched. With reduced motion a letter simply stays where it is put down. *Pocket card*: a 3D visiting card above Contact that leans towards the pointer and turns over; visitors can save the person as a contact (a `.vcf` file made in the browser) or pass the page on. Both are part of `site.js`, so they work in the share link, the short link and the downloaded file. A portfolio made before they existed has neither.

**AI step.** Upload a resume (PDF or text), paste one, or describe yourself, and it fills in the portfolio. A PDF is read in the browser with pdf.js and only its text is used; or ask for a change ("make it bolder", "rewrite my about in two lines"). It runs on the visitor's own free Groq key, kept in their browser and sent only to Groq. It uses Groq's GPT-OSS 120B; Groq retires models every few months, so when one is gone the page moves to the next on its list, and then to one Groq says the key can use. Each request is a small loop: the model proposes an edit, the colours are checked for contrast, and if they fail the model is shown the problem and asked again. Its answer is treated as untrusted data and goes through the same checks as a share link. I have tested this loop against a stand-in for the model, not yet with a real key.

"Surprise me" rolls a random combination. The eight ready-made looks are a quicker starting point.

**Getting it out.** Besides the share link and the HTML download:

- **Deploy on Vercel** gives the portfolio its own address (`name-portfolio.vercel.app`). Vercel copies [folio3d-starter](https://github.com/titan007-A/folio3d-starter) into the person's GitHub, and the portfolio code arrives filled in through the deploy link (`envDefaults`). The starter's build turns that code into one HTML page.
- **QR code** and a **visiting card** (3.5 × 2 inch PNG with a QR code).
- **Resume (PDF)**: a plain one-column resume from the same details, as real text so job sites can read it.
- **GitHub import** fills the projects from public repositories through GitHub's open API.
- **AI review** lists what works and what to fix, on the visitor's own Groq key.

Each portfolio ends with a small "Made with Folio3D" link back to the builder. It is on by default and can be switched off in the Extras step.

## Free 3D models

[/assets](https://folio3d-three.vercel.app/assets) holds 34 small 3D models anyone can use on any site, not only in Folio3D: a laptop, a rocket, a paper plane, planets, symbols, abstract shapes and more. Each one can be turned in the browser, downloaded as a `.glb` file, or added to a page with the copy-and-paste snippet shown under it. All of them download together as one zip.

Every model here is made from code in `tools/models.mjs` (no scans or bought files) and released under CC0, so it can be used anywhere without credit. `node tools/make-models.cjs` builds them again: each model becomes `assets/models/<id>.glb`, gets a picture in `assets/thumbs/`, and is listed in `assets/manifest.json` and the zip. It needs Playwright with Chromium; `node tools/make-models.cjs rocket gem` redoes only those two.

## How it is put together

```
index.html, landing.js, landing.css   the landing page; its examples are live frames of p.html, not pictures
build/index.html, builder.js, builder.css   the builder, at /build
looks.js                              the colour sets and ready-made looks, used by both
p.html                                the page a share link opens, also used as the live preview
site.js, site.css                     the runtime: data in, page and three.js scene out
codec.js                              JSON -> deflate -> base64url, for the link
ai.js                                 the AI helper (Groq, contrast check, cleaning the answer)
resume.html, resume.js, resume.css     the printable resume, opened from a link like a share link
404.html                              repairs share links whose # was turned into %23, otherwise says the page does not exist
insights.js                           page-view counts (Vercel Web Analytics), live site only, address cut at the #
api/link.js                           saves a portfolio code, answers with its short id
api/s.js                              /s/<id>: p.html with that code built in and the person's name in the link preview
lib/portfolio.js                      what both functions accept as a portfolio code
vercel.json                           sends /s/<id> to api/s.js, lets browsers keep three.js for a year
vendor/uqr.mjs                        QR code maker (uqr, MIT), copied in unchanged
vendor/three-0.160.0/                 three.js r160 (MIT) and the .glb loader, copied in unchanged from the npm package, so the 3D does not depend on a CDN
og.jpg, og-share.jpg                  the pictures shown when the builder or a share link is posted in a chat
assets/                               the free 3D models page (assets.js, viewer.js), the models, their pictures, manifest and zip
tools/models.mjs, make-models.cjs     the models as code, and the script that builds the files from it
```

The builder used to be at `/`. The landing page sends a link that carries a query or an unknown `#` on to `/build` with all of it; a plain `?ref=...` (the "Made with Folio3D" link uses `?ref=badge`) stays on the landing page. `/build?start=ai`, `?start=github` and `?look=Brutal` open the builder at that step or with that look.

`site.js` is the only part a finished portfolio needs. The download pastes it and the CSS into one file; three.js and the fonts load from a CDN (a second one is tried if the first cannot be reached; with neither, the page shows without the 3D scene).

Text typed into the builder is only ever inserted as text, links are limited to `http`, `https` and `mailto`, and every theme value is checked against a list or a range before it is used. A share link is data someone else may have written, so it is treated that way.

**Short links.** `api/link.js` checks that the code really is a portfolio, then saves it in a private Vercel Blob store under an id made from the code itself (the first 10 characters of its SHA-256). The same portfolio always gets the same link and is stored once; a changed portfolio gets a new one. `/s/<id>` is cached by Vercel's network, because its content can never change. If saving fails, the builder copies the long link instead. On the free plan Blob allows 2,000 saves and 10,000 uncached reads a month; past that, short links pause until the next month and the long ones keep working.

The live site counts page views with Vercel Web Analytics, which sets no cookies. The address is cut at the `#` before it is sent, and every short link is counted as `/s`, so a portfolio's content never reaches the analytics. The builder's preview frame, downloaded files and copies hosted elsewhere are not counted.

## Run it

Any static server works:

```
python3 -m http.server 8000
```

There, Copy share link gives the long link, because the short-link functions need Vercel. `npx vercel dev` runs them too, once the project is linked to a Blob store.

## Limits

- A share link cannot be edited after it is made. Change something, copy a new link. A short link cannot be deleted from the builder yet.
- Project pictures are links to images hosted elsewhere; nothing is uploaded.
- Very long portfolios make very long links, and a dense QR code that needs to be printed about 6 cm wide. The download does not have that problem.
- A short link shows the person's name and line in chat previews. A long link shows a general preview, because its content sits after the `#`, which chat apps do not read.
- The 3D scene needs WebGL. Without it the page still works, without the scene.
