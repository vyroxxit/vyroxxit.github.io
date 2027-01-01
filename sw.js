const V = "vx-v58";
const ASSETS = ["/vx-bot.js", "/vx-pf-worlds.js", "/vx-url.js", "/vx-devlog.js", "/vx-admin-profile.js", "/vx-hub.js", "/vx-admin-pro.js", "/vx-staff.js", "/vx-academy-ui.js", "/vx-academy-data.js", "/academy.html", "/vx-academy-globe.js", "/haven.html", "/vx-academy-epic.css", "/vx-academy-home.js", "/", "/index.html", "/legal.html", "/legal.js", "/report.html", "/lens.html", "/fortress.html", "/forensic.html", "/request.html", "/portfolio.html", "/sentinel.html", "/arsenal.html", "/shield.html", "/netguard.html", "/netguard.py", "/webguard.html", "/webguard.py", "/triage.html", "/triage.py", "/vulntrack.html", "/vulnscan.py", "/arsenal-dash.css", "/arsenal.css", "/arsenal-cards.css", "/arsenal-ui.js", "/arsenal-data.js", "/sentinel-core.js", "/services-support.html", "/services-web.html", "/services-security.html", "/services-business.html", "/services-cats.js", "/services-data.js", "/portfolio-data.js", "/portfolio-showcase.js","/portfolio-platforms.js", "/vx-doc.js", "/vx-rp-doc.js", "/vx-site.js", "/vx-visitor.js", "/certificate.html", "/vx-cert.js", "/vx-qr.js", "/vx-cert-admin.js", "/cyberrange.html", "/cyberrange-labs.js", "/cyberrange-labs2.js", "/cyberrange-labs3.js", "/manifest.json", "/favicon-192.png", "/favicon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(V).then((c) => Promise.all(ASSETS.map((u) => c.add(u).catch(() => {}))))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (/vx-control/i.test(new URL(r.url).pathname)) return;
  if (/\.(apk|zip|msix|msixbundle|appxbundle)$/i.test(new URL(r.url).pathname)) return;
  if (r.mode === "navigate" || /\.(js|json)$/i.test(new URL(r.url).pathname)) {
    e.respondWith(
      fetch(r).then((res) => {
        const copy = res.clone();
        caches.open(V).then((c) => c.put(r, copy));
        return res;
      }).catch(() => caches.match(r).then((m) => m || (r.mode === "navigate" ? caches.match("/index.html") : undefined)))
    );
    return;
  }
  e.respondWith(
    caches.match(r).then((m) => {
      const net = fetch(r).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(V).then((c) => c.put(r, copy)); }
        return res;
      }).catch(() => m);
      return m || net;
    })
  );
});
