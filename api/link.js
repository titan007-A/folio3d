// POST {code} -> {id}. Saves a portfolio code so it can be opened at /s/<id>. The id is taken from
// the code itself, so the same portfolio always gets the same short link and is stored once.
import { createHash } from "node:crypto";
import { head, put, BlobNotFoundError } from "@vercel/blob";
import { CODE, path, read } from "../lib/portfolio.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).setHeader("allow", "POST").json({ error: "Use POST." });
  const code = typeof req.body?.code === "string" ? req.body.code.trim() : "";
  if (!CODE.test(code) || !read(code)) return res.status(400).json({ error: "That is not a Folio3D portfolio code." });
  const id = createHash("sha256").update(code).digest("base64url").slice(0, 10);
  try {
    try { await head(path(id)); }
    catch (err) {
      if (!(err instanceof BlobNotFoundError)) throw err;
      await put(path(id), code, { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "text/plain; charset=utf-8" });
    }
    res.status(200).json({ id });
  } catch (err) {
    console.error("short link failed:", err?.message);
    res.status(503).json({ error: "Short links are not working right now." });
  }
}
