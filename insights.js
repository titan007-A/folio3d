// Vercel Web Analytics: counts page views, with no cookies. A share link carries the whole portfolio
// after the #, so the address is cut at the # before anything is sent. The builder's own preview
// frame is not counted, and neither is a page opened from a file or a copy hosted somewhere else.
(() => {
  if (window.parent !== window || location.hostname !== "folio3d-three.vercel.app") return;
  window.va = window.va || function (...args) { (window.vaq = window.vaq || []).push(args); };
  window.va("beforeSend", (event) => ({ ...event, url: event.url.split("#")[0] }));
  const s = document.createElement("script");
  s.defer = true; s.src = "/_vercel/insights/script.js";
  document.head.append(s);
})();
