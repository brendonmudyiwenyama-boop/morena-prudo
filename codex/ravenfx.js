/* Huginn & Muninn — the living scene around the moonlit pair.
   - Mist: wisps cut from the painting itself curl up and drift around the birds, behind and in front of them.
   - Runes: HUGINN and MUNINN in Elder Futhark, each rune a deep, bevelled, molten-gold carving, orbiting its raven.
     The near half of each orbit is drawn in front of the bird and the far half behind it, so they read as real depth.
   - Branch: ODIN and ALU carved into the wood, breathing like coals.
   Each rune is rendered once to a sprite; every frame is only drawImage calls, so it stays light on a phone.
   Coordinates are in the 1600×899 scene; canvases cover the whole perch. Pauses when off-screen, hidden or under the gate. */
(function(){
"use strict";
const SW = 1600, SH = 899;
const RM = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
// Elder Futhark, drawn in a 10×16 box
const G = {
 h:"M2 1L2 15M8 1L8 15M2 5L8 11",          // ᚺ hagalaz
 u:"M2 15L2 1L8 5L8 15",                    // ᚢ uruz
 g:"M1 1L9 15M9 1L1 15",                    // ᚷ gebo
 i:"M5 1L5 15",                             // ᛁ isa
 n:"M5 1L5 15M2 6L8 10",                    // ᚾ naudiz
 m:"M2 15L2 1L8 6M8 15L8 1L2 6",            // ᛗ mannaz
 o:"M5 1L9 6L1.5 15M5 1L1 6L8.5 15",        // ᛟ othala
 d:"M1 1L1 15L9 1L9 15L1 1",                // ᛞ dagaz
 a:"M3 1L3 15M3 1L8 4.5M3 5.5L8 9",         // ᚨ ansuz
 l:"M3 15L3 1L8 5"                          // ᛚ laguz
};
const segs = d => { const out=[]; let cur=null; d.replace(/([ML])\s*([\d.\-]+)[ ,]([\d.\-]+)/g,(m,c,x,y)=>{ if(c==="M"){ cur=[]; out.push(cur); } cur.push([+x,+y]); return m; }); return out; };

// ---------- rune sprites: extruded stone-dark body, molten face, hot core, outer bloom ----------
const SPR = {};
function runeSprite(k, U){            // U = px per glyph unit
 const pad = 9*U, w = Math.ceil(10*U + pad*2), h = Math.ceil(16*U + pad*2);
 const c = document.createElement("canvas"); c.width = w; c.height = h;
 const x = c.getContext("2d"), P = segs(G[k]);
 const path = (dx,dy) => { x.beginPath(); P.forEach(pl => pl.forEach((p,j) => { const X = pad+p[0]*U+dx, Y = pad+p[1]*U+dy; j ? x.lineTo(X,Y) : x.moveTo(X,Y); })); };
 x.lineCap = x.lineJoin = "round";
 // bloom
 x.save(); x.shadowColor = "rgba(255,150,40,.95)"; x.shadowBlur = 6*U; path(0,0); x.strokeStyle = "rgba(255,140,30,.6)"; x.lineWidth = 3*U; x.stroke(); x.restore();
 // extrusion: the carving has depth, stepping back into shadow
 for(let s=7; s>=1; s--){ path(s*.34*U, s*.46*U); x.strokeStyle = "rgba("+(26+s*6)+","+(10+s*3)+",4,.97)"; x.lineWidth = 2.7*U; x.stroke(); }
 // bevel rim
 path(0,0); x.strokeStyle = "#6b3109"; x.lineWidth = 2.8*U; x.stroke();
 path(.18*U,.24*U); x.strokeStyle = "#2a1004"; x.lineWidth = 2.1*U; x.stroke();
 // molten face
 const gr = x.createLinearGradient(0, pad, w*.6, h-pad);
 gr.addColorStop(0,"#ffcf6a"); gr.addColorStop(.35,"#f39a2c"); gr.addColorStop(.7,"#c9601a"); gr.addColorStop(1,"#ffb347");
 path(0,0); x.strokeStyle = gr; x.lineWidth = 1.9*U; x.stroke();
 // hot core and a top-left highlight
 path(0,0); x.strokeStyle = "rgba(255,246,214,.95)"; x.lineWidth = .6*U; x.stroke();
 path(-.25*U,-.3*U); x.strokeStyle = "rgba(255,255,240,.55)"; x.lineWidth = .28*U; x.stroke();
 return {c, w, h};
}
function sprite(k, U){ const id = k+U; return SPR[id] || (SPR[id] = runeSprite(k, U)); }

// ---------- per-scene state ----------
const ST = new WeakMap();
let wispImg = null, wispReady = false;
function loadWisps(){ if(wispImg) return; wispImg = new Image(); wispImg.onload = () => { wispReady = true; }; wispImg.src = "art/rv5/wisps.webp"; }

function orbiters(){
 const mk = (word, cx, cy, rx, ry, tilt, speed, phase) => word.split("").map((k,i,a) => ({k, cx, cy, rx, ry, tilt, speed, a0: phase + i*(Math.PI*2/a.length), bob: Math.random()*6.28}));
 return [].concat(
  mk("hugin", 430, 360, 360, 120, -.18, .085, .3),   // around Huginn: thought, a little quicker
  mk("munin", 1120, 450, 330, 110, .16, -.07, 2.0)    // around Muninn: memory, slower, the other way round
 );
}
function setup(el){
 const back = el.querySelector("canvas.fx5.back"), front = el.querySelector("canvas.fx5.front");
 if(!back || !front) return null;
 const s = {el, back, front, bx: back.getContext("2d"), fx: front.getContext("2d"), k: 1, w: 0, orb: orbiters(), wisps: [], t0: performance.now(), last: 0, vis: true};
 if("IntersectionObserver" in window){ const io = new IntersectionObserver(es => { s.vis = es[0].isIntersecting; }); io.observe(el); s.io = io; }
 carveBranch(el);
 for(let i=0;i<14;i++) spawnWisp(s, true);
 ST.set(el, s); return s;
}
function size(s){
 const r = s.el.getBoundingClientRect(); if(!r.width) return false;
 const dpr = Math.min(1.75, devicePixelRatio || 1), w = Math.round(r.width*dpr), h = Math.round(r.height*dpr);
 if(s.back.width !== w || s.back.height !== h){ s.back.width = s.front.width = w; s.back.height = s.front.height = h; }
 s.k = w/SW; return true;
}

// ---------- mist wisps ----------
const ZONES = [ {x:[40,520], y:[140,820], dir:-1}, {x:[1040,1570], y:[240,860], dir:1}, {x:[380,1200], y:[700,880], dir:0} ];
function spawnWisp(s, warm){
 const z = ZONES[Math.random() < .42 ? 0 : Math.random() < .72 ? 1 : 2];
 const life = 7 + Math.random()*6;
 s.wisps.push({
  x: z.x[0] + Math.random()*(z.x[1]-z.x[0]), y: z.y[0] + Math.random()*(z.y[1]-z.y[0]),
  vx: (z.dir*4 + (Math.random()-.5)*10), vy: -(6 + Math.random()*12),
  rot: Math.random()*6.28, vr: (Math.random()-.5)*.18, sc: .55 + Math.random()*.5, gr: .05 + Math.random()*.06,
  tile: Math.floor(Math.random()*8), life, age: warm ? Math.random()*life : 0, front: Math.random() < .3, peak: .35 + Math.random()*.35
 });
}
function drawWisps(s, dt){
 if(!wispReady) return;
 const S = 192;
 for(let i=s.wisps.length-1;i>=0;i--){ const p = s.wisps[i]; p.age += dt;
  if(p.age >= p.life){ s.wisps.splice(i,1); spawnWisp(s); continue; }
  const a = p.age/p.life, fade = Math.sin(Math.PI*a);
  p.x += p.vx*dt + Math.sin(p.age*.7 + p.rot)*3*dt; p.y += p.vy*dt; p.rot += p.vr*dt;
  const X = p.front ? s.fx : s.bx, z = (p.sc + p.gr*p.age) * 230 * s.k;
  X.save(); X.globalAlpha = fade*p.peak*(p.front ? .55 : 1); X.translate(p.x*s.k, p.y*s.k); X.rotate(p.rot);
  X.drawImage(wispImg, (p.tile%4)*S, Math.floor(p.tile/4)*S, S, S, -z/2, -z/2, z, z); X.restore();
 }
}

// ---------- orbiting runes ----------
function drawRunes(s, t){
 const U = 5;                                             // sprite resolution: 5px per glyph unit, glyph is 80px tall
 for(const o of s.orb){
  const th = o.a0 + t*o.speed*Math.PI*2*.5;
  const sn = Math.sin(th), cs = Math.cos(th);
  let x = o.rx*cs, y = o.ry*sn + Math.sin(t*1.3 + o.bob)*9;
  const X0 = o.cx + x*Math.cos(o.tilt) - y*Math.sin(o.tilt), Y0 = o.cy + x*Math.sin(o.tilt) + y*Math.cos(o.tilt);
  const near = (sn + 1)/2;                                 // 0 far, 1 near
  const ctx = sn > 0 ? s.fx : s.bx;
  const sp = sprite(o.k, U);
  const sc = (.6 + .5*near) * 118 * s.k / (16*U);         // ~118 scene px tall when nearest
  const pulse = .78 + .22*Math.sin(t*2.2 + o.bob*3);
  ctx.save(); ctx.globalAlpha = (.38 + .62*near) * pulse; ctx.translate(X0*s.k, Y0*s.k); ctx.rotate(Math.sin(t*.6 + o.bob)*.14);
  ctx.scale(sc, sc); ctx.drawImage(sp.c, -sp.w/2, -sp.h/2); ctx.restore();
  // a faint ember trail
  if(near > .25){ ctx.save(); ctx.globalCompositeOperation = "lighter"; for(let j=1;j<5;j++){ const th2 = th - j*.045*Math.sign(o.speed);
    const x2 = o.rx*Math.cos(th2), y2 = o.ry*Math.sin(th2) + Math.sin(t*1.3 + o.bob)*9;
    const X2 = o.cx + x2*Math.cos(o.tilt) - y2*Math.sin(o.tilt), Y2 = o.cy + x2*Math.sin(o.tilt) + y2*Math.cos(o.tilt);
    ctx.globalAlpha = (.22 - j*.045) * near * pulse; ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.arc(X2*s.k, Y2*s.k, (8 - j*1.4)*s.k, 0, 6.283); ctx.fill(); }
   ctx.restore(); }
 }
}

// ---------- runes carved into the branch (SVG: static depth, only opacity breathes) ----------
function carveBranch(el){
 const svg = el.querySelector("svg.brunes"); if(!svg || svg.firstChild) return;
 const rows = [ {word:"odin", x0:632, y0:640, sc:2.9, gap:44, slope:.05}, {word:"alu", x0:912, y0:688, sc:2.3, gap:33, slope:.08} ];
 let deep = "", face = "", glow = "";
 rows.forEach(r => r.word.split("").forEach((k,i) => {
  const tx = r.x0 + i*r.gap, ty = r.y0 + i*r.gap*r.slope, tr = 'transform="translate('+tx+' '+ty.toFixed(1)+') scale('+r.sc+')"';
  deep += '<path '+tr+' d="'+G[k]+'"/>'; face += '<path '+tr+' d="'+G[k]+'"/>'; glow += '<path '+tr+' d="'+G[k]+'"/>';
 }));
 svg.innerHTML =
  '<defs><linearGradient id="bg5" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset=".5" stop-color="#ff9a2e"/><stop offset="1" stop-color="#d4611a"/></linearGradient>'+
  '<filter id="bb5" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>'+
  '<g class="br-glow" fill="none" stroke="#ff8a1e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" filter="url(#bb5)">'+glow+'</g>'+
  '<g fill="none" stroke="#120703" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".9">'+deep+'</g>'+
  '<g fill="none" stroke="#3a1a06" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.2 1.6)">'+deep+'</g>'+
  '<g class="br-face" fill="none" stroke="url(#bg5)" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round">'+face+'</g>'+
  '<g fill="none" stroke="#fff4d0" stroke-width=".32" stroke-linecap="round" stroke-linejoin="round" opacity=".85">'+face+'</g>';
}

// ---------- loop ----------
function frame(now){
 requestAnimationFrame(frame);
 const scenes = document.querySelectorAll(".perch.scene");
 if(!scenes.length || document.hidden) return;
 const paused = document.body.classList.contains("splashing");
 scenes.forEach(el => {
  const s = ST.get(el) || setup(el); if(!s || !s.vis) return;
  if(!size(s)) return;
  const dt = Math.min(.05, s.last ? (now - s.last)/1000 : .016); s.last = now;
  if(paused && s.drawn) return;
  const t = (now - s.t0)/1000;
  s.bx.setTransform(1,0,0,1,0,0); s.fx.setTransform(1,0,0,1,0,0);
  s.bx.clearRect(0,0,s.back.width,s.back.height); s.fx.clearRect(0,0,s.front.width,s.front.height);
  drawWisps(s, RM() ? 0 : dt);
  drawRunes(s, RM() ? 0 : t);
  s.drawn = true;
 });
}
loadWisps();
requestAnimationFrame(frame);
})();
