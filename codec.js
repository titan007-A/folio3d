// A portfolio travels inside the link itself: JSON, deflated, base64url, after the #.
// A short link (/s/<id>) stores this same code on the server; see api/link.js.
const toB64 = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function pipe(bytes, stream) {
  const out = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}
export async function encode(data) {
  return toB64(await pipe(new TextEncoder().encode(JSON.stringify(data)), new CompressionStream("deflate-raw")));
}
export async function decode(hash) {
  return JSON.parse(new TextDecoder().decode(await pipe(fromB64(hash), new DecompressionStream("deflate-raw"))));
}
