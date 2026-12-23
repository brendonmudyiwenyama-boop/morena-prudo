/* The Living Leaf: the Codex's one progression, told as a book that gets painted.
   Deed  -> a patch of the leaf is painted, one strand of the border grows, one line of saga is written.
   Feat  -> a rune is struck (24, the Rune Forge).
   Realm -> the leaf is finished and bound; the page turns to the next realm (gates and renown live in ascent.js).
   Everything is derived from the Codex's own logs, so nothing earned before this existed is lost. */
(function(){
"use strict";
const A = () => window.__cx && window.__cx.api;
const esc = s => String(s==null?"":s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const N = n => Math.round(n).toLocaleString("en-US");
const RM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (x,a,b) => Math.max(a, Math.min(b, x));
const plural = (n,w) => n+" "+w+(n===1?"":"s");

const CRAFTS = [["verse","Verse","#a5402a","#e08a63"],["tales","Tales","#74405f","#c48aa8"],["novels","Novels","#34528c","#85a5da"],["studio","Brush","#3d7355","#8fc29c"],["guild","Guild","#a87420","#efc765"]];
const LEAF_ART = {   // focal point where the painting starts, then the plate's credit. All public-domain book plates and paintings
 niflheim:[.46,.3,"Theodor Kittelsen, Nøkken, 1904"], helheim:[.7,.25,"Emil Doepler, Loki's Brood, 1905"], svartalfheim:[.53,.6,"Elmer Boyd Smith, The Third Gift, 1902 (tinted)"],
 midgard:[.45,.55,"Emil Doepler, After Ragnarök, 1905"], jotunheim:[.61,.47,"Theodor Kittelsen, Forest Troll, 1906"], vanaheim:[.45,.3,"Emil Doepler, Freyja, 1905"],
 muspelheim:[.45,.2,"Emil Doepler, Ragnarök, 1905"], alfheim:[.4,.65,"August Malmström, Dancing Fairies, 1866"], asgard:[.3,.5,"Emil Doepler, Walhall, 1905"], hlidskjalf:[.45,.4,"Emil Doepler, Wodan and Frea at Heaven's Window, 1905"]};
const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X"];

// ================= the 24 runes: each a feat with a visible count =================
const RUNES = [
 ["ᚠ","Fehu","wealth","Earn 500 ink", c => [c.ink,500]],
 ["ᚢ","Uruz","strength","Break all six seals in one week", c => [c.bestSeals,6]],
 ["ᚦ","Thurisaz","the giant","Carry a story to its next stage", c => [c.n.stage,1]],
 ["ᚨ","Ansuz","the god's mouth","Write poems in 5 different forms", c => [c.forms,5]],
 ["ᚱ","Raidō","the ride","Work all five crafts in one week", c => [c.bestCrafts,5]],
 ["ᚲ","Kaunan","the torch","Finish 5 drawings", c => [c.n.drawDone,5]],
 ["ᚷ","Gebō","the gift","Bind 10 finished works to the shelf", c => [c.folios,10]],
 ["ᚹ","Wunjō","joy","Earn 4 moonstones", c => [c.moons,4]],
 ["ᚺ","Hagalaz","hail","Log a deed in 4 straight weeks", c => [c.weekRun,4]],
 ["ᚾ","Naudiz","need","Come back after a silent week", c => [c.comeback,1]],
 ["ᛁ","Isaz","ice","Rest for an eclipse week, then return", c => [c.eclipseBack,1]],
 ["ᛃ","Jēra","the good year","Earn 12 moonstones", c => [c.moons,12]],
 ["ᛇ","Eihwaz","the yew","Bind your first leaf", c => [c.leaves,1]],
 ["ᛈ","Perthro","uncertain; perhaps the lot-cup","Drink the Mead of Poetry", c => [c.mead,1]],
 ["ᛉ","Algiz","uncertain; perhaps the elk","Break 5 seals or more, 4 weeks running", c => [c.seal5Run,4]],
 ["ᛊ","Sōwilō","the sun","Log a deed 7 days in a row", c => [c.dayRun,7]],
 ["ᛏ","Tīwaz","the god Týr","Bind Fenrir", c => [c.bound,1]],
 ["ᛒ","Berkanan","the birch","Reach a novel milestone", c => [c.n.ms,1]],
 ["ᛖ","Ehwaz","the horse","Log deeds on 30 different days", c => [c.days,30]],
 ["ᛗ","Mannaz","humankind","Sit for 25 drawing sessions", c => [c.n.draw+c.n.drawDone,25]],
 ["ᛚ","Laguz","water","Read 25 tales", c => [c.n.tale,25]],
 ["ᛜ","Ingwaz","the god Ing","Finish two stories", c => [c.stories,2]],
 ["ᛞ","Dagaz","day","Log before 9 am on 10 days", c => [c.early,10]],
 ["ᛟ","Ōþalan","inheritance","Finish the first pass of ITMD", c => [c.itmd,1]]
];
const AETT = ["Freyr's ætt","Hagal's ætt","Týr's ætt"];
function counts(){
 const a = A(), S = a.S(), L = S.logs, c = {n:{stage:0,drawDone:0,ms:0,draw:0,tale:0}}, t = a.today();
 const days = {}, weeks = {}, forms = {}, early = {}; c.ink = 0;
 L.forEach(l => { c.ink += a.inkOf(l); c.n[l.k] = (c.n[l.k]||0)+1; days[l.d] = 1; if(l.k==="poem" && l.f) forms[l.f] = 1;
  const ws = a.weekStart(l.d), w = weeks[ws] || (weeks[ws] = {}); if(a.KDISC[l.k]) w[a.KDISC[l.k]] = 1;
  const ms = parseInt(String(l.id).slice(0,-4), 36); if(ms > 1.6e12 && ms < 4e12){ const D = new Date(ms); if(D.getHours() < 9 && D.getHours() >= 4) early[D.toDateString()] = 1; } });
 c.forms = Object.keys(forms).length; c.days = Object.keys(days).length; c.early = Object.keys(early).length;
 c.folios = a.folios().length; c.moons = a.moonstones(); c.mead = a.meadDrunk();
 const run = (keys, step) => { let best = 0, r = 0, p = null; keys.sort().forEach(k => { r = p && a.add(p,step)===k ? r+1 : 1; p = k; best = Math.max(best,r); }); return best; };
 c.dayRun = run(Object.keys(days),1); c.weekRun = run(Object.keys(weeks),7);
 c.bestCrafts = Math.max(0, ...Object.values(weeks).map(w => Object.keys(w).length));
 const wk = Object.keys(weeks).sort(); c.bestSeals = 0; c.comeback = 0; c.eclipseBack = 0; const five = [];
 wk.forEach((w,i) => { const met = a.seals(w).filter(x => x.met).length; c.bestSeals = Math.max(c.bestSeals, met); if(met >= 5) five.push(w);
  if(i && a.diff(wk[i-1], w) > 7) c.comeback = 1; });
 Object.keys(S.eclipse||{}).forEach(w => { if(weeks[a.add(w,7)]) c.eclipseBack = 1; });
 c.seal5Run = run(five,7); c.stories = S.stories.filter(s => a.stageOfStory(s) >= 4).length;
 c.leaves = leafIx(); c.bound = window.Ascent ? window.Ascent.seasonsBound() : 0;
 c.itmd = L.some(l => l.k==="ms" && l.ref==="i6") ? 1 : 0;
 return c;
}
function runes(){ const c = counts(); return RUNES.map((r,i) => { const [h,n] = r[4](c); return {i, g:r[0], n:r[1], m:r[2], t:r[3], have:Math.min(h,n), need:n, ok:h>=n}; }); }
const runeCount = () => runes().filter(r => r.ok).length;
const nextRunes = (rs, k) => rs.filter(r => !r.ok).sort((x,y) => y.have/y.need - x.have/x.need || x.need - y.need).slice(0,k);

// ================= the leaf =================
function crossedList(){ const S = A().S(); return (S.ascent && S.ascent.crossed) || []; }
const leafIx = () => crossedList().length;
function leafLogs(i){            // the deeds that belong to leaf i
 const L = A().S().logs, cr = crossedList(), after = c => l => c.n != null ? L.indexOf(l) >= c.n : l.d > c.d;
 return L.filter(l => (i===0 || after(cr[i-1])(l)) && (i>=cr.length || !after(cr[i])(l)));
}
function state(i){
 const a = A(), asc = window.Ascent, cur = leafIx(); if(i==null) i = cur;
 const R = asc.REALMS[i], nx = asc.REALMS[i+1], logs = leafLogs(i), o = asc.ordstirr().total;
 const span = nx ? nx.at - R.at : 5000, f = i < cur ? 1 : clamp((o - R.at)/span, 0, 1);
 const craft = {}; CRAFTS.forEach(c => craft[c[0]] = 0); logs.forEach(l => { const d = a.KDISC[l.k]; if(d) craft[d] += a.inkOf(l); });
 const need = Math.round(span*.11/5)*5, strands = CRAFTS.map(c => clamp(craft[c[0]]/need, 0, 1));
 return {i, R, nx, cur:i===cur, logs, renown:o, span, f, over:nx ? Math.max(0, o-nx.at) : 0, craft, need, strands, woven:strands.every(x => x>=1), gate:i===cur ? asc.nextGate() : null};
}
const low = t => /^(The|Another|Charcoal|An?) /.test(t) ? t[0].toLowerCase()+t.slice(1) : t;
const ord = n => n+(n%100>10&&n%100<14 ? "th" : ["th","st","nd","rd"][n%10]||"th");
const dayWords = d => { const D = new Date(d+"T12:00"); return "the "+ord(D.getDate())+" of "+D.toLocaleDateString("en-US",{month:"long"}); };
function line(l){                // one deed, as the saga tells it
 const a = A(), S = a.S(), h = [...String(l.id)].reduce((x,c) => (x*31 + c.charCodeAt(0))>>>0, 7), pick = (...x) => x[h%x.length];
 const tl = S.tales.find(x => x.id===l.ref), st = S.stories.find(x => x.id===l.ref), story = st && st.t ? "“"+st.t+"”" : "an unnamed tale";
 const form = l.f && a.FORMS && a.FORMS[l.f] ? a.FORMS[l.f].n.toLowerCase() : "poem", an = /^[aeiou]/.test(form) ? "an " : "a ";
 const say = {
  poem:() => l.t && l.t.length>1 ? "Shade made "+an+form+" and named it “"+l.t+"”." : pick("Shade poured out "+an+form+", and the hall went quiet.", "Shade cut "+an+form+" into the evening.", "The ravens carried off "+an+form+" of Shade's."),
  draw:() => pick("Shade drew until the lines obeyed.", "Shade filled a page with trial and error, mostly trial.", "Charcoal on both hands, Shade drew."),
  drawDone:() => pick("Shade finished a drawing and let it stand.", "Shade put down the brush. The drawing was done."),
  tale:() => tl ? "Shade sat at "+tl.a+"'s fire and heard “"+tl.t+"”." : "Shade read a tale to its end.",
  sec:() => pick("Shade drove "+story+" one section deeper.", "Another section of "+story+" was won.", story[0].toUpperCase()+story.slice(1)+" grew by a section."),
  stage:() => "Shade carried "+story+" over a threshold.",
  novel:() => pick("Shade worked the long saga, "+(l.ref||"the novel")+".", (l.ref||"The novel")+" took its due, and Shade paid in hours."),
  lore:() => "Shade set down a piece of lore for "+(l.ref||"the novel")+".",
  rp:() => "Shade went digging for old truths, and came back with one.",
  ms:() => "Shade raised a milestone on the long road.",
  hub:() => pick("Shade learned the merchants' craft, one module more.", "The guild taught, and Shade took notes."),
  cert:() => "The guild put its seal on Shade's name.",
  vow:() => "Shade kept faith with an oath: to "+(window.Oath?window.Oath.nameOf(l.ref):"keep going")+"."
 }[l.k];
 return say ? say() : "Shade did a deed worth ink.";
}

// ---- the painting: cells of pigment that bleed outward from the focal point ----
const MW = 332, MH = 395, maps = {}, imgs = {};
function noise(seed){ const G = new Float32Array(4096); let s = seed*7919+13; for(let i=0;i<4096;i++){ s = (s*1103515245+12345)&0x7fffffff; G[i] = s/0x7fffffff; }
 return (x,y) => { const xi = Math.floor(x), yi = Math.floor(y); let u = x-xi, v = y-yi; u = u*u*(3-2*u); v = v*v*(3-2*v); const g = (i,j) => G[((j&63)<<6)|(i&63)];
  return (g(xi,yi)*(1-u)+g(xi+1,yi)*u)*(1-v)+(g(xi,yi+1)*(1-u)+g(xi+1,yi+1)*u)*v; }; }
function arrival(k){             // for every pixel, the share of the leaf at which it gets painted (areas are exact)
 if(maps[k]) return maps[k];
 const nz = noise(k.length*3+k.charCodeAt(0)), F = LEAF_ART[k] || [.5,.5], C = [], cols = 7, rows = 8;
 for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){ const x = (i+.5+(nz(i*3.7+9,j*5.1)-.5)*.95)*MW/cols, y = (j+.5+(nz(i*4.3,j*2.9+31)-.5)*.95)*MH/rows; C.push([x,y,Math.hypot((x/MW-F[0]), (y/MH-F[1])*1.1)+(nz(i*9.1,j*7.7)-.5)*.16]); }
 C.sort((p,q) => p[2]-q[2]);
 const raw = new Float32Array(MW*MH);
 for(let y=0,p=0;y<MH;y++) for(let x=0;x<MW;x++,p++){
  const wx = x+(nz(x*.035,y*.035)-.5)*46+(nz(x*.14,y*.14+7)-.5)*13, wy = y+(nz(x*.035+40,y*.035)-.5)*46+(nz(x*.14+20,y*.14)-.5)*13;
  let b = 1e9, bi = 0; for(let c=0;c<C.length;c++){ const dx = wx-C[c][0], dy = wy-C[c][1], d = dx*dx+dy*dy; if(d<b){ b = d; bi = c; } }
  raw[p] = bi + Math.min(.98, Math.sqrt(b)/42 + (nz(x*.3,y*.3)-.5)*.16); }
 const H = new Uint32Array(8192), m = C.length+.01; for(let p=0;p<raw.length;p++) H[clamp(raw[p]/m*8191|0,0,8191)]++;
 let sum = 0; const cum = new Float32Array(8192); for(let i=0;i<8192;i++){ sum += H[i]; cum[i] = sum/raw.length; }
 for(let p=0;p<raw.length;p++) raw[p] = cum[clamp(raw[p]/m*8191|0,0,8191)];
 return maps[k] = raw;
}
function img(src){ return imgs[src] || (imgs[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; })); }
const pigment = {};
async function pigments(k){ if(pigment[k]) return pigment[k]; const i = await img("art/leaf/"+k+".webp"); if(!i) return null;
 const c = document.createElement("canvas"); c.width = MW*2; c.height = MH*2; const x = c.getContext("2d",{willReadFrequently:true}); x.drawImage(i,0,0,c.width,c.height); return pigment[k] = c; }
// mask at 1x, pigment at 2x: crisp art, cheap frontier. f0 is where this deed started, so fresh paint can shine wet
function paint(cv, k, f, f0, wet){
 const src = pigment[k]; if(!src) return; const T = arrival(k), W = MW, H = MH, x = cv.getContext("2d");
 const m = cv._m || (cv._m = Object.assign(document.createElement("canvas"),{width:W,height:H})), mx = m.getContext("2d"), D = cv._d || (cv._d = mx.createImageData(W,H)), P = D.data;
 const e = cv._e || (cv._e = Object.assign(document.createElement("canvas"),{width:W,height:H})), ex = e.getContext("2d"), E = cv._ed || (cv._ed = ex.createImageData(W,H)), Q = E.data, full = f>=.9995;
 for(let p=0,q=0;p<T.length;p++,q+=4){ const d = f - T[p], a = full ? 1 : d<=0 ? 0 : d>.007 ? 1 : d/.007; P[q+3] = a*255;
  // pigment pools at a drying edge; fresh paint catches the light
  let r = 40, g = 22, b = 10, al = full ? 0 : d>0 && d<.016 ? (1-Math.abs(d-.006)/.01)*.5 : 0;
  if(wet>0 && d>0 && T[p]>=f0){ r = 255; g = 236; b = 190; al = Math.max(al*.4, wet*.3); }
  Q[q] = r; Q[q+1] = g; Q[q+2] = b; Q[q+3] = clamp(al,0,1)*255; }
 mx.putImageData(D,0,0); ex.putImageData(E,0,0);
 x.globalCompositeOperation = "copy"; x.imageSmoothingEnabled = true; x.drawImage(m,0,0,cv.width,cv.height);
 x.globalCompositeOperation = "source-in"; x.drawImage(src,0,0,cv.width,cv.height);
 x.globalCompositeOperation = "source-over"; x.drawImage(e,0,0,cv.width,cv.height);
}
function frontier(k, f0, f1){    // where the quill should be while painting f0 -> f1
 const T = arrival(k); let sx = 0, sy = 0, n = 0; for(let p=0;p<T.length;p+=7) if(T[p]>=f0 && T[p]<f1){ sx += p%MW; sy += p/MW|0; n++; } return n ? [sx/n/MW, sy/n/MH] : [.5,.5]; }

// ---- the border: a five-strand plait, one strand per craft, that grows clockwise from the top ----
function plait(cv, w, h, fr,  glow){
 const dpr = Math.min(2, devicePixelRatio||1); if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){ cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr); cv.style.width = w+"px"; cv.style.height = h+"px"; }
 const x = cv.getContext("2d"); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,w,h);
 const amp = 7.6, in_ = 14, r = 20, W = w-2*in_, H = h-2*in_, sx = W-2*r, sy = H-2*r, q = Math.PI*r/2, P = 2*(sx+sy)+4*q;
 const at = s => { s = ((s%P)+P)%P; const half = sx/2;
  if(s<half) return [in_+W/2+s, in_, 0,-1]; s -= half; const arc = (cx,cy,a0) => { const a = a0+s/r; return [cx+r*Math.cos(a), cy+r*Math.sin(a), Math.cos(a), Math.sin(a)]; };
  if(s<q) return arc(in_+W-r,in_+r,-Math.PI/2); s -= q; if(s<sy) return [in_+W,in_+r+s,1,0]; s -= sy;
  if(s<q) return arc(in_+W-r,in_+H-r,0); s -= q; if(s<sx) return [in_+W-r-s,in_+H,0,1]; s -= sx;
  if(s<q) return arc(in_+r,in_+H-r,Math.PI/2); s -= q; if(s<sy) return [in_,in_+H-r-s,-1,0]; s -= sy;
  if(s<q) return arc(in_+r,in_+r,Math.PI); s -= q; return [in_+r+s,in_,0,-1]; };
 const reps = Math.max(8, Math.round(P/62)), Lp = P/reps, seg = Lp/10, under = [], over = [];
 for(let k=0;k<5;k++) for(let j=0;j<reps*10;j++){            // one segment per crossing
  const m = j%10, turn = m===0||m===5, z = turn ? 0 : (m<5 ? m%2===1 : m%2===0) ? 1 : -1; (z>0?over:under).push([k,j]); }
 const path = (k,j,ext) => { x.beginPath(); for(let n=0;n<=6;n++){ const u = j-.5-ext+(1+2*ext)*n/6, s = (u - k*2)*seg, o = Math.cos(u*Math.PI/5)*amp, p = at(s); const X = p[0]+p[2]*o, Y = p[1]+p[3]*o; n?x.lineTo(X,Y):x.moveTo(X,Y); } };
 x.lineCap = "butt"; x.lineJoin = "round"; const tot = reps*10;
 [under,over].forEach(list => { [0,1,2].forEach(pass => { list.forEach(([k,j]) => { const pos = (((j-k*2)%tot)+tot)%tot/tot, on = pos < fr[k]-1e-6;
   path(k,j,pass===0?0:.04);
   if(pass===0){ x.strokeStyle = on ? "#2a170b" : "rgba(84,54,26,.62)"; x.lineWidth = 5; x.stroke(); }
   else if(pass===1){ x.strokeStyle = on ? CRAFTS[k][2] : "#e6d3a8"; x.lineWidth = 3.5; x.stroke(); }
   else if(on){ x.strokeStyle = glow && glow[k] && pos>=glow[k] ? "#fff3cf" : CRAFTS[k][3]; x.lineWidth = 1.1; x.stroke(); } }); }); });
}

// one craft's strand, drawn as a straight length of the same plait (used at the head of each section)
function ribbon(cv, k, f){
 const w = cv.offsetWidth, h = 26, dpr = Math.min(2,devicePixelRatio||1); if(!w) return; cv.width = w*dpr; cv.height = h*dpr; const x = cv.getContext("2d"); x.scale(dpr,dpr);
 const n = Math.max(5,Math.round(w/62)), seg = w/n/10, U = [], O = []; for(let s=0;s<5;s++) for(let j=-10;j<n*10+10;j++){ const m = ((j%10)+10)%10, z = m===0||m===5?0:(m<5?m%2===1:m%2===0)?1:-1; (z>0?O:U).push([s,j]); }
 const path = (s,j,e) => { x.beginPath(); for(let i=0;i<=6;i++){ const u = j-.5-e+(1+2*e)*i/6, X = (u-s*2)*seg, Y = h/2+Math.cos(u*Math.PI/5)*8.4; i?x.lineTo(X,Y):x.moveTo(X,Y); } };
 x.lineCap = "butt"; [U,O].forEach(L => [0,1,2].forEach(p => L.forEach(([s,j]) => { const on = s===k && (j-s*2)/(n*10) < f, me = s===k; path(s,j,p?.04:0); if(p===0){ x.strokeStyle = on?"#2a170b":me?"rgba(84,54,26,.75)":"rgba(84,54,26,.3)"; x.lineWidth = 5.4; x.stroke(); } else if(p===1){ x.strokeStyle = on?CRAFTS[k][2]:"#e9d8b0"; x.lineWidth = 3.8; x.stroke(); } else if(on){ x.strokeStyle = CRAFTS[k][3]; x.lineWidth = 1.2; x.stroke(); } })));
}

// ================= building a leaf =================
function leafHTML(s, opt){
 opt = opt||{}; const last = s.logs.slice(-(opt.lines||3)), art = LEAF_ART[s.R.k], first = s.R.n[0];
 const text = last.length ? last.map((l,i) => '<span class="sg-ln" data-id="'+esc(l.id)+'">'+(i===0||last[i-1].d!==l.d ? '<i class="sg-rub">On '+dayWords(l.d)+',</i> '+esc(low(line(l))) : esc(line(l)))+'</span>').join(" ")
  : '<span class="sg-ln">Nothing is written here yet. The first deed you ink begins this leaf.</span>';
 return '<div class="sg-leaf" data-realm="'+s.R.k+'" data-i="'+s.i+'"><canvas class="sg-plait" aria-hidden="true"></canvas><div class="sg-in">'+
  '<div class="sg-head"><span>Leaf '+ROMAN[s.i]+'</span><b>'+esc(s.R.n)+'</b><span>'+Math.floor(s.f*100)+'%</span></div>'+
  '<div class="sg-pic" role="img" aria-label="'+esc(s.R.n)+', '+Math.floor(s.f*100)+' percent painted">'+(art?'<img class="sg-ink" src="art/leaf/'+s.R.k+'_ink.webp" alt="">':'<div class="sg-blank">This leaf has no drawing yet</div>')+'<canvas class="sg-paint" width="'+MW*2+'" height="'+MH*2+'"></canvas></div>'+
  '<p class="sg-text"><span class="sg-cap" aria-hidden="true">'+first+'</span>'+text+'</p>'+(art?'<div class="sg-cred">'+esc(art[2])+'</div>':'')+'</div></div>';
}
function strandsNow(s){ return s.strands; }
async function mountLeaf(el, s, f, fr){
 if(!el) return; const cv = el.querySelector(".sg-paint"), pl = el.querySelector(".sg-plait");
 const dp = () => { if(el.offsetWidth) plait(pl, el.offsetWidth, el.offsetHeight, fr||strandsNow(s)); }; dp(); if(window.Oath && s.cur){ el._torn = Oath.bites(); Oath.tear(el, el._torn); }
 if(window.ResizeObserver && !el._ro){ el._ro = new ResizeObserver(() => { if(!el._busy) dp(); if(el._torn) Oath.tear(el, el._torn); }); el._ro.observe(el); }
 if(LEAF_ART[s.R.k] && await pigments(s.R.k)) paint(cv, s.R.k, f==null?s.f:f, 1, 0);
}

// ---- Desk card ----
function deskCard(){
 if(!window.Ascent) return ""; const s = state(), rs = runes(), nr = nextRunes(rs,1)[0], g = s.gate, L = s.logs[s.logs.length-1];
 const head = g && g.open ? "The leaf is finished" : s.f>=1 && s.nx ? "Painted, not yet bound" : Math.floor(s.f*100)+"% painted";
 return '<div class="folio sg-desk" data-go="ascent" role="button" tabindex="0" aria-label="Open the living leaf"><div class="sg-mini">'+(LEAF_ART[s.R.k]?'<img class="sg-ink" src="art/leaf/'+s.R.k+'_ink.webp" alt="">':'')+'<canvas class="sg-paint" width="'+MW+'" height="'+MH+'"></canvas></div>'+
  '<div class="sg-dt"><div class="eyebrow">Leaf '+ROMAN[s.i]+' · '+esc(s.R.n)+'</div><div class="h3">'+head+'</div>'+
  '<p class="sg-last">'+(L ? esc(line(L)) : "The first deed you ink begins this leaf.")+'</p>'+
  (g && g.open ? '<span class="sg-cta">Bind it and turn the page →</span>' : nr ? '<div class="sg-nr"><span class="sg-gl">'+nr.g+'</span><div><b>'+esc(nr.t)+'</b><i style="--f:'+(nr.have/nr.need).toFixed(3)+'"></i></div><em>'+N(nr.have)+'/'+N(nr.need)+'</em></div>' : '')+'</div></div>';
}
function mountDesk(){ const c = document.querySelector(".sg-desk .sg-paint"); if(!c) return; const s = state(); if(LEAF_ART[s.R.k]) pigments(s.R.k).then(p => p && paint(c, s.R.k, s.f, 1, 0)); }

// ---- the Ascent tab: leaf, gate, runes, book ----
function pageHTML(){
 const s = state(), g = s.gate, rs = runes(), n = rs.filter(r => r.ok).length;
 let h = leafHTML(s);
 h += '<div class="sg-legend">'+CRAFTS.map((c,i) => '<div style="--c:'+c[2]+';--f:'+s.strands[i].toFixed(3)+'"><b>'+c[1]+'</b><i></i><span>'+(s.strands[i]>=1 ? "closed" : N(s.craft[c[0]])+' / '+N(s.need))+'</span></div>').join("")+'</div><details class="as-more" style="margin-top:-6px"><summary>Your rank in each craft</summary>'+A().masteriesHTML()+'</details>';
 if(g){
  h += '<div class="folio"><div class="eyebrow">To bind this leaf</div><div class="h3">'+(g.open ? "It is finished. Turn the page." : g.enough ? "Painted, but not ready to bind." : N(g.R.at-s.renown)+" renown left to paint")+'</div>'+
   [[g.enough,"Paint the whole leaf",N(Math.min(s.renown,g.R.at))+" of "+N(g.R.at)+" renown"],[g.trialOk,g.R.trial.t,g.trialOk?"Done":"The trial of "+g.R.n],[!g.torn,"Keep the wolf off it",g.torn?g.torn+(g.torn===1?" bite":" bites")+" to mend":"The leaf is whole"]].map(x => '<div class="as-trial'+(x[0]?" ok":"")+'"><span class="as-chk">'+(x[0]?"✓":"")+'</span><div><b>'+esc(x[1])+'</b><span>'+esc(x[2])+'</span></div></div>').join("")+
   (!g.open && s.over ? '<p class="muted">'+N(s.over)+' renown is already waiting for '+esc(g.R.n)+'. Nothing you do now is lost.</p>' : '')+
   (g.open ? '<button class="btn sg-bind" id="asCross">Bind the leaf, enter '+esc(g.R.n)+'</button>' : '')+
   '<button class="btn ghost sm sg-read" data-leaf="'+s.i+'">Read the whole leaf</button></div>';
 }
 const nr = nextRunes(rs,3);
 h += '<div class="folio"><div class="row between"><div><div class="eyebrow">The Rune Forge</div><div class="h3">'+n+' of 24 struck</div></div></div>'+
  (nr.length?'<div class="sg-near">'+nr.map(r => '<div class="sg-nr"><span class="sg-gl">'+r.g+'</span><div><b>'+esc(r.t)+'</b><i style="--f:'+(r.have/r.need).toFixed(3)+'"></i></div><em>'+N(r.have)+'/'+N(r.need)+'</em></div>').join("")+'</div>':'')+
  AETT.map((t,k) => '<div class="sg-aett"><span>'+t+'</span><div>'+rs.slice(k*8,k*8+8).map(r => '<button class="sg-rune'+(r.ok?" ok":"")+(window.Oath&&Oath.castOf(r.i)?" cast":"")+'" data-rune="'+r.i+'" aria-label="'+esc(r.n+(r.ok?", struck":", not yet struck"))+'">'+r.g+'</button>').join("")+'</div></div>').join("")+'<div class="sg-tell" id="sgTell" aria-live="polite">Tap a rune to see its feat, or to cast it once it is struck.</div></div>';
 return h;
}
function bookHTML(){
 const cur = leafIx(), R = window.Ascent.REALMS;
 return '<div class="folio"><div class="eyebrow">The book</div><div class="h3">'+(cur ? plural(cur,"leaf").replace("leafs","leaves")+" bound, " : "")+(10-cur)+' to come</div><div class="sg-book">'+R.map((r,i) =>
  '<button class="sg-th'+(i<cur?" done":i===cur?" here":"")+'" data-leaf="'+i+'"'+(i>cur?" disabled":"")+'><span class="sg-tp">'+(LEAF_ART[r.k]&&i<=cur?'<img src="art/leaf/'+r.k+(i<cur?"":"_ink")+'.webp" alt="">':LEAF_ART[r.k]?'<img class="far" src="art/leaf/'+r.k+'_ink.webp" alt="">':'<i>'+ROMAN[i]+'</i>')+'</span><b>'+esc(r.n)+'</b><em>'+(i<cur?"bound":i===cur?"open":N(r.at))+'</em></button>').join("")+'</div></div>';
}
function mountPage(root){ const s = state(); mountLeaf(root.querySelector(".sg-leaf"), s); }
function readLeaf(i){
 const s = state(i); let d = "";
 const body = s.logs.map(l => { const nd = l.d!==d; d = l.d; return (nd?'</p><p><i class="sg-rub">On '+dayWords(l.d)+',</i> '+esc(low(line(l))):' '+esc(line(l))); }).join("");
 const ov = document.createElement("div"); ov.className = "sg-ov read"; ov.innerHTML = '<div class="sg-scroll">'+leafHTML(Object.assign({},s,{logs:[]}))+'<button class="btn sg-x">Close the leaf</button></div>';
 ov.querySelector(".sg-text").outerHTML = '<div class="sg-text all"><span class="sg-cap" aria-hidden="true">'+s.R.n[0]+'</span><p>'+(body||"Nothing is written here yet.")+'</p></div>';
 document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add("on")); mountLeaf(ov.querySelector(".sg-leaf"), s);
 ov.addEventListener("click", e => { if(e.target===ov || e.target.closest(".sg-x") || e.target.classList.contains("sg-scroll")){ ov.classList.remove("on"); setTimeout(() => ov.remove(), 350); } });
}

// ================= the inking: what every deed looks like =================
function snap(){ const s = state(); return {i:s.i, f:s.f, strands:s.strands.slice(), runes:runes().map(r => ({ok:r.ok, have:r.have})), gate:!!(s.gate && s.gate.open)}; }
let live = null;
async function play(b, l){
 const ex = window.Oath ? Oath.after(l) : {}, s = state(); if(s.i!==b.i) return; if(live) live.end(true);
 const a = A(), k = s.R.k, rs = runes(), struck = rs.filter((r,i) => r.ok && !b.runes[i].ok), moved = rs.filter((r,i) => !r.ok && r.have > b.runes[i].have).sort((x,y) => y.have/y.need-x.have/x.need)[0];
 const ci = CRAFTS.findIndex(c => c[0]===a.KDISC[l.k]), cc = CRAFTS[ci], opened = s.gate && s.gate.open && !b.gate;
 const ov = document.createElement("div"); ov.className = "sg-ov"; ov.setAttribute("role","status");
 ov.innerHTML = '<div class="sg-stage">'+leafHTML(s,{lines:2})+'<img class="sg-quill" src="art/feather5.webp" alt=""><div class="sg-tally"><div class="sg-gain" style="--c:'+(cc?cc[3]:"#efc765")+'"><b>+'+a.inkOf(l)*(1+(ex.goats?1:0)+(ex.twice?1:0))+' ink</b><span>'+(cc?cc[1]+' strand '+(s.strands[ci]>=1?"closed":Math.floor(s.strands[ci]*100)+"% around"):"An oath, one step nearer")+'</span></div>'+
  (ex.goats?'<div class="oa-also">The goats have risen. Counted twice.</div>':'')+(ex.twice?'<div class="oa-also">Your rune doubled this deed.</div>':'')+(ex.home?'<div class="oa-also">Both ravens are home. +15 renown.</div>':'')+
  (ex.oath?'<div class="sg-nr" style="--c:#efc765"><span>'+Oath.sealHTML(ex.oath.o,1)+'</span><div><b>'+esc(ex.oath.o.t[0].toUpperCase()+ex.oath.o.t.slice(1))+'</b><i style="--f:'+ex.oath.p.f.toFixed(3)+'"></i></div><em>'+ex.oath.p.have+'/'+ex.oath.p.need+'</em></div>':'')+
  (moved && !struck.length && !ex.oath ? '<div class="sg-nr"><span class="sg-gl">'+moved.g+'</span><div><b>'+esc(moved.t)+'</b><i style="--f:'+(b.runes[moved.i].have/moved.need).toFixed(3)+'"></i></div><em>'+N(moved.have)+'/'+N(moved.need)+'</em></div>' : '')+'</div>'+
  struck.map(r => '<div class="sg-strike"><span>'+r.g+'</span><b>'+esc(r.n)+' is struck</b><em>'+esc(r.t)+'</em></div>').join("")+
  (ex.kept ? '<div class="sg-strike oath">'+Oath.sealHTML(ex.kept)+'<b>The oath is kept</b><em>Shade swore to '+esc(ex.kept.t)+', and did.</em></div>' : '')+
  (opened ? '<div class="sg-strike gate"><span>'+ROMAN[s.i]+'</span><b>The leaf is finished</b><em>'+esc(s.nx.n)+' waits in the Ascent tab</em></div>' : '')+'</div>';
 document.body.appendChild(ov);
 const el = ov.querySelector(".sg-leaf"), cv = el.querySelector(".sg-paint"), pl = el.querySelector(".sg-plait"), qu = ov.querySelector(".sg-quill"), pic = el.querySelector(".sg-pic"), lns = el.querySelectorAll(".sg-ln"), ln = lns[lns.length-1], pct = el.querySelector(".sg-head span:last-child"), bar = ov.querySelector(".sg-tally .sg-nr i");
 el._busy = true; let raf = 0, tms = [], over = false; const later = (fn,ms) => tms.push(setTimeout(fn,ms));
 const end = now => { if(over) return; over = true; cancelAnimationFrame(raf); tms.forEach(clearTimeout); live = null; ov.classList.remove("on"); setTimeout(() => ov.remove(), now?0:380); };
 live = {end}; ov.addEventListener("click", () => end());
 // wrap the new line in letters so the quill can write it
 const node = [...ln.childNodes].pop(), chars = [...node.textContent], w = document.createElement("span"); w.innerHTML = chars.map(c => '<u>'+esc(c)+'</u>').join(""); node.replaceWith(w); const us = [...w.children];
 await pigments(k); if(over) return;
 if(window.Oath) Oath.tear(el, Oath.bites());
 plait(pl, el.offsetWidth, el.offsetHeight, b.strands); paint(cv, k, b.f, 1, 0); pct.textContent = Math.floor(b.f*100)+"%";
 requestAnimationFrame(() => ov.classList.add("on"));
 const base = ov.querySelector(".sg-stage").getBoundingClientRect.bind(ov.querySelector(".sg-stage"));
 const quillTo = (x,y,rot) => { qu.style.transform = "translate("+x+"px,"+y+"px) translate(-44%,-97%) rotate("+rot+"deg)"; };
 const strike = t => ov.querySelectorAll(".sg-strike").forEach((e,i) => later(() => { ov.querySelectorAll(".sg-strike.on").forEach(o => o.classList.remove("on")); e.classList.add("on"); }, t+i*2300));
 const nS = struck.length + (opened?1:0) + (ex.kept?1:0);
 if(RM()){ plait(pl, el.offsetWidth, el.offsetHeight, s.strands); paint(cv,k,s.f,1,0); us.forEach(u => u.className = "w"); qu.remove(); if(bar && moved && !ex.oath) bar.style.setProperty("--f",(moved.have/moved.need).toFixed(3)); strike(900); later(end, 3200+nS*2300); return; }
 const P = LEAF_ART[k] ? frontier(k, b.f, Math.max(s.f, b.f+.004)) : [.5,.5], t0 = performance.now()+420, T1 = 1250, T2 = Math.min(1500, 26*us.length+300); let written = 0, rings = false;
 const ease = u => u<.5 ? 2*u*u : 1-Math.pow(-2*u+2,2)/2;
 const tick = now => { if(over) return; const t = now-t0, R = base(), pr = pic.getBoundingClientRect();
  if(t < T1){ const u = ease(clamp(t/T1,0,1)), f = b.f+(s.f-b.f)*u; if(t>0 && s.f>b.f) paint(cv,k,f,b.f,1); 
   if(t>0){ const g = b.strands.map((v,i) => v+(s.strands[i]-v)*u); plait(pl, el.offsetWidth, el.offsetHeight, g, b.strands.map((v,i) => s.strands[i]>v ? Math.max(v,.0001) : 0)); pct.textContent = Math.floor(f*100)+"%"; }
   const sw = Math.max(0,1-Math.abs(u*2-1)); quillTo(pr.left-R.left+pr.width*P[0]+Math.sin(t*.018)*26*sw, pr.top-R.top+pr.height*P[1]+Math.cos(t*.013)*18*sw, 14+Math.sin(t*.018)*9); }
  else { const t2 = t-T1, wet = clamp(1-t2/900,0,1); if(t2 < 1000 && s.f>b.f) paint(cv,k,s.f,b.f,wet); if(!rings && t2>500){ rings = true; plait(pl, el.offsetWidth, el.offsetHeight, s.strands); if(bar && moved && !ex.oath) bar.style.setProperty("--f",(moved.have/moved.need).toFixed(3)); ov.classList.add("told"); }
   const n = Math.min(us.length, Math.floor((t2-160)/T2*us.length)); while(written < n) us[written++].className = "w";
   const u = us[clamp(written,0,us.length-1)].getBoundingClientRect(); if(t2 < T2+200) quillTo(u.left-R.left, u.bottom-R.top-3, 24+Math.sin(now*.03)*4); else qu.classList.add("gone");
   if(t2 > Math.max(T2+260,1100)){ return; } }
  raf = requestAnimationFrame(tick); };
 raf = requestAnimationFrame(tick); const fin = 420+T1+T2+300; strike(fin); later(end, fin+1500+nS*2300);
}

document.addEventListener("click", e => {
 const r = e.target.closest("[data-rune]"); if(r){ const x = runes()[+r.dataset.rune], t = document.getElementById("sgTell"); document.querySelectorAll(".sg-rune.sel").forEach(o => o.classList.remove("sel")); r.classList.add("sel");
  t.innerHTML = '<b>'+esc(x.n)+'</b> · '+esc(x.m)+'<br>'+esc(x.t)+(x.ok ? ". Struck." : ' · '+N(x.have)+' of '+N(x.need))+(window.Oath?Oath.runeActs(x):""); return; }
 const lf = e.target.closest("[data-leaf]"); if(lf && !lf.disabled) readLeaf(+lf.dataset.leaf);
});
window.Saga = {ribbon, deskCard, mountDesk, pageHTML, bookHTML, mountPage, snap, play, runeCount, runes, state, line, readLeaf, LEAF_ART};
})();
