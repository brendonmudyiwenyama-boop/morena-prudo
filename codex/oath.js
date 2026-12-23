/* Oaths: the spine of the Codex. Real goals are sworn as oaths; every creature has one job in whether they get kept.
   Ravens   : bring two errands a day (Huginn from your nearest oath, Muninn from the craft you've neglected).
   Goats    : after four silent days your first deed counts double, as Thor's goats rise from their bones.
   Moon     : judges each week, Sunday to Saturday. Fenrir eats the leaf when you fall short; good weeks mend it.
   Runes    : each struck rune can be cast once. Its aett decides the power.
   Mead     : each time you drink, you may hold one more oath at once.
   A torn leaf can't be bound, so the page only turns when the week is in order.
   Stored in S.ascent: oaths, sworn0, casts, err (today's errands), home (days both errands were run). The rest is derived. */
(function(){
"use strict";
const A = () => window.__cx && window.__cx.api;
const esc = s => String(s==null?"":s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const R = { kept:300, late:120, home:15 };
const SEALC = {verse:"#a5402a", tale:"#74405f", quill:"#8f6a2a", saga:"#34528c", brush:"#3d7355", guild:"#a87420", vow:"#5b3a1e"};
const KINDS = {verse:["poem"], tale:["tale"], quill:["sec","stage"], saga:["novel","lore","rp","ms"], brush:["draw","drawDone"], guild:["hub","cert"]};
const T = () => A().today();
function box(){ const S = A().S(); const a = S.ascent || (S.ascent = {crossed:[],pledges:{}}); a.oaths = a.oaths||[]; a.casts = a.casts||[]; a.home = a.home||{}; return a; }
const long = d => { const D = new Date(d+"T12:00"), n = D.getDate(); return "the "+n+(n%100>10&&n%100<14?"th":["th","st","nd","rd"][n%10]||"th")+" of "+D.toLocaleDateString("en-US",{month:"long"}); };

// ================= what can be sworn: live goals already in the Codex =================
const TYPES = {
 story:{k:"quill", prog:o => { const a = A(), s = a.S().stories.find(x => x.id===o.ref); if(!s) return [0,1]; const st = a.stageOfStory(s), n = s.sections||0; return [st+(st>2?n:Math.min(n,a.secDone(s))), 4+n]; }},
 novel:{k:"saga", prog:o => { const a = A(), N = a.NOVELS[o.ref]; const done = N.ms.filter(m => a.logsOf("ms",m.id).length), last = done.reduce((x,m) => { const d = a.logsOf("ms",m.id)[0].d; return d>x?d:x; }, "");
  const since = a.S().logs.filter(l => (l.k==="novel"||l.k==="lore") && l.ref===o.ref && l.d>=last).length; return [done.length, N.ms.length, since]; }},
 forms:{k:"verse", prog:() => { const f = {}; A().logsOf("poem").forEach(l => l.f && (f[l.f]=1)); return [Object.keys(f).length, A().FORM_ORDER.length]; }},
 path:{k:"brush", prog:o => [A().drawState().mods.filter(m => m.state==="done").length-o.b, o.n]},
 tales:{k:"tale", prog:o => [A().logsOf("tale").length-o.b, o.n]},
 hub:{k:"guild", prog:() => [Math.min(A().hubDone(), A().S().hub.total||1), A().S().hub.total||1]},
 vow:{k:"vow", prog:o => [A().logsOf("vow",o.id).length, o.n]}
};
function options(){
 const a = A(), S = a.S(), t = T(), out = [], fut = (d,n) => d > a.add(t,3) ? d : a.add(t,n), has = (y,r) => box().oaths.some(o => o.y===y && (o.ref||"")===(r||"") && !o.kept && !o.dropped);
 const st = a.activeStory(); if(st && !has("story",st.id)) out.push({y:"story", ref:st.id, t:"finish “"+a.storyName(st,S.stories.indexOf(st))+"”", due:fut(st.due[3],28)});
 [["ITMD","finish the first pass of ITMD"],["TODO","bank fifteen chapters of TODO"]].forEach(([k,w]) => { const o = {y:"novel", ref:k}, p = TYPES.novel.prog(o); if(p[0]<p[1] && !has("novel",k)) out.push(Object.assign(o,{t:w, due:fut(a.NOVELS[k].ms.slice(-1)[0].due,42)})); });
 const f = TYPES.forms.prog(); if(f[0]<f[1] && !has("forms")) out.push({y:"forms", t:"write a poem in all "+f[1]+" forms", due:a.add(t,(f[1]-f[0])*S.poemEvery+7)});
 const dn = a.drawState().mods.filter(m => m.state==="done").length; if(dn<10 && !has("path")) out.push({y:"path", b:dn, n:Math.min(3,10-dn), t:"walk "+Math.min(3,10-dn)+" more steps of the Portrait Path", due:a.add(t,56)});
 const left = S.tales.filter(x => !a.logsOf("tale",x.id).length).length; if(left && !has("tales")) out.push({y:"tales", b:a.logsOf("tale").length, n:Math.min(5,left), t:"read "+Math.min(5,left)+" more tales", due:a.add(t,35)});
 if(S.hub.total>0 && a.hubDone()<S.hub.total && !has("hub")) out.push({y:"hub", t:"complete my HubSpot course", due:fut(S.hub.due,28)});
 return out;
}
const prog = o => { const p = TYPES[o.y].prog(o); return {have:Math.max(0,Math.min(p[0],p[1])), need:p[1], f:Math.max(0,Math.min(1,(p[0]+(p[0]<p[1]?Math.min(.8,(p[2]||0)*.15):0))/p[1])), since:p[2]}; };
const active = () => box().oaths.filter(o => !o.kept && !o.dropped);
const slots = () => Math.min(6, 3 + A().meadDrunk());
function settle(){ let hit = null; box().oaths.forEach(o => { if(o.kept && prog(o).f < 1) delete o.kept; });   // an undone deed undoes the keeping
 active().forEach(o => { if(prog(o).f >= 1){ o.kept = T(); hit = o; } }); if(hit) A().touch(); return hit; }

// ================= the wolf at the page =================
function timeline(){            // every bite and every mending, in order, for the leaf that is open now
 const a = A(), S = a.S(), b = box(), ev = [], t = T(); if(!b.sworn0) return [];
 const cr = b.crossed.length ? b.crossed[b.crossed.length-1].d : "";
 for(let ws = a.add(a.weekStart(b.sworn0),7); a.add(ws,6) < t; ws = a.add(ws,7)){
  const end = a.add(ws,6); if(end < cr || (S.eclipse && S.eclipse[ws])) continue;
  const met = a.seals(ws).filter(x => x.met).length, warded = b.casts.some(c => c.p==="ward" && c.d>=ws && c.d<=end);
  ev.push({d:end, n:met>=6 ? -9 : met>=5 ? -1 : warded ? 0 : met>=3 ? 1 : 2, met, warded}); }
 b.oaths.forEach(o => { const x = o.dropped || (o.due < t && (!o.kept || o.kept > o.due) ? a.add(o.due,1) : ""); if(x && x > cr) ev.push({d:x, n:1, oath:o}); });
 b.casts.forEach(c => { if(c.p==="mend" && c.d >= cr) ev.push({d:c.d, n:-9, cast:c}); });
 return ev.sort((x,y) => x.d < y.d ? -1 : x.d > y.d ? 1 : x.n - y.n < 0 ? 1 : -1);
}
function bites(){ let n = 0; timeline().forEach(e => n = Math.max(0, Math.min(8, n+e.n))); return n; }
function forecast(){ const a = A(), ws = a.weekStart(T()), b = box(); if(!b.sworn0 || ws <= a.weekStart(b.sworn0) || a.S().eclipse[ws]) return null;
 const met = a.seals(ws).filter(x => x.met).length, w = b.casts.some(c => c.p==="ward" && c.d>=ws); return {met, n:met>=6?-9:met>=5?-1:w?0:met>=3?1:2, w}; }
function forecastText(){ const f = forecast(), n = bites(); if(!f) return box().sworn0 ? "Fenrir starts watching on Sunday." : "";
 return f.n<=-9 ? (n?"The leaf will be made whole on Saturday night.":"Nothing for the wolf this week.") : f.n===-1 ? (n?"One bite will be mended on Saturday night.":"Nothing for the wolf this week.") : f.w ? "A ward holds: the wolf can't bite this week." : "If the week ended now, Fenrir would take "+(f.n===2?"two bites":"one bite")+" of the leaf. "+(5-f.met)+" more seal"+(5-f.met===1?" turns":"s turn")+" him away."; }

// ---- the torn edge: a mask over the leaf, with the ragged fibre left behind ----
const SPOT = [["r",.17],["l",.4],["r",.47],["l",.13],["r",.8],["b",.72],["l",.72],["r",.33]];
function tear(el, n){
 el.querySelector(".oa-rag")?.remove(); el.style.maskImage = el.style.webkitMaskImage = ""; if(!n) return;
 const w = el.offsetWidth, h = el.offsetHeight; if(!w) return; const k = Math.min(1.1, w/360);
 const mk = () => { const c = document.createElement("canvas"); c.width = w*2; c.height = h*2; const x = c.getContext("2d"); x.scale(2,2); return [c,x]; };
 const shape = (x, i, g) => { const [s,t] = SPOT[i], rnd = j => { const v = Math.sin((i+1)*91.7+j*37.3)*43758.5; return v-Math.floor(v); };
  const cx = s==="l"?-6:s==="r"?w+6:w*t, cy = s==="b"?h+6:h*t, base = s==="l"?0:s==="r"?Math.PI:-Math.PI/2, D = (36+rnd(1)*12)*k; x.beginPath();
  // a jaw: five tooth scallops along an arc, each with a torn, uneven rim
  const pts = []; for(let j=0;j<=60;j++){ const u = j/60, ang = base - 1.45 + 2.9*u, tooth = Math.abs(Math.sin(u*Math.PI*5)), r = D*(.86+.2*tooth) + (rnd(j+5)-.5)*3.4*k + g; pts.push([cx+Math.cos(ang)*r*(s==="b"?1.35:1), cy+Math.sin(ang)*r*(s==="b"?1:1.35)]); }
  const back = s==="l"?[[-60,pts[60][1]],[-60,pts[0][1]]]:s==="r"?[[w+60,pts[60][1]],[w+60,pts[0][1]]]:[[pts[60][0],h+60],[pts[0][0],h+60]];
  pts.concat(back).forEach((p,j) => j?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); };
 const [m,mx] = mk(); mx.fillStyle = "#000"; mx.fillRect(0,0,w,h); mx.globalCompositeOperation = "destination-out"; for(let i=0;i<n;i++) shape(mx,i,0);
 const [r,rx] = mk(); rx.filter = "blur(2px)"; rx.fillStyle = "rgba(74,38,12,.75)"; for(let i=0;i<n;i++) shape(rx,i,5); rx.filter = "none"; rx.fillStyle = "#f7ebcb"; for(let i=0;i<n;i++) shape(rx,i,2.6);
 r.className = "oa-rag"; r.style.cssText = "position:absolute;left:0;top:0;width:"+w+"px;height:"+h+"px;pointer-events:none;z-index:2"; el.appendChild(r);
 const u = "url("+m.toDataURL()+")"; el.style.webkitMaskImage = u; el.style.maskImage = u; el.style.webkitMaskSize = el.style.maskSize = "100% 100%";
}

// ================= renown the oaths add (read by ascent.js) =================
function bonus(){
 const a = A(), L = a.S().logs, b = box(); let oaths = 0, twice = 0, goats = 0;
 b.oaths.forEach(o => { if(o.kept) oaths += o.kept <= o.due ? R.kept : R.late; });
 b.casts.forEach(c => { if(c.p==="twice" && L[c.n]) twice += a.inkOf(L[c.n]); });
 L.forEach((l,i) => { if(risen(L,i)) goats += a.inkOf(l); });
 return {oaths, twice, goats, home:Object.keys(b.home).length*R.home};
}
function risen(L, i){ if(!i || !box().sworn0 || L[i].d < box().sworn0) return false; const prev = L.slice(0,i).reduce((m,l) => l.d>m?l.d:m, ""); return prev && A().diff(prev, L[i].d) >= 5; }

// ================= the ravens' errands =================
function errands(){
 const a = A(), b = box(), t = T(); if(b.err && b.err.d===t) return b.err;
 const due = a.dueItems(), ws = a.weekStart(t), ss = a.seals(ws), L = a.S().logs;
 const step = (k,ref) => { const it = due.find(x => x.k===k && (!ref || x.t.indexOf(ref)===0)) || due.find(x => x.k===k); return it ? it.t.replace(/^Poem due.*$/,"Write a poem") : null; };
 let h = null; const os = active().slice().sort((x,y) => { const s = o => a.diff(t,o.due)/Math.max(.05,1-prog(o).f); return s(x)-s(y); });
 if(os.length){ const o = os[0], k = TYPES[o.y].k; h = {k, ref:o.ref||"", o:o.id, t:k==="vow" ? cap(o.t) : (step(k, o.y==="novel"?o.ref:"") || cap(o.t)), s:"for your oath, due "+a.fmt(o.due)}; if(o.y==="novel"){ h.s = "Toward: "+h.t.replace(/^\w+: /,"")+". Oath due "+a.fmt(o.due); h.t = "Work on "+o.ref; } }
 else if(due.length){ h = {k:due[0].k, ref:(due[0].t.match(/^(ITMD|TODO)/)||[""])[0], t:due[0].t.replace(/^Poem due.*$/,"Write a poem"), s:due[0].days<0?"overdue":"the nearest deadline"}; }
 const last = k => L.reduce((m,l) => KINDS[k].includes(l.k)&&l.d>m?l.d:m, ""), open = ss.filter(x => !x.met && (!h || x.k!==h.k)).sort((x,y) => last(x.k)<last(y.k)?-1:1)[0];
 let m = null; if(open){ const ld = last(open.k), n = ld ? a.diff(ld,t) : 0; m = {k:open.k, ref:"", t:step(open.k) || ({guild:"Do a HubSpot module",tale:"Read a tale",verse:"Write a poem",quill:"Work on a story",saga:"Work on a novel",brush:"Sit and draw"})[open.k], s:ld ? (n<1?"last touched today":n===1?"untouched since yesterday":"untouched for "+n+" days") : "not yet begun"}; }
 b.err = {d:t, h, m}; a.touch(); return b.err;
}
const cap = s => s[0].toUpperCase()+s.slice(1);
const ran = e => !e ? true : e.k==="vow" ? A().logsOf("vow",e.o).some(l => l.d===T()) : A().S().logs.some(l => l.d===T() && KINDS[e.k].includes(l.k));
function doBtn(e){ return e.k==="vow" ? 'data-vow="'+esc(e.o)+'"' : e.k==="saga" && e.ref ? 'data-pick="novel" data-n="'+e.ref+'"' : 'data-ink="'+({verse:"poem",tale:"tale",quill:"sec",saga:"novel",brush:"draw",guild:"hub"})[e.k]+'"'; }
function errandsHTML(){
 const e = errands(), row = (w,n,j,x) => x ? '<div class="oa-er'+(ran(x)?" done":"")+'" style="--c:'+SEALC[x.k]+'"><img src="art/rv3/'+w+'_head.webp" alt=""><div><span>'+n+'</span><b>'+esc(x.t)+'</b><em>'+esc(j+x.s)+'</em></div>'+(ran(x)?'<i class="oa-tick" aria-label="Done">✓</i>':'<button class="btn sm" '+doBtn(x)+'>Did it</button>')+'</div>' : '<div class="oa-er done"><img src="art/rv3/'+w+'_head.webp" alt=""><div><span>'+n+'</span><b>Nothing left to fetch</b><em>every seal is broken this week</em></div></div>';
 const both = ran(e.h) && ran(e.m);
 return '<div class="oa-errs">'+row("h","Huginn","",e.h)+row("m","Muninn","",e.m)+(both?'<p class="oa-home">Both ravens are home. +'+R.home+' renown.</p>':'')+'</div>';
}

// ================= oaths on the Desk =================
function sealHTML(o, sm){ return '<span class="oa-wax'+(sm?" sm":"")+'" style="--w:url(art/cast/w_'+TYPES[o.y].k+'.webp)" aria-hidden="true"></span>'; }
function rowHTML(o){ const a = A(), p = prog(o), d = a.diff(T(),o.due); return '<button class="oa-row" data-oath="'+o.id+'" style="--c:'+SEALC[TYPES[o.y].k]+';--f:'+p.f.toFixed(3)+'">'+sealHTML(o)+'<div><b>'+esc(cap(o.t))+'</b><i></i><span>'+p.have+' of '+p.need+(p.since!=null?' milestones'+(p.since?', '+p.since+(p.since===1?' session':' sessions')+' toward the next':''):'')+'</span></div><em class="'+(d<0?"late":"")+'">'+(d<0?"broken":d===0?"today":d+(d===1?" day":" days"))+'</em></button>'; }
function oathsHTML(){
 const a = A(), act = active(), kept = box().oaths.filter(o => o.kept).length, free = slots()-act.length, yule = /-(12-(1[5-9]|2\d|3[01])|01-0[0-6])$/.test(T());
 if(!act.length && !kept) return '<div class="folio oa-first"><div class="sg-leaf oa-paper"><div class="sg-in"><p>'+(yule?"It is Yule, when oaths are sworn for the year to come.":"Nothing is sworn yet.")+' Lay a hand on the page, name what you mean to finish, and the Codex will hold you to it.</p></div></div><button class="btn sg-bind" data-swear>Swear your first oath</button></div>';
 return '<div class="folio oa-card"><div class="row between"><div><div class="eyebrow">What you have sworn</div><div class="h3">'+(act.length?act.length+(act.length===1?" oath":" oaths")+" open":"All oaths kept")+(kept?", "+kept+" kept":"")+'</div></div>'+(free>0?'<button class="btn ghost sm pillbtn" data-swear>Swear another</button>':'')+'</div>'+
  act.map(rowHTML).join("")+
  (kept?'<div class="oa-kept">'+box().oaths.filter(o => o.kept).map(o => '<button data-oath="'+o.id+'" aria-label="Kept: '+esc(o.t)+'">'+sealHTML(o,1)+'</button>').join("")+'<span>kept</span></div>':'')+
  (free<=0?'<p class="muted oa-full">You can hold '+slots()+' oaths at once. Drink the mead to hold one more.</p>':'')+'</div>';
}
// ---- the swearing: choose, set the day, then hold a hand to the page ----
function sheet(html){ const ov = document.createElement("div"); ov.className = "sg-ov read oa-ov"; ov.innerHTML = '<div class="sg-scroll">'+html+'</div>'; document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add("on")); const close = () => { ov.classList.remove("on"); setTimeout(() => ov.remove(),350); }; ov.addEventListener("click", e => { if(e.target===ov||e.target.closest(".sg-x")||e.target.classList.contains("sg-scroll")) close(); }); return {ov, close}; }
function swear(want){
 const a = A(), t = T(), op = options(); let sel = op[0] ? 0 : -1; if(want){ const i = op.findIndex(o => want.split(" ").includes(o.y)); sel = i; }
 const {ov, close} = sheet('<div class="sg-leaf oa-paper"><div class="sg-in"><div class="oa-h">Swear an oath</div><div class="oa-ops">'+op.map((o,i) => '<button class="oa-op" data-i="'+i+'">'+sealHTML(o,1)+'<span>'+esc(cap(o.t))+'</span></button>').join("")+'<button class="oa-op" data-i="-1">'+sealHTML({y:"vow"},1)+'<span>Something of my own</span></button></div>'+
  '<div class="oa-own"><label>I swear to<input id="oaT" maxlength="70" placeholder="write three chapters of BINAUI"></label><label>Counted in how many steps?<input id="oaN" type="number" inputmode="numeric" min="1" max="60" value="3"></label></div><label class="oa-by">By<input id="oaD" type="date" min="'+a.add(t,1)+'"></label>'+
  '<p class="oa-say" id="oaSay"></p><button class="oa-hold" id="oaHold"><i></i><span>Hold to swear</span></button><p class="oa-fine">Keep it by the day and it is worth '+R.kept+' renown. Break it, or let it go, and Fenrir takes a bite of your page.</p></div></div><button class="btn sg-x">Not today</button>');
 const $ = q => ov.querySelector(q), own = () => sel<0, cur = () => own() ? {y:"vow", t:$("#oaT").value.trim().replace(/^to /i,"").replace(/[.\s]+$/,""), n:Math.max(1,Math.min(60,parseInt($("#oaN").value,10)||1))} : Object.assign({},op[sel]);
 const say = () => { const o = cur(), d = $("#oaD").value, ok = o.t && d > t; $("#oaSay").innerHTML = o.t ? 'On <i>'+long(t)+'</i>, Shade laid a hand on the page and swore to '+esc(o.t)+(d?' by <i>'+long(d)+'</i>':'')+'.' : 'Name the thing, and it will be written here.'; $("#oaHold").disabled = !ok; };
 const pick = i => { sel = i; ov.querySelectorAll(".oa-op").forEach(b => b.classList.toggle("on", +b.dataset.i===i)); $(".oa-own").hidden = !own(); $("#oaD").value = own() ? a.add(t,28) : op[i].due; say(); };
 ov.addEventListener("click", e => { const b = e.target.closest(".oa-op"); if(b) pick(+b.dataset.i); }); ["oaT","oaN","oaD"].forEach(i => $("#"+i).addEventListener("input", say)); pick(sel);
 const H = $("#oaHold"); let tm = 0; const stop = () => { clearTimeout(tm); H.classList.remove("in"); };
 const start = e => { if(H.disabled || H.classList.contains("in") || H.classList.contains("done")) return; if(e.type==="keydown" && !(e.key===" "||e.key==="Enter")) return; e.preventDefault(); H.classList.add("in"); tm = setTimeout(() => {
   const o = Object.assign(cur(), {id:"o"+Date.now().toString(36), d:t, due:$("#oaD").value}), b = box(); b.oaths.push(o); if(!b.sworn0) b.sworn0 = t; delete b.err; a.touch(); H.classList.add("done");
   $(".oa-paper .sg-in").insertAdjacentHTML("beforeend", '<div class="oa-stamp">'+sealHTML(o)+'</div>'); if(navigator.vibrate) try{ navigator.vibrate(40); }catch(x){}
   setTimeout(() => { close(); a.render(); }, 1500); }, 1400); };
 H.addEventListener("pointerdown", start); H.addEventListener("keydown", start); ["pointerup","pointerleave","pointercancel","keyup","blur"].forEach(n => H.addEventListener(n, () => { if(!H.classList.contains("done")) stop(); })); H.addEventListener("contextmenu", e => e.preventDefault());
}
function openOath(id){
 const a = A(), o = box().oaths.find(x => x.id===id); if(!o) return; const p = prog(o), d = a.diff(T(),o.due), wk = Math.max(1,d/7), k = TYPES[o.y].k;
 const {ov, close} = sheet('<div class="sg-leaf oa-paper"><div class="sg-in"><p class="oa-say">On <i>'+long(o.d)+'</i>, Shade laid a hand on the page and swore to '+esc(o.t)+' by <i>'+long(o.due)+'</i>.</p><div class="oa-stamp still">'+sealHTML(o)+'</div><p class="oa-fine">'+(o.kept?'Kept on '+long(o.kept)+'. ':p.have+' of '+p.need+' done. ')+(o.kept?"":d<0?"The day has passed. Keep it anyway and it is still worth "+R.late+" renown.":(p.need-p.have)+" to go, about "+Math.max(1,Math.ceil((p.need-p.have)/wk))+" a week.")+'</p></div></div>'+
  (k==="vow"&&!o.kept?'<button class="btn sg-bind" data-vow="'+o.id+'">Did one</button>':'')+'<div class="oa-end"><button class="btn sg-x">Close</button>'+(o.kept?'':'<button class="btn ghost oa-let">Let this oath go</button>')+'</div>');
 const L = ov.querySelector(".oa-let"); if(L) L.addEventListener("click", () => { if(!L.dataset.sure){ L.dataset.sure = 1; L.textContent = "Sure? The wolf takes a bite"; return; } o.dropped = T(); delete box().err; a.touch(); close(); a.render(); });
 ov.querySelector("[data-vow]")?.addEventListener("click", close);
}

// ================= casting runes =================
const POWER = [["twice","Your next deed counts twice","Freyr gives wealth"],["ward","The wolf can't bite this week","Hail keeps him off"],["mend","Every bite in this leaf is mended","Týr binds what is broken"]];
const castOf = i => box().casts.find(c => c.r===i);
function runeActs(x){ if(!x.ok) return ""; const c = castOf(x.i), p = POWER[Math.floor(x.i/8)]; if(c) return '<br><span class="oa-spent">Cast on '+long(c.d)+'.</span>';
 const why = p[0]==="mend" && !bites() ? "The leaf is whole, so save it." : p[0]==="ward" && forecast()==null ? "The wolf isn't watching this week, so save it." : p[0]==="ward" && forecast().w ? "A ward already holds this week." : p[0]==="twice" && box().casts.some(c => c.p==="twice" && c.n>=A().S().logs.length) ? "Your next deed already counts twice." : "";
 return '<div class="oa-cast"><span>'+p[2]+'. Cast once: '+p[1].toLowerCase()+'.</span>'+(why?'<em>'+why+'</em>':'<button class="btn sm" data-cast="'+x.i+'">Cast it</button>')+'</div>'; }
function cast(i){ const p = POWER[Math.floor(i/8)]; if(castOf(i)) return; box().casts.push({r:i, p:p[0], d:T(), n:A().S().logs.length}); A().touch(); A().toast(p[1],"big"); A().render(); }

// ---- the wolf's own card, at the top of the season ----
function wolfHTML(){ const n = bites(), f = forecastText(); if(!box().sworn0) return ""; const e = timeline().slice(-3).reverse().filter(x => x.n!==0);
 return '<div class="folio"><div class="eyebrow">The wolf at the page</div><div class="h3">'+(n?"Fenrir has torn this leaf in "+n+(n===1?" place":" places"):"The leaf is whole")+'</div><p class="muted">'+esc(f)+'</p>'+
  (e.length?'<ul class="oa-log">'+e.map(x => '<li><span>'+A().fmt(x.d)+'</span>'+(x.oath?"An oath was "+(x.oath.dropped?"let go":"broken")+": one bite":x.cast?"A rune mended the leaf":x.n<=-9?"A full moon made the leaf whole":x.n<0?"Five seals mended one bite":x.met+" of 6 seals: "+(x.n===2?"two bites":"one bite"))+'</li>').join("")+'</ul>':'')+'</div>'; }

// ---- after a deed: what else happened (shown in the inking) ----
function after(l){
 const a = A(), L = a.S().logs, i = L.indexOf(l), b = box(), out = {}; 
 if(b.err && b.err.d===T() && ran(b.err.h) && ran(b.err.m) && !b.home[T()] && l.d===T()){ b.home[T()] = 1; a.touch(); out.home = true; }
 if(risen(L,i)) out.goats = true; if(b.casts.some(c => c.p==="twice" && c.n===i)) out.twice = true;
 const p = active().map(o => ({o, p:prog(o)})).find(x => TYPES[x.o.y].k===(l.k==="vow"?"vow":Object.keys(KINDS).find(k => KINDS[k].includes(l.k))) && (l.k!=="vow"||x.o.id===l.ref) && (x.o.y!=="novel"||x.o.ref===l.ref||l.k==="ms"));
 out.kept = settle(); out.oath = out.kept ? null : p; return out;
}
document.addEventListener("click", e => {
 const t = e.target; const sw = t.closest("[data-swear]"); if(sw) return swear(sw.dataset.swear); const o = t.closest("[data-oath]"); if(o) return openOath(o.dataset.oath);
 const c = t.closest("[data-cast]"); if(c) return cast(+c.dataset.cast); const v = t.closest("[data-vow]"); if(v) A().log("vow",{ref:v.dataset.vow});
});
window.Oath = {rowHTML, errandsHTML, oathsHTML, bites, tear, bonus, after, runeActs, castOf, wolfHTML, forecastText, sealHTML, active, prog, nameOf:id => { const o = box().oaths.find(x => x.id===id); return o ? o.t : "an oath"; }};
})();
