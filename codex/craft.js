/* Chapter heads: each section (Verse, Tales, Novels, Studio) opens by saying what its craft does for the oaths.
   Its strand in the leaf's border, the seal the moon will judge, the oaths sworn on it, and the nearest rune it can strike. */
(function(){
"use strict";
const A = () => window.__cx && window.__cx.api;
const esc = s => String(s==null?"":s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const HEAD = {
 verse:{m:"poem", n:"Verse", ix:0, seals:["verse"], y:["forms"], runes:[3], hue:"red"},
 tales:{m:"tale", n:"Tales", ix:1, seals:["tale","quill"], y:["story","tales"], runes:[20,2,21], hue:"plum"},
 novels:{m:"saga", n:"Novels", ix:2, seals:["saga"], y:["novel"], runes:[17,23], hue:"blue"},
 studio:{m:"brush", n:"Studio", ix:3, seals:["brush"], y:["path"], runes:[5,19], hue:"green"},
 guild:{m:"guild", n:"The Guild", ix:4, seals:["guild"], y:["hub"], runes:[6], hue:"gold"}
};
const UNIT = {verse:["poem","poems"], tale:["tale read","tales read"], quill:["story session","story sessions"], saga:["novel session or note","novel sessions or notes"], brush:["drawing session","drawing sessions"], guild:["module","modules"]};
function html(k){
 const a = A(), H = HEAD[k]; if(!a || !window.Saga || !window.Oath) return "";
 const s = window.Saga.state(), f = s.strands[H.ix], ss = a.seals(a.weekStart(a.today())), ecl = a.S().eclipse[a.weekStart(a.today())];
 const rs = window.Saga.runes(), r = H.runes.map(i => rs[i]).filter(x => !x.ok).sort((x,y) => y.have/y.need-x.have/x.need)[0], os = window.Oath.active().filter(o => H.y.includes(o.y));
 let h = '<section class="folio gilt ch ch-'+k+'" aria-label="'+H.n+'"><div class="ch-top"><img class="ch-medal" src="art/cast/m_'+H.m+'.webp" alt=""><div><h2>'+H.n+'</h2><p>The '+H.hue+' strand in '+esc(s.R.n)+'\'s border, '+(f>=1?"closed all the way round":Math.floor(f*100)+"% of the way round")+'</p></div></div>'+
  '<canvas class="ch-braid" data-ix="'+H.ix+'" data-f="'+f.toFixed(4)+'" aria-hidden="true"></canvas>';
 h += H.seals.map(q => { const x = ss.find(z => z.k===q), left = x.need-x.have; return '<div class="ch-row"><img class="ch-wax'+(x.met?"":" off")+'" src="art/cast/w_'+q+'.webp" alt=""><div><b>'+(ecl?"The moon is in eclipse. Rest.":x.met?x.n+" seal broken this week":left+" "+UNIT[q][left===1?0:1]+" to break the "+x.n+" seal")+'</b><span>'+(ecl?"Nothing is judged this week.":x.met?"Fenrir gets nothing from this craft.":"By Saturday night, or it counts for the wolf.")+'</span></div></div>'; }).join("");
 h += os.map(o => window.Oath.rowHTML(o)).join("");
 if(!os.length) h += '<button class="ch-row ch-swear" data-swear="'+H.y.join(" ")+'"><img class="ch-wax off" src="art/cast/w_vow.webp" alt=""><div><b>No oath on this craft yet</b><span>Swear one, and Huginn will bring you its errands.</span></div><i>Swear →</i></button>';
 if(r) h += '<div class="ch-row"><span class="ch-rune">'+r.g+'</span><div><b>'+esc(r.t)+'</b><span>'+r.have+' of '+r.need+', and '+esc(r.n)+' is struck</span></div></div>';
 return h+'</section>';
}
function mount(root){ root.querySelectorAll(".ch-braid").forEach(c => window.Saga.ribbon(c, +c.dataset.ix, +c.dataset.f)); }
addEventListener("resize", () => mount(document));
window.Craft = {html, mount};
})();
