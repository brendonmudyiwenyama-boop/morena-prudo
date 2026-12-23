// Offline cache for The Arjuun Codex. Bump VERSION to roll out an update.
const VERSION = "codex-2026122315-cast";
const CORE = ["raven-motion.js", "art/banner.webp", "art/feather1.webp", "art/feather2.webp", "art/feather3.webp", "art/feather4.webp", "art/feather5.webp", "art/fen0.webp", "art/fen1.webp", "art/fen2.webp", "art/gate_frame.webp", "art/gate_edge_l.webp", "art/gate_edge_r.webp", "art/gate_left.webp", "art/gate_right.webp", "art/mead/bodn.webp", "art/mead/bodn_map.png", "art/mead/odrerir.webp", "art/mead/odrerir_map.png", "art/mead/son.webp", "art/mead/son_map.png", "art/moon.webp", "art/parch2.webp", "art/rv3/base.webp", "goats/branch.webp", "art/rv3/h_body.webp", "art/rv3/h_head.webp", "art/rv3/h_jaw.webp", "art/rv3/h_sil.webp", "art/rv3/h_wing.webp", "art/rv3/m_body.webp", "art/rv3/m_head.webp", "art/rv3/m_jaw.webp", "art/rv3/m_sil.webp", "art/rv3/m_wing.webp", "art/sky.webp", "config.js", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "index.html", "manifest.webmanifest", "goats.js", "goats/tg_band.webp", "goats/tg_beard.webp", "goats/tg_bolt.webp", "goats/tg_core.webp", "goats/tg_glow.webp", "goats/tg_sil.webp", "goats/tg_tail.webp", "goats/tn_band.webp", "goats/tn_beard.webp", "goats/tn_bolt.webp", "goats/tn_core.webp", "goats/tn_glow.webp", "goats/tn_sil.webp", "goats/tn_tail.webp", "nudge.js", "sync.js", "ascent.js", "ascent.css", "saga.js", "saga.css", "oath.js", "oath.css", "craft.js", "craft.css", "art/cast/torc.webp", "art/cast/frame.webp", "art/cast/wire.webp", "art/cast/m_poem.webp", "art/cast/m_tale.webp", "art/cast/m_quill.webp", "art/cast/m_saga.webp", "art/cast/m_lore.webp", "art/cast/m_brush.webp", "art/cast/m_frame.webp", "art/cast/m_guild.webp", "art/cast/t_candle.webp", "art/cast/t_poem.webp", "art/cast/t_tale.webp", "art/cast/t_quill.webp", "art/cast/t_saga.webp", "art/cast/t_lore.webp", "art/cast/t_brush.webp", "art/cast/t_palette.webp", "art/cast/t_frame.webp", "art/cast/t_guild.webp", "art/cast/t_tree.webp", "art/cast/t_scroll.webp", "art/cast/t_cert.webp", "art/cast/w_verse.webp", "art/cast/w_tale.webp", "art/cast/w_quill.webp", "art/cast/w_saga.webp", "art/cast/w_brush.webp", "art/cast/w_guild.webp", "art/cast/w_vow.webp", "fonts/almendra-latin-400-normal.woff2", "fonts/almendra-latin-700-normal.woff2", "fonts/almendra-latin-ext-400-normal.woff2", "fonts/runic.woff2", "art/leaf/niflheim.webp", "art/leaf/niflheim_ink.webp", "art/leaf/helheim.webp", "art/leaf/helheim_ink.webp", "art/leaf/svartalfheim.webp", "art/leaf/svartalfheim_ink.webp", "realmlight.js", "art/fen/cub0.webp", "art/fen/cub1.webp", "art/fen/cub2.webp", "art/fen/yearling0.webp", "art/fen/yearling1.webp", "art/fen/yearling2.webp", "art/fen/ironwood0.webp", "art/fen/ironwood1.webp", "art/fen/ironwood2.webp", "art/fen/hati.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(["./"].concat(CORE))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
 const u = new URL(e.request.url);
 if(e.request.method !== "GET") return;
 if(u.hostname.endsWith("supabase.co")) return;                       // live data always goes to the network
 if(u.origin === location.origin && (u.pathname.endsWith("/") || u.pathname.endsWith(".html") || u.pathname.endsWith("config.js") || u.pathname.endsWith("sync.js") || u.pathname.endsWith("nudge.js") || u.pathname.endsWith("goats.js") || u.pathname.endsWith("raven-motion.js") || u.pathname.endsWith("ascent.js") || u.pathname.endsWith("ascent.css") || u.pathname.endsWith("saga.js") || u.pathname.endsWith("saga.css") || u.pathname.endsWith("oath.js") || u.pathname.endsWith("oath.css") || u.pathname.endsWith("craft.js") || u.pathname.endsWith("craft.css") || u.pathname.endsWith("realmlight.js"))){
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
