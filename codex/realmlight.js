/* Realm light: re-lights a layer (the ravens' branch, Fenrir) so it belongs to the realm behind it.
   realmLight(img, look) -> canvas. A look sets the grade (brightness, saturation, a multiply tint),
   rim lights (colour, direction, width, strength) from the realm's own light sources, and a bounce
   colour that rises from below. Everything stays inside the layer's own alpha. */
(function(){
"use strict";
const LOOKS = {
  // cold, sourceless light; aurora green from above, rime-white bounce off the frozen rivers
  niflheim: {emissive:{c:"#ffc861", glow:1.2}, bright:.84, sat:.55, tint:"#b4c6d6", bounce:["#cfe6ff",.12],
    rims:[{c:"#9ff7d2", dx:.2, dy:1.4, w:.0028, a:.55, focus:{lin:[.5,1,.5,0]}},
          {c:"#c9b6ff", dx:-1.2, dy:.6, w:.0022, a:.35, focus:{lin:[.2,0,1,.2]}}]},
  // jade gloom; cold light from Hel's hall up and to the right, warm light off Gjallarbrú's gold roof
  helheim: {emissive:{c:"#ffc861", glow:1.4}, bright:.82, sat:.66, tint:"#b3cbbf", bounce:["#3fa383",.14],
    rims:[{c:"#9af5d0", dx:-1, dy:1.2, w:.0028, a:.55, focus:{lin:[.15,0,1,.15]}},
          {c:"#ffd27a", dx:-1.5, dy:-.2, w:.0026, a:.6, focus:{rad:[.85,.5,.38]}}]},
  // the forge: molten light from below, a thin cold shaft from the cracks above
  svartalfheim: {emissive:{c:"#ffd27a", glow:1.5}, bright:.78, sat:.8, tint:"#e0b496", bounce:["#ff7a26",.22],
    rims:[{c:"#ffa040", dx:.2, dy:-1.5, w:.003, a:.75, focus:{lin:[.5,0,.5,1]}},
          {c:"#a8c8ff", dx:-.6, dy:1.4, w:.0022, a:.35, focus:{lin:[.3,1,.7,0]}}]}
};
function layer(w, h){ const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
window.realmLight = function(img, name){
  const L = LOOKS[name] || LOOKS.helheim, W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
  const [c, x] = layer(W, H);
  // 1. grade: darker, less saturated, then multiplied by the realm's ambient colour
  x.filter = `brightness(${L.bright}) saturate(${L.sat})`; x.drawImage(img, 0, 0); x.filter = "none";
  x.globalCompositeOperation = "multiply"; x.fillStyle = L.tint; x.fillRect(0, 0, W, H);
  // 2. bounce light rising from the realm below
  const g = x.createLinearGradient(0, H, 0, H*.35); g.addColorStop(0, L.bounce[0]); g.addColorStop(1, "rgba(0,0,0,0)");
  x.globalCompositeOperation = "soft-light"; x.globalAlpha = L.bounce[1] * 3; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
  x.globalCompositeOperation = "destination-in"; x.drawImage(img, 0, 0);
  // 3. rim lights: the layer minus itself shifted away from the light leaves a thin lit edge
  const D = Math.max(W, H);
  L.rims.forEach(r => {
    const [e, ex] = layer(W, H), off = D * r.w;
    ex.drawImage(img, 0, 0);
    ex.globalCompositeOperation = "destination-out"; ex.drawImage(img, r.dx*off, r.dy*off);
    ex.globalCompositeOperation = "source-in"; ex.fillStyle = r.c; ex.fillRect(0, 0, W, H);
    const [b, bx] = layer(W, H); bx.filter = `blur(${off*.6}px)`; bx.drawImage(e, 0, 0); bx.filter = "none";
    bx.globalCompositeOperation = "destination-in"; bx.drawImage(img, 0, 0);
    bx.globalCompositeOperation = "source-over"; bx.globalAlpha = .6; bx.drawImage(e, 0, 0); bx.globalAlpha = 1;
    // fade the rim away from its light source
    const f = r.focus; let fg;
    if(f.lin) fg = bx.createLinearGradient(f.lin[0]*W, f.lin[1]*H, f.lin[2]*W, f.lin[3]*H);
    else fg = bx.createRadialGradient(f.rad[0]*W, f.rad[1]*H, 0, f.rad[0]*W, f.rad[1]*H, f.rad[2]*W);
    if(f.lin){ fg.addColorStop(0, "rgba(0,0,0,0)"); fg.addColorStop(1, "#000"); } else { fg.addColorStop(0, "#000"); fg.addColorStop(1, "rgba(0,0,0,0)"); }
    bx.globalCompositeOperation = "destination-in"; bx.fillStyle = fg; bx.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "lighter"; x.globalAlpha = r.a; x.drawImage(b, 0, 0); x.globalAlpha = 1;
  });
  // 4. emissive: painted gold runes on the layer ignore the realm's light and glow instead
  if(L.emissive){
    const [e, ex] = layer(W, H); ex.drawImage(img, 0, 0);
    const d = ex.getImageData(0, 0, W, H), p = d.data;
    for(let i = 0; i < p.length; i += 4){ const r = p[i], g = p[i+1], b = p[i+2];
      const k = (r > 150 && r - g > 5 && r - g < 60) ? Math.max(0, Math.min(1, (r - b - 35) / 35)) : 0; p[i+3] = p[i+3] * k; }
    ex.putImageData(d, 0, 0);
    const [b, bx] = layer(W, H); bx.filter = `blur(${D*.007}px)`; bx.drawImage(e, 0, 0); bx.drawImage(e, 0, 0); bx.drawImage(e, 0, 0); bx.filter = "none";
    bx.globalCompositeOperation = "source-in"; bx.fillStyle = L.emissive.c; bx.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "source-over"; x.drawImage(e, 0, 0);
    x.globalCompositeOperation = "lighter"; x.globalAlpha = L.emissive.glow; x.drawImage(b, 0, 0); x.globalAlpha = 1;
  }
  x.globalCompositeOperation = "source-over";
  return c;
};
})();
