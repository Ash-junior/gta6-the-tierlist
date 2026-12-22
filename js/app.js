(()=>{
"use strict";
const {CH,M,PERSOS,LIEUX,GANGS,IMG}=window.GTA,EN=window.GTA_EN,I18N=window.I18N;
const LAST=CH.length;
const chOf=n=>(CH.find(c=>n<=c.last)||CH[LAST-1]).n;
// Les textes affichés (s, songs, where, sub, nom des gangs) sont remplis par localize(), selon la langue.
// k : "m" mission, "p" personnage, "l" lieu, "g" gang. Un perso, un lieu ou un gang prend le chapitre de sa première mission
const MS=M.map(([n,name,w])=>({k:"m",id:"m"+n,n,name,w,ch:chOf(n)}));
const PS=PERSOS.map(([key,name,rank,,ms])=>({k:"p",id:"p-"+key,key,name,rank,ms,first:ms[0],ch:chOf(ms[0])})).sort((a,b)=>a.first-b.first);
// lieux et gangs sans mission : visibles dès le chapitre 1 et rangés à la fin
const since=ms=>({ms,first:ms[0],ch:ms.length?chOf(ms[0]):1}),byFirst=(a,b)=>(a.first??1e3)-(b.first??1e3);
// lieux : own = missions propres au lieu, ms = avec celles des lieux qu'il contient
const LS=LIEUX.map(([key,name,type,,,own])=>{
  const ms=[...new Set([...own,...LIEUX.filter(x=>x[3]===key).flatMap(x=>x[5])])].sort((a,b)=>a-b);
  return {k:"l",id:"l-"+key,key,name,type,own,...since(ms)};
}).sort(byFirst);
const GS=GANGS.map(([key,name,type,,,,ms])=>({k:"g",id:"g-"+key,key,name,type,...since(ms)})).sort(byFirst);
const BY=Object.fromEntries([...MS,...PS,...LS,...GS].map(x=>[x.id,x]));
// persos croisés dans chaque mission ; Jason et Lucia viennent du champ perso de la mission
const IN={};PS.forEach(p=>{if(p.rank<2)p.ms.forEach(n=>(IN[n]=IN[n]||[]).push(p))});
// lieux où se passe chaque mission, du plus précis au plus large
const AT={};[..."qvr"].forEach(t=>LS.forEach(l=>{if(l.type===t)l.own.forEach(n=>(AT[n]=AT[n]||[]).push(l))}));
const places=m=>AT[m.n]||[];
const foes=m=>GS.filter(g=>g.ms.includes(m.n));
const cast=m=>[m.w.includes("J")&&BY["p-jason"],m.w.includes("L")&&BY["p-lucia"],...(IN[m.n]||[])].filter(Boolean);
const TIERS=[..."SABCD"];

/* ---------- Les classements ---------- */
// seg : valeurs du filtre à boutons ; les textes de chaque classement sont dans js/i18n.js (T.modes)
const MODES={
  m:{items:MS,key:"gta6-tier-v1",seg:["","J","L","JL"]},
  p:{items:PS,key:"gta6-tier-persos-v1",seg:["","1","0"]},
  l:{items:LS,key:"gta6-tier-lieux-v1",seg:["","r","v","q"]},
  g:{items:GS,key:"gta6-tier-gangs-v1",seg:["","g","o"]}
};

/* ---------- Stockage (localStorage) ---------- */
const PK="gta6-progress",MK="gta6-mode",LK="gta6-lang";
const store={
  get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){flash(T.noStore)}}
};
const RS={};for(const k in MODES){const r=store.get(MODES[k].key,{});RS[k]=r&&typeof r==="object"?r:{}}
let P=+store.get(PK,0)||0;          // 0 = pas encore répondu, 1..LAST = chapitre en cours, LAST+1 = histoire terminée
let mode=MODES[store.get(MK,"")]?store.get(MK,""):""; // "" = classement pas encore choisi
let D=MODES[mode||"m"],R=RS[mode||"m"];
const F={ch:0,who:"",q:""};
const maxCh=()=>Math.min(Math.max(P,1),LAST);
const open=m=>m.ch<=maxCh();
const saveR=(k=mode)=>store.set(MODES[k].key,RS[k]);
const whereTxt=()=>P>LAST?T.done:T.current(maxCh());

const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fold=s=>s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase(); // recherche sans accents : « tomas » trouve Tomás

/* ---------- Langue ---------- */
const LANGS=["fr","en"];
// langue choisie avec le bouton FR/EN, sinon la première langue du navigateur que le site connaît, sinon l'anglais
function detect(){
  const saved=store.get(LK,"");if(LANGS.includes(saved))return saved;
  const wants=navigator.languages?.length?navigator.languages:[navigator.language||""];
  return wants.map(l=>l.slice(0,2).toLowerCase()).find(l=>LANGS.includes(l))||"en";
}
let lang=detect(),T=I18N[lang];
// textes fixes de index.html ; leur version française est lue dans la page au démarrage
// data-i18n : texte, data-i18n-label : aria-label, data-i18n-content : content (balise meta)
const FIXED=[...document.querySelectorAll("[data-i18n],[data-i18n-label],[data-i18n-content]")].flatMap(el=>[
  el.dataset.i18n&&{key:el.dataset.i18n,fr:el.textContent,set:v=>el.textContent=v},
  el.dataset.i18nLabel&&{key:el.dataset.i18nLabel,fr:el.getAttribute("aria-label"),set:v=>el.setAttribute("aria-label",v)},
  el.dataset.i18nContent&&{key:el.dataset.i18nContent,fr:el.getAttribute("content"),set:v=>el.setAttribute("content",v)}
].filter(Boolean));
function localize(){
  T=I18N[lang];
  const fr=lang==="fr",txt=s=>fr?s:EN.TXT[s]??s,pick=(map,id,s)=>fr?s:map[id]??s; // traduction absente : on garde le français
  // songs : [titre, artiste, note, signalé, titre d'origine]
  M.forEach(([n,,,s,songs])=>Object.assign(BY["m"+n],{s:pick(EN.M,n,s),songs:(songs||[]).map(x=>[txt(x[0]),x[1],txt(x[2]),x[3],x[0]])}));
  PERSOS.forEach(([id,,,s])=>BY["p-"+id].s=pick(EN.PERSOS,id,s));
  // sub : ligne de présentation (type et endroit)
  LIEUX.forEach(([id,,type,at,s])=>{const where=LIEUX.find(x=>x[0]===at)?.[1]||txt(at);Object.assign(BY["l-"+id],{where,sub:T.type[type]+" · "+where,s:pick(EN.LIEUX,id,s)})});
  GANGS.forEach(([id,name,,kind,where,s])=>Object.assign(BY["g-"+id],{name:txt(name),sub:txt(kind)+" · "+txt(where),s:pick(EN.GANGS,id,s)}));
  for(const id in HAY)delete HAY[id];
  FIXED.forEach(x=>x.set(fr?x.fr:I18N.html[x.key]??x.fr));
  document.documentElement.lang=lang;
  document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===lang));
}
// change la langue sur place : l'écran ouvert, les filtres et la recherche sont conservés
function setLang(l){
  if(l===lang||!LANGS.includes(l))return;
  lang=l;store.set(LK,l);closeM(true);hideTip();localize();
  if(!$("#onb").hidden)paintStep();else if(!$("#hub").hidden)paintHub();else{labels();renderChaps();render()}
}

/* ---------- Images : mission, portrait, lieu ou gang -> chapitre -> illustration dessinée ---------- */
const BAD=new Set();
const chImg=c=>`${IMG.dir}/chapitres/ch${c.n}.${IMG.ext}`;
const mImg=m=>`${IMG.dir}/missions/${m.n}.${IMG.ext}`;
const DIRS={p:"persos",l:"lieux",g:"gangs"};
const xImg=(x,small)=>`${IMG.dir}/${DIRS[x.k]}/${x.key}${small?"-s":""}.${IMG.ext}`;
function pic(c,m,eager){
  const srcs=[m&&(m.k==="m"?mImg(m):xImg(m)),chImg(c)].filter(s=>s&&!BAD.has(s));
  if(!srcs.length)return art(c);
  return `<img src="${srcs[0]}" alt="" ${eager?"":'loading="lazy"'} decoding="async" data-ch="${c.n}" data-next="${srcs[1]||""}">`;
}
// vignette d'un perso (ronde) ou d'un lieu ou gang (carrée) ; à défaut, ses initiales sur la couleur de son chapitre
const initials=p=>p.name.split(/[\s-]+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();
function av(p){const s=xImg(p,true);return BAD.has(s)?esc(initials(p)):`<img src="${s}" alt="" decoding="async" data-av="${esc(initials(p))}">`}
document.addEventListener("error",e=>{
  const t=e.target;if(!(t instanceof HTMLImageElement))return;
  if(t.hasAttribute("data-hide-on-error")){t.remove();return}
  if(t.dataset.av!==undefined){BAD.add(t.getAttribute("src"));t.replaceWith(t.dataset.av);return}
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
  $("#svl").textContent=done?"":T.chapter;
  const n=$("#svn");n.textContent=done?T.done:String(step);n.className=done?"txt":"";
  if(dir){void n.offsetWidth;n.classList.add(dir)} // relance le défilement du chiffre à chaque clic
  $("#sm").disabled=step<=1;$("#sp").disabled=done;
}
/* ---------- Écrans : progression -> choix du classement -> tableau ---------- */
// en avançant, l'écran du dessus remonte comme un rideau ; en revenant (back), il redescend (voir .onb dans style.css)
function go(fn,back){
  const h=document.documentElement;if(back)h.dataset.dir="back";else delete h.dataset.dir;
  swap(fn,()=>delete h.dataset.dir);
}
function show(id){["onb","hub","app"].forEach(s=>$("#"+s).hidden=s!==id);closeM(true);hideTip();scrollTo(0,0)}
function showOnb(){step=P||1;paintStep();show("onb");$("#sp").focus()}
function setProgress(v){P=v;store.set(PK,P);F.ch=0;showHub()}
function showHub(){paintHub();show("hub");($(".hubcard[data-last]")||$(".hubcard")).focus()}
function paintHub(){
  $("#hubk").textContent=whereTxt();
  for(const k in MODES){
    const d=MODES[k],avail=d.items.filter(open),n=avail.filter(x=>RS[k][x.id]?.tier).length;
    const b=$(`.hubcard[data-mode="${k}"]`);b.querySelector("small").textContent=`${n} / ${avail.length} ${T.ranked(T.modes[k])}`;
    b.toggleAttribute("data-last",k===mode);
  }
  $("#hubm").innerHTML=pic(CH[maxCh()-1],null,true);
  // Jason, Lucia et les derniers persos principaux débloqués
  $("#hubp").innerHTML=[...PS.filter(p=>p.rank===2),...PS.filter(p=>p.rank===1&&open(p)).slice(-4)].map(p=>`<div>${pic(CH[p.ch-1],p,true)}</div>`).join("");
  // lieux et gangs visibles quelle que soit la progression
  $("#hubl").innerHTML=["vicecity","keys","grassrivers","kalaga"].map(k=>BY["l-"+k]).map(l=>`<div>${pic(CH[l.ch-1],l,true)}</div>`).join("");
  $("#hubk4").innerHTML=["kingfishers","finalchapter","ptt"].map(k=>BY["g-"+k]).map(g=>`<div>${pic(CH[g.ch-1],g,true)}</div>`).join("");
  ready($("#hub"));
}
// textes du classement ouvert
function labels(){
  const d=T.modes[mode];
  $("#ht").textContent=d.title;
  $("#q").placeholder=d.q;$("#q").setAttribute("aria-label",T.find(d));
  $("#who").setAttribute("aria-label",d.segLabel);
  $("#who").innerHTML=D.seg.map(v=>`<button data-w="${v}" aria-pressed="${v===F.who}">${d.seg[v]}</button>`).join("");
  $("#poolHint").textContent=d.hint;
  $("#resetHint").textContent=T.resetHint(d);
  $("#auto").title=T.autoTitle(d);
  disarm();
}
function openMode(k){
  mode=k;store.set(MK,k);D=MODES[k];R=RS[k];
  F.ch=0;F.who="";F.q="";$("#q").value="";lastFull=null;EXP.clear();
  labels();
  show("app");renderChaps();render();
}
$("#sm").addEventListener("click",()=>{if(step>1){step--;paintStep("dn")}});
$("#sp").addEventListener("click",()=>{if(step<=LAST){step++;paintStep("up")}});
$("#sgo").addEventListener("click",()=>go(()=>setProgress(step)));
$("#sdone").addEventListener("click",()=>go(()=>setProgress(LAST+1)));
$("#editp").addEventListener("click",()=>go(showOnb,true));
$("#hubback").addEventListener("click",()=>go(showOnb,true));
$("#swm").addEventListener("click",()=>go(showHub,true));
document.querySelectorAll(".hubcard").forEach(b=>b.addEventListener("click",()=>go(()=>openMode(b.dataset.mode))));
document.addEventListener("keydown",e=>{
  if($("#onb").hidden)return;
  if(e.key==="ArrowLeft"||e.key==="-"){$("#sm").click();e.preventDefault()}
  if(e.key==="ArrowRight"||e.key==="+"){$("#sp").click();e.preventDefault()}
});

/* ---------- Rendu ---------- */
// texte cherché : une mission par son nom, son résumé, ses musiques, ses persos, ses lieux et ses gangs ; un perso par son nom et son rôle ;
// un lieu ou un gang par son nom, son type, sa description et son emplacement
const HAY={};
const hay=x=>HAY[x.id]??=fold(x.k==="m"?[x.name,x.s,...x.songs.map(s=>s[0]+" "+s[1]),...cast(x).map(p=>p.name),...places(x).map(l=>l.name+" "+l.where),...foes(x).map(g=>g.name)].join(" "):[x.name,x.s,x.sub||""].join(" "));
function vis(m){
  if(!open(m))return false;
  if(F.ch&&m.ch!==F.ch)return false;
  if(m.k==="m"){
    if(F.who==="J"&&!m.w.includes("J"))return false;
    if(F.who==="L"&&!m.w.includes("L"))return false;
    if(F.who==="JL"&&m.w!=="JL")return false;
  }else if(F.who&&(m.type||String(Math.min(m.rank,1)))!==F.who)return false; // les jouables comptent parmi les principaux
  if(F.q&&!hay(m).includes(F.q))return false;
  return true;
}
function chip(m){
  const r=R[m.id]||{};
  const badge=m.k==="m"?`<i>${m.n}</i>`:`<i class="av${m.k==="p"?"":" sq"}">${av(m)}</i>`;
  return `<button class="chip" draggable="true" data-id="${m.id}" style="--cc:${CH[m.ch-1].cc};view-transition-name:${m.id}">${badge}<span>${esc(m.name)}</span>${m.songs?.length?'<svg class="ic" aria-label="${T.song}"><use href="#note"/></svg>':""}${r.score?`<em>${r.score}/10</em>`:""}</button>`;
}
function renderChaps(){
  $("#chaps").innerHTML=CH.filter(c=>c.n<=maxCh()).map(c=>`<button class="chap" data-ch="${c.n}" aria-pressed="${F.ch===c.n}"><div class="art">${pic(c)}</div><div class="cap"><b>${esc(c.t)}</b></div></button>`).join("");
  ready($("#chaps"));
  $("#chf").innerHTML=`<option value="0">${T.allChapters}</option>`+CH.filter(c=>c.n<=maxCh()).map(c=>`<option value="${c.n}">${T.chapterN(c.n)} · ${esc(c.t)}</option>`).join("");
}
// rangs repliés : au-delà de quelques puces, le reste se cache derrière « +N autres », pour garder la réserve à portée
const EXP=new Set(); // rangs dépliés à la main
const small=matchMedia("(max-width:600px)");
const cap=()=>small.matches?4:10;
function render(){
  $("#tiers").innerHTML=TIERS.map(t=>{
    const list=D.items.filter(m=>R[m.id]?.tier===t&&vis(m)).sort((a,b)=>(R[a.id].o||0)-(R[b.id].o||0));
    const lim=cap(),long=list.length>lim+1,shut=long&&!EXP.has(t); // jamais « +1 autre » : autant afficher la puce
    const more=long?`<button class="more" data-more="${t}" aria-expanded="${!shut}">${shut?T.more(list.length-lim):T.less}</button>`:"";
    return `<div class="tier" style="--tc:var(--t${t})"><div class="tl"><b>${t}</b><small>${T.tiers[t]}</small></div><div class="drop" data-t="${t}">${(shut?list.slice(0,lim):list).map(chip).join("")}${more}</div></div>`;
  }).join("");
  const pool=D.items.filter(m=>!R[m.id]?.tier&&vis(m));
  $("#pool").innerHTML=pool.map(chip).join("")||`<span class="empty">${T.empty}</span>`;
  $("#poolN").textContent=pool.length;
  const avail=D.items.filter(open),done=avail.filter(m=>R[m.id]?.tier).length;
  // fête seulement quand un classement fait passer à 100 % : ni au chargement, ni en changeant de progression
  const full=avail.length>0&&done===avail.length;
  if(full&&lastFull&&!lastFull.full&&lastFull.n===avail.length)party();
  lastFull={full,n:avail.length};
  countTo($("#pn"),done);$("#pt").textContent=` / ${avail.length} ${T.ranked(T.modes[mode])}`;
  $("#pb").style.width=(avail.length?done/avail.length*100:0)+"%";
  $("#where").textContent=whereTxt();
  document.querySelectorAll(".chap").forEach(b=>b.setAttribute("aria-pressed",F.ch===+b.dataset.ch));
  $("#allch").hidden=!F.ch;
  const cs=$("#chsel");$("#chf").value=F.ch;$("#chx").hidden=!F.ch;cs.classList.toggle("on",!!F.ch);
  if(F.ch)cs.style.setProperty("--cc",CH[F.ch-1].cc);else cs.style.removeProperty("--cc");
}

// notes et rangs d'un élément, dans le classement auquel il appartient : la fiche ouverte n'est pas toujours celle du classement affiché
const mine=id=>RS[BY[id].k][id]||{};
function put(id,r,done){
  const k=BY[id].k;if(!r.tier&&!r.score)delete RS[k][id];else RS[k][id]=r;
  saveR(k);if(k===mode){if(done)swap(render,done);else render()}
  if(openId===id)refreshDrawer();
}
function setTier(id,t,o){const r={...mine(id)};if(t){r.tier=t;r.o=o??Date.now()}else{delete r.tier;delete r.o}put(id,r,()=>t&&land([id]))}

/* ---------- Animations ---------- */
const calm=matchMedia("(prefers-reduced-motion: reduce)");
// chaque puce glisse de son ancienne place à la nouvelle (View Transitions) ; sinon rendu direct
function swap(fn,done){
  if(!document.startViewTransition||calm.matches){fn();done?.();return}
  const vt=document.startViewTransition(fn);
  vt.ready.catch(()=>{}); // transition sautée quand une autre démarre aussitôt : le rendu a bien lieu, rien à signaler
  vt.finished.then(()=>done?.());
}
function land(ids){
  ids.forEach((id,i)=>{
    // puce cachée dans un rang replié : c'est le bouton « +N autres » qui la reçoit
    const c=document.querySelector(`.chip[data-id="${id}"]`)||document.querySelector(`.drop[data-t="${R[id]?.tier}"] .more`);if(!c)return;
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
  const p=m.k==="p",k=m.sub?`${esc(m.sub)}${m.first?` · ${T.since(m.first)}`:""}`:p?(m.rank===2?T.playable:`${T.chapterN(m.ch)} · ${T.since(m.first)}`):`${T.chapterN(m.ch)} · ${T.missionN(m.n)} · ${T.who[m.w]}`;
  tip.innerHTML=`<div class="tipimg${p?" pt":""}">${pic(CH[m.ch-1],m,true)}</div><div class="tipb"><div class="k">${k}</div><h3>${esc(m.name)}</h3><p>${esc(m.s)}</p>${m.songs?.length?`<ul>${m.songs.map(s=>`<li><svg><use href="#note"/></svg><span>${esc(s[0])} — ${esc(s[1])}${s[3]?` (${T.reported})`:""}</span></li>`).join("")}</ul>`:""}${r.score||r.tier?`<div class="k" style="margin-top:8px">${r.tier?T.rankN(r.tier):""}${r.tier&&r.score?" · ":""}${r.score?r.score+"/10":""}</div>`:""}</div>`;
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

/* ---------- Fiche d'une mission, d'un perso, d'un lieu ou d'un gang ---------- */
const dr=$("#drawer"),scrim=$("#scrim");let openId=null;
// fiches traversées en suivant les liens, de la première à l'avant-dernière : {id, top (défilement)}
let trail=[];
function songLinks(s){
  const name=s[4];if(name.startsWith("Titre non"))return "";
  const q=encodeURIComponent(name==="Score original"?"Justice GTA VI score":name+" "+s[1]);
  return `<div><a href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">${T.listen}</a><a href="https://open.spotify.com/search/${q}" target="_blank" rel="noopener">Spotify</a></div>`;
}
// liens vers une autre fiche (data-open) : perso vu depuis une mission ; sa couleur est celle de son chapitre d'apparition
const castItem=p=>`<li style="--cc:${CH[p.ch-1].cc}"><button data-open="${p.id}"><i class="av">${av(p)}</i><span>${esc(p.name)}</span></button></li>`;
// lieu ou gang vu depuis une mission
const placeItem=l=>`<li class="sq" style="--cc:${CH[l.ch-1].cc}"><button data-open="${l.id}"><i class="av">${av(l)}</i><span>${esc(l.name)}</span></button></li>`;
// mission vue depuis la fiche d'un perso, d'un lieu ou d'un gang, avec le rang qu'on lui a donné dans l'autre classement
const missionItem=m=>{const t=RS.m[m.id]?.tier;return `<li style="--cc:${CH[m.ch-1].cc}"><button data-open="${m.id}"><i>${m.n}</i><span>${esc(m.name)}</span>${t?`<b style="--tc:var(--t${t})" title="${T.myRank}">${t}</b>`:""}</button></li>`};
function openM(id,dir){
  const m=BY[id];if(!m||!open(m))return;openId=id;hideTip();const r=mine(id),c=CH[m.ch-1],p=m.k==="p",d=T.modes[m.k];
  dr.setAttribute("aria-label",T.sheet(d));
  const from=trail.length?BY[trail[trail.length-1].id]:null;
  const L=MODES[m.k].items.filter(open),i=L.indexOf(m),prev=L[i-1],next=L[i+1];
  const rate=`<h3>${T.rank}</h3><div class="trow">${TIERS.map(t=>`<button class="tb" data-st="${t}" style="--tc:var(--t${t})" aria-pressed="${r.tier===t}">${t}</button>`).join("")}<button class="btn" data-st="">${T.remove}</button></div>
  <h3>${T.score}</h3><div class="srow">${Array.from({length:10},(_,i)=>`<button class="sb" data-sc="${i+1}" style="--i:${i}" aria-pressed="${r.score===i+1}">${i+1}</button>`).join("")}</div>`;
  let head,more;
  if(m.sub){
    const ms=m.ms.map(n=>BY["m"+n]).filter(open);
    head=`<div class="dk">${esc(m.sub)}${m.first?` · ${T.chapterN(m.ch)} · ${T.since(m.first)}`:""}</div>`;
    const l=m.k==="l";
    more=`<h3>${l?T.onSite:T.itsMissions}</h3>${ms.length?`<ul class="mlist">${ms.map(missionItem).join("")}</ul>`:`<p class="muted">${l?T.noMissionPlace:T.noMissionGang}</p>`}`;
  }else if(p){
    const ms=m.rank===2?null:m.ms.map(n=>BY["m"+n]).filter(open);
    head=`<div class="dk">${m.rank===2?T.playable:`${T.chapterN(m.ch)} · ${esc(c.t)} · ${T.since(m.first)}`}</div>`;
    more=`<h3>${T.itsMissions}</h3>${ms?`<ul class="mlist">${ms.map(missionItem).join("")}</ul>`:`<p class="muted">${T.everywhere}</p>`}`;
  }else{
    const cs=cast(m),ps=places(m),gs=foes(m);
    head=`<div class="dk">${T.chapterN(m.ch)} · ${esc(c.t)} · ${T.missionN(m.n)} · ${T.who[m.w]}</div>`;
    more=`<h3>${T.cast}</h3>${cs.length?`<ul class="cast">${cs.map(castItem).join("")}</ul>`:`<p class="muted">${T.noCast}</p>`}
  <h3>${T.visited}</h3>${ps.length?`<ul class="cast">${ps.map(placeItem).join("")}</ul>`:`<p class="muted">${T.noVisited}</p>`}
  ${gs.length?`<h3>${T.foes}</h3><ul class="cast">${gs.map(placeItem).join("")}</ul>`:""}
  <h3>${T.songs}</h3>${m.songs.length?`<ul class="songs">${m.songs.map(s=>`<li><b>${esc(s[0])}${s[3]?`<span class="tag">${T.reported}</span>`:""}</b><small>${esc(s[1])}${s[2]?" · "+esc(s[2]):""}</small>${songLinks(s)}</li>`).join("")}</ul>`:`<p class="muted">${T.noSongs}</p>`}`;
  }
  dr.innerHTML=`<div class="dbar">${from?`<button class="dback" id="dback" aria-label="${esc(T.backTo(from.name))}">←</button>`:""}<button class="dx" id="dx" aria-label="${T.close}">×</button></div>
  <div class="dart${p?" pt":""}">${pic(c,m,true)}</div><div class="dbody">
  ${head}<h2>${esc(m.name)}</h2>
  <p class="dsum">${esc(m.s)}</p>
  ${rate}
  ${more}
  <div class="dnav"><button class="btn" data-go="${prev?prev.id:""}" ${prev?"":"disabled"}>${T.prev(d)}</button><button class="btn" data-go="${next?next.id:""}" ${next?"":"disabled"}>${T.next(d)}</button></div></div>`;
  // ouverture : les blocs arrivent en cascade ; précédente/suivante, lien ou retour : la fiche glisse dans le sens de la navigation
  dr.dataset.fx=dir||"open";dr.scrollTop=0;ready(dr);
  [...dr.querySelector(".dbody").children].forEach((el,i)=>el.style.setProperty("--i",i));
  dr.classList.add("on");scrim.classList.add("on");$("#dx").focus();
}
// suit un lien de la fiche en retenant d'où l'on vient ; back() y revient, au même endroit de la page.
// Précédent/suivant ne s'ajoutent pas au parcours : le retour ramène toujours à la fiche d'où est parti le lien
function follow(id){const t={id:openId,top:dr.scrollTop};if(!BY[id]||!open(BY[id]))return;trail.push(t);openM(id,"next");$("#dback").focus()}
function back(){
  const t=trail.pop(),left=openId;if(!t)return;
  openM(t.id,"prev");dr.scrollTop=t.top;
  (dr.querySelector(`[data-open="${left}"]`)||$("#dx")).focus({preventScroll:true});
}
function refreshDrawer(){
  const r=mine(openId);
  dr.querySelectorAll("[data-st]").forEach(b=>b.dataset.st&&b.setAttribute("aria-pressed",r.tier===b.dataset.st));
  dr.querySelectorAll("[data-sc]").forEach(b=>b.setAttribute("aria-pressed",r.score===+b.dataset.sc));
}
function closeM(silent){
  if(!dr.classList.contains("on"))return;
  dr.classList.remove("on");scrim.classList.remove("on");const last=trail[0]?.id||openId;openId=null;trail=[];
  if(!silent){const c=document.querySelector(`.chip[data-id="${last}"]`);if(c)c.focus()}
}
dr.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.id==="dx")return closeM();
  if(b.id==="dback")return back();
  if(b.dataset.open)return follow(b.dataset.open);
  if(b.dataset.st!==undefined&&openId)return setTier(openId,b.dataset.st);
  if(b.dataset.sc){const r={...mine(openId)},v=+b.dataset.sc;if(r.score===v)delete r.score;else r.score=v;return put(openId,r)}
  if(b.dataset.go){const L=MODES[BY[openId].k].items.filter(open);return openM(b.dataset.go,L.indexOf(BY[b.dataset.go])>L.indexOf(BY[openId])?"next":"prev")}
});
scrim.addEventListener("click",()=>closeM());
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&dr.classList.contains("on"))closeM()});

/* ---------- Outils ---------- */
document.addEventListener("click",e=>{
  const l=e.target.closest("[data-lang]");if(l)return setLang(l.dataset.lang);
  const c=e.target.closest(".chip");if(c){trail=[];return openM(c.dataset.id)}
  const mo=e.target.closest("[data-more]");if(mo){const t=mo.dataset.more;if(!EXP.delete(t))EXP.add(t);return swap(()=>{render();$(`[data-more="${t}"]`)?.focus()})}
  const ch=e.target.closest(".chap");if(ch){F.ch=F.ch===+ch.dataset.ch?0:+ch.dataset.ch;return swap(render)}
  const w=e.target.closest("#who button");if(w){F.who=w.dataset.w;document.querySelectorAll("#who button").forEach(x=>x.setAttribute("aria-pressed",x===w));return swap(render)}
});
$("#allch").addEventListener("click",()=>{F.ch=0;swap(render)});
$("#chf").addEventListener("change",e=>{F.ch=+e.target.value;swap(render)});
$("#chx").addEventListener("click",()=>{F.ch=0;swap(render);$("#chf").focus()});
$("#q").addEventListener("input",e=>{F.q=fold(e.target.value.trim());render()});
$("#auto").addEventListener("click",()=>{
  const ids=[];D.items.filter(open).forEach(m=>{const r=R[m.id];if(r&&r.score&&!r.tier){const s=r.score;r.tier=s>=9?"S":s>=8?"A":s>=7?"B":s>=5?"C":"D";r.o=Date.now()+ids.length;ids.push(m.id)}});
  saveR();swap(render,()=>land(ids));
  flash(T.autoDone(T.modes[mode],ids.length));
});
// « Tout effacer » demande une confirmation, valable 4 secondes
const rs=$("#reset");let rsT=null;
function disarm(){clearTimeout(rsT);delete rs.dataset.arm;rs.textContent=T.reset}
rs.addEventListener("click",()=>{
  if(!rs.dataset.arm){rs.dataset.arm="1";rs.textContent=T.resetSure;rsT=setTimeout(disarm,4000);return}
  disarm();R=RS[mode]={};saveR();swap(render);flash(T.resetDone(T.modes[mode]));
});

let toastT=null;
function flash(t,big){const el=$("#toast");el.textContent=t;el.classList.toggle("big",!!big);el.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("on"),big?4000:2600)}

/* ---------- 100 % classé ---------- */
let lastFull=null;
function party(){
  flash(T.party(T.modes[mode],P>LAST?0:maxCh()),true);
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
// déjà venu : on reprend le dernier classement ouvert ; sinon progression, puis choix du classement
localize();
small.addEventListener("change",()=>{if(!$("#app").hidden)render()}); // rotation du téléphone : le nombre de puces visibles change
if(!P)showOnb();else if(!mode)showHub();else openMode(mode);
})();
