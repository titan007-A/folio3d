// Shared by the two short-link functions. A portfolio code is the same thing a long share link
// carries after the #: the portfolio as JSON, deflated, in base64url.
import { inflateRawSync } from "node:zlib";

export const CODE = /^[A-Za-z0-9_-]{20,40000}$/;
export const ID = /^[A-Za-z0-9_-]{10}$/;
export const path = (id) => `s/${id}.txt`;

// The portfolio inside a code, or null when the code is not one.
export function read(code) {
  try {
    const data = JSON.parse(inflateRawSync(Buffer.from(code, "base64url"), { maxOutputLength: 500000 }).toString("utf8"));
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch { return null; }
}
