/* Arjuun nudges: push notifications, the accountability pulse, and the weekly-stakes settings.
   The app saves a small "pulse" (today's XP, streak, seals) to your Supabase project. A scheduled
   function reads it and decides whether Skullius or the ravens should speak up. Same file in both apps. */
(function(){
"use strict";
const CFG = window.ARJUUN_CFG || {}, P = CFG.prefix;
const SKEY = "nudge/settings";
const DEF = {tone:"firm", off:false, tz:"America/New_York", name:"Prudes",
 times:{morning:"08:30", midday:"13:00", evening:"19:30", last:"22:00", codex:"20:45", weekly:"09:00"},
 partners:[], copyMe:true, threshold:2, forfeit:"", alarm:true};
const cl = () => window.__azClient || null;
async function session(){ const c = cl(); if(!c) return null; try{ const r = await c.auth.getSession(); return r.data && r.data.session; }catch(e){ return null; } }
const standalone = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const pushOK = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const appName = P === "al" ? "Ascension Log" : "Arjuun Codex";

// ---------- the pulse ----------
let pending = null, lastSent = "", pt = null;
window.arjuunPulse = function(obj){ pending = obj; window.__azPulse = obj; clearTimeout(pt); pt = setTimeout(sendPulse, 1500); };
async function sendPulse(){
 const c = cl(); if(!c || !pending) return; const s = await session(); if(!s) return;
 const body = JSON.stringify(pending); if(body === lastSent) return;
 const v = Object.assign({}, pending, {at:new Date().toISOString()});
 const r = await c.from("kv").upsert({k:P+"/pulse", v, updated_at:new Date().toISOString()});
 if(!r.error) lastSent = body;
}
document.addEventListener("visibilitychange", () => { if(document.visibilityState === "hidden" && pending){ clearTimeout(pt); sendPulse(); } });

// ---------- settings (one copy shared by both apps) ----------
function merge(a, b){ const o = JSON.parse(JSON.stringify(a)); if(b && typeof b === "object") for(const k in b){ if(b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && o[k] && typeof o[k] === "object") Object.assign(o[k], b[k]); else o[k] = b[k]; } return o; }
async function loadSettings(){ const r = await cl().from("kv").select("v").eq("k", SKEY).maybeSingle(); return merge(DEF, r.data && r.data.v); }
async function saveSettings(v){ const r = await cl().from("kv").upsert({k:SKEY, v, updated_at:new Date().toISOString()}); if(r.error) throw new Error(r.error.message); }

// ---------- push subscription ----------
function u8(b64){ const p = "=".repeat((4 - b64.length % 4) % 4); const s = atob((b64 + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(s, c => c.charCodeAt(0)); }
async function currentSub(){ if(!pushOK()) return null; try{ const reg = await navigator.serviceWorker.getRegistration(); return reg ? await reg.pushManager.getSubscription() : null; }catch(e){ return null; } }
async function storeSub(sub){ const r = await cl().from("push_subs").upsert({endpoint:sub.endpoint, app:P, sub:sub.toJSON(), ua:navigator.userAgent.slice(0,180)}, {onConflict:"endpoint"}); if(r.error) throw new Error(r.error.message); }
async function subscribe(){
 // iOS only shows the permission prompt if this runs straight from a tap, so ask before anything else is awaited
 const perm = await Notification.requestPermission();
 if(perm !== "granted") throw new Error(perm === "denied" ? "Notifications are blocked. Turn them on in iPhone Settings › Notifications › "+appName+"." : "Permission wasn't granted.");
 if(!CFG.vapid) throw new Error("The push key is missing from config.js.");
 const reg = await navigator.serviceWorker.ready;
 let sub = await reg.pushManager.getSubscription();
 if(!sub) sub = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:u8(CFG.vapid)});
 await storeSub(sub);
}
async function unsubscribe(){ const sub = await currentSub(); if(!sub) return; await cl().from("push_subs").delete().eq("endpoint", sub.endpoint); try{ await sub.unsubscribe(); }catch(e){} }
async function callFn(body){
 const s = await session(); if(!s) throw new Error("Sign in to sync first.");
 const r = await fetch(CFG.url+"/functions/v1/nudge", {method:"POST", headers:{"content-type":"application/json", Authorization:"Bearer "+s.access_token, apikey:CFG.key}, body:JSON.stringify(body)});
 const j = await r.json().catch(() => ({}));
 if(!r.ok) throw new Error(j.error || (r.status === 404 ? "The nudge function isn't deployed yet." : "Server said "+r.status));
 return j;
}

// ---------- UI ----------
const css = `.nz-in{max-height:88vh;overflow:auto}.nz-in label{display:block;font-size:13px;font-weight:700;margin:12px 0 4px;opacity:.85}
.nz-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}.nz-grid label{margin-top:6px}
.nz-in select{width:100%;box-sizing:border-box;font:inherit;padding:10px 12px;border-radius:10px;border:1px solid #9aa59c66;background:transparent;color:inherit}
.nz-chk{display:flex!important;gap:10px;align-items:center;font-weight:600!important}.nz-chk input{width:auto!important}
.nz-st{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:#9aa59c22;margin:6px 0 2px}
.nz-st button{font:700 14px system-ui;padding:9px 14px;border-radius:999px;border:none;cursor:pointer}
.nz-h{font:700 15px Georgia,serif;margin:18px 0 0;padding-top:12px;border-top:1px solid #9aa59c44}
.nz-t{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:101;background:#13201d;color:#eaf5ef;padding:9px 14px;border-radius:12px;font:600 14px system-ui;box-shadow:0 6px 20px rgba(0,0,0,.35);max-width:90vw}`;
let styled = false;
function style(){ if(styled) return; styled = true; const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); }
function toast(m){ style(); const t = document.createElement("div"); t.className = "nz-t"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
function sheet(html){ style(); const w = document.createElement("div"); w.className = "az-sheet"; w.innerHTML = '<div class="az-in nz-in">'+html+'</div>'; document.body.appendChild(w); w.addEventListener("click", e => { if(e.target === w) w.remove(); }); return w; }

const TIMES = [["morning","Morning check"],["midday","Midday (if 0 XP)"],["evening","Evening (streak at risk)"],["last","Last call"],["codex","Codex check"],["weekly","Sunday report"]];
window.arjuunNudgeSheet = async function(){
 const c = cl(), s = await session();
 if(!c || !s){ const w = sheet('<h3>Nudges &amp; stakes</h3><p>Sign in to sync first. Nudges read your synced progress.</p><div class="az-row"><button class="az-go" id="nzX">OK</button></div>'); w.querySelector("#nzX").onclick = () => w.remove();
 w.querySelector("#nzCopy2").onclick = async () => { try{ await navigator.clipboard.writeText(link()); err("Link copied. Paste it into the Shortcut's “Get Contents of URL” step."); }catch(e){ const i = w.querySelector("#nzLink"); i.select(); err("Press and hold the link to copy it."); } };
 w.querySelector("#nzNewKey").onclick = async () => { st.statusKey = freshKey(); try{ await saveSettings(st); w.querySelector("#nzLink").value = link(); err("New link made. The old one stops working, so update your Shortcut."); }catch(e){ err(e.message || String(e)); } }; return; }
 let st; try{ st = await loadSettings(); }catch(e){ st = merge(DEF, null); }
 const freshKey = () => { const b = new Uint8Array(18); crypto.getRandomValues(b); return Array.from(b, x => x.toString(16).padStart(2,"0")).join(""); };
 if(!st.statusKey){ st.statusKey = freshKey(); saveSettings(st).catch(() => {}); }
 const link = () => CFG.url+"/functions/v1/nudge?key="+st.statusKey;
 const sub = await currentSub(), on = !!sub && Notification.permission === "granted";
 const pushLine = !pushOK() ? (iOS && !standalone() ? "Open this app from its home-screen icon to turn these on." : "This browser can't receive push notifications.")
  : iOS && !standalone() ? "Open this app from its home-screen icon to turn these on." : on ? "On for this device" : "Off on this device";
 const canToggle = pushOK() && (!iOS || standalone());
 const w = sheet('<h3>Nudges &amp; stakes</h3><p>'+(P==="al"?"Skullius":"Huginn &amp; Muninn")+' only speak up when the Log shows you haven\'t done the thing. Settings are shared by both apps; turn notifications on in each one.</p>'+
  '<div class="nz-st"><span id="nzState">'+esc(pushLine)+'</span>'+(canToggle?'<button class="'+(on?"az-no":"az-go")+'" id="nzPush">'+(on?"Turn off":"Turn on")+'</button>':'')+'</div>'+
  '<label>How harsh?</label><select id="nzTone">'+[["gentle","Gentle: a reminder"],["firm","Firm: straight talk"],["savage","Savage: Skullius is disappointed"]].map(o=>'<option value="'+o[0]+'"'+(st.tone===o[0]?" selected":"")+'>'+o[1]+'</option>').join("")+'</select>'+
  '<div class="nz-grid">'+TIMES.map(t=>'<div><label>'+t[1]+'</label><input type="time" data-t="'+t[0]+'" value="'+esc(st.times[t[0]])+'"></div>').join("")+'</div>'+
  '<label class="nz-chk"><input type="checkbox" id="nzOff"'+(st.off?" checked":"")+'> Pause all nudges (the Sunday report still goes out)</label>'+
  '<div class="nz-h">Real stakes</div>'+
  '<label>Accountability partner email(s)</label><input type="text" id="nzPartners" inputmode="email" placeholder="friend@example.com, sister@example.com" value="'+esc((st.partners||[]).join(", "))+'">'+
  '<label>Forfeit if you miss too many days</label><input type="text" id="nzForfeit" placeholder="e.g. I buy Paula dinner" value="'+esc(st.forfeit)+'">'+
  '<label>Missed days that trigger the forfeit (per week)</label><input type="number" id="nzThr" min="1" max="7" value="'+esc(st.threshold)+'">'+
  '<label class="nz-chk"><input type="checkbox" id="nzAlarm"'+(st.alarm?" checked":"")+'> Email my partner if I go quiet 2 days in a row</label>'+
  '<label class="nz-chk"><input type="checkbox" id="nzCopy"'+(st.copyMe?" checked":"")+'> Send me a copy of the weekly report</label>'+
  '<div class="nz-h">iPhone Shortcuts</div>'+
  '<label>Your private status link (the Shortcuts read this)</label><input type="text" id="nzLink" readonly value="'+esc(link())+'">'+
  '<div class="az-row"><button class="az-no" id="nzNewKey">New link</button><button class="az-no" id="nzCopy2">Copy link</button></div>'+
  '<div class="az-err" id="nzErr"></div>'+
  '<div class="az-row"><button class="az-no" id="nzTest">Test nudge</button><button class="az-no" id="nzPrev">Preview report</button></div>'+
  '<div class="az-row"><button class="az-no" id="nzX">Close</button><button class="az-go" id="nzSave">Save</button></div>');
 const err = m => { w.querySelector("#nzErr").textContent = m || ""; };
 const read = () => {
  const v = merge(st, null);
  v.tone = w.querySelector("#nzTone").value; v.off = w.querySelector("#nzOff").checked;
  w.querySelectorAll("[data-t]").forEach(i => { if(i.value) v.times[i.dataset.t] = i.value; });
  v.partners = w.querySelector("#nzPartners").value.split(/[,;\s]+/).map(x => x.trim()).filter(Boolean);
  const bad = v.partners.find(x => !/^\S+@\S+\.\S+$/.test(x)); if(bad) throw new Error("“"+bad+"” isn't a valid email.");
  v.forfeit = w.querySelector("#nzForfeit").value.trim().slice(0,200);
  v.threshold = Math.max(1, Math.min(7, parseInt(w.querySelector("#nzThr").value, 10) || 2));
  v.alarm = w.querySelector("#nzAlarm").checked; v.copyMe = w.querySelector("#nzCopy").checked;
  try{ v.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || v.tz; }catch(e){}
  return v;
 };
 const pb = w.querySelector("#nzPush");
 if(pb) pb.onclick = async () => {
  const turningOn = pb.textContent === "Turn on"; err(turningOn ? "Asking for permission…" : "Turning off…");
  try{ if(turningOn) await subscribe(); else await unsubscribe();
   pb.textContent = turningOn ? "Turn off" : "Turn on"; pb.className = turningOn ? "az-no" : "az-go";
   w.querySelector("#nzState").textContent = turningOn ? "On for this device" : "Off on this device"; err(turningOn ? "Done. Tap Test nudge to check it." : "");
  }catch(e){ err(e.message || String(e)); }
 };
 w.querySelector("#nzX").onclick = () => w.remove();
 w.querySelector("#nzSave").onclick = async () => { try{ const v = read(); err("Saving…"); await saveSettings(v); st = v; w.remove(); toast("Saved. "+(v.partners.length ? "Your partner gets the report on Sunday." : "Add a partner to put something on the line.")); }catch(e){ err(e.message || String(e)); } };
 w.querySelector("#nzTest").onclick = async () => { try{ await saveSettings(st = read()); err("Sending…"); const r = await callFn({action:"test", app:P}); err(r.sent ? "Sent. It should arrive in a few seconds." : "Nothing to send to: turn notifications on above first."); }catch(e){ err(e.message || String(e)); } };
 w.querySelector("#nzPrev").onclick = async () => { try{ await saveSettings(st = read()); err("Sending the preview to your own email…"); const r = await callFn({action:"weekly-preview"}); err(r.skipped ? "Email isn't set up on the server yet (RESEND_API_KEY)." : r.ok ? "Preview sent to "+(r.to||[]).join(", ")+"." : "Email failed: "+(r.body || r.status)); }catch(e){ err(e.message || String(e)); } };
};

// ---------- on start: keep the subscription fresh, and offer nudges once ----------
async function init(){
 if(pending) sendPulse();
 const s = await session(); if(!s || !pushOK()) return;
 if(Notification.permission === "granted"){ const sub = await currentSub(); if(sub) storeSub(sub).catch(() => {}); return; }
 if(Notification.permission !== "default" || (iOS && !standalone())) return;
 try{ if(localStorage.getItem("az-nudge-intro-"+P)) return; localStorage.setItem("az-nudge-intro-"+P, "1"); }catch(e){ return; }
 setTimeout(() => {
  const w = sheet('<h3>'+(P==="al"?"Skullius wants to keep watch":"The ravens want to keep watch")+'</h3><p>Turn on notifications and '+(P==="al"?"he'll":"they'll")+' nudge you only when the '+(P==="al"?"Log":"Codex")+' shows you\'ve slipped. You can set times, harshness and real stakes from the ☁ button.</p><div class="az-err" id="nzErr"></div><div class="az-row"><button class="az-no" id="nzLater">Not now</button><button class="az-go" id="nzOn">Turn on</button></div>');
  w.querySelector("#nzLater").onclick = () => w.remove();
  w.querySelector("#nzOn").onclick = async () => { try{ await subscribe(); w.remove(); toast("Notifications on. Set times and stakes from ☁ › Nudges & stakes."); }catch(e){ w.querySelector("#nzErr").textContent = e.message || String(e); } };
 }, 5000);
}
if(window.__azReady) init(); else window.addEventListener("az-ready", init, {once:true});
})();
