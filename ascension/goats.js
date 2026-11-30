/* Tanngrisnir & Tanngnjóstr: Thor's goats take over the ravens' branch from time to time.
   Huginn and Muninn warp out on a flash of Bifröst and the goats warp in. The goats get eaten every night
   and come back every morning, so they have strong opinions about "Bro, I'm Not An Undead".
   Shared by the Ascension Log and the Arjuun Codex: same file in both apps. */
(function(){
"use strict";
const RM = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const P = (window.ARJUUN_CFG || {}).prefix || "al";
const PERCH_SEL = P === "al" ? "#pCx" : "#pHero, #pMast";
const rnd = (a,b) => a + Math.random()*(b-a), pick = a => a[Math.floor(Math.random()*a.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

// sprite geometry (fractions of each sprite): hooves, horn tips, mouth, hind hooves (the pivot for rearing up)
const G = {
 tg:{name:"Tanngrisnir", sub:"the Teeth-Barer", src:"goats/tg.webp", ar:579/520, w:.37, foot:.27, d:1,  hoof:.419, hind:.2,  horn:[.698,.04], mouth:[.96,.3], col:"#3d7bff", glow:"rgba(90,160,255,.55)"},
 tn:{name:"Tanngnjóstr", sub:"the Teeth-Grinder", src:"goats/tn.webp", ar:492/520, w:.38, foot:.74, d:-1, hoof:.593, hind:.85, horn:[.285,.04], mouth:[.04,.3], col:"#c98a12", glow:"rgba(255,180,60,.5)"}
};

// ---------------- what they say ----------------
// Two-line exchanges. [who, line]. tg = cocky and loud; tn = deadpan, grinds his teeth, walks with a limp.
const BANTER = [
 [["tg","Thor ate us again last night."],["tn","Bro, we're not undead. We're reheated."]],
 [["tg","Skullius came back from the dead and got a whole serial."],["tn","We do it every morning. Where's OUR webnovel?"]],
 [["tn","[System: Goat resurrected. Bones: mostly intact.]"],["tg","Mostly?"]],
 [["tg","LET'S GET BUSY, SOCKETHOLE!"],["tn","He isn't even writing yet. Sit down."]],
 [["tg","(A/N: Refer to Ch.1742 for my good side.)"],["tn","You don't have a good side. You have a lightning side."]],
 [["tn","Chapter eighteen-hundred-and-something. Still no stockpile."],["tg","Living on the edge. Like us at dinnertime."]],
 [["tg","Twelve hundred words a day? I chew more than that."],["tn","You chew. I grind. That's the whole partnership."]],
 [["tn","Do Deities and Stellars get eaten for dinner?"],["tg","Only the ones without a chapter buffer."]],
 [["tg","Breaking Chasms? I break chariots."],["tn","You broke one. Once. Let it go."]],
 [["tg","Odin's ravens get a branch. We get a skillet."],["tn","Not today. Today we get the branch."]],
 [["tn","Readers are like Thor's appetite."],["tg","They always come back for the next chapter."]],
 [["tg","Huginn and Muninn say hi."],["tn","They said the Log looks emptier than Thor's plate."]],
 [["tn","My leg still clicks from the Þjálfi incident."],["tg","Write it into a chapter. Trauma is content."]],
 [["tg","If Skullius is a Hybrid, what are we?"],["tn","Leftovers with ambition."]],
 [["tn","[System Notification: Your goat has died. Again.]"],["tg","Skip the cutscene. We've seen it."]],
 [["tg","Forty chapters a month, he says."],["tn","Forty dinners a month, Thor says. We relate."]]
];
const SOLO = {
 tg:["Kraa? No. MEEEH. Wrong bird.","Bifröst express! Tanngrisnir has arrived.","Bones intact. Ego intact. Let's go.","I bare my teeth at blank pages.",
     "Every morning I wake up and choose violence. Then I pull a chariot.","Mjölnir-certified. Hand-resurrected. Sockethole-approved.",
     "One chapter. One. Then you can watch us headbutt."],
 tn:["*grinds teeth* ...Write.","I've died more times than your drafts.","Undead? No. Just very well-rested.","Thor's asleep. We're on break.",
     "My leg's fine. Stop looking at my leg.","A chapter a day keeps the skillet away.","I'm not chewing. I'm thinking. Loudly."]
};
// lines that use your live BINAUI numbers from the Ascension Log
function liveLines(p){
 const out = [], b = p && p.binaui;
 if(!b) return out;
 if(b.today > 0) out.push(["tg", b.today === 1 ? "A chapter already today? Thor might skip us for dinner." : b.today+" chapters today?! Thor's eating salad tonight."]);
 else out.push(["tn","Zero BINAUI chapters today. The skillet is warming up."]);
 if(b.week != null) out.push(["tn", b.week+" of 10 BINAUI chapters this week. "+(b.week >= 10 ? "We live to be eaten another day." : "Keep going. We're hungry for plot.")]);
 if(b.buffer != null) out.push(b.buffer > 0 ? ["tg", b.buffer+" chapter"+(b.buffer===1?"":"s")+" banked. That's more bones than I have."] : ["tg","Buffer: "+b.buffer+". That's a goat-on-a-spit kind of number."]);
 if(p.date && !p.counted) out.push(["tn","No XP yet today. Watching goats is not a deed."]);
 return out;
}
const ARRIVE = [[["tg","Bifröst express! We were mid-dinner."],["tn","We WERE dinner."]],[["tn","Huginn and Muninn are on a break."],["tg","So are we. From being eaten."]]];
const LEAVE = [["tn","Thor's whistling. Chariot duty."],["tg","Write that chapter before we're back on the menu!"]];

// ---------------- live numbers ----------------
let pulse = null;
async function loadPulse(){
 if(window.__azPulse && window.__azPulse.binaui){ pulse = window.__azPulse; return; }
 const c = window.__azClient; if(!c) return;
 try{ const r = await c.from("kv").select("v").eq("k","al/pulse").maybeSingle(); if(r.data && r.data.v) pulse = r.data.v; }catch(e){}
}

// ---------------- styles ----------------
const CSS = `
.perch.gt-on .rv{visibility:hidden}
.perch.gt-on .say{display:none!important}
.gt{position:absolute;z-index:3;cursor:pointer;transform-origin:var(--hx) 100%;-webkit-tap-highlight-color:transparent}
.gt .gm,.gt .gb{position:absolute;inset:0}
.gt .gb{animation:gtBreath 3.8s cubic-bezier(.37,0,.63,1) infinite;transform-origin:var(--hx) 100%}
.gt.tn .gb{animation-duration:4.4s;animation-delay:-1.3s}
.gt img{position:absolute;inset:0;width:100%;height:100%;display:block;-webkit-user-drag:none;user-select:none;filter:drop-shadow(0 0 5px var(--glow))}
.gt .gm{transform-origin:var(--hx) 100%}
.gt.hop .gm{animation:gtHop .9s cubic-bezier(.3,0,.3,1)}
.gt.nod .gm{animation:gtNod 1.3s cubic-bezier(.37,0,.63,1)}
.gt.rear .gm{transform-origin:var(--hind) 100%;animation:gtRear 1.2s cubic-bezier(.3,0,.3,1)}
.gt.butt .gm{animation:gtButt .95s cubic-bezier(.4,0,.2,1)}
.gt.shake .gm{animation:gtShake .75s linear}
.gt.chew .gm{animation:gtChew 1.6s linear}
.gt.limp .gm{transform-origin:var(--hind) 100%;animation:gtLimp 1s cubic-bezier(.3,0,.3,1)}
.gt.dead .gm{transform-origin:50% 55%;animation:gtFaint 3.4s cubic-bezier(.3,0,.3,1) forwards}
.gt.crackle img{animation:gtCrackle .6s steps(6)}
@keyframes gtBreath{0%,100%{transform:none}50%{transform:scale(1.006,1.014)}}
@keyframes gtHop{0%,100%{transform:none}14%{transform:translateY(1.5%) scale(1.04,.94)}46%{transform:translateY(-17%) scale(.97,1.04) rotate(calc(var(--d)*-2deg))}76%{transform:translateY(1%) scale(1.05,.93)}88%{transform:translateY(-1.2%) scale(.99,1.02)}}
@keyframes gtNod{0%,100%{transform:none}18%{transform:rotate(calc(var(--d)*1.8deg))}38%{transform:rotate(calc(var(--d)*-.9deg))}58%{transform:rotate(calc(var(--d)*1.5deg))}78%{transform:rotate(calc(var(--d)*-.4deg))}}
@keyframes gtRear{0%,100%{transform:none}12%{transform:scale(1.03,.95)}34%,62%{transform:rotate(calc(var(--d)*-11deg)) translateY(-1%)}80%{transform:rotate(calc(var(--d)*1.5deg)) scale(1.04,.95)}90%{transform:scale(.99,1.02)}}
@keyframes gtButt{0%,100%{transform:none}30%{transform:translateX(calc(var(--d)*-4%)) rotate(calc(var(--d)*-3deg))}54%{transform:translateX(calc(var(--d)*7%)) rotate(calc(var(--d)*5deg))}62%{transform:translateX(calc(var(--d)*4.5%)) rotate(calc(var(--d)*1deg))}}
@keyframes gtShake{0%,100%{transform:none}10%{transform:rotate(1.6deg) scale(1.02)}20%{transform:rotate(-1.5deg) scale(1.025)}30%{transform:rotate(1.3deg) scale(1.025)}40%{transform:rotate(-1.1deg) scale(1.02)}50%{transform:rotate(.9deg) scale(1.015)}60%{transform:rotate(-.6deg) scale(1.01)}72%{transform:rotate(.3deg)}}
@keyframes gtChew{0%,100%{transform:none}10%,30%,50%,70%,90%{transform:rotate(calc(var(--d)*.7deg)) scale(1,.995)}20%,40%,60%,80%{transform:rotate(calc(var(--d)*-.4deg))}}
@keyframes gtLimp{0%,100%{transform:none}20%{transform:translateY(1%) scale(1.03,.95)}50%{transform:translateY(-9%) rotate(calc(var(--d)*4deg))}72%{transform:translateY(.5%) rotate(calc(var(--d)*-3deg)) scale(1.03,.96)}86%{transform:rotate(calc(var(--d)*1.5deg))}}
@keyframes gtFaint{0%{transform:none}8%{transform:scale(1.04,.94)}20%{transform:translateY(-22%) rotate(calc(var(--d)*70deg))}34%{transform:translateY(4%) rotate(calc(var(--d)*180deg)) scale(1.04,.94)}42%{transform:translateY(1%) rotate(calc(var(--d)*176deg))}50%,62%,74%,86%{transform:translateY(2%) rotate(calc(var(--d)*180deg))}56%,80%{transform:translateY(2%) rotate(calc(var(--d)*181.5deg))}100%{transform:translateY(2%) rotate(calc(var(--d)*180deg))}}
@keyframes gtCrackle{0%,100%{filter:drop-shadow(0 0 5px var(--glow))}33%{filter:drop-shadow(0 0 12px var(--glow)) brightness(1.5)}66%{filter:drop-shadow(0 0 3px var(--glow)) brightness(.95)}}
.gsay{position:absolute;top:-5%;max-width:44%;z-index:6;background:color-mix(in srgb,var(--surface,var(--page,#fff)) 96%,transparent);color:var(--fg,var(--ink,#161927));border:1.5px solid color-mix(in srgb,var(--fg,var(--ink,#161927)) 70%,transparent);border-radius:14px;padding:7px 10px;font-size:12.5px;line-height:1.3;font-weight:600;box-shadow:0 6px 18px rgba(0,0,0,.18);opacity:0;transform:translateY(6px) scale(.96);transition:opacity .25s,transform .35s cubic-bezier(.3,1.4,.5,1);pointer-events:none}
.gsay.on{opacity:1;transform:none}
.gsay small{display:block;font-size:9.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;margin-bottom:2px}
.gsay.tg{left:0}.gsay.tg small{color:#3d7bff}.gsay.tn{right:0;text-align:right}.gsay.tn small{color:#c98a12}
.gsay::after{content:"";position:absolute;bottom:-7px;width:11px;height:11px;background:inherit;border-right:inherit;border-bottom:inherit;transform:rotate(45deg)}
.gsay.tg::after{right:20%}.gsay.tn::after{left:20%}
.gspk{position:absolute;z-index:5;width:5px;height:5px;margin:-2.5px;border-radius:50%;pointer-events:none;background:#fff;box-shadow:0 0 6px 2px var(--c);animation:gSpk var(--t,.7s) cubic-bezier(.2,.7,.3,1) forwards}
@keyframes gSpk{0%{transform:none;opacity:1}100%{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}
.gclack{position:absolute;z-index:6;font:900 13px/1 system-ui,sans-serif;letter-spacing:.06em;color:#fff;text-shadow:0 0 6px #7fb2ff,0 0 12px #ffc35a;transform:translate(-50%,-50%);pointer-events:none;animation:gClack .8s cubic-bezier(.3,1.5,.5,1) forwards}
@keyframes gClack{0%{opacity:0;transform:translate(-50%,-30%) scale(.4)}25%{opacity:1;transform:translate(-50%,-60%) scale(1.15)}100%{opacity:0;transform:translate(-50%,-120%) scale(1)}}
.gbolt{position:absolute;z-index:7;pointer-events:none;overflow:visible}
.gbolt path{fill:none;stroke:#fff;stroke-width:2.2;stroke-linejoin:round;filter:drop-shadow(0 0 4px #7fb2ff) drop-shadow(0 0 10px #8a6dff)}
.gbolt{animation:gBolt .5s steps(5) forwards}
@keyframes gBolt{0%,40%,80%{opacity:1}20%,60%{opacity:.25}100%{opacity:0}}
.gflash{position:absolute;inset:-10%;z-index:6;pointer-events:none;background:radial-gradient(circle at var(--fx) var(--fy),rgba(255,255,255,.95),rgba(170,200,255,.4) 18%,transparent 45%);animation:gFlash .55s ease-out forwards}
@keyframes gFlash{0%{opacity:0}15%{opacity:1}100%{opacity:0}}
/* ---- Bifröst ---- */
.bf-beam{position:absolute;z-index:6;pointer-events:none;transform-origin:50% 100%;border-radius:50% 50% 10px 10px/20% 20% 10px 10px;opacity:.88;
 background:linear-gradient(90deg,transparent 0,rgba(255,77,109,.55) 10%,rgba(255,179,71,.7) 22%,rgba(255,242,117,.75) 34%,rgba(109,255,176,.75) 46%,rgba(77,210,255,.8) 58%,rgba(138,109,255,.75) 72%,rgba(255,109,217,.6) 86%,transparent 100%);
 box-shadow:0 0 18px 4px rgba(160,140,255,.45),0 0 40px 10px rgba(90,200,255,.25);filter:blur(1px) saturate(1.5);
 -webkit-mask-image:linear-gradient(transparent,#000 30%,#000 94%,transparent);mask-image:linear-gradient(transparent,#000 30%,#000 94%,transparent);animation:bfBeam 1.9s cubic-bezier(.3,0,.3,1) forwards}
.bf-beam::before{content:"";position:absolute;left:34%;right:34%;top:0;bottom:0;border-radius:inherit;background:linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.95) 45%,#fff);filter:blur(3px);animation:bfCore .18s steps(2) infinite}
.bf-beam::after{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,255,255,.95) 0 1px,transparent 1.6px) 0 0/9px 13px,radial-gradient(circle,rgba(255,255,255,.7) 0 1px,transparent 1.6px) 4px 6px/11px 17px;animation:bfRise .5s linear infinite}
@keyframes bfCore{50%{opacity:.75}}
@media (prefers-color-scheme:dark){.bf-beam{mix-blend-mode:screen;opacity:.95}}
@keyframes bfBeam{0%{transform:scaleX(0);opacity:0}12%{transform:scaleX(1.15);opacity:1}20%{transform:scaleX(.92)}28%{transform:scaleX(1.04)}36%,72%{transform:scaleX(1);opacity:1}100%{transform:scaleX(0);opacity:0}}
@keyframes bfRise{to{background-position:0 -26px,4px -28px}}
.bf-ring{position:absolute;z-index:6;pointer-events:none;width:30%;aspect-ratio:3/1;transform:translate(-50%,-50%) scale(.2);border-radius:50%;
 background:conic-gradient(from 0deg,#ff4d6d,#ffb347,#fff275,#6dffb0,#4dd2ff,#8a6dff,#ff6dd9,#ff4d6d);-webkit-mask:radial-gradient(closest-side,transparent 62%,#000 66%,#000 78%,transparent 82%);mask:radial-gradient(closest-side,transparent 62%,#000 66%,#000 78%,transparent 82%);animation:bfRing .9s cubic-bezier(.2,.7,.3,1) forwards}
@keyframes bfRing{0%{opacity:1;transform:translate(-50%,-50%) scale(.2)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.8)}}
.bf-rune{position:absolute;z-index:7;pointer-events:none;font:700 12px/1 serif;color:#fff;text-shadow:0 0 6px #8a6dff,0 0 10px #4dd2ff;animation:bfRune 1.3s cubic-bezier(.3,0,.4,1) forwards}
@keyframes bfRune{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translateY(-120px) scale(1.1)}}
.perch .rv.bf-out,.perch .gt.bf-out{animation:bfOut .75s cubic-bezier(.6,0,.8,.4) forwards!important}
.perch .rv.bf-in,.perch .gt.bf-in{animation:bfIn 1s cubic-bezier(.2,.8,.3,1) both!important}
@keyframes bfOut{0%{transform:none;filter:none;opacity:1}35%{transform:scale(.7,1.12);filter:brightness(1.8) drop-shadow(3px 0 0 rgba(255,0,90,.7)) drop-shadow(-3px 0 0 rgba(0,200,255,.7))}100%{transform:translateY(-34%) scale(.02,2.3);filter:brightness(5) drop-shadow(6px 0 0 rgba(255,0,90,.8)) drop-shadow(-6px 0 0 rgba(0,200,255,.8));opacity:0}}
@keyframes bfIn{0%{transform:translateY(-40%) scale(.02,2.4);filter:brightness(5) drop-shadow(6px 0 0 rgba(255,0,90,.8)) drop-shadow(-6px 0 0 rgba(0,200,255,.8));opacity:0}40%{transform:translateY(-8%) scale(.45,1.35);filter:brightness(2.4) drop-shadow(3px 0 0 rgba(255,0,90,.6)) drop-shadow(-3px 0 0 rgba(0,200,255,.6));opacity:1}66%{transform:scale(1.08,.9);filter:brightness(1.25)}82%{transform:scale(.98,1.03);filter:none}100%{transform:none;filter:none}}
@media (prefers-reduced-motion:reduce){.gt .gb,.gt .gm{animation:none!important}}
`;
let styled = false;
function style(){ if(styled) return; styled = true; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }

// ---------------- the perch ----------------
const S = {who:"ravens", busy:false, since:Date.now(), until:0, nextSwap:0, visMs:0, last:0, talkAt:0, moveAt:0, died:false, timers:[]};
try{ const v = JSON.parse(sessionStorage.getItem("az-perch-"+P)||"null"); if(v && v.who==="goats" && v.until > Date.now()){ S.who = "goats"; S.until = v.until; } }catch(e){}
const save = () => { try{ sessionStorage.setItem("az-perch-"+P, JSON.stringify({who:S.who, until:S.until})); }catch(e){} };
const perches = () => [...document.querySelectorAll(PERCH_SEL)].filter(p => p.querySelector(".rv"));
const main = () => perches().find(p => p.id === "pCx" || p.id === "pHero");
function onScreen(p){ if(!p || !p.isConnected || document.hidden) return false; const r = p.getBoundingClientRect(); return r.width > 40 && r.bottom > 60 && r.top < innerHeight - 60; }
// where each raven's feet are, as fractions of the perch (from the rig itself, so it follows any layout)
function feet(p, k){
 const b = p.querySelector('.rv[data-rv="'+k+'"] > .lyr.body'); const F = k==="h" ? [.67,.87] : [.51,.84];
 if(!b || !p.offsetWidth) return k==="h" ? [.31,.79] : [.71,.78];
 return [(b.offsetLeft + b.offsetWidth*F[0])/p.offsetWidth, (b.offsetTop + b.offsetHeight*F[1])/p.offsetHeight];
}
function place(p){
 const W = p.offsetWidth, H = p.offsetHeight; if(!W) return;
 const fh = feet(p,"h"), fm = feet(p,"m");
 for(const k of ["tg","tn"]){
  const g = G[k], el = p.querySelector(".gt."+k); if(!el) continue;
  const w = W*g.w, h = w*g.ar, fx = k==="tg" ? g.foot : g.foot, fy = (k==="tg" ? fh[1] : fm[1]) + .012;
  el.style.width = w+"px"; el.style.height = h+"px"; el.style.left = (fx*W - g.hoof*w)+"px"; el.style.top = (fy*H - h)+"px";
 }
}
function ensure(p){
 style();
 if(!p.querySelector(".gt")){
  const big = p.id === "pCx" || p.id === "pHero";
  p.insertAdjacentHTML("beforeend", ["tg","tn"].map(k => { const g = G[k];
   return '<div class="gt '+k+'" data-gt="'+k+'" hidden style="--d:'+g.d+';--hx:'+(g.hoof*100)+'%;--hind:'+(g.hind*100)+'%;--glow:'+g.glow+'"><div class="gm"><div class="gb"><img src="'+g.src+'" alt="" draggable="false"></div></div></div>'; }).join("")
   + (big ? '<div class="gsay tg"></div><div class="gsay tn"></div>' : ''));
  if(!p._gtRO && "ResizeObserver" in window){ p._gtRO = new ResizeObserver(() => place(p)); p._gtRO.observe(p); }
 }
 place(p);
 const on = S.who === "goats" && !S.busy;
 if(!S.busy){ p.classList.toggle("gt-on", S.who === "goats"); p.querySelectorAll(".gt").forEach(g => g.hidden = S.who !== "goats"); }
 return on;
}
const goatEls = k => perches().map(p => p.querySelector(".gt."+k)).filter(Boolean);
function anim(k, cls, ms){ goatEls(k).forEach(el => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); clearTimeout(el["_"+cls]); el["_"+cls] = setTimeout(() => el.classList.remove(cls), ms); }); }

// ---------------- effects ----------------
function pt(p, k, which){ const el = p.querySelector(".gt."+k), g = G[k]; if(!el) return [0,0]; const v = g[which];
 return [el.offsetLeft + el.offsetWidth*v[0], el.offsetTop + el.offsetHeight*v[1]]; }
function sparks(k, n, color){
 const p = main(); if(!p || !onScreen(p)) return; const [x,y] = pt(p,k,"horn");
 for(let i=0;i<(n||8);i++){ const s = document.createElement("i"); s.className = "gspk"; const a = rnd(0,Math.PI*2), r = rnd(14,38);
  s.style.cssText = "left:"+(x+rnd(-8,8))+"px;top:"+(y+rnd(-4,10))+"px;--x:"+(Math.cos(a)*r)+"px;--y:"+(Math.sin(a)*r - 8)+"px;--t:"+rnd(.45,.85)+"s;--c:"+(color||G[k].col);
  p.appendChild(s); setTimeout(() => s.remove(), 900); }
}
function clack(text){ const p = main(); if(!p || !onScreen(p)) return;
 const a = pt(p,"tg","mouth"), b = pt(p,"tn","mouth"), d = document.createElement("div"); d.className = "gclack"; d.textContent = text || "CLACK!";
 d.style.left = ((a[0]+b[0])/2)+"px"; d.style.top = (Math.min(a[1],b[1]) - 6)+"px"; p.appendChild(d); setTimeout(() => d.remove(), 850);
 sparks("tg",6,"#ffc35a"); sparks("tn",6,"#7fb2ff"); }
function bolt(p, x, y){
 const H = y + p.offsetHeight*.25, svg = document.createElementNS("http://www.w3.org/2000/svg","svg"); svg.setAttribute("class","gbolt");
 svg.style.cssText = "left:0;top:"+(-p.offsetHeight*.25)+"px;width:"+p.offsetWidth+"px;height:"+H+"px"; svg.setAttribute("viewBox","0 0 "+p.offsetWidth+" "+H);
 let d = "M"+(x+rnd(-20,20))+" 0", cx = x; for(let i=1;i<=7;i++){ cx = x + rnd(-14,14)*(1-i/8); d += " L"+cx+" "+(H*i/7); }
 svg.innerHTML = '<path d="'+d+'"/>'; p.appendChild(svg); setTimeout(() => svg.remove(), 520);
 const f = document.createElement("div"); f.className = "gflash"; f.style.setProperty("--fx", (x/p.offsetWidth*100)+"%"); f.style.setProperty("--fy", (y/p.offsetHeight*100)+"%");
 p.appendChild(f); setTimeout(() => f.remove(), 600);
}

// ---------------- talking ----------------
const BUSYT = {tg:0, tn:0};
function say(k, line, ms){
 const p = main(); if(!p || !onScreen(p)) return false;
 const b = p.querySelector(".gsay."+k); if(!b) return false;
 const o = p.querySelector(".gsay."+(k==="tg"?"tn":"tg")); if(o) o.classList.remove("on");
 b.innerHTML = '<small>'+G[k].name+'</small>'+esc(line);
 anim(k, "nod", 1300); BUSYT[k] = Date.now() + 1500;
 setTimeout(() => b.classList.add("on"), 120); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove("on"), ms || 4200);
 return true;
}
function exchange(ex){ if(!say(ex[0][0], ex[0][1], 3400)) return; S.timers.push(setTimeout(() => { if(S.who==="goats" && !S.busy) say(ex[1][0], ex[1][1], 3800); }, 2900)); }
function talk(){
 const live = liveLines(pulse), r = Math.random();
 if(live.length && r < .3){ const l = pick(live); say(l[0], l[1]); return; }
 if(r < .72) exchange(pick(BANTER)); else { const k = Math.random()<.5 ? "tg" : "tn"; say(k, pick(SOLO[k])); }
}

// ---------------- moves ----------------
function move(){
 const r = Math.random();
 if(r < .16){ anim("tg","hop",900); setTimeout(() => sparks("tg",5),380); }
 else if(r < .3){ anim("tn","limp",1000); }
 else if(r < .42){ anim("tg","rear",1200); setTimeout(() => sparks("tg",10),400); }
 else if(r < .54){ anim("tn","chew",1600); }
 else if(r < .66){ anim("tg","butt",950); anim("tn","butt",950); setTimeout(() => clack(pick(["CLACK!","BONK!","KRAK!"])), 500); }
 else if(r < .78){ const k = Math.random()<.5 ? "tg" : "tn"; anim(k,"shake",750); anim(k,"crackle",600); sparks(k,7); }
 else if(r < .88){ anim("tn","rear",1200); setTimeout(() => sparks("tn",10),400); }
 else if(!S.died && Date.now() - S.since > 15000){ faint(); }
 else { anim("tg","hop",900); }
}
// the running gag: one keels over, Thor's hammer brings him back
function faint(){
 S.died = true; const k = Math.random()<.5 ? "tg" : "tn", o = k==="tg" ? "tn" : "tg";
 anim(k, "dead", 3400); BUSYT[k] = BUSYT[o] = Date.now() + 5200;
 S.timers.push(setTimeout(() => say(o, pick(["Not again.","He's fine. Probably.","[System: Goat has fainted. Respawn in 3... 2...]"]), 2400), 700));
 S.timers.push(setTimeout(() => { const p = main(); if(p && onScreen(p)){ const [x,y] = pt(p,k,"horn"); bolt(p, x, y); } }, 3000));
 S.timers.push(setTimeout(() => { anim(k,"hop",900); sparks(k,12); say(k, pick(["BRO, I'M NOT AN UNDEAD!","Mjölnir-certified. I'm back.","Let's get busy, Sockethole!"]), 3200); }, 3420));
}

// ---------------- Bifröst ----------------
const RUNES = "ᛒᛁᚠᚱᛟᛋᛏᚦᚢᚨᛗᛃ";
function warp(toGoats){
 const ps = perches(); if(!ps.length) return;
 S.busy = true; S.timers.forEach(clearTimeout); S.timers = [];
 ps.forEach(p => { ensure(p); p.querySelectorAll(".gsay.on, .say.on").forEach(b => b.classList.remove("on")); });
 const fast = RM();
 ps.forEach(p => {
  const W = p.offsetWidth, H = p.offsetHeight, pts = [feet(p,"h"), feet(p,"m")], gpos = [[G.tg.foot, pts[0][1]], [G.tn.foot, pts[1][1]]];
  const outs = toGoats ? [p.querySelector('.rv[data-rv="h"]'), p.querySelector('.rv[data-rv="m"]')] : [p.querySelector(".gt.tg"), p.querySelector(".gt.tn")];
  const ins  = toGoats ? [p.querySelector(".gt.tg"), p.querySelector(".gt.tn")] : [p.querySelector('.rv[data-rv="h"]'), p.querySelector('.rv[data-rv="m"]')];
  if(fast){ return; }
  [0,1].forEach(i => {
   const x = (toGoats ? pts[i][0]*.5 + gpos[i][0]*.5 : pts[i][0]*.5 + gpos[i][0]*.5)*W, y = gpos[i][1]*H;
   setTimeout(() => {
    const beam = document.createElement("div"); beam.className = "bf-beam"; const bw = W*.24;
    beam.style.cssText = "left:"+(x-bw/2)+"px;width:"+bw+"px;top:"+(-H*.45)+"px;height:"+(y+H*.45+4)+"px"; p.appendChild(beam); setTimeout(() => beam.remove(), 2000);
    setTimeout(() => { const o = outs[i]; if(o){ o.classList.add("bf-out"); } }, 330);
    setTimeout(() => {
     const ring = document.createElement("div"); ring.className = "bf-ring"; ring.style.left = x+"px"; ring.style.top = y+"px"; p.appendChild(ring); setTimeout(() => ring.remove(), 950);
     const f = document.createElement("div"); f.className = "gflash"; f.style.setProperty("--fx",(x/W*100)+"%"); f.style.setProperty("--fy",(y/H*100)+"%"); p.appendChild(f); setTimeout(() => f.remove(), 600);
     for(let r=0;r<5;r++){ const s = document.createElement("span"); s.className = "bf-rune"; s.textContent = RUNES[Math.floor(Math.random()*RUNES.length)];
      s.style.left = (x + rnd(-bw*.3,bw*.3))+"px"; s.style.top = (y - rnd(0,H*.25))+"px"; s.style.animationDelay = (r*90)+"ms"; p.appendChild(s); setTimeout(() => s.remove(), 1800); }
    }, 1000);
   }, i*160);
  });
 });
 const swapAt = fast ? 0 : 1180, endAt = fast ? 0 : 2400;
 setTimeout(() => {
  S.who = toGoats ? "goats" : "ravens";
  perches().forEach(p => {
   p.classList.toggle("gt-on", toGoats);
   p.querySelectorAll(".gt").forEach(g => { g.hidden = !toGoats; g.classList.remove("bf-out"); if(toGoats && !fast){ g.classList.remove("bf-in"); void g.offsetWidth; g.classList.add("bf-in"); } });
   p.querySelectorAll(".rv").forEach(r => { r.classList.remove("bf-out"); if(!toGoats && !fast){ r.classList.remove("bf-in"); void r.offsetWidth; r.classList.add("bf-in"); } });
  });
 }, swapAt);
 setTimeout(() => {
  perches().forEach(p => p.querySelectorAll(".bf-in").forEach(e => e.classList.remove("bf-in")));
  S.busy = false; S.since = Date.now(); S.died = false; save();
  if(toGoats){ S.talkAt = Date.now() + 9000; S.moveAt = Date.now() + 3000; loadPulse(); const a = pick(ARRIVE); S.timers.push(setTimeout(() => exchange(a), 500)); }
 }, endAt);
}
function goHome(){ const l = LEAVE; if(say(l[0][0], l[0][1], 2600)) S.timers.push(setTimeout(() => say(l[1][0], l[1][1], 2400), 2300)); S.timers.push(setTimeout(() => warp(false), 4600)); S.busy = true; S.leaving = true; }

// ---------------- the clock ----------------
// The goats only count time while you can actually see the branch. First visit comes quickly so you meet them.
function schedule(first){ S.visMs = 0; S.nextSwap = first ? rnd(35e3, 60e3) : rnd(150e3, 300e3); }
let met = false; try{ met = !!localStorage.getItem("az-goats-met"); }catch(e){}
schedule(!met);
function tick(){
 const now = Date.now(), dt = Math.min(2000, now - (S.last || now)); S.last = now;
 const ps = perches(); ps.forEach(p => { ensure(p); });
 const p = main(), vis = onScreen(p);
 if(!S.busy && vis){
  S.visMs += dt;
  if(S.who === "ravens" && S.visMs >= S.nextSwap){ S.until = now + rnd(100e3, 200e3); S.visMs = 0; S.leaving = false; try{ localStorage.setItem("az-goats-met","1"); }catch(e){} warp(true); }
  else if(S.who === "goats"){
   if(now > S.until && !S.leaving){ goHome(); }
   else if(!S.leaving){
    if(now > S.talkAt && now > BUSYT.tg && now > BUSYT.tn){ talk(); S.talkAt = now + rnd(9e3, 14e3); }
    if(now > S.moveAt && now > BUSYT.tg && now > BUSYT.tn){ move(); S.moveAt = now + rnd(4e3, 7.5e3); }
   }
  }
 }
 if(S.who === "ravens" && S.leaving && !S.busy){ S.leaving = false; schedule(false); }
}
setInterval(tick, 500);
// tap a goat: it reacts and says something
document.addEventListener("click", e => {
 const g = e.target.closest && e.target.closest(".gt"); if(!g || S.busy) return;
 e.stopPropagation(); const k = g.dataset.gt;
 if(k === "tg"){ anim(k, Math.random()<.5 ? "rear" : "hop", 1200); setTimeout(() => sparks(k,10),380); } else { anim(k, Math.random()<.5 ? "limp" : "shake", 1000); sparks(k,7); }
 const live = liveLines(pulse).filter(l => l[0]===k), pool = SOLO[k].map(l => [k,l]).concat(live);
 const l = pick(pool); say(k, l[1]);
}, true);
// #goats in the address bar summons them right away (handy for a preview)
function hashCheck(){ if(/(^|[#&])goats\b/.test(location.hash) && S.who === "ravens" && !S.busy){ S.until = Date.now() + 180e3; setTimeout(() => warp(true), 1200); } }
addEventListener("hashchange", hashCheck); setTimeout(hashCheck, 2500);

window.ArjuunPerch = { get away(){ return S.who === "goats" || S.busy; }, warp, state:S };
})();
