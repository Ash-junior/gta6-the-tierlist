(()=>{
"use strict";
const {CH,M,IMG}=window.GTA;
const LAST=CH.length;
const chOf=n=>(CH.find(c=>n<=c.last)||CH[LAST-1]).n;
const MS=M.map(([n,name,w,s,songs])=>({id:"m"+n,n,name,w,s,songs:songs||[],ch:chOf(n)}));
const BY=Object.fromEntries(MS.map(m=>[m.id,m]));
const TIERS=[["S","Culte"],["A","Excellente"],["B","Solide"],["C","Correcte"],["D","Oubliable"]];
const WHO={J:"Jason",L:"Lucia",JL:"Jason & Lucia","":"Perso non précisé"};

/* ---------- Stockage (localStorage) ---------- */
const LK="gta6-tier-v1",PK="gta6-progress";
const store={
  get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){flash("Impossible d'enregistrer dans ce navigateur")}}
};
let R=store.get(LK,{});if(!R||typeof R!=="object")R={};
let P=+store.get(PK,0)||0;          // 0 = pas encore répondu, 1..LAST = chapitre en cours, LAST+1 = histoire terminée
const F={ch:0,who:"",q:""};
const maxCh=()=>Math.min(Math.max(P,1),LAST);
const open=m=>m.ch<=maxCh();
const saveR=()=>store.set(LK,R);

const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- Images : mission -> chapitre -> illustration dessinée ---------- */
const BAD=new Set();
const chImg=c=>`${IMG.dir}/chapitres/ch${c.n}.${IMG.ext}`;
const mImg=m=>`${IMG.dir}/missions/${m.n}.${IMG.ext}`;
function pic(c,m,eager){
  const srcs=[m&&mImg(m),chImg(c)].filter(s=>s&&!BAD.has(s));
  if(!srcs.length)return art(c);
  return `<img src="${srcs[0]}" alt="" ${eager?"":'loading="lazy"'} decoding="async" data-ch="${c.n}" data-next="${srcs[1]||""}">`;
}
document.addEventListener("error",e=>{
  const t=e.target;if(!(t instanceof HTMLImageElement))return;
  if(t.hasAttribute("data-hide-on-error")){t.remove();return}
  if(!t.dataset.ch)return;
  BAD.add(t.getAttribute("src"));
  const nx=t.dataset.next;
  if(nx&&!BAD.has(nx)){t.dataset.next="";t.src=nx}
  else t.outerHTML=art(CH[t.dataset.ch-1]);
},true);

function art(c){
  const [s1,s2,sun,base,sil]=c.c,g="g"+c.n+Math.random().toString(36).slice(2,6);let x="";
  x+=`<svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient><linearGradient id="${g}u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sun}"/><stop offset="1" stop-color="${c.k==="city"?"#ff8a3d":s2}"/></linearGradient><clipPath id="${g}c"><circle cx="255" cy="150" r="64"/></clipPath></defs><rect width="400" height="225" fill="url(#${g}s)"/>`;
  if(c.k==="top"){
    for(let i=0;i<40;i++)x+=`<circle cx="${(i*97)%400}" cy="${(i*53)%120}" r="${i%3?0.9:1.6}" fill="#fff" opacity="${0.4+(i%4)*0.15}"/>`;
    x+=`<circle cx="300" cy="55" r="24" fill="${sun}"/><circle cx="310" cy="49" r="22" fill="${s1}" opacity=".9"/>`;
  }else{
    x+=`<circle cx="255" cy="150" r="64" fill="url(#${g}u)"/><g clip-path="url(#${g}c)">`;
    for(let i=0;i<6;i++)x+=`<rect x="180" y="${128+i*8}" width="160" height="${1.5+i*0.9}" fill="${s2}"/>`;
    x+=`</g>`;
  }
  const palm=(px,py,h,col)=>`<use href="#palm" x="${px-h*0.4}" y="${py-h}" width="${h*0.8}" height="${h}" style="color:${col||sil}"/>`;
  if(c.k==="keys"){
    x+=`<rect y="168" width="400" height="57" fill="${base}"/>`;
    for(let i=0;i<5;i++)x+=`<rect x="${200+i*6}" y="${174+i*9}" width="${110-i*14}" height="2" fill="${sun}" opacity=".55"/>`;
    x+=`<path d="M0 170Q20 146 48 158Q70 138 104 156Q128 146 150 170Z" fill="${sil}"/>`;
    x+=`<g fill="${sil}"><rect x="318" y="136" width="52" height="22"/><path d="M312 137L344 118L376 137Z"/><rect x="322" y="158" width="3" height="16"/><rect x="342" y="158" width="3" height="16"/><rect x="362" y="158" width="3" height="16"/><rect x="300" y="166" width="80" height="3"/></g>`;
    x+=`<g transform="translate(120 62) rotate(-6)" fill="${sil}"><path d="M-22 0L16-3L22 0L16 3Z"/><path d="M-2-1L-12-13L-6-13L6-1Z"/><path d="M-20-1L-24-8L-20-8L-15-1Z"/><rect x="-10" y="5" width="20" height="2"/></g>`;
    x+=palm(40,172,70)+palm(70,172,54);
  }else if(c.k==="motel"){
    x+=`<rect y="172" width="400" height="53" fill="${base}"/><rect x="0" y="146" width="230" height="28" fill="${sil}"/>`;
    for(let i=0;i<7;i++)x+=`<rect x="${12+i*31}" y="154" width="14" height="10" fill="${sun}" opacity="${i%3?0.85:0.25}"/>`;
    x+=`<g stroke="${sil}" stroke-width="3" fill="none"><path d="M60 172V70M44 80H76M200 172V66M184 76H216M330 172V62"/><path d="M46 82Q130 104 186 78M76 80Q140 100 214 76" stroke-width="1.2"/></g>`;
    x+=`<g><rect x="296" y="62" width="72" height="34" rx="4" fill="${sil}"/><text x="332" y="86" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="19" fill="${sun}" letter-spacing="1">MOTEL</text><path d="M300 104H364L356 116H308Z" fill="${sil}"/></g>`;
    x+=palm(380,174,62);
  }else if(c.k==="city"){
    x+=`<rect y="176" width="400" height="49" fill="${base}"/>`;
    const H=[60,92,74,120,84,140,100,70,110,88,64];let bx=0;
    H.forEach((h,i)=>{const w=24+(i%3)*8;x+=`<rect x="${bx}" y="${176-h}" width="${w}" height="${h}" fill="${sil}"/>`;for(let r=0;r<h/14-1;r++)for(let k=0;k<w/9-1;k++)if((i*7+r*3+k*5)%4===0)x+=`<rect x="${bx+5+k*9}" y="${176-h+8+r*14}" width="4" height="6" fill="${(i+r)%2?"#ff7ab0":sun}" opacity=".85"/>`;bx+=w+4});
    for(let i=0;i<5;i++)x+=`<rect x="${215+i*4}" y="${182+i*8}" width="${80-i*12}" height="2" fill="#ff7ab0" opacity=".6"/>`;
    x+=palm(24,190,88,"#0b0312")+palm(372,190,96,"#0b0312")+palm(340,192,64,"#0b0312");
  }else if(c.k==="beach"){
    x+=`<rect y="178" width="400" height="47" fill="${base}"/><rect y="166" width="400" height="14" fill="#ff9f68" opacity=".7"/>`;
    const B=[[0,64,48],[66,54,62],[124,70,40],[198,50,56]];
    B.forEach(([bx,w,h])=>{x+=`<g fill="${sil}"><rect x="${bx}" y="${172-h}" width="${w}" height="${h}"/><rect x="${bx+w*0.3}" y="${172-h-10}" width="${w*0.4}" height="12"/><rect x="${bx+w*0.42}" y="${172-h-18}" width="${w*0.16}" height="9"/></g>`;for(let r=0;r<3;r++)x+=`<rect x="${bx+6}" y="${172-h+10+r*12}" width="${w-12}" height="3" fill="#ffd36e" opacity=".55"/>`});
    x+=`<g transform="translate(90 50) rotate(-10)" fill="${sil}"><path d="M-30 0L22-4L30 0L22 4Z"/><path d="M-4-2L-18-18L-10-18L8-2ZM-4 2L-18 18L-10 18L8 2Z"/><path d="M-27-1L-32-10L-26-10L-20-1Z"/></g>`;
    x+=palm(300,184,80)+palm(334,184,96)+palm(372,184,70);
  }else{
    x+=`<rect y="186" width="400" height="39" fill="${base}"/>`;
    const T=[[10,40,90],[56,30,130],[92,46,170],[146,34,120],[186,52,190],[244,36,140],[286,44,110],[336,30,150],[370,30,96]];
    T.forEach(([bx,w,h],i)=>{x+=`<rect x="${bx}" y="${186-h}" width="${w}" height="${h}" fill="${sil}"/>`;if(i===4)x+=`<rect x="${bx+w/2-1.5}" y="${186-h-26}" width="3" height="26" fill="${sil}"/><circle cx="${bx+w/2}" cy="${186-h-27}" r="2.5" fill="#ff3d7f"/>`;for(let r=0;r<h/12-1;r++)for(let k=0;k<w/8-1;k++)if((i*5+r*7+k*3)%6===0)x+=`<rect x="${bx+4+k*8}" y="${186-h+6+r*12}" width="3.5" height="5" fill="${sun}" opacity=".8"/>`});
  }
  return x+`</svg>`;
}

/* ---------- Écran de progression ---------- */
let step=1;
function paintStep(dir){
  const done=step>LAST;
  $("#svl").textContent=done?"":"Chapitre";
  const n=$("#svn");n.textContent=done?"Histoire terminée":String(step);n.className=done?"txt":"";
  if(dir){void n.offsetWidth;n.classList.add(dir)} // relance le défilement du chiffre à chaque clic
  $("#sm").disabled=step<=1;$("#sp").disabled=done;
}
function showOnb(){step=P||1;paintStep();$("#app").hidden=true;$("#onb").hidden=false;closeM(true);hideTip();scrollTo(0,0);$("#sp").focus()}
function setProgress(v){P=v;store.set(PK,P);F.ch=0;$("#onb").hidden=true;$("#app").hidden=false;scrollTo(0,0);renderChaps();render()}
// l'écran de progression se replie en hero (et inversement) : les deux portent le même nom de transition
function swapScreens(fn){const h=document.documentElement;h.classList.add("vt-screen");swap(fn,()=>h.classList.remove("vt-screen"))}
$("#sm").addEventListener("click",()=>{if(step>1){step--;paintStep("dn")}});
$("#sp").addEventListener("click",()=>{if(step<=LAST){step++;paintStep("up")}});
$("#sgo").addEventListener("click",()=>swapScreens(()=>setProgress(step)));
$("#sdone").addEventListener("click",()=>swapScreens(()=>setProgress(LAST+1)));
$("#editp").addEventListener("click",()=>swapScreens(showOnb));
document.addEventListener("keydown",e=>{
  if($("#onb").hidden)return;
  if(e.key==="ArrowLeft"||e.key==="-"){$("#sm").click();e.preventDefault()}
  if(e.key==="ArrowRight"||e.key==="+"){$("#sp").click();e.preventDefault()}
});

/* ---------- Rendu ---------- */
function vis(m){
  if(!open(m))return false;
  if(F.ch&&m.ch!==F.ch)return false;
  if(F.who==="J"&&!m.w.includes("J"))return false;
  if(F.who==="L"&&!m.w.includes("L"))return false;
  if(F.who==="JL"&&m.w!=="JL")return false;
  if(F.q&&!(m.name+" "+m.s+" "+m.songs.map(s=>s[0]+" "+s[1]).join(" ")).toLowerCase().includes(F.q))return false;
  return true;
}
function chip(m){
  const r=R[m.id]||{};
  return `<button class="chip" draggable="true" data-id="${m.id}" style="--cc:${CH[m.ch-1].cc};view-transition-name:${m.id}"><i>${m.n}</i><span>${esc(m.name)}</span>${m.songs.length?'<svg class="ic" aria-label="musique"><use href="#note"/></svg>':""}${r.score?`<em>${r.score}/10</em>`:""}</button>`;
}
function renderChaps(){
  $("#chaps").innerHTML=CH.filter(c=>c.n<=maxCh()).map(c=>`<button class="chap" data-ch="${c.n}" aria-pressed="${F.ch===c.n}"><div class="art">${pic(c)}</div><div class="cap"><b>${esc(c.t)}</b></div></button>`).join("");
  ready($("#chaps"));
  $("#chf").innerHTML=`<option value="0">Tous les chapitres</option>`+CH.filter(c=>c.n<=maxCh()).map(c=>`<option value="${c.n}">Chapitre ${c.n} · ${esc(c.t)}</option>`).join("");
}
function render(){
  $("#tiers").innerHTML=TIERS.map(([t,l])=>{
    const list=MS.filter(m=>R[m.id]?.tier===t&&vis(m)).sort((a,b)=>(R[a.id].o||0)-(R[b.id].o||0));
    return `<div class="tier" style="--tc:var(--t${t})"><div class="tl"><b>${t}</b><small>${l}</small></div><div class="drop" data-t="${t}">${list.map(chip).join("")}</div></div>`;
  }).join("");
  const pool=MS.filter(m=>!R[m.id]?.tier&&vis(m));
  $("#pool").innerHTML=pool.map(chip).join("")||'<span class="empty">Rien à classer avec ces filtres.</span>';
  $("#poolN").textContent=pool.length;
  const avail=MS.filter(open),done=avail.filter(m=>R[m.id]?.tier).length;
  // fête seulement quand un classement fait passer à 100 % : ni au chargement, ni en changeant de progression
  const full=avail.length>0&&done===avail.length;
  if(full&&lastFull&&!lastFull.full&&lastFull.n===avail.length)party();
  lastFull={full,n:avail.length};
  countTo($("#pn"),done);$("#pt").textContent=` / ${avail.length} missions classées`;
  $("#pb").style.width=(avail.length?done/avail.length*100:0)+"%";
  $("#where").textContent=P>LAST?"Histoire terminée":`Chapitre ${maxCh()} en cours`;
  document.querySelectorAll(".chap").forEach(b=>b.setAttribute("aria-pressed",F.ch===+b.dataset.ch));
  $("#allch").hidden=!F.ch;
  const cs=$("#chsel");$("#chf").value=F.ch;$("#chx").hidden=!F.ch;cs.classList.toggle("on",!!F.ch);
  if(F.ch)cs.style.setProperty("--cc",CH[F.ch-1].cc);else cs.style.removeProperty("--cc");
}

function put(id,r,done){
  if(!r.tier&&!r.score)delete R[id];else R[id]=r;
  saveR();if(done)swap(render,done);else render();if(openId===id)refreshDrawer();
}
function setTier(id,t,o){const r={...(R[id]||{})};if(t){r.tier=t;r.o=o??Date.now()}else{delete r.tier;delete r.o}put(id,r,()=>t&&land([id]))}

/* ---------- Animations ---------- */
const calm=matchMedia("(prefers-reduced-motion: reduce)");
// chaque puce glisse de son ancienne place à la nouvelle (View Transitions) ; sinon rendu direct
function swap(fn,done){
  if(!document.startViewTransition||calm.matches){fn();done?.();return}
  document.startViewTransition(fn).finished.then(()=>done?.());
}
function land(ids){
  ids.forEach((id,i)=>{
    const c=document.querySelector(`.chip[data-id="${id}"]`);if(!c)return;
    c.style.animationDelay=Math.min(i,12)*40+"ms";c.classList.add("land");
    c.closest(".tier")?.querySelector(".tl").classList.add("got");
  });
}
// le compteur de missions classées défile jusqu'à sa nouvelle valeur (même durée que la barre)
function countTo(el,v){
  const from=+el.textContent||0;cancelAnimationFrame(el._raf);
  if(from===v||calm.matches){el.textContent=v;return}
  const live=el.closest("[aria-live]"),t0=performance.now();live?.setAttribute("aria-busy","true");
  const step=t=>{const k=Math.min(1,(t-t0)/400);el.textContent=Math.round(from+(v-from)*(1-(1-k)**3));if(k<1)el._raf=requestAnimationFrame(step);else live?.removeAttribute("aria-busy")};
  el._raf=requestAnimationFrame(step);
}
// images : fondu à l'arrivée, sauf celles déjà en cache qui s'affichent tout de suite
const ready=root=>root.querySelectorAll("img[data-ch]").forEach(i=>i.complete&&i.naturalWidth&&i.classList.add("ok"));
document.addEventListener("load",e=>{const t=e.target;if(t instanceof HTMLImageElement&&t.dataset.ch)t.classList.add("ok")},true);

/* ---------- Info-bulle au survol ---------- */
const tip=$("#tip");let dragId=null;
function showTip(c){
  const m=BY[c.dataset.id];if(!m||dragId)return;const r=R[m.id]||{};
  tip.innerHTML=`<div class="tipimg">${pic(CH[m.ch-1],m,true)}</div><div class="tipb"><div class="k">Chapitre ${m.ch} · mission ${m.n} · ${WHO[m.w]}</div><h3>${esc(m.name)}</h3><p>${esc(m.s)}</p>${m.songs.length?`<ul>${m.songs.map(s=>`<li><svg><use href="#note"/></svg><span>${esc(s[0])} — ${esc(s[1])}${s[3]?" (signalé)":""}</span></li>`).join("")}</ul>`:""}${r.score||r.tier?`<div class="k" style="margin-top:8px">${r.tier?"Rang "+r.tier:""}${r.tier&&r.score?" · ":""}${r.score?r.score+"/10":""}</div>`:""}</div>`;
  ready(tip);tip.classList.add("on");
  const b=c.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
  let top=b.bottom+8;if(top+h>innerHeight-8)top=Math.max(8,b.top-h-8);
  tip.toggleAttribute("data-up",top<b.top); // au-dessus de la puce : elle sort vers le haut
  tip.style.left=Math.min(Math.max(8,b.left),innerWidth-w-8)+"px";tip.style.top=top+"px";
}
const hideTip=()=>tip.classList.remove("on");
document.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return;const c=e.target.closest?.(".chip");if(c)showTip(c)});
document.addEventListener("pointerout",e=>{const c=e.target.closest?.(".chip");if(c&&!c.contains(e.relatedTarget))hideTip()});
// clavier seulement : le focus rendu à la puce à la fermeture de la fiche ne doit pas rouvrir l'info-bulle
document.addEventListener("focusin",e=>{const c=e.target.closest?.(".chip");if(c&&c.matches(":focus-visible"))showTip(c)});
document.addEventListener("focusout",e=>{if(e.target.closest?.(".chip"))hideTip()});
addEventListener("scroll",hideTip,{passive:true});

/* ---------- Glisser-déposer ---------- */
document.addEventListener("dragstart",e=>{const c=e.target.closest?.(".chip");if(!c)return;dragId=c.dataset.id;e.dataTransfer.setData("text/plain",dragId);e.dataTransfer.effectAllowed="move";c.classList.add("drag");hideTip()});
document.addEventListener("dragend",()=>{if(!dragId)return;dragId=null;hideTip();render()});
// repère le point d'insertion : avant la puce survolée, sinon en fin de rang (même logique que le dépôt)
function mark(z,before){
  document.querySelectorAll(".over,.ins,.insa").forEach(x=>x.classList.remove("over","ins","insa"));
  if(!z)return;z.classList.add("over");
  if(!z.dataset.t)return; // la réserve suit l'ordre des missions
  if(before&&before.dataset.id!==dragId)before.classList.add("ins");
  else{const last=[...z.querySelectorAll(".chip")].pop();if(last&&last.dataset.id!==dragId)last.classList.add("insa")}
}
document.addEventListener("dragover",e=>{if(!dragId)return;const z=e.target.closest?.(".drop");mark(z,e.target.closest?.(".chip"));if(z)e.preventDefault()});
document.addEventListener("drop",e=>{
  const z=e.target.closest?.(".drop");if(!z||!dragId)return;e.preventDefault();mark(null);
  const t=z.dataset.t,before=e.target.closest(".chip"),id=dragId;let o;
  if(t&&before&&before.dataset.id!==id){
    const list=[...z.querySelectorAll(".chip")].map(c=>c.dataset.id).filter(x=>x!==id),i=list.indexOf(before.dataset.id);
    const cur=R[before.dataset.id]?.o??0,prev=i>0?(R[list[i-1]]?.o??cur-1000):cur-1000;o=(prev+cur)/2;
  }
  // le rendu retire la puce glissée du DOM : son dragend n'arrivera jamais jusqu'au document
  dragId=null;hideTip();
  setTier(id,t,o);
});

/* ---------- Fiche mission ---------- */
const dr=$("#drawer"),scrim=$("#scrim");let openId=null;
function songLinks(s){
  if(s[0].startsWith("Titre non"))return "";
  const q=encodeURIComponent(s[0]==="Score original"?"Justice GTA VI score":s[0]+" "+s[1]);
  return `<div><a href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">Écouter sur YouTube</a><a href="https://open.spotify.com/search/${q}" target="_blank" rel="noopener">Spotify</a></div>`;
}
function openM(id,dir){
  const m=BY[id];if(!m||!open(m))return;openId=id;hideTip();const r=R[id]||{},c=CH[m.ch-1];
  const prev=MS.find(x=>x.n===m.n-1),next=MS.find(x=>x.n===m.n+1&&open(x));
  dr.innerHTML=`<div class="dart">${pic(c,m,true)}<button class="dx" id="dx" aria-label="Fermer">×</button></div><div class="dbody">
  <div class="dk">Chapitre ${m.ch} · ${esc(c.t)} · mission ${m.n} · ${WHO[m.w]}</div><h2>${esc(m.name)}</h2>
  <p class="dsum">${esc(m.s)}</p>
  <h3>Rang</h3><div class="trow">${TIERS.map(([t])=>`<button class="tb" data-st="${t}" style="--tc:var(--t${t})" aria-pressed="${r.tier===t}">${t}</button>`).join("")}<button class="btn" data-st="">Retirer</button></div>
  <h3>Ma note</h3><div class="srow">${Array.from({length:10},(_,i)=>`<button class="sb" data-sc="${i+1}" style="--i:${i}" aria-pressed="${r.score===i+1}">${i+1}</button>`).join("")}</div>
  <h3>Musiques jouées</h3>${m.songs.length?`<ul class="songs">${m.songs.map(s=>`<li><b>${esc(s[0])}${s[3]?'<span class="tag">signalé</span>':""}</b><small>${esc(s[1])}${s[2]?" · "+esc(s[2]):""}</small>${songLinks(s)}</li>`).join("")}</ul>`:'<p class="muted">Aucune musique identifiée pour cette mission pour l\'instant.</p>'}
  <div class="dnav"><button class="btn" data-go="${prev?prev.n:""}" ${prev?"":"disabled"}>Mission précédente</button><button class="btn" data-go="${next?next.n:""}" ${next?"":"disabled"}>Suivante</button></div></div>`;
  // ouverture : les blocs arrivent en cascade ; précédente/suivante : la fiche glisse dans le sens de la navigation
  dr.dataset.fx=dir||"open";if(dir)dr.scrollTop=0;ready(dr);
  [...dr.querySelector(".dbody").children].forEach((el,i)=>el.style.setProperty("--i",i));
  dr.classList.add("on");scrim.classList.add("on");$("#dx").focus();
}
function refreshDrawer(){
  const r=R[openId]||{};
  dr.querySelectorAll("[data-st]").forEach(b=>b.dataset.st&&b.setAttribute("aria-pressed",r.tier===b.dataset.st));
  dr.querySelectorAll("[data-sc]").forEach(b=>b.setAttribute("aria-pressed",r.score===+b.dataset.sc));
}
function closeM(silent){
  if(!dr.classList.contains("on"))return;
  dr.classList.remove("on");scrim.classList.remove("on");const last=openId;openId=null;
  if(!silent){const c=document.querySelector(`.chip[data-id="${last}"]`);if(c)c.focus()}
}
dr.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.id==="dx")return closeM();
  if(b.dataset.st!==undefined&&openId)return setTier(openId,b.dataset.st);
  if(b.dataset.sc){const r={...(R[openId]||{})},v=+b.dataset.sc;if(r.score===v)delete r.score;else r.score=v;return put(openId,r)}
  if(b.dataset.go)return openM("m"+b.dataset.go,+b.dataset.go>BY[openId].n?"next":"prev");
});
scrim.addEventListener("click",()=>closeM());
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&dr.classList.contains("on"))closeM()});

/* ---------- Outils ---------- */
document.addEventListener("click",e=>{
  const c=e.target.closest(".chip");if(c)return openM(c.dataset.id);
  const ch=e.target.closest(".chap");if(ch){F.ch=F.ch===+ch.dataset.ch?0:+ch.dataset.ch;return swap(render)}
  const w=e.target.closest("#who button");if(w){F.who=w.dataset.w;document.querySelectorAll("#who button").forEach(x=>x.setAttribute("aria-pressed",x===w));return swap(render)}
});
$("#allch").addEventListener("click",()=>{F.ch=0;swap(render)});
$("#chf").addEventListener("change",e=>{F.ch=+e.target.value;swap(render)});
$("#chx").addEventListener("click",()=>{F.ch=0;swap(render);$("#chf").focus()});
$("#q").addEventListener("input",e=>{F.q=e.target.value.trim().toLowerCase();render()});
$("#auto").addEventListener("click",()=>{
  const ids=[];MS.filter(open).forEach(m=>{const r=R[m.id];if(r&&r.score&&!r.tier){const s=r.score;r.tier=s>=9?"S":s>=8?"A":s>=7?"B":s>=5?"C":"D";r.o=Date.now()+ids.length;ids.push(m.id)}});
  const n=ids.length;saveR();swap(render,()=>land(ids));flash(n?`${n} mission${n>1?"s":""} placée${n>1?"s":""} selon ta note`:"Aucune mission notée en attente de rang");
});
const rs=$("#reset");let rsT=null;
rs?.addEventListener("click",()=>{
  if(!rs.dataset.arm){rs.dataset.arm="1";rs.textContent="Confirmer l'effacement";rsT=setTimeout(()=>{delete rs.dataset.arm;rs.textContent="Tout effacer"},4000);return}
  clearTimeout(rsT);delete rs.dataset.arm;rs.textContent="Tout effacer";
  R={};saveR();swap(render);flash("Classement effacé");
});

let toastT=null;
function flash(t,big){const el=$("#toast");el.textContent=t;el.classList.toggle("big",!!big);el.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("on"),big?4000:2600)}

/* ---------- 100 % classé ---------- */
let lastFull=null;
function party(){
  flash(P>LAST?"Toutes les missions de l'histoire sont classées !":`Toutes les missions jusqu'au chapitre ${maxCh()} sont classées !`,true);
  if(calm.matches)return;
  const box=document.createElement("div"),C=["S","A","B","C","D"];box.className="confetti";box.setAttribute("aria-hidden","true");
  for(let i=0;i<120;i++){
    const s=document.createElement("i");
    s.style.cssText=`left:${Math.random()*100}%;background:var(--t${C[i%5]});--dx:${Math.round((Math.random()-.5)*240)}px;--r:${Math.round(Math.random()*1080-540)}deg;animation-delay:${(Math.random()*.7).toFixed(2)}s;animation-duration:${(2.2+Math.random()*1.6).toFixed(2)}s`;
    box.append(s);
  }
  document.body.append(box);setTimeout(()=>box.remove(),5000);
}

/* ---------- Démarrage ---------- */
if(P){$("#app").hidden=false;renderChaps();render()}else showOnb();
})();
