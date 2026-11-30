// Offline cache for Ascension Log. Bump VERSION to roll out an update.
const VERSION = "ascension-202611302215";
const CORE = ["raven-motion.js", "avatar/b0.webp", "avatar/b1.webp", "avatar/b10.webp", "avatar/b11.webp", "avatar/b12.webp", "avatar/b13.webp", "avatar/b14.webp", "avatar/b15.webp", "avatar/b2.webp", "avatar/b3.webp", "avatar/b4.webp", "avatar/b5.webp", "avatar/b6.webp", "avatar/b7.webp", "avatar/b8.webp", "avatar/b9.webp", "config.js", "dragon/s0.webp", "dragon/s1.webp", "dragon/s2.webp", "dragon/s3.webp", "dragon/s4.webp", "dragon/s5.webp", "dragon/s6.webp", "dragon/s7.webp", "dragon/s8.webp", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "index.html", "ink/jade_band.webp", "ink/wash_day.webp", "ink/wash_night.webp", "intro/skullius_whip.mp4", "kindle/k0.webp", "kindle/k1.webp", "kindle/k2.webp", "kindle/k3.webp", "kindle/k4.webp", "manifest.webmanifest", "goats.js", "goats/branch.webp", "goats/tg_band.webp", "goats/tg_beard.webp", "goats/tg_bolt.webp", "goats/tg_core.webp", "goats/tg_glow.webp", "goats/tg_sil.webp", "goats/tg_tail.webp", "goats/tn_band.webp", "goats/tn_beard.webp", "goats/tn_bolt.webp", "goats/tn_core.webp", "goats/tn_glow.webp", "goats/tn_sil.webp", "goats/tn_tail.webp", "nudge.js", "raven/feather1.webp", "raven/feather2.webp", "raven/feather3.webp", "raven/feather4.webp", "raven/feather5.webp", "raven/rv3/base.webp", "raven/rv3/h_body.webp", "raven/rv3/h_head.webp", "raven/rv3/h_jaw.webp", "raven/rv3/h_sil.webp", "raven/rv3/h_wing.webp", "raven/rv3/m_body.webp", "raven/rv3/m_head.webp", "raven/rv3/m_jaw.webp", "raven/rv3/m_sil.webp", "raven/rv3/m_wing.webp", "sync.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(["./"].concat(CORE))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
 const u = new URL(e.request.url);
 if(e.request.method !== "GET") return;
 if(u.hostname.endsWith("supabase.co")) return;                       // live data always goes to the network
 if(u.origin === location.origin && (u.pathname.endsWith("/") || u.pathname.endsWith(".html") || u.pathname.endsWith("config.js") || u.pathname.endsWith("sync.js") || u.pathname.endsWith("nudge.js") || u.pathname.endsWith("goats.js") || u.pathname.endsWith("raven-motion.js"))){
  // the page itself: fresh when online, the saved copy if the network is slow (3s) or gone
  e.respondWith(new Promise(resolve => {
   let settled = false; const fallback = () => caches.match(e.request, {ignoreSearch:true}).then(r => r || (e.request.mode === "navigate" ? caches.match("./") : Response.error()));
   const timer = setTimeout(() => { if(!settled){ settled = true; resolve(fallback()); } }, 3000);
   fetch(e.request.url, {cache:"no-cache", credentials:"same-origin"}).then(r => {
    if(r.ok){ const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request.url.split("?")[0], cp)); }
    if(!settled){ settled = true; clearTimeout(timer); resolve(r.ok ? r : fallback().then(c => c || r)); }
   }).catch(() => { if(!settled){ settled = true; clearTimeout(timer); resolve(fallback()); } });
  }));
  return;
 }
 // art, fonts, libraries: cache first
 e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(hit => hit || fetch(e.request).then(r => { if(r.ok || r.type === "opaque"){ const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); } return r; })));
});

// ---------- nudges: show pushes from the server, and open the app when one is tapped ----------
self.addEventListener("push", e => {
 let d = {}; try{ d = e.data ? e.data.json() : {}; }catch(x){ d = {body: e.data ? e.data.text() : ""}; }
 e.waitUntil(self.registration.showNotification(d.title || "Skullius", {body: d.body || "", icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: d.tag || "nudge", data: {url: d.url || "./"}}));
});
self.addEventListener("notificationclick", e => {
 e.notification.close();
 const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
 e.waitUntil(clients.matchAll({type: "window", includeUncontrolled: true}).then(ws => {
  for(const w of ws){ if(w.url.startsWith(self.registration.scope) && "focus" in w) return w.focus(); }
  return clients.openWindow(url);
 }));
});
