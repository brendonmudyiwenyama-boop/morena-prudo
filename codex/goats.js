/* Tanngrisnir & Tanngnjóstr: Thor's war goats take over the ravens' branch from time to time.
   Huginn and Muninn warp out on Bifröst light and the goats warp in. The goats are eaten every night and
   come back every morning, so they have strong opinions about "Bro, I'm Not An Undead".
   Shared by the Ascension Log and the Arjuun Codex: the same file lives in both apps. */
(function(){
"use strict";
const RM = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const DARK = () => !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
const P = (window.ARJUUN_CFG || {}).prefix || "al";
const PERCH_SEL = P === "al" ? "#pCx" : "#pHero, #pMast";
const rnd = (a,b) => a + Math.random()*(b-a), pick = a => a[Math.floor(Math.random()*a.length)];
const clamp = (v,a,b) => v<a ? a : v>b ? b : v, sm = x => { x = clamp(x,0,1); return x*x*(3-2*x); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

// Where each goat stands, fitted to the branch (percent of the perch), plus the points of its own sprite
// (fractions of the sprite): hooves, hind hoof (pivot for rearing), beard and tail pivots, horn span.
const G = {
 tg:{name:"Tanngrisnir", L:10.154, T:25.093, W:33.228, ar:.9925, rot:-4, d:1,
     hind:[.08,.99], hoofC:[.45,.99], beard:[.953,.291], tail:[.142,.438], horn:[.457,.947], col:"#4d8dff",
     glow:"rgba(90,150,255,.55)", motes:["#a98bff","#7fb2ff","#e1d4ff","#5ad8ff"]},
 tn:{name:"Tanngnjóstr", L:47.588, T:23.588, W:33.228, ar:.9351, rot:6, d:-1,
     hind:[.916,.997], hoofC:[.57,.99], beard:[.055,.319], tail:[.91,.49], horn:[.075,.4], col:"#d79a1c",
     glow:"rgba(255,180,60,.5)", motes:["#ffcf6a","#b48cff","#ffe7b0","#ff9d5c"]}
};

// ---------------- what they say ----------------
// tg = cocky, loud, bares his teeth. tn = deadpan, grinds his teeth, walks with a limp since the Þjálfi incident.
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
 [["tg","Forty chapters a month, he says."],["tn","Forty dinners a month, Thor says. We relate."]],
 [["tg","Did you see the Bifröst on the way in?"],["tn","I see it every time I'm digested. Very purple."]],
 [["tn","Skullius has an eye socket you could keep goats in."],["tg","Don't give him ideas. The arc is long enough."]],
 [["tg","A Breaking Chasm opens. What does Skullius do?"],["tn","Falls in. Climbs out. Chapter's done. Repeat daily."]],
 [["tn","Imagine being a Stellar and still getting outwritten."],["tg","By a man with a day job? Humbling."]],
 [["tg","Bro, I'm Not An Undead. Tagline of the century."],["tn","It's also what I say to Thor every morning."]],
 [["tn","Another chapter that ends on a cliffhanger."],["tg","Good. Readers who hang come back. Ask us."]],
 [["tg","The bracket boxes are the best part. [Strength +2]"],["tn","[Patience −5]. Get off my hoof."]],
 [["tn","Who reads the A/N notes?"],["tg","Me. I'm referenced in Ch.1803. Probably."]],
 [["tg","Webnovel readers are out there."],["tn","So is Ragnarök. Write before either shows up."]],
 [["tn","Thor's hammer can bring us back."],["tg","Can it bring back the readers from 2019?"]],
 [["tg","Skullius vs. a Deity. Who wins?"],["tn","Whoever the author writes at 1 a.m."]],
 [["tn","Huginn remembers every draft."],["tg","Muninn forgets them on purpose. That's love."]],
 [["tg","One more chapter and I'll headbutt you for luck."],["tn","You'll headbutt me either way."]],
 [["tn","He writes a hybrid skeleton with feelings."],["tg","And we're goats with a respawn timer. Same genre."]]
];
const SOLO = {
 tg:["Kraa? No. MEEEH. Wrong bird.","Bifröst express! Tanngrisnir has arrived.","Bones intact. Ego intact. Let's go.","I bare my teeth at blank pages.",
     "Every morning I wake up and choose violence. Then I pull a chariot.","Mjölnir-certified. Hand-resurrected. Sockethole-approved.",
     "One chapter. One. Then you can watch us headbutt.","Storm in the wool, chapters in the brain.","Thor's strongest goat. Allegedly. By me.",
     "If the chapter isn't written, I'm eating the outline.","Write like you'll be eaten at sundown. Works for us."],
 tn:["*grinds teeth* ...Write.","I've died more times than your drafts.","Undead? No. Just very well-rested.","Thor's asleep. We're on break.",
     "My leg's fine. Stop looking at my leg.","A chapter a day keeps the skillet away.","I'm not chewing. I'm thinking. Loudly.",
     "I've read your outline. I've also eaten it.","Respawn is overrated. Momentum isn't.","Unimpressed. Write something that impresses me."]
};
function liveLines(p){
 const out = [], b = p && p.binaui;
 if(!b) return out;
 if(b.today > 0) out.push(["tg", b.today === 1 ? "A chapter already today? Thor might skip us for dinner." : b.today+" chapters today?! Thor's eating salad tonight."]);
 else out.push(["tn","Zero BINAUI chapters today. The skillet is warming up."]);
 if(b.week != null) out.push(["tn", b.week+" of 10 BINAUI chapters this week. "+(b.week >= 10 ? "We live to be eaten another day." : "Keep going. We're hungry for plot.")]);
 if(b.buffer != null) out.push(b.buffer > 0 ? ["tg", b.buffer+" chapter"+(b.buffer===1?"":"s")+" banked. That's more bones than I have."] : ["tg","Buffer: "+b.buffer+". That's a goat-on-a-spit kind of number."]);
 if(p.date && !p.counted) out.push(["tn","No XP yet today. Watching goats is not a deed."]);
 if(p.streak > 2) out.push(["tg", p.streak+"-day streak. That's more consecutive days alive than I've ever had."]);
 return out;
}
const ARRIVE = [[["tg","Bifröst express! We were mid-dinner."],["tn","We WERE dinner."]],[["tn","Huginn and Muninn are on a break."],["tg","So are we. From being eaten."]],
 [["tg","Purple light, wet hooves, no Thor. Perfect."],["tn","Smells like ravens up here."]]];
const LEAVE = [[["tn","Thor's whistling. Chariot duty."],["tg","Write that chapter before we're back on the menu!"]],[["tg","Hammer's calling. Gotta go be dinner."],["tn","See you in the next resurrection."]]];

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
.perch>.gt-branch{opacity:0;transition:opacity .45s ease;pointer-events:none}
.perch.gt-on>.gt-branch{opacity:1}
.perch .rv{cursor:pointer}
.gt{position:absolute;z-index:3;transform-origin:0 0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.gt .gw,.gt .gm,.gt .gb,.gt .ly{position:absolute;inset:0}
.gt .gw{transform-origin:var(--hcx) var(--hcy)}
.gt .gm{transform-origin:var(--hcx) var(--hcy);will-change:transform}
.gt .gb{transform-origin:var(--hcx) var(--hcy);animation:gtBreath 3.6s cubic-bezier(.37,0,.63,1) infinite}
.gt.tn .gb{animation-duration:4.2s;animation-delay:-1.4s}
.gt img{position:absolute;inset:0;width:100%;height:100%;display:block;-webkit-user-drag:none;user-select:none;pointer-events:none}
.gt .core{filter:drop-shadow(0 0 4px var(--glow))}
.gt .band{filter:url(#gtFur)}
.gt .tail{transform-origin:var(--tx) var(--ty);animation:gtTail 2.3s cubic-bezier(.37,0,.63,1) infinite}
.gt.tn .tail{animation-duration:2.9s;animation-delay:-.8s}
.gt .beard{transform-origin:var(--bx) var(--by);animation:gtBeard 3.4s cubic-bezier(.37,0,.63,1) infinite}
.gt.tn .beard{animation-duration:2.6s;animation-delay:-1.1s}
.gt .bolt{-webkit-mask-image:linear-gradient(105deg,rgba(0,0,0,.22) 0,rgba(0,0,0,.22) 38%,#000 46%,#000 50%,rgba(0,0,0,.22) 58%,rgba(0,0,0,.22) 100%);mask-image:linear-gradient(105deg,rgba(0,0,0,.22) 0,rgba(0,0,0,.22) 38%,#000 46%,#000 50%,rgba(0,0,0,.22) 58%,rgba(0,0,0,.22) 100%);
 -webkit-mask-size:320% 100%;mask-size:320% 100%;animation:gtCrawl 2.4s linear infinite,gtFlick 3.1s steps(1) infinite}
.gt .bolt.b2{-webkit-mask-image:linear-gradient(75deg,rgba(0,0,0,0) 0,rgba(0,0,0,0) 40%,#000 47%,rgba(0,0,0,0) 55%,rgba(0,0,0,0) 100%);mask-image:linear-gradient(75deg,rgba(0,0,0,0) 0,rgba(0,0,0,0) 40%,#000 47%,rgba(0,0,0,0) 55%,rgba(0,0,0,0) 100%);animation:gtCrawl2 1.7s linear infinite,gtFlick 2.3s steps(1) infinite -.9s;filter:brightness(1.6) drop-shadow(0 0 3px var(--glow))}
.gt.tn .bolt{animation-duration:3.1s,3.7s}.gt.tn .bolt.b2{animation-duration:2.2s,2.9s}
.gt .glow{-webkit-mask-image:linear-gradient(90deg,rgba(0,0,0,.25) 0,rgba(0,0,0,.25) 40%,#000 47%,#000 53%,rgba(0,0,0,.25) 60%,rgba(0,0,0,.25) 100%);mask-image:linear-gradient(90deg,rgba(0,0,0,.25) 0,rgba(0,0,0,.25) 40%,#000 47%,#000 53%,rgba(0,0,0,.25) 60%,rgba(0,0,0,.25) 100%);
 -webkit-mask-size:300% 100%;mask-size:300% 100%;animation:gtRunes 3.4s cubic-bezier(.37,0,.63,1) infinite,gtPulse 1.7s cubic-bezier(.37,0,.63,1) infinite;filter:drop-shadow(0 0 3px var(--glow))}
.gt.surge .bolt{animation-duration:.5s,.35s;filter:brightness(1.9) drop-shadow(0 0 5px var(--glow))}
.gt .aura{position:absolute;inset:0;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;opacity:.42;pointer-events:none;animation:gtAuraB 4.4s cubic-bezier(.37,0,.63,1) infinite}
.gt .aura b{position:absolute;inset:-35%;display:block;background:conic-gradient(from 0deg at 50% 55%,#7b3dff,#b26bff,#ff6ad5,#8a5cff,#5ad8ff,#6a3dff,#d38bff,#7b3dff);filter:blur(4px) saturate(1.2);animation:gtAuraSpin 8s linear infinite}
.gt.tn .aura b{animation-direction:reverse;animation-duration:10s}
.gt .motes{position:absolute;inset:0;pointer-events:none}
.gt .motes i{position:absolute;bottom:20%;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:0 0 5px 1.5px var(--mc);opacity:0;animation:gtMote var(--md) linear infinite var(--mdl)}
@keyframes gtBreath{0%,100%{transform:none}50%{transform:scale(1.007,1.018)}}
@keyframes gtTail{0%,100%{transform:rotate(0)}20%{transform:rotate(calc(var(--d)*-6deg))}32%{transform:rotate(calc(var(--d)*3deg))}44%{transform:rotate(calc(var(--d)*-4deg))}60%{transform:rotate(calc(var(--d)*1deg))}}
@keyframes gtBeard{0%,100%{transform:rotate(0)}30%{transform:rotate(calc(var(--d)*1.6deg))}65%{transform:rotate(calc(var(--d)*-1.3deg))}}
@keyframes gtCrawl{0%{-webkit-mask-position:100% 0;mask-position:100% 0}100%{-webkit-mask-position:0 0;mask-position:0 0}}
@keyframes gtCrawl2{0%{-webkit-mask-position:0 0;mask-position:0 0}100%{-webkit-mask-position:100% 0;mask-position:100% 0}}
@keyframes gtFlick{0%{opacity:1}7%{opacity:.55}9%{opacity:1}31%{opacity:.8}33%{opacity:1}52%{opacity:.4}54%{opacity:1}55%{opacity:.7}57%{opacity:1}81%{opacity:.6}84%{opacity:1}}
@keyframes gtRunes{0%{-webkit-mask-position:100% 0;mask-position:100% 0}100%{-webkit-mask-position:0 0;mask-position:0 0}}
@keyframes gtPulse{0%,100%{opacity:.8}50%{opacity:1}}
@keyframes gtAuraB{0%,100%{opacity:.3}50%{opacity:.55}}
@keyframes gtAuraSpin{to{transform:rotate(360deg)}}
@keyframes gtMote{0%{opacity:0;transform:translate(0,0) scale(.6)}12%{opacity:1}100%{opacity:0;transform:translate(var(--mx),var(--my)) scale(1.1)}}
.gt.hop .gm{animation:gtHop .9s cubic-bezier(.3,0,.3,1)}
.gt.nod .gm{animation:gtNod 1.3s cubic-bezier(.37,0,.63,1)}
.gt.rear .gm{transform-origin:var(--hix) var(--hiy);animation:gtRear 1.25s cubic-bezier(.3,0,.3,1)}
.gt.shake .gm{animation:gtShake .75s linear}
.gt.chew .gm{animation:gtChew 1.6s linear}
.gt.limp .gm{transform-origin:var(--hix) var(--hiy);animation:gtLimp 1s cubic-bezier(.3,0,.3,1)}
.gt.stamp .gm{transform-origin:var(--hix) var(--hiy);animation:gtStamp .7s cubic-bezier(.3,0,.3,1)}
.gt.zapped .gb{animation:gtZap 2.6s cubic-bezier(.3,0,.3,1)}
.gt.zapped .core{animation:gtSinge 2.6s ease-out}
@keyframes gtHop{0%,100%{transform:none}14%{transform:translateY(1.5%) scale(1.04,.94)}46%{transform:translateY(-15%) scale(.97,1.04) rotate(calc(var(--d)*-2deg))}76%{transform:translateY(1%) scale(1.05,.93)}88%{transform:translateY(-1%) scale(.99,1.02)}}
@keyframes gtNod{0%,100%{transform:none}18%{transform:rotate(calc(var(--d)*1.6deg))}38%{transform:rotate(calc(var(--d)*-.8deg))}58%{transform:rotate(calc(var(--d)*1.3deg))}78%{transform:rotate(calc(var(--d)*-.3deg))}}
@keyframes gtRear{0%,100%{transform:none}12%{transform:scale(1.03,.95)}34%,60%{transform:rotate(calc(var(--d)*-14deg)) translateY(-1%)}80%{transform:rotate(calc(var(--d)*1.5deg)) scale(1.04,.95)}90%{transform:scale(.99,1.02)}}
@keyframes gtShake{0%,100%{transform:none}10%{transform:rotate(1.4deg) scale(1.02)}20%{transform:rotate(-1.3deg) scale(1.025)}30%{transform:rotate(1.1deg) scale(1.025)}40%{transform:rotate(-.9deg) scale(1.02)}50%{transform:rotate(.7deg) scale(1.015)}60%{transform:rotate(-.5deg) scale(1.01)}72%{transform:rotate(.25deg)}}
@keyframes gtChew{0%,100%{transform:none}10%,30%,50%,70%,90%{transform:rotate(calc(var(--d)*.6deg)) scale(1,.996)}20%,40%,60%,80%{transform:rotate(calc(var(--d)*-.35deg))}}
@keyframes gtLimp{0%,100%{transform:none}20%{transform:translateY(1%) scale(1.03,.95)}50%{transform:translateY(-8%) rotate(calc(var(--d)*4deg))}72%{transform:translateY(.5%) rotate(calc(var(--d)*-3deg)) scale(1.03,.96)}86%{transform:rotate(calc(var(--d)*1.3deg))}}
@keyframes gtStamp{0%,100%{transform:none}30%{transform:rotate(calc(var(--d)*-5deg))}48%{transform:rotate(calc(var(--d)*.8deg)) scale(1.02,.97)}62%{transform:rotate(calc(var(--d)*-3deg))}78%{transform:rotate(calc(var(--d)*.5deg)) scale(1.015,.98)}}
@keyframes gtZap{0%{transform:none}6%{transform:scale(1.02,.96)}14%{transform:scale(1.16,1.13)}40%{transform:scale(1.14,1.12)}52%{transform:scale(1.12,1.1) rotate(1.4deg)}58%{transform:scale(1.1,1.08) rotate(-1.4deg)}64%{transform:scale(1.07,1.06) rotate(1.1deg)}70%{transform:scale(1.04,1.03) rotate(-.8deg)}80%{transform:scale(1.01,1) rotate(.3deg)}100%{transform:none}}
@keyframes gtSinge{0%{filter:drop-shadow(0 0 4px var(--glow))}5%{filter:brightness(4) saturate(0) drop-shadow(0 0 12px #fff)}12%{filter:brightness(.55) sepia(.6) saturate(1.4) drop-shadow(0 0 4px var(--glow))}55%{filter:brightness(.7) sepia(.4) drop-shadow(0 0 4px var(--glow))}100%{filter:drop-shadow(0 0 4px var(--glow))}}
.gsay{position:absolute;top:-6%;max-width:44%;z-index:10;background:color-mix(in srgb,var(--surface,var(--page,#fff)) 96%,transparent);color:var(--fg,var(--ink,#161927));border:1.5px solid color-mix(in srgb,var(--fg,var(--ink,#161927)) 70%,transparent);border-radius:14px;padding:7px 10px;font-size:12.5px;line-height:1.3;font-weight:600;box-shadow:0 6px 18px rgba(0,0,0,.18);opacity:0;transform:translateY(6px) scale(.96);transition:opacity .25s,transform .35s cubic-bezier(.3,1.4,.5,1);pointer-events:none}
.gsay.on{opacity:1;transform:none}
.gsay small{display:block;font-size:9.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;margin-bottom:2px}
.gsay.tg{left:0}.gsay.tg small{color:#3d7bff}.gsay.tn{right:0;text-align:right}.gsay.tn small{color:#c98a12}
.gsay::after{content:"";position:absolute;bottom:-7px;width:11px;height:11px;background:inherit;border-right:inherit;border-bottom:inherit;transform:rotate(45deg)}
.gsay.tg::after{right:22%}.gsay.tn::after{left:22%}
.gspk{position:absolute;z-index:7;width:5px;height:5px;margin:-2.5px;border-radius:50%;pointer-events:none;background:#fff;box-shadow:0 0 6px 2px var(--c);animation:gSpk var(--t,.7s) cubic-bezier(.2,.7,.3,1) forwards}
@keyframes gSpk{0%{transform:none;opacity:1}100%{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}
.gchip{position:absolute;z-index:7;width:4px;height:3px;border-radius:1px;background:#6b5a44;pointer-events:none;animation:gChip .9s cubic-bezier(.3,0,.7,1) forwards}
@keyframes gChip{0%{transform:none;opacity:1}100%{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
.gsmoke{position:absolute;z-index:7;width:14px;height:14px;margin:-7px;border-radius:50%;background:radial-gradient(circle,rgba(120,110,125,.55),rgba(120,110,125,0) 70%);pointer-events:none;animation:gSmoke 1.6s ease-out forwards}
@keyframes gSmoke{0%{transform:scale(.4);opacity:0}20%{opacity:1}100%{transform:translate(var(--x),-40px) scale(2.4);opacity:0}}
.gclack{position:absolute;z-index:9;font:900 15px/1 system-ui,sans-serif;letter-spacing:.06em;color:#fff;-webkit-text-stroke:.6px #3a1d7a;text-shadow:0 0 6px #9b6dff,0 0 14px #ffc35a;transform:translate(-50%,-50%);pointer-events:none;animation:gClack .9s cubic-bezier(.3,1.5,.5,1) forwards}
@keyframes gClack{0%{opacity:0;transform:translate(-50%,-30%) scale(.3)}22%{opacity:1;transform:translate(-50%,-70%) scale(1.25) rotate(-6deg)}100%{opacity:0;transform:translate(-50%,-140%) scale(1) rotate(-6deg)}}
.gshock{position:absolute;z-index:8;width:12px;height:12px;margin:-6px;border-radius:50%;border:2px solid rgba(255,255,255,.95);box-shadow:0 0 10px #a77bff,inset 0 0 8px #ffd27a;pointer-events:none;animation:gShock .55s cubic-bezier(.2,.7,.3,1) forwards}
@keyframes gShock{0%{transform:scale(.3);opacity:1}100%{transform:scale(7);opacity:0;border-width:.5px}}
.gstar{position:absolute;z-index:8;font:12px/1 serif;color:#ffe28a;text-shadow:0 0 5px #b48cff;pointer-events:none;animation:gStar 1.5s linear forwards}
@keyframes gStar{0%{opacity:0;transform:rotate(var(--a)) translateX(12px) rotate(calc(-1*var(--a)))}15%,80%{opacity:1}100%{opacity:0;transform:rotate(calc(var(--a) + 540deg)) translateX(12px) rotate(calc(-1*var(--a) - 540deg))}}
.gbolt{position:absolute;z-index:9;pointer-events:none;overflow:visible}
.gbolt path{fill:none;stroke:#fff;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round;filter:drop-shadow(0 0 4px #9fd0ff) drop-shadow(0 0 10px #8a5cff)}
.gbolt{animation:gBolt .55s steps(6) forwards}
@keyframes gBolt{0%,34%,67%{opacity:1}17%,50%{opacity:.2}100%{opacity:0}}
.gflash{position:absolute;inset:-12%;z-index:8;pointer-events:none;background:radial-gradient(circle at var(--fx) var(--fy),rgba(255,255,255,.95),rgba(200,175,255,.45) 16%,transparent 42%);animation:gFlash .5s ease-out forwards}
@keyframes gFlash{0%{opacity:0}12%{opacity:1}100%{opacity:0}}
.perch.gt-quake>.gt,.perch.gt-quake>img{animation:gQuake .32s linear}
@keyframes gQuake{0%,100%{translate:0 0}15%{translate:-3px 1px}30%{translate:3px -1px}45%{translate:-2px 1px}60%{translate:2px 0}80%{translate:-1px 0}}
.bf-canvas{position:absolute;left:-6%;width:112%;top:-55%;height:160%;z-index:7;pointer-events:none}
.bf-rune{position:absolute;z-index:8;pointer-events:none;font:700 12px/1 serif;color:#fff;text-shadow:0 0 6px #8a5cff,0 0 12px #b26bff;animation:bfRune 1.4s cubic-bezier(.3,0,.4,1) forwards}
@keyframes bfRune{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translateY(-120px) scale(1.1) rotate(25deg)}}
.perch .rv.bf-out,.perch .gt .gw.bf-out{animation:bfOut .8s cubic-bezier(.6,0,.8,.4) forwards!important}
.perch .rv.bf-in,.perch .gt .gw.bf-in{animation:bfIn 1.05s cubic-bezier(.2,.8,.3,1) both!important}
@keyframes bfOut{0%{transform:none;filter:none;opacity:1}35%{transform:scale(.72,1.12);filter:brightness(1.7) saturate(1.4) drop-shadow(3px 0 0 rgba(255,80,210,.6)) drop-shadow(-3px 0 0 rgba(90,200,255,.6)) drop-shadow(0 0 10px rgba(138,92,255,.9))}100%{transform:translateY(-34%) scale(.02,2.3);filter:brightness(4) drop-shadow(6px 0 0 rgba(255,80,210,.8)) drop-shadow(-6px 0 0 rgba(90,200,255,.8)) drop-shadow(0 0 16px rgba(138,92,255,1));opacity:0}}
@keyframes bfIn{0%{transform:translateY(-40%) scale(.02,2.4);filter:brightness(4) drop-shadow(6px 0 0 rgba(255,80,210,.8)) drop-shadow(-6px 0 0 rgba(90,200,255,.8)) drop-shadow(0 0 16px rgba(138,92,255,1));opacity:0}40%{transform:translateY(-8%) scale(.45,1.35);filter:brightness(2.2) drop-shadow(3px 0 0 rgba(255,80,210,.6)) drop-shadow(-3px 0 0 rgba(90,200,255,.6)) drop-shadow(0 0 10px rgba(138,92,255,.9));opacity:1}66%{transform:scale(1.07,.91);filter:brightness(1.25) drop-shadow(0 0 6px rgba(138,92,255,.6))}82%{transform:scale(.985,1.025);filter:none}100%{transform:none;filter:none}}
@media (prefers-reduced-motion:reduce){.gt *{animation:none!important}}
`;
let styled = false;
function style(){
 if(styled) return; styled = true;
 const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
 // the fur filter: a slow, drifting noise field nudges the outer tufts of wool
 const svg = document.createElementNS("http://www.w3.org/2000/svg","svg"); svg.setAttribute("width","0"); svg.setAttribute("height","0"); svg.style.position = "absolute";
 svg.innerHTML = '<filter id="gtFur" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.05 0.11" numOctaves="2" seed="4" result="n">'+
  '<animate attributeName="baseFrequency" dur="5s" values="0.05 0.11;0.056 0.122;0.047 0.104;0.05 0.11" repeatCount="indefinite"/></feTurbulence>'+
  '<feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>';
 document.body.appendChild(svg);
}

// ---------------- the perch ----------------
const S = {who:"ravens", busy:false, since:Date.now(), until:0, nextSwap:0, visMs:0, last:0, talkAt:0, moveAt:0, gag:false, timers:[], leaving:false};
try{ const v = JSON.parse(sessionStorage.getItem("az-perch-"+P)||"null"); if(v && v.who==="goats" && v.until > Date.now()){ S.who = "goats"; S.until = v.until; } }catch(e){}
const save = () => { try{ sessionStorage.setItem("az-perch-"+P, JSON.stringify({who:S.who, until:S.until})); }catch(e){} };
const perches = () => [...document.querySelectorAll(PERCH_SEL)].filter(p => p.querySelector(".rv"));
const main = () => perches().find(p => p.id === "pCx" || p.id === "pHero");
function onScreen(p){ if(!p || !p.isConnected || document.hidden) return false; const r = p.getBoundingClientRect(); return r.width > 40 && r.bottom > 60 && r.top < innerHeight - 60; }
const pct = v => (v*100).toFixed(2)+"%";
function goatHTML(k){
 const g = G[k], motes = Array.from({length:9}, (_,i) => '<i style="left:'+(12+i*9+rnd(-4,4)).toFixed(1)+'%;--mc:'+g.motes[i%g.motes.length]+';--md:'+rnd(2.6,4.6).toFixed(2)+'s;--mdl:-'+rnd(0,4).toFixed(2)+'s;--mx:'+rnd(-14,14).toFixed(0)+'px;--my:-'+rnd(40,90).toFixed(0)+'px"></i>').join("");
 const src = n => 'goats/'+k+'_'+n+'.webp';
 return '<div class="gt '+k+'" data-gt="'+k+'" hidden style="left:'+g.L+'%;top:'+g.T+'%;width:'+g.W+'%;height:'+(g.W*g.ar*1264/848).toFixed(3)+'%;transform:rotate('+g.rot+'deg);'+
  '--d:'+g.d+';--glow:'+g.glow+';--hcx:'+pct(g.hoofC[0])+';--hcy:'+pct(g.hoofC[1])+';--hix:'+pct(g.hind[0])+';--hiy:'+pct(g.hind[1])+';--tx:'+pct(g.tail[0])+';--ty:'+pct(g.tail[1])+';--bx:'+pct(g.beard[0])+';--by:'+pct(g.beard[1])+'">'+
  '<div class="gw"><div class="gm"><div class="gb">'+
   '<i class="aura" style="-webkit-mask-image:url('+src("sil")+');mask-image:url('+src("sil")+')"><b></b></i>'+
   '<img class="ly core" src="'+src("core")+'" alt="" draggable="false">'+
   '<img class="ly band" src="'+src("band")+'" alt="" draggable="false">'+
   '<img class="ly tail" src="'+src("tail")+'" alt="" draggable="false">'+
   '<img class="ly beard" src="'+src("beard")+'" alt="" draggable="false">'+
   '<img class="ly bolt" src="'+src("bolt")+'" alt="" draggable="false">'+
   '<img class="ly bolt b2" src="'+src("bolt")+'" alt="" draggable="false">'+
   '<img class="ly glow" src="'+src("glow")+'" alt="" draggable="false">'+
   '<div class="motes">'+motes+'</div>'+
  '</div></div></div></div>';
}
function ensure(p){
 style();
 if(!p.querySelector(".gt")){
  const base = p.querySelector(":scope>img");
  if(base){ const b = document.createElement("img"); b.className = "gt-branch"; b.src = "goats/branch.webp"; b.alt = ""; b.draggable = false; b.setAttribute("style", base.getAttribute("style")||""); base.after(b); }
  const big = p.id === "pCx" || p.id === "pHero";
  p.insertAdjacentHTML("beforeend", goatHTML("tg") + goatHTML("tn") + (big ? '<div class="gsay tg"></div><div class="gsay tn"></div>' : ''));
 }
 if(!S.busy){ p.classList.toggle("gt-on", S.who === "goats"); p.querySelectorAll(".gt").forEach(g => g.hidden = S.who !== "goats"); }
}
const goatEls = k => perches().map(p => p.querySelector(".gt."+k)).filter(Boolean);
function anim(k, cls, ms){ goatEls(k).forEach(el => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); clearTimeout(el["_"+cls]); el["_"+cls] = setTimeout(() => el.classList.remove(cls), ms); }); }

// a point on a goat's sprite, in perch pixels (follows the goat's tilt; ignores in-flight motion)
function gp(p, k, fx, fy){
 const g = G[k], el = p.querySelector(".gt."+k); if(!el) return [0,0];
 const w = el.offsetWidth, h = el.offsetHeight, a = g.rot*Math.PI/180, x = fx*w, y = fy*h;
 return [el.offsetLeft + x*Math.cos(a) - y*Math.sin(a), el.offsetTop + x*Math.sin(a) + y*Math.cos(a)];
}
const hornTip = (p,k) => gp(p, k, k==="tg" ? G.tg.horn[1]-.06 : G.tn.horn[0]+.06, .06);

// ---------------- effects ----------------
function add(p, el, ms){ p.appendChild(el); setTimeout(() => el.remove(), ms); return el; }
function sparks(k, n, color, at){
 const p = main(); if(!p || !onScreen(p)) return; const [x,y] = at || hornTip(p,k);
 for(let i=0;i<(n||8);i++){ const s = document.createElement("i"); s.className = "gspk"; const a = rnd(0,Math.PI*2), r = rnd(14,42);
  s.style.cssText = "left:"+(x+rnd(-6,6))+"px;top:"+(y+rnd(-4,8))+"px;--x:"+(Math.cos(a)*r)+"px;--y:"+(Math.sin(a)*r - 10)+"px;--t:"+rnd(.45,.9)+"s;--c:"+(color||G[k].col);
  add(p, s, 950); }
}
function chips(p, k, n){ // bits of bark kicked up from the branch
 [0,1].forEach(j => { const hp = gp(p, k, j ? (k==="tg"?.83:.22) : (k==="tg"?.65:.35), .99);
  for(let i=0;i<n;i++){ const c = document.createElement("i"); c.className = "gchip";
   c.style.cssText = "left:"+(hp[0]+rnd(-6,6))+"px;top:"+(hp[1]-2)+"px;--x:"+rnd(-18,18)+"px;--y:"+rnd(10,34)+"px;--r:"+rnd(-200,200)+"deg;background:"+pick(["#6b5a44","#4f6b33","#857056"]);
   add(p, c, 950); } });
}
function bolt(p, x0, y0, x1, y1, w){
 const L = Math.hypot(x1-x0, y1-y0), n = Math.max(5, Math.round(L/18)), svg = document.createElementNS("http://www.w3.org/2000/svg","svg"); svg.setAttribute("class","gbolt");
 svg.style.cssText = "left:0;top:0;width:"+p.offsetWidth+"px;height:"+p.offsetHeight+"px"; svg.setAttribute("viewBox","0 0 "+p.offsetWidth+" "+p.offsetHeight);
 const nx = -(y1-y0)/L, ny = (x1-x0)/L; let d = "M"+x0.toFixed(1)+" "+y0.toFixed(1), br = "";
 for(let i=1;i<=n;i++){ const t = i/n, j = i<n ? rnd(-1,1)*(w||12)*Math.sin(Math.PI*t) : 0, x = x0+(x1-x0)*t+nx*j, y = y0+(y1-y0)*t+ny*j; d += " L"+x.toFixed(1)+" "+y.toFixed(1);
  if(i>1 && i<n-1 && Math.random()<.3){ br += '<path style="stroke-width:1.2" d="M'+x.toFixed(1)+' '+y.toFixed(1)+' l'+rnd(-16,16).toFixed(1)+' '+rnd(4,16).toFixed(1)+' l'+rnd(-8,8).toFixed(1)+' '+rnd(4,10).toFixed(1)+'"/>'; } }
 svg.innerHTML = '<path d="'+d+'"/>'+br; add(p, svg, 600);
}
function flash(p, x, y){ const f = document.createElement("div"); f.className = "gflash"; f.style.setProperty("--fx", ((x/p.offsetWidth*100+12)/1.24).toFixed(2)+"%"); f.style.setProperty("--fy", ((y/p.offsetHeight*100+12)/1.24).toFixed(2)+"%"); add(p, f, 550); }

// ---------------- talking ----------------
const BUSYT = {tg:0, tn:0};
const free = () => Date.now() > BUSYT.tg && Date.now() > BUSYT.tn;
function say(k, line, ms){
 const p = main(); if(!p || !onScreen(p)) return false;
 const b = p.querySelector(".gsay."+k); if(!b) return false;
 const o = p.querySelector(".gsay."+(k==="tg"?"tn":"tg")); if(o) o.classList.remove("on");
 b.innerHTML = '<small>'+G[k].name+'</small>'+esc(line);
 if(Date.now() > BUSYT[k]) anim(k, "nod", 1300);
 setTimeout(() => b.classList.add("on"), 120); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove("on"), ms || 4200);
 return true;
}
function exchange(ex){ if(!say(ex[0][0], ex[0][1], 3400)) return; S.timers.push(setTimeout(() => { if(S.who==="goats" && !S.busy) say(ex[1][0], ex[1][1], 3800); }, 2900)); }
let recent = [];
function talk(){
 const live = liveLines(pulse), r = Math.random();
 if(live.length && r < .28){ const l = pick(live); say(l[0], l[1]); return; }
 if(r < .74){ let ex, n = 0; do { ex = pick(BANTER); } while(recent.includes(ex) && ++n < 12); recent = [ex].concat(recent).slice(0, 8); exchange(ex); }
 else { const k = Math.random()<.5 ? "tg" : "tn"; say(k, pick(SOLO[k])); }
}

// ---------------- the head-clash: back up, rear, drop, horns meet ----------------
// Keyframes for Tanngrisnir (facing right); mirrored for Tanngnjóstr. [ms, x% of width, y% of height, rotation° about the hind hooves]
const CLASH = [[0,0,0,0],[340,-4,.6,2.5],[520,-4.5,.8,3],[700,-4.4,.6,2.5],[980,-2,-1.5,-19],[1120,-1.2,-2.2,-22],[1300,5.2,0,6],[1420,5.2,0,6],[1600,1.2,.3,-3.5],[1820,.3,0,1.8],[2100,0,0,-.6],[2400,0,0,0]];
const HIT = 1300, STOP = 120;
function clashPose(t){
 const K = CLASH, n = K.length; if(t <= 0 || t >= K[n-1][0]) return [0,0,0];
 let i = 0; while(K[i+1][0] < t) i++;
 const a = K[i], b = K[i+1], u = (t - a[0])/(b[0]-a[0]);
 // the drop into the hit is fast and straight: it accelerates and never overshoots before contact
 if(b[0] === HIT) return [1,2,3].map(c => a[c] + (b[c]-a[c])*u*u);
 const tan = (j,c) => j<=0||j>=n-1||K[j][0]===HIT ? 0 : (K[j+1][c]-K[j-1][c])/(K[j+1][0]-K[j-1][0]);
 const h = c => { const dt = b[0]-a[0], m0 = tan(i,c)*dt, m1 = tan(i+1,c)*dt, u2 = u*u, u3 = u2*u;
  return (2*u3-3*u2+1)*a[c] + (u3-2*u2+u)*m0 + (-2*u3+3*u2)*b[c] + (u3-u2)*m1; };
 return [h(1),h(2),h(3)];
}
let clashing = false;
function clash(){
 const p = main(); if(!p || !onScreen(p) || clashing) return;
 clashing = true; BUSYT.tg = BUSYT.tn = Date.now() + 2800;
 const els = ["tg","tn"].map(k => [k, p.querySelector(".gt."+k+" .gm")]);
 els.forEach(([k,m]) => { m.style.animation = "none"; m.style.transformOrigin = "var(--hix) var(--hiy)"; });
 const t0 = performance.now(); let hit = false;
 S.timers.push(setTimeout(() => { chips(p,"tg",2); chips(p,"tn",2); }, 420));
 const step = now => {
  let t = now - t0;
  if(t >= HIT && t < HIT+STOP) t = HIT;            // hit-stop: a beat of stillness sells the impact
  else if(t >= HIT+STOP) t -= STOP;
  if(!hit && now - t0 >= HIT){ hit = true; impact(p); }
  const q = clashPose(t), since = now - t0 - HIT, sq = hit && since < STOP+160 ? .04*(1 - since/(STOP+160)) : 0;
  els.forEach(([k,m]) => { const d = G[k].d;
   m.style.transform = "translate("+(q[0]*d).toFixed(2)+"%,"+q[1].toFixed(2)+"%) rotate("+(q[2]*d).toFixed(2)+"deg) scale("+(1+sq).toFixed(3)+","+(1-sq).toFixed(3)+")"; });
  if(t < CLASH[CLASH.length-1][0]) requestAnimationFrame(step);
  else { els.forEach(([k,m]) => { m.style.transform = ""; m.style.animation = ""; m.style.transformOrigin = ""; }); clashing = false; }
 };
 requestAnimationFrame(step);
}
function impact(p){
 const a = p.querySelector(".gt.tg .core").getBoundingClientRect(), b = p.querySelector(".gt.tn .core").getBoundingClientRect(), r = p.getBoundingClientRect();
 const x = ((a.right - a.width*.07) + (b.left + b.width*.07))/2 - r.left, y = Math.min(a.top + a.height*.16, b.top + b.height*.16) - r.top;
 flash(p, x, y);
 for(let i=0;i<2;i++){ const s = document.createElement("i"); s.className = "gshock"; s.style.left = x+"px"; s.style.top = y+"px"; s.style.animationDelay = (i*90)+"ms"; add(p, s, 700); }
 const c = document.createElement("div"); c.className = "gclack"; c.textContent = pick(["KRAK!","BOOM!","CLANG!","THOOM!"]); c.style.left = x+"px"; c.style.top = (y-8)+"px"; add(p, c, 950);
 sparks("tg", 14, "#7fb2ff", [x,y]); sparks("tn", 14, "#ffc35a", [x,y]); sparks("tg", 8, "#b26bff", [x,y]);
 bolt(p, x-28, y-4, x+28, y+6, 8);
 p.classList.remove("gt-quake"); void p.offsetWidth; p.classList.add("gt-quake"); setTimeout(() => p.classList.remove("gt-quake"), 340);
 chips(p,"tg",4); chips(p,"tn",4);
 goatEls("tg").concat(goatEls("tn")).forEach(el => { el.classList.add("surge"); setTimeout(() => el.classList.remove("surge"), 900); });
 const k = Math.random()<.5 ? "tg" : "tn", hp = gp(p, k, k==="tg" ? .78 : .22, .02);
 S.timers.push(setTimeout(() => { for(let i=0;i<3;i++){ const s = document.createElement("span"); s.className = "gstar"; s.textContent = "✦"; s.style.left = hp[0]+"px"; s.style.top = hp[1]+"px"; s.style.setProperty("--a", (i*120)+"deg"); add(p, s, 1550); } }, 350));
 if(Math.random() < .55) S.timers.push(setTimeout(() => say(k, pick(k==="tg" ? ["Worth it.","Did we win? I think we won.","Again! AGAIN!"] : ["*grinds teeth* ...ow.","My leg. My other leg. Everything.","Fine. You win. This time."]), 2600), 1500));
}

// ---------------- Mjölnir zap: a bolt from Thor straight into the wool ----------------
function zap(){
 const p = main(); if(!p || !onScreen(p)) return; S.gag = true;
 const k = Math.random()<.5 ? "tg" : "tn", o = k==="tg" ? "tn" : "tg"; BUSYT[k] = BUSYT[o] = Date.now() + 4200;
 say(o, pick(["Uh oh. Hammer weather.","Thor's awake.","Was that thunder or your stomach?"]), 1700);
 S.timers.push(setTimeout(() => {
  const [x,y] = gp(p, k, k==="tg" ? .55 : .45, .2);
  bolt(p, x + rnd(-30,30), -p.offsetHeight*.45, x, y, 26); setTimeout(() => bolt(p, x + rnd(-20,20), -p.offsetHeight*.45, x, y, 18), 90);
  flash(p, x, y); anim(k, "zapped", 2600); sparks(k, 18, G[k].col, [x,y]); sparks(k, 10, "#ffffff", [x,y]);
  p.classList.remove("gt-quake"); void p.offsetWidth; p.classList.add("gt-quake"); setTimeout(() => p.classList.remove("gt-quake"), 340);
  for(let i=0;i<6;i++) setTimeout(() => { const [sx,sy] = gp(p, k, rnd(.25,.75), rnd(.15,.4)); const s = document.createElement("i"); s.className = "gsmoke"; s.style.left = sx+"px"; s.style.top = sy+"px"; s.style.setProperty("--x", rnd(-12,12)+"px"); add(p, s, 1700); }, 250 + i*160);
 }, 1300));
 S.timers.push(setTimeout(() => { anim(k, "shake", 750); sparks(k, 8); }, 3000));
 S.timers.push(setTimeout(() => say(k, pick(k==="tg" ? ["[System: Goat recharged. Fur: crispy.]","I'M FINE. I'm better than fine. I'm toasted.","Thor says hi. Loudly."] : ["[System: Status effect: Singed.]","...I smell like dinner. Again.","Bro, I'm not an undead. I'm medium-rare."]), 3200), 3200));
}

// ---------------- idle moves ----------------
function move(){
 const r = Math.random();
 if(r < .14){ anim("tg","hop",900); setTimeout(() => sparks("tg",5),380); }
 else if(r < .26){ anim("tn","limp",1000); }
 else if(r < .38){ anim("tg","rear",1250); setTimeout(() => sparks("tg",10),420); }
 else if(r < .48){ anim("tn","chew",1600); }
 else if(r < .66){ clash(); }
 else if(r < .76){ const k = Math.random()<.5 ? "tg" : "tn"; anim(k,"shake",750); goatEls(k).forEach(el => { el.classList.add("surge"); setTimeout(() => el.classList.remove("surge"), 700); }); sparks(k,7); }
 else if(r < .86){ anim("tn","rear",1250); setTimeout(() => sparks("tn",10),420); }
 else if(!S.gag && Date.now() - S.since > 14000){ zap(); }
 else { anim(Math.random()<.5?"tg":"tn","stamp",700); }
}
// now and then the lightning in the wool surges on its own
function surgeLoop(){ if(S.who === "goats" && !document.hidden){ const k = Math.random()<.5 ? "tg" : "tn"; goatEls(k).forEach(el => { el.classList.add("surge"); setTimeout(() => el.classList.remove("surge"), rnd(250,600)); }); } setTimeout(surgeLoop, rnd(2500, 6000)); }
setTimeout(surgeLoop, 3000);

// ---------------- Bifröst ----------------
// A canvas aurora: soft blended violet light with ribbons of the bridge's colours, a bright core, and motes spiralling up it.
function bifrost(p, beams, ms){
 const cv = document.createElement("canvas"); cv.className = "bf-canvas"; p.appendChild(cv);
 const dpr = Math.min(2, devicePixelRatio || 1), W = p.offsetWidth*1.12, H = p.offsetHeight*1.6, ox = p.offsetWidth*.06, oy = p.offsetHeight*.55;
 cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr); const c = cv.getContext("2d"); c.scale(dpr,dpr);
 const dark = DARK(), t0 = performance.now(), off = document.createElement("canvas"), oc = off.getContext("2d");
 const mot = beams.map(() => Array.from({length:70}, () => ({a:rnd(0,Math.PI*2), r:rnd(.08,.55), v:rnd(.25,.7), s:rnd(.7,2.4), y:rnd(0,1), h:pick([268,276,284,292,300,312,322,196,206]), sp:rnd(1.5,3.2)*(Math.random()<.5?-1:1)})));
 const comp = dark ? "lighter" : "source-over";
 const draw = now => {
  const t = (now - t0)/ms; if(t >= 1 || !cv.isConnected){ cv.remove(); return; }
  const e = t < .2 ? sm(t/.2) : t > .74 ? 1 - sm((t-.74)/.26) : 1, ts = (now - t0)/1000;
  c.clearRect(0,0,W,H);
  beams.forEach((b, bi) => {
   // each beam is anchored on a creature, so it slides from the one leaving to the one arriving
   // during the moment the branch is empty, instead of standing in a spot that fits neither
   const k = sm((t - .48)/.13), x = (b.x0 + (b.x1 - b.x0)*k) + ox, hh = (b.y0 + (b.y1 - b.y0)*k) + oy;
   const bw = clamp((b.w0 + (b.w1 - b.w0)*k)*.7, p.offsetWidth*.085, p.offsetWidth*.155)*(.55 + .45*e);
   // 1. haze: a broad, soft violet column, white-hot in the middle, fading upward
   off.width = Math.ceil(bw*2.6); off.height = Math.ceil(hh+20);
   const hg = oc.createLinearGradient(0,0,off.width,0), hue = 273 + 9*Math.sin(ts*1.3 + bi);
   hg.addColorStop(0,"hsla("+(hue-34)+",90%,62%,0)"); hg.addColorStop(.2,"hsla("+(hue-30)+",92%,60%,.13)"); hg.addColorStop(.35,"hsla("+(hue-10)+",92%,62%,.42)");
   hg.addColorStop(.45,"hsla("+(hue+4)+",94%,80%,.8)"); hg.addColorStop(.5,"rgba(252,246,255,.95)"); hg.addColorStop(.55,"hsla("+(hue+12)+",94%,80%,.8)");
   hg.addColorStop(.65,"hsla("+(hue+24)+",92%,64%,.42)"); hg.addColorStop(.8,"hsla("+(hue+32)+",92%,64%,.13)"); hg.addColorStop(1,"hsla("+(hue+36)+",90%,64%,0)");
   oc.fillStyle = hg; oc.fillRect(0,0,off.width,off.height);
   oc.globalCompositeOperation = "destination-in";
   const vg = oc.createLinearGradient(0,0,0,off.height); vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(.35,"rgba(0,0,0,.6)"); vg.addColorStop(.88,"rgba(0,0,0,1)"); vg.addColorStop(1,"rgba(0,0,0,.55)");
   oc.fillStyle = vg; oc.fillRect(0,0,off.width,off.height); oc.globalCompositeOperation = "source-over";
   c.save(); c.globalAlpha = .76*e; c.globalCompositeOperation = comp; c.drawImage(off, x - off.width/2, 0); c.restore();
   // 2. ribbons: sinuous aurora curtains drifting up the beam
   c.save(); c.globalCompositeOperation = comp; c.lineCap = "round";
   [[280,6,.9],[296,4,1.3],[258,5,1.1],[312,3,1.7],[210,3,.8]].forEach((rb,i) => {
    c.beginPath(); const amp = bw*(.18 + .022*i), k = .025 + i*.004;
    for(let y = hh; y >= 0; y -= 6){ const fade = y/hh, xx = x + Math.sin(y*k + ts*rb[2]*3 + i*1.7)*amp*(.4 + .6*fade); if(y === hh) c.moveTo(xx,y); else c.lineTo(xx,y); }
    const sg = c.createLinearGradient(0,hh,0,0); sg.addColorStop(0,"hsla("+rb[0]+",95%,72%,"+(.7*e)+")"); sg.addColorStop(.6,"hsla("+(rb[0]+12)+",95%,72%,"+(.35*e)+")"); sg.addColorStop(1,"hsla("+rb[0]+",95%,72%,0)");
    c.strokeStyle = sg; c.lineWidth = rb[1]*(.7 + .3*Math.sin(ts*4+i)); c.shadowColor = "hsla("+rb[0]+",100%,65%,.9)"; c.shadowBlur = 12; c.stroke(); });
   c.restore();
   // 3. core: a thin white-lavender filament with a flicker
   c.save(); c.globalCompositeOperation = comp; const cg = c.createLinearGradient(0,hh,0,0);
   cg.addColorStop(0,"rgba(255,255,255,"+(.95*e)+")"); cg.addColorStop(.7,"rgba(236,222,255,"+(.6*e)+")"); cg.addColorStop(1,"rgba(236,222,255,0)");
   c.strokeStyle = cg; c.lineWidth = 2 + 1.5*Math.abs(Math.sin(ts*23)); c.shadowColor = "#b48cff"; c.shadowBlur = 16;
   c.beginPath(); c.moveTo(x, hh); c.lineTo(x + Math.sin(ts*9)*1.5, 0); c.stroke(); c.restore();
   // 4. motes spiralling up the bridge
   c.save(); c.globalCompositeOperation = comp; c.shadowBlur = 6;
   mot[bi].forEach(m => { const yy = hh - ((m.y + ts*m.v*1.6) % 1)*hh, ang = m.a + ts*m.sp, dep = Math.sin(ang)*.5 + .5, xx = x + Math.cos(ang)*m.r*bw;
    const al = e*(.35 + .65*dep)*Math.min(1, yy/(hh*.25)); c.fillStyle = "hsla("+m.h+",100%,"+(70 + 20*dep)+"%,"+al.toFixed(3)+")";
    c.shadowColor = "hsla("+m.h+",100%,65%,1)"; c.beginPath(); c.arc(xx, yy, m.s*(.7+.3*dep), 0, Math.PI*2); c.fill(); });
   c.restore();
   // 5. a pool of light where the bridge touches the branch
   c.save(); c.globalCompositeOperation = comp; c.translate(x, hh); c.scale(1, .28);
   const pg = c.createRadialGradient(0,0,0,0,0,bw*1.2); pg.addColorStop(0,"rgba(255,255,255,"+(.85*e)+")"); pg.addColorStop(.25,"hsla(282,95%,70%,"+(.6*e)+")"); pg.addColorStop(.6,"hsla(300,95%,65%,"+(.22*e)+")"); pg.addColorStop(1,"hsla(270,90%,60%,0)");
   c.fillStyle = pg; c.beginPath(); c.arc(0,0,bw*1.2,0,Math.PI*2); c.fill(); c.restore();
  });
  requestAnimationFrame(draw);
 };
 requestAnimationFrame(draw);
}
const RUNES = "ᛒᛁᚠᚱᛟᛋᛏᚦᚢᚨᛗᛃᛉᛞ";
// Where the paint actually sits in each sprite: the alpha-weighted centre of the artwork as a fraction of
// its own width, and how much of it is painted. A layer box has transparent margin, so its middle is not
// the bird's middle — these are measured from the images themselves.
const PAINT = {
 h:{body:[.5596,123020], wing:[.5580,75868], head:[.4378,12588]},
 m:{body:[.5088,127203], wing:[.4348,80240], head:[.5702,12492]},
 tg:.5534, tn:.4599
};
// A creature's column on the branch: [centre x, the line it stands on, half-width], in perch pixels.
// The beam is hung on this, so it lands on the bird or the goat instead of between them.
function span(p, k){
 const W = p.offsetWidth, H = p.offsetHeight;
 if(k === "tg" || k === "tn"){ const el = p.querySelector(".gt."+k);
  if(el){ const wasHidden = el.hidden; if(wasHidden) el.hidden = false;   // still parked offstage: measure it anyway
   const w = el.offsetWidth, c = gp(p, k, PAINT[k], .5), q = gp(p, k, G[k].hoofC[0], .99);
   if(wasHidden) el.hidden = true;
   if(w) return [c[0], q[1], w/2]; }
  const g = G[k]; return [(g.L + g.W*PAINT[k])*W/100, (g.T/100 + g.W*g.ar/100*1264/848)*H, g.W*W/200];
 }
 const rv = p.querySelector('.rv[data-rv="'+k+'"]'), f = feet(p, k);
 let sum = 0, wt = 0, x0 = Infinity, x1 = -Infinity;
 if(rv) for(const L in PAINT[k]){ const e = rv.querySelector(":scope>.lyr."+L), q = PAINT[k][L];
  if(!e || !e.offsetWidth) continue;
  const img = e.querySelector("img"), nat = img && img.naturalWidth, sc = nat ? e.offsetWidth/nat : 1;
  const m = q[1]*sc*sc;                                    // painted area as it appears on screen
  sum += m*(e.offsetLeft + q[0]*e.offsetWidth); wt += m;
  x0 = Math.min(x0, e.offsetLeft); x1 = Math.max(x1, e.offsetLeft + e.offsetWidth); }
 if(!wt) return [f[0]*W, f[1]*H, W*.18];
 return [sum/wt, f[1]*H, (x1 - x0)/2];
}
// where each raven's feet are, as fractions of the perch
function feet(p, k){
 const b = p.querySelector('.rv[data-rv="'+k+'"] > .lyr.body'); const F = k==="h" ? [.67,.87] : [.51,.84];
 if(!b || !p.offsetWidth) return k==="h" ? [.31,.79] : [.71,.78];
 return [(b.offsetLeft + b.offsetWidth*F[0])/p.offsetWidth, (b.offsetTop + b.offsetHeight*F[1])/p.offsetHeight];
}
function warp(toGoats){
 const ps = perches(); if(!ps.length) return;
 S.busy = true; S.timers.forEach(clearTimeout); S.timers = [];
 ps.forEach(p => { ensure(p); p.querySelectorAll(".gsay.on, .say.on").forEach(b => b.classList.remove("on")); });
 const fast = RM();
 if(!fast) ps.forEach(p => {
  const W = p.offsetWidth, H = p.offsetHeight;
  const R = [span(p,"h"), span(p,"m")], Gs = [span(p,"tg"), span(p,"tn")];
  const from = toGoats ? R : Gs, to = toGoats ? Gs : R;
  bifrost(p, [0,1].map(i => ({x0:from[i][0], y0:from[i][1], w0:from[i][2], x1:to[i][0], y1:to[i][1], w1:to[i][2]})), 2300);
  const xs = [0,1].map(i => to[i][0]), ys = [0,1].map(i => to[i][1]);
  const outs = toGoats ? [p.querySelector('.rv[data-rv="h"]'), p.querySelector('.rv[data-rv="m"]')] : [p.querySelector(".gt.tg .gw"), p.querySelector(".gt.tn .gw")];
  [0,1].forEach(i => {
   setTimeout(() => { if(outs[i]) outs[i].classList.add("bf-out"); }, 420 + i*120);
   setTimeout(() => { flash(p, xs[i], ys[i]*.7);
    for(let r=0;r<6;r++){ const s = document.createElement("span"); s.className = "bf-rune"; s.textContent = RUNES[Math.floor(Math.random()*RUNES.length)];
     s.style.left = (xs[i] + rnd(-W*.05,W*.05))+"px"; s.style.top = (ys[i] - rnd(0,H*.3))+"px"; s.style.animationDelay = (r*80)+"ms"; add(p, s, 1900); } }, 1150 + i*120);
  });
 });
 const swapAt = fast ? 0 : 1300, endAt = fast ? 0 : 2600;
 setTimeout(() => {
  S.who = toGoats ? "goats" : "ravens";
  perches().forEach(p => {
   p.classList.toggle("gt-on", toGoats);
   p.querySelectorAll(".gt").forEach(g => { g.hidden = !toGoats; const w = g.querySelector(".gw"); w.classList.remove("bf-out"); if(toGoats && !fast){ w.classList.remove("bf-in"); void w.offsetWidth; w.classList.add("bf-in"); } });
   p.querySelectorAll(".rv").forEach(r => { r.classList.remove("bf-out"); if(!toGoats && !fast){ r.classList.remove("bf-in"); void r.offsetWidth; r.classList.add("bf-in"); } });
  });
 }, swapAt);
 setTimeout(() => {
  perches().forEach(p => p.querySelectorAll(".bf-in").forEach(e => e.classList.remove("bf-in")));
  S.busy = false; S.since = Date.now(); S.gag = false; save();
  if(toGoats){ S.talkAt = Date.now() + 9000; S.moveAt = Date.now() + 3200; loadPulse(); S.timers.push(setTimeout(() => exchange(pick(ARRIVE)), 500)); }
 }, endAt);
}
function goHome(){ const l = pick(LEAVE); S.busy = true; S.leaving = true; if(say(l[0][0], l[0][1], 2600)) S.timers.push(setTimeout(() => say(l[1][0], l[1][1], 2400), 2300)); S.timers.push(setTimeout(() => warp(false), 4600)); }

// ---------------- the clock ----------------
// The goats only count time while you can actually see the branch. The first visit comes quickly so you meet them.
function schedule(first){ S.visMs = 0; S.nextSwap = first ? rnd(35e3, 60e3) : rnd(150e3, 300e3); }
let met = false; try{ met = !!localStorage.getItem("az-goats-met"); }catch(e){}
schedule(!met);
function tick(){
 const now = Date.now(), dt = Math.min(2000, now - (S.last || now)); S.last = now;
 perches().forEach(ensure);
 const p = main(), vis = onScreen(p);
 if(!S.busy && vis){
  S.visMs += dt;
  if(S.who === "ravens" && S.visMs >= S.nextSwap){ S.until = now + rnd(100e3, 200e3); S.visMs = 0; S.leaving = false; try{ localStorage.setItem("az-goats-met","1"); }catch(e){} warp(true); }
  else if(S.who === "goats"){
   if(now > S.until && !S.leaving && free()){ goHome(); }
   else if(!S.leaving){
    if(now > S.talkAt && free()){ talk(); S.talkAt = now + rnd(9e3, 14e3); }
    if(now > S.moveAt && free()){ move(); S.moveAt = now + rnd(4.5e3, 8e3); }
   }
  }
 }
 if(S.who === "ravens" && S.leaving && !S.busy){ S.leaving = false; schedule(false); }
}
setInterval(tick, 500);
// ---------------- tap a creature to call the other pair ----------------
// A .rv box covers the whole perch, so a plain hit on it would also catch the branch and the sky.
// This tests the bird's own layers, above the line its feet stand on.
function hitRaven(p, x, y){
 for(const k of ["h","m"]){
  const rv = p.querySelector('.rv[data-rv="'+k+'"]'); if(!rv) continue;
  const fy = feet(p, k)[1]*p.offsetHeight + 4;
  for(const L of ["body","wing","head"]){ const e = rv.querySelector(":scope>.lyr."+L); if(!e || !e.offsetWidth) continue;
   if(x >= e.offsetLeft && x <= e.offsetLeft + e.offsetWidth && y >= e.offsetTop && y <= Math.min(fy, e.offsetTop + e.offsetHeight)) return k; }
 }
 return null;
}
function callGoats(k){
 S.busy = true; S.timers.forEach(clearTimeout); S.timers = []; S.leaving = false; S.visMs = 0;
 try{ localStorage.setItem("az-goats-met","1"); }catch(e){}
 if(window.RavenMotion && RavenMotion.trigger) RavenMotion.trigger(k, "cawing", 950);   // one last caw, then the bridge
 S.until = Date.now() + rnd(100e3, 200e3);
 setTimeout(() => warp(true), 460);
}
function sendHome(k){
 S.busy = true; S.timers.forEach(clearTimeout); S.timers = []; S.leaving = true;
 anim(k, "stamp", 700); sparks(k, 7);
 say(k, pick(k === "tg" ? ["Fine! But we're taking the mead.","Rude. We just got here.","Back to the chariot, then."]
                        : ["*grinds teeth* ...fine.","Good. The skillet misses me.","Say hi to the birds."]), 1500);
 setTimeout(() => warp(false), 1200);
}
const SKIP = ".say, .gsay, .az-sheet, .az-pill, button, a, input, textarea, select, [data-tab], [data-go]";
document.addEventListener("click", e => {
 const t = e.target; if(!t || !t.closest || S.busy) return;
 if(t.closest(SKIP)) return;
 const p = main(); if(!p || !onScreen(p)) return;
 if(S.who === "goats"){
  const g = t.closest(".gt"); if(!g || !p.contains(g)) return;
  e.stopPropagation(); sendHome(g.dataset.gt); return;
 }
 const rv = t.closest(".rv"); if(!rv || !p.contains(rv) || rv.closest(".rvfly")) return;
 const r = p.getBoundingClientRect(), sc = p.offsetWidth / r.width;
 const k = hitRaven(p, (e.clientX - r.left)*sc, (e.clientY - r.top)*sc);
 if(!k) return;                        // a tap on the branch or the sky still belongs to the app
 e.stopPropagation(); callGoats(k);
}, true);
function hashCheck(){ if(/(^|[#&])goats\b/.test(location.hash) && S.who === "ravens" && !S.busy){ S.until = Date.now() + 180e3; setTimeout(() => warp(true), 1200); } }
addEventListener("hashchange", hashCheck); setTimeout(hashCheck, 2500);

window.ArjuunPerch = { get away(){ return S.who === "goats" || S.busy; }, warp, clash, zap, state:S,
 spans(){ const p = main(); return p ? {a:span(p, S.who==="goats"?"tg":"h"), b:span(p, S.who==="goats"?"tn":"m")} : null; } };
})();
