/* The Great Ascent: one climb across the whole Codex.
   Day: Bifröst (drop 2) · Week: the moon and its six seals · Season: Fenrir and Gleipnir · Year: Yggdrasil's ten realms.
   Everything here is derived from the Codex's own logs. The only things stored are gates you've chosen to cross
   and the pledge you make to Týr each season (S.ascent). Reads the Codex through window.__cx.api. */
(function(){
"use strict";
const A = () => window.__cx && window.__cx.api;
const esc = s => String(s==null?"":s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

// ---------------- the ten realms ----------------
const REALMS = [
 {k:"niflheim", n:"Niflheim", d:"the mist and the first frost", at:0, art:"niflheim"},
 {k:"helheim", n:"Helheim", d:"Hel's hall, the river Gjöll and its gold-roofed bridge", at:700, art:"helheim",
  trial:{t:"Earn a moonstone", ok:a => a.moonstones() >= 1}},
 {k:"svartalfheim", n:"Svartalfheim", d:"the dwarves' forge under the mountain", at:1800, art:"svartalfheim",
  trial:{t:"Forge 3 runes and finish a drawing", ok:a => runesForged() >= 3 && a.logsOf("drawDone").length >= 1, wait:"The Rune Forge opens Dec 19"}},
 {k:"midgard", n:"Midgard", d:"the world of people, under the bridge's foot", at:3500,
  trial:{t:"Take a story from Seed to Done", ok:a => a.S().stories.some(s => a.stageOfStory(s) >= 4)}},
 {k:"jotunheim", n:"Jötunheim", d:"the giants' mountains, where Suttungr hid the mead", at:5500,
  trial:{t:"Drink the Mead of Poetry", ok:a => a.meadDrunk() >= 1}},
 {k:"vanaheim", n:"Vanaheim", d:"the Vanir's fields of late-summer gold", at:8000,
  trial:{t:"Verse and Brush at 480 ink each", ok:a => { const d = a.discInk(); return d.verse >= 480 && d.studio >= 480; }}},
 {k:"muspelheim", n:"Muspelheim", d:"the fire realm, where Surtr waits", at:11000,
  trial:{t:"Bind Fenrir in one season", ok:() => seasonsBound() >= 1}},
 {k:"alfheim", n:"Alfheim", d:"the light-elves' shining wood", at:14500,
  trial:{t:"All five Masteries at 900 ink", ok:a => Object.values(a.discInk()).every(x => x >= 900)}},
 {k:"asgard", n:"Asgard", d:"Valhalla's roof of shields", at:18500,
  trial:{t:"Bind Fenrir in two seasons", ok:() => seasonsBound() >= 2}},
 {k:"hlidskjalf", n:"Hliðskjálf", d:"Odin's high seat, where all nine realms are seen", at:23000,
  trial:{t:"Forge all 24 runes", ok:() => runesForged() >= 24}}
];
const ART = {niflheim:"art/realms/niflheim.webp", helheim:"art/realms/helheim.webp", svartalfheim:"art/realms/svartalfheim.webp"};
const FALLBACK = "art/sky.webp";
function runesForged(){ return 0; }   // the Rune Forge arrives in drop 2

// ---------------- the season: Fenrir and Gleipnir ----------------
const SEASON0 = "2026-12-06", SEASON_DAYS = 91;   // 13 weeks, Sunday to Saturday
const STRANDS = {verse:"The spittle of a bird", tale:"The breath of a fish", quill:"The sound of a cat's footfall",
 saga:"The roots of a mountain", brush:"The beard of a woman", guild:"The sinews of a bear"};
const FORMS = [
 {k:"whelp", n:"Whelp", size:18, d:"round, fluffy, bright-eyed"},
 {k:"cub", n:"Cub", size:26, d:"gangly, paws and ears too big, first grey streaks"},
 {k:"yearling", n:"Yearling", size:38, d:"lean and rangy, amber eyes starting to glow"},
 {k:"ironwood", n:"Ironwood Wolf", size:60, d:"scarred, too big for the branch"},
 {k:"dread", n:"Dread-Wolf", size:120, d:"only his head shows behind the tree"},
 {k:"ragnarok", n:"Ragnarök Wolf", size:100, d:"jaws from sky to earth"}
];
const FORM_ART = {whelp:["art/fen0.webp","art/fen1.webp","art/fen2.webp"], cub:["art/fen/cub0.webp","art/fen/cub1.webp","art/fen/cub2.webp"],
 yearling:["art/fen/yearling0.webp","art/fen/yearling1.webp","art/fen/yearling2.webp"], ironwood:["art/fen/ironwood0.webp","art/fen/ironwood1.webp","art/fen/ironwood2.webp"]};
const BIG = {dread:"art/fen/dread.webp", ragnarok:"art/fen/ragnarok.webp", bound:"art/fen/bound.webp", hati:"art/fen/hati.webp"};
const formArt = k => { const order = ["whelp","cub","yearling","ironwood","dread","ragnarok"]; for(let i = order.indexOf(k); i >= 0; i--) if(FORM_ART[order[i]]) return {k:order[i], src:FORM_ART[order[i]]}; return {k:"whelp", src:FORM_ART.whelp}; };
const FORM_WEEK = [0,0,1,1,2,2,2,3,3,3,4,4,4];   // base form for weeks 1..13

function seasonOf(day){
 const a = A(), n = Math.floor(a.diff(SEASON0, day) / SEASON_DAYS);
 if(n < 0) return null;
 const start = a.add(SEASON0, n*SEASON_DAYS), end = a.add(start, SEASON_DAYS-1);
 return {i:n, id:"s"+(n+1), start, end, num:n+1};
}
// everything about one season, as of a given day
function season(se, asOf){
 const a = A(), S = a.S(), t = asOf || a.today();
 const wkNow = Math.min(13, Math.floor(a.diff(se.start, t)/7) + 1), over = t > se.end;
 const weeks = [];
 for(let w = 0; w < 13; w++){ const ws = a.add(se.start, w*7); if(ws > t) break;
  const done = a.add(ws, 6) < t, ecl = !!(S.eclipse && S.eclipse[ws]), ss = a.seals(ws);
  weeks.push({w:w+1, ws, done, ecl, ss, full:!ecl && ss.every(x => x.met)}); }
 const nonEcl = weeks.filter(x => !x.ecl), avail = 13 - weeks.filter(x => x.ecl).length;
 const need = Math.max(1, Math.ceil(9*avail/13));
 const strands = Object.keys(STRANDS).map(k => { const met = nonEcl.filter(x => x.ss.find(s => s.k===k).met).length; return {k, n:STRANDS[k], met, need, forged:met >= need}; });
 // the two chains that failed in the myth: checkpoints at the end of weeks 4 and 8
 const checks = [["Læðingr",4],["Drómi",8]].map(([n, wk]) => {
  const end = a.add(se.start, wk*7 - 1), due = end < t;
  const upTo = weeks.filter(x => x.w <= wk && !x.ecl), m = upTo.length;
  const onPace = Object.keys(STRANDS).filter(k => upTo.filter(x => x.ss.find(s => s.k===k).met).length >= Math.ceil(.75*m)).length;
  return {n, wk, end, due, onPace, held: !due ? null : onPace >= 4};
 });
 const jumps = checks.filter(c => c.held === false).length;
 let form = Math.min(4, FORM_WEEK[Math.max(0, wkNow-1)] + jumps);
 const bound = strands.every(s => s.forged);
 // Ragnarök week: the seven days after an unbound season, every seal's need doubled
 let outcome = null, rag = null;
 if(over){
  if(bound) outcome = "bound";
  else {
   const rs = a.add(se.end, 1), re = a.add(rs, 6), ss = a.seals(rs);
   const survived = ss.every(x => x.have >= x.need*2);
   rag = {start:rs, end:re, ss, survived, active:t <= re};
   outcome = survived ? "vidarr" : (t > re ? "loose" : "ragnarok");
   form = 5;
  }
 }
 // Hati chases the moon: six lengths behind at the start; an unmet week brings him one closer, a full moon pushes him back
 let hati = 6; weeks.filter(x => x.done && !x.ecl).forEach(x => { hati = Math.max(0, Math.min(6, hati + (x.full ? 1 : -1))); });
 const pledge = ((S.ascent && S.ascent.pledges) || {})[se.id] || "";
 return {se, wk:over ? 13 : wkNow, over, weeks, strands, need, checks, form, bound, outcome, rag, hati, pledge,
  forged:strands.filter(s => s.forged).length, daysLeft:Math.max(0, a.diff(t, se.end))};
}
function seasonsBound(){
 const a = A(), t = a.today(); let n = 0;
 for(let i = 0; ; i++){ const se = {i, id:"s"+(i+1), start:a.add(SEASON0, i*SEASON_DAYS)}; se.end = a.add(se.start, SEASON_DAYS-1);
  if(se.end >= t) break; if(season(se).outcome === "bound") n++; }
 return n;
}
function bonusFromSeasons(){
 const a = A(), t = a.today(); let n = 0;
 for(let i = 0; ; i++){ const se = {i, id:"s"+(i+1), start:a.add(SEASON0, i*SEASON_DAYS)}; se.end = a.add(se.start, SEASON_DAYS-1);
  if(se.end >= t) break; const o = season(se); if(o.outcome === "bound") n += 1200; else if(o.outcome === "vidarr") n += 600; }
 return n;
}
function lastSeason(){
 const a = A(), t = a.today(), se = seasonOf(t); if(!se || se.i === 0) return null;
 if(a.diff(se.start, t) > 13) return null;
 const ps = {i:se.i-1, id:"s"+se.i, num:se.i, start:a.add(SEASON0, (se.i-1)*SEASON_DAYS)}; ps.end = a.add(ps.start, SEASON_DAYS-1);
 return season(ps);
}
function endingHTML(s){
 const words = {bound:["Fenrir is bound.","Gleipnir held. He lies on Lyngvi with a sword in his jaws, and the season is yours: +1,200 renown."],
  vidarr:["Víðarr pinned the wolf.","He broke loose, but you survived Ragnarök Week: +600 renown and Týr's pledge is waived."],
  loose:["Fenrir broke free.","Týr's pledge goes to your partner. Bind him next season to clear the scar."],
  ragnarok:["Ragnarök Week.","He is loose. Meet every seal twice over before the week ends."]}[s.outcome];
 if(!words) return "";
 const pic = s.outcome === "bound" || s.outcome === "vidarr" ? BIG.bound : BIG.ragnarok;
 return '<div class="folio as-end as-'+s.outcome+'"><img src="'+pic+'" alt=""><div><div class="eyebrow">Season '+s.se.num+' · ended '+A().fmt(s.se.end)+'</div><div class="h3">'+esc(words[0])+'</div><p>'+esc(words[1])+'</p></div></div>';
}
function current(){ const a = A(), se = seasonOf(a.today()); return se ? season(se) : null; }

// ---------------- Orðstírr ----------------
const W_DISC = ["verse","tales","novels","studio","guild"];
function ordstirr(){
 const a = A(), S = a.S(), byWeek = {};
 S.logs.forEach(l => { const ws = a.weekStart(l.d), w = byWeek[ws] || (byWeek[ws] = {ink:0, disc:{}}); w.ink += a.inkOf(l); const d = a.KDISC[l.k]; if(d) w.disc[d] = 1; });
 let ink = 0, weave = 0;
 Object.values(byWeek).forEach(w => { const woven = W_DISC.every(d => w.disc[d]); ink += w.ink; if(woven) weave += Math.round(w.ink*.25); });
 const parts = {ink, weave, folios:a.folios().length*25, moons:a.moonstones()*150, mead:a.meadDrunk()*500, seasons:bonusFromSeasons()};
 return {total:Object.values(parts).reduce((x,y) => x+y, 0), parts};
}
function crossed(){ const S = A().S(); return (S.ascent && S.ascent.crossed) || []; }
function realmIx(){ return crossed().length; }
function nextGate(o){
 const i = realmIx(), R = REALMS[i+1]; if(!R) return null;
 const a = A(), score = (o || ordstirr()).total, trialOk = !R.trial || R.trial.ok(a);
 return {i:i+1, R, score, enough:score >= R.at, trialOk, open:score >= R.at && trialOk};
}
function ensure(){ const a = A(), S = a.S(); if(!S.ascent){ S.ascent = {crossed:[], pledges:{}}; } if(!S.ascent.pledges) S.ascent.pledges = {}; if(!S.ascent.crossed) S.ascent.crossed = []; return S.ascent; }

// ---------------- scene ----------------
function artOf(R){ return (R.art && ART[R.art]) || FALLBACK; }
const lit = {};
function sceneHTML(R, sea){
 const f = sea ? FORMS[sea.form] : FORMS[0], fa = formArt(f.k);
 if(f.k === "ragnarok") return '<div class="as-scene as-rag" data-realm="'+R.k+'" id="asScene"><div class="as-bg" style="background-image:url('+BIG.ragnarok+')"></div>'+
  '<div class="as-name"><span>Fenrir is loose</span><b>Ragnarök</b></div></div>';
 const dread = f.k === "dread";
 return '<div class="as-scene" data-realm="'+R.k+'" id="asScene"><div class="as-bg" style="background-image:url('+artOf(R)+')"></div>'+
  (dread ? '<div class="as-dread"><img src="'+BIG.dread+'" alt="Fenrir, the Dread-Wolf, looming behind the tree" data-lk="dread" draggable="false"></div>' : '')+
  '<div class="as-br"><img src="art/rv3/base.webp" alt="" class="as-brimg" data-lk="branch" draggable="false">'+
  (dread ? '' : '<div class="as-wolf as-'+fa.k+'" role="button" tabindex="0" aria-label="Fenrir, '+esc(f.n)+'"><img src="'+fa.src[0]+'" alt="" data-lk="'+fa.k+'0" draggable="false"></div>')+'</div>'+
  '<div class="as-fog"></div><div class="as-name"><span>Realm '+(REALMS.indexOf(R)+1)+' of 10</span><b>'+esc(R.n)+'</b></div></div>';
}
// re-light the branch and the wolf for the realm (see realmlight.js)
function relightImg(img, realm){
 if(!window.realmLight) return;
 const go = () => {
  const prev = img.previousElementSibling; if(prev && prev.classList.contains("lit")) prev.remove();
  const key = realm+":"+img.getAttribute("src");
  try{ const c = lit[key] || (lit[key] = window.realmLight(img, realm)); const k = c.cloneNode(); k.getContext("2d").drawImage(c, 0, 0);
   k.className = img.className + " lit"; img.style.display = "none"; img.parentNode.insertBefore(k, img); }catch(e){ img.style.display = ""; }
 };
 img.complete && img.naturalWidth ? go() : img.addEventListener("load", go, {once:true});
}
function relight(root){
 const sc = root.querySelector("#asScene"); if(!sc) return;
 sc.querySelectorAll("img[data-lk]").forEach(img => relightImg(img, sc.dataset.realm));
}
function sceneMove(root){
 const sc = root.querySelector("#asScene"); if(!sc || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
 const bg = sc.querySelector(".as-bg"), br = sc.querySelector(".as-br"), dr = sc.querySelector(".as-dread");
 const mv = (x, y) => { bg.style.transform = "translate("+(x*-10)+"px,"+(y*-6)+"px) scale(1.04)"; if(br) br.style.transform = "translate("+(x*16)+"px,"+(y*7)+"px)"; if(dr) dr.style.transform = "translate("+(x*-4)+"px,"+(y*-3)+"px)"; };
 sc.addEventListener("pointermove", e => { const r = sc.getBoundingClientRect(); mv((e.clientX-r.left)/r.width-.5, (e.clientY-r.top)/r.height-.5); });
 sc.addEventListener("pointerleave", () => mv(0,0));
 const wolf = sc.querySelector(".as-wolf"); if(!wolf) return; let fr = 0;
 wolf.addEventListener("click", () => { const fa = formArt(wolf.className.match(/as-(\w+)/)[1]); fr = (fr+1) % fa.src.length; const img = wolf.querySelector("img");
  img.setAttribute("data-lk", fa.k+fr); img.src = fa.src[fr]; relightImg(img, sc.dataset.realm);
  wolf.classList.remove("bump"); void wolf.offsetWidth; wolf.classList.add("bump"); });
}

// ---------------- the Ascent tab ----------------
function fmtN(n){ return n.toLocaleString("en-US"); }
function render(el){
 const a = A(); if(!a) return; ensure();
 const o = ordstirr(), i = realmIx(), R = REALMS[i], g = nextGate(o), sea = current();
 let h = "";
 h += sceneHTML(R, sea);
 // renown and the next gate
 const lo = R.at, hi = g ? g.R.at : lo, f = g ? Math.max(0, Math.min(1, (o.total-lo)/(hi-lo))) : 1;
 h += '<div class="folio as-renown"><div class="row between"><div><div class="eyebrow">Orðstírr · renown that never dies</div><div class="as-big">'+fmtN(o.total)+'</div></div>'+
  (g ? '<div class="as-next"><span>Next realm</span><b>'+esc(g.R.n)+'</b><span>opens at '+fmtN(g.R.at)+'</span></div>' : '<div class="as-next"><b>The summit</b></div>')+'</div>'+
  '<div class="as-bar"><i style="width:'+(f*100).toFixed(1)+'%"></i></div>';
 if(g){
  const tr = g.R.trial, wait = tr && !g.trialOk && tr.wait;
  h += '<div class="as-trial'+(g.trialOk?" ok":"")+'"><span class="as-chk">'+(g.trialOk?"✓":"")+'</span><div><b>Gate Trial: '+esc(tr ? tr.t : "none")+'</b>'+(wait?'<span>'+esc(tr.wait)+'</span>':'')+'</div></div>'+
   '<div class="as-trial'+(g.enough?" ok":"")+'"><span class="as-chk">'+(g.enough?"✓":"")+'</span><div><b>Renown: '+fmtN(Math.min(o.total, g.R.at))+' of '+fmtN(g.R.at)+'</b>'+(g.enough?'':'<span>'+fmtN(g.R.at-o.total)+' to go</span>')+'</div></div>'+
   (g.open ? '<button class="btn as-cross" id="asCross">Cross into '+esc(g.R.n)+'</button>' : '');
 }
 h += '<details class="as-parts"><summary>Where your renown comes from</summary><div class="as-grid">'+
  [["Ink",o.parts.ink],["The Weave (all five crafts in a week, +25%)",o.parts.weave],["Folios bound, 25 each",o.parts.folios],["Moonstones, 150 each",o.parts.moons],["Mead drunk, 500 each",o.parts.mead],["Seasons won",o.parts.seasons]]
   .map(p => '<span>'+esc(p[0])+'</span><b>'+fmtN(p[1])+'</b>').join("")+'</div></details></div>';
 // last season's ending stays on show for the first two weeks of the next
 const prev = lastSeason(); if(prev) h += endingHTML(prev);
 // the season
 if(sea) h += seasonHTML(sea);
 else h += '<div class="folio"><div class="eyebrow">Fenrir and Gleipnir</div><div class="h3">Season 1 begins Sunday, December 6</div><p class="muted">Thirteen weeks to bind the wolf. Each of your six weekly seals becomes one strand of Gleipnir; forge a strand by meeting its seal in 9 of the 13 weeks.</p>'+pledgeHTML({se:seasonOf(A().add(SEASON0,0)), pledge:(ensure().pledges.s1||""), wk:0})+'</div>';
 // the tree
 h += '<div class="folio"><div class="eyebrow">Yggdrasil</div><div class="h3">The ten realms</div><ol class="as-tree">'+REALMS.map((r, j) => {
  const st = j < i ? "done" : j === i ? "here" : "ahead";
  return '<li class="'+st+'"><i></i><div><b>'+esc(r.n)+'</b><span>'+esc(r.d)+'</span>'+(j>0?'<em>'+fmtN(r.at)+' · '+esc(r.trial.t)+'</em>':'')+'</div></li>';
 }).reverse().join("")+'</ol></div>';
 h += '<div class="folio"><details><summary>How the Ascent works</summary><p class="muted">Everything you do in the Codex adds to one number, Orðstírr. Each realm of Yggdrasil opens at a renown threshold, but its gate also asks for a Trial that needs more than one craft. Each 13-week season, Fenrir grows from a pup into something too big for the page; bind him by forging Gleipnir\'s six strands, one for each weekly seal. The rune forge and the Bifröst bridge arrive in the next update.</p></details></div>';
 el.innerHTML = h;
 relight(el); sceneMove(el);
 const cb = el.querySelector("#asCross"); if(cb) cb.addEventListener("click", () => cross(g));
 const pb = el.querySelector("#asPledgeSave"); if(pb) pb.addEventListener("click", () => {
  const v = (el.querySelector("#asPledge").value || "").trim().slice(0, 140), id = pb.dataset.id;
  ensure().pledges[id] = v; a.touch(); a.toast(v ? "Pledged to Týr" : "Pledge cleared"); a.render(); });
}
function seasonHTML(s){
 const a = A(), f = FORMS[s.form], fa = formArt(f.k);
 const head = s.outcome === "bound" ? "Fenrir is bound." : s.outcome === "vidarr" ? "Víðarr pinned the wolf." : s.outcome === "loose" ? "Fenrir broke free." : s.outcome === "ragnarok" ? "Ragnarök Week" : "Week "+s.wk+" of 13";
 let h = '<div class="folio as-season"><div class="row between"><div><div class="eyebrow">Season '+s.se.num+' · '+a.fmt(s.se.start)+' – '+a.fmt(s.se.end)+'</div><div class="h3">'+esc(head)+'</div></div>'+
  '<div class="as-form"><img src="'+fa.src[0]+'" alt=""><span>'+esc(f.n)+'<br>'+f.size+'% of the perch</span></div></div>';
 if(s.outcome === "ragnarok") h += '<p class="as-warn">The wolf is loose. Until '+a.fmt(s.rag.end)+', every seal needs double. Meet them all and Víðarr pins him.</p>';
 h += '<div class="as-strands">'+s.strands.map(x => '<div class="as-str'+(x.forged?" forged":"")+'"><b>'+esc(x.n)+'</b><span>'+({verse:"Verse",tale:"Tale",quill:"Quill",saga:"Saga",brush:"Brush",guild:"Guild"})[x.k]+' seal · '+x.met+' of '+x.need+' weeks</span><i style="--f:'+Math.min(1, x.met/x.need).toFixed(3)+'"></i></div>').join("")+'</div>';
 h += '<div class="as-checks">'+s.checks.map(c => '<div class="as-ck '+(c.held===null?"":c.held?"held":"snapped")+'"><b>'+esc(c.n)+'</b><span>'+(c.held===null ? "tested "+a.fmt(c.end)+" · "+c.onPace+" of 6 strands on pace (4 hold it)" : c.held ? "held · he stays his size" : "snapped · he grew early")+'</span></div>').join("")+
  '<div class="as-ck"><b>Hati</b><span>'+(s.hati >= 6 ? "far behind the moon" : s.hati === 0 ? "has caught the moon" : s.hati+(s.hati===1?" length":" lengths")+" behind the moon")+'</span></div></div>';
 h += '<div class="as-chase" aria-hidden="true"><i class="as-moon"></i><img class="as-hati" src="'+BIG.hati+'" alt="" style="--d:'+(s.hati/6).toFixed(3)+'"></div>';
 h += pledgeHTML(s) + '</div>';
 return h;
}
function pledgeHTML(s){
 const a = A(), open = !s.pledge || s.wk <= 1;
 return '<div class="as-pledge"><div class="eyebrow">Týr\'s pledge</div>'+(open
  ? '<p class="muted">Name one extra forfeit. If Fenrir breaks free this season, it goes into your Sunday partner report. You can change it until the end of week 1.</p><div class="row"><input class="inp" id="asPledge" maxlength="140" placeholder="e.g. no games for a week" value="'+esc(s.pledge)+'"><button class="btn sm" id="asPledgeSave" data-id="'+(s.se?s.se.id:"s1")+'">Pledge</button></div>'
  : '<p><b>'+esc(s.pledge)+'</b></p><p class="muted">Locked for this season. Your partner sees it if the wolf breaks free.</p>')+'</div>';
}

// ---------------- crossing a gate ----------------
function cross(g){
 const a = A(); if(!g || !g.open) return;
 const ov = document.createElement("div"); ov.className = "as-warp"; ov.innerHTML = '<div class="as-wbg" style="background-image:url('+artOf(g.R)+')"></div><div class="as-beam"></div><div class="as-wtxt"><span>You cross into</span><b>'+esc(g.R.n)+'</b><em>'+esc(g.R.d)+'</em></div>';
 document.body.appendChild(ov);
 requestAnimationFrame(() => ov.classList.add("on"));
 ensure().crossed.push({k:g.R.k, d:a.today()}); a.touch();
 setTimeout(() => { ov.classList.add("out"); setTimeout(() => ov.remove(), 900); a.render(); }, 4200);
 ov.addEventListener("click", () => { ov.classList.add("out"); setTimeout(() => ov.remove(), 600); a.render(); }, {once:true});
}

// ---------------- what other parts of the Codex ask for ----------------
function fenForm(){ const s = current(); const f = FORMS[s ? s.form : 0], art = formArt(f.k);
 // the two largest forms are too big to roam the pages; the wanderer hides and he lives in the Ascent scene
 return {k:f.k, n:f.n, size:f.size, art: (f.k === "dread" || f.k === "ragnarok") ? Object.assign({}, art, {k:f.k}) : art}; }
function headerLine(){ const o = ordstirr(); return REALMS[realmIx()].n+" · "+fmtN(o.total)+" renown"; }
function gateReady(){ const g = nextGate(); return g && g.open ? g.R.n : null; }
function pulseData(){
 const s = current(), o = ordstirr();
 return {ordstirr:o.total, realm:REALMS[realmIx()].n, next:(nextGate(o)||{R:{}}).R.n || null,
  season: s ? {num:s.se.num, week:s.wk, form:FORMS[s.form].n, forged:s.forged, strands:s.strands.map(x => ({k:x.k, met:x.met, need:x.need, forged:x.forged})),
   checks:s.checks.map(c => ({n:c.n, held:c.held})), hati:s.hati, outcome:s.outcome, pledge:s.pledge, daysLeft:s.daysLeft} : null};
}
window.Ascent = {render, fenForm, headerLine, gateReady, pulseData, ordstirr, current, REALMS, FORMS};
})();
