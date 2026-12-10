# Folio3D

A builder for 3D portfolio websites. You fill in your details, choose how it should look and move, and get a finished site.

**Try it: https://folio3d-three.vercel.app**

There is no account and no server. The portfolio is a small JSON object; the share link carries it after the `#`, and the download is one HTML file you can host anywhere.

## What you can change

| Tab | Controls |
|---|---|
| Content | name, role, about, skills, a moving strip of words, numbers that count up, projects, experience, links, and the order of the sections |
| Style | 12 colour sets or your own four colours, 28 heading fonts (or any Google Font by name), text font, size, spacing, hero layout, menu style, card and button styles, background pattern |
| 3D | scene (floating shapes, one large object, blob, rings, particles that change form as you scroll, waves, stars), shape, surface, amount, speed, position |
| Motion | how the name animates, how sections arrive, card hover, 3D tilt, magnetic buttons, custom cursor, click effects |

**AI tab.** Paste a resume or describe yourself and it fills in the portfolio; or ask for a change ("make it bolder", "rewrite my about in two lines"). It runs on the visitor's own free Groq key, kept in their browser and sent only to Groq. It uses Groq's GPT-OSS 120B; Groq retires models every few months, so when one is gone the page moves to the next on its list, and then to one Groq says the key can use. Each request is a small loop: the model proposes an edit, the colours are checked for contrast, and if they fail the model is shown the problem and asked again. Its answer is treated as untrusted data and goes through the same checks as a share link. I have tested this loop against a stand-in for the model, not yet with a real key.

"Surprise me" rolls a random combination. The six ready-made looks are a quicker starting point.

## How it is put together

```
index.html, builder.js, builder.css   the editor
p.html                                the page a share link opens, also used as the live preview
site.js, site.css                     the runtime: data in, page and three.js scene out
codec.js                              JSON -> deflate -> base64url, for the link
ai.js                                 the AI helper (Groq, contrast check, cleaning the answer)
```

`site.js` is the only part a finished portfolio needs. The download pastes it and the CSS into one file; three.js and the fonts load from a CDN.

Text typed into the builder is only ever inserted as text, links are limited to `http`, `https` and `mailto`, and every theme value is checked against a list or a range before it is used. A share link is data someone else may have written, so it is treated that way.

## Run it

Any static server works:

```
python3 -m http.server 8000
```

## Limits

- A share link cannot be edited after it is made. Change something, copy a new link.
- Project pictures are links to images hosted elsewhere; nothing is uploaded.
- Very long portfolios make very long links. The download does not have that problem.
- The 3D scene needs WebGL. Without it the page still works, without the scene.
