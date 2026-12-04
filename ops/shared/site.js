/* Work Planet site context: Salem (10 teams) or Eugene (3 teams).
   Load this FIRST on every Work Planet page (before store.js and every tool).

   How the two sites stay separate (phone-only localStorage, nothing uploaded):
   - Salem uses the original key names exactly as before ("airron…"), so every existing log, timesheet,
     supply sheet, backup and the boss-view share keep working untouched.
   - Eugene gets its own copy of every key under the "wp.eugene." prefix. While Eugene is active, any
     tool that reads or writes an "airron…" key is transparently pointed at the Eugene copy, so every
     tool (and any new tool) works for both sites without knowing about sites at all.
   - The active site is remembered in "wp.site.v1" (not an airron key, so backups and restores never touch it).
   - The site is chosen only on the opening Which site? picker (/ops/). There is no in-app switch control.
   - Changing sites (from that picker) reloads the page, so a page never mixes the two. */
(() => {
'use strict';
if(window.WPSite)return;
const SITE_KEY='wp.site.v1';
const PICKED_KEY='wp.site.picked.v1'; // sessionStorage: picker already answered in this browser session
const SITES={
 salem:{id:'salem',name:'Salem',teams:10,prefix:'',defaultTeam:'Team 9',myTeam:9,seeds:true,blurb:'10 teams'},
 eugene:{id:'eugene',name:'Eugene',teams:3,prefix:'wp.eugene.',defaultTeam:'Team 1',myTeam:0,seeds:false,blurb:'3 teams'}
};
let LS=null;try{LS=window.localStorage}catch{}
const P=window.Storage&&Storage.prototype;
const og=P?{get:P.getItem,set:P.setItem,rem:P.removeItem,key:P.key,clear:P.clear,len:Object.getOwnPropertyDescriptor(P,'length')}:null;
function readSite(){
 try{const v=JSON.parse(og.get.call(LS,SITE_KEY)||'null');if(v&&SITES[v.active])return {id:v.active,chosen:true,at:v.at||''}}catch{}
 return {id:'salem',chosen:false,at:''};
}
const cur=readSite();
const cfg=SITES[cur.id];
const isWP=k=>typeof k==='string'&&/^airron/.test(k);

/* ---------- per-site key namespace (Eugene only; Salem is the original keys) ---------- */
let EMPTY_CATALOG=null;
if(cfg.prefix&&LS&&og){
 const pre=cfg.prefix;
 const map=k=>{k=String(k);return isWP(k)?pre+k:k};
 const realKeys=()=>{const n=og.len.get.call(LS),out=[];for(let i=0;i<n;i++){const k=og.key.call(LS,i);if(k!=null)out.push(k)}return out};
 const visible=()=>{const r=realKeys();
  return r.filter(k=>!isWP(k)&&!k.startsWith(pre)).concat(r.filter(k=>k.startsWith(pre)).map(k=>k.slice(pre.length)).filter(isWP))};
 P.getItem=function(k){return og.get.call(this,this===LS?map(k):k)};
 P.setItem=function(k,v){return og.set.call(this,this===LS?map(k):k,v)};
 P.removeItem=function(k){return og.rem.call(this,this===LS?map(k):k)};
 P.key=function(i){if(this!==LS)return og.key.call(this,i);const v=visible();i=Number(i);return i>=0&&i<v.length?v[i]:null};
 P.clear=function(){if(this!==LS)return og.clear.call(this);realKeys().filter(k=>k.startsWith(pre)).forEach(k=>og.rem.call(LS,k))};
 try{Object.defineProperty(P,'length',{configurable:true,enumerable:true,get(){return this===LS?visible().length:og.len.get.call(this)}})}catch{}
 /* Salem's built-in building inventory (tracker/supplies.js) is Salem-only: Eugene starts with an empty one. */
 EMPTY_CATALOG={};
 let salemCatalog=null;
 try{Object.defineProperty(window,'TRACKER_SUPPLIES',{configurable:true,get(){return EMPTY_CATALOG},set(v){salemCatalog=v}})}catch{}
 /* Other tabs: hand Eugene changes to the tools under their usual names; hide Salem changes from this Eugene tab. */
 window.addEventListener('storage',e=>{
  if(!e||e.storageArea!==LS||!e.key)return;
  if(isWP(e.key)){e.stopImmediatePropagation();return}
  if(e.key.startsWith(pre)){
   e.stopImmediatePropagation();
   try{window.dispatchEvent(new StorageEvent('storage',{key:e.key.slice(pre.length),oldValue:e.oldValue,newValue:e.newValue,url:e.url,storageArea:LS}))}catch{}
  }
 },true);
}else if(LS){
 /* Salem tab: ignore Eugene writes from other tabs. */
 window.addEventListener('storage',e=>{if(e&&e.key&&e.key.startsWith(SITES.eugene.prefix))e.stopImmediatePropagation()},true);
}

/* ---------- choose (opening picker only) ---------- */
function pickedThisSession(){try{return sessionStorage.getItem(PICKED_KEY)===cur.id}catch{return false}}
function markPicked(id){try{sessionStorage.setItem(PICKED_KEY,id||cur.id)}catch{}}
function choose(id,opts){
 if(!SITES[id])return false;
 try{og.set.call(LS,SITE_KEY,JSON.stringify({active:id,at:new Date().toISOString()}))}catch{}
 markPicked(id);
 const go=opts&&opts.href;
 if(id!==cur.id||go){if(go)location.href=go;else location.reload();return true}
 return false;
}
/* Count of keys saved for a site (for the picker), read straight from storage. */
function keyCount(id){
 if(!LS||!og)return 0;const s=SITES[id];if(!s)return 0;let n=0;
 try{const len=og.len.get.call(LS);for(let i=0;i<len;i++){const k=og.key.call(LS,i);if(!k)continue;if(s.prefix?(k.startsWith(s.prefix)&&isWP(k.slice(s.prefix.length))):isWP(k))n++}}catch{}
 return n;
}

/* ---------- UI: plain site label on every page, picker on the hub ---------- */
const CSS=`
.wps-label{display:inline-flex;align-items:center;gap:8px;min-height:32px;margin:0 0 12px;padding:4px 14px;border:1px solid #c5ddd0;border-radius:99px;background:#fff;color:#007440;font:700 15px/1.2 "Avenir Next","Segoe UI",system-ui,sans-serif;letter-spacing:.01em;pointer-events:none;user-select:none}
.wps-label .wps-dot{width:10px;height:10px;border-radius:50%;background:#007440}
.wps-pick h2{margin:0 0 6px;font-size:22px;color:#007440;font-weight:700;text-transform:none;letter-spacing:0}
.wps-pick p{margin:0 0 14px;color:#4a4a4a;font-size:15px;line-height:1.4}
.wps-opts{display:flex;flex-direction:column;gap:12px}
.wps-opt{display:flex;flex-direction:column;align-items:flex-start;gap:4px;width:100%;min-height:96px;padding:18px 20px;border:2px solid #007440;border-radius:16px;background:#fff;color:#007440;text-align:left;cursor:pointer;font-family:inherit}
.wps-opt b{font-size:28px;line-height:1.1;font-weight:750}
.wps-opt span{font-size:15px;color:#1a1a1a}
.wps-opt small{font-size:13px;color:#4a4a4a}
.wps-opt.is-current{background:#007440;color:#fff}
.wps-opt.is-current span,.wps-opt.is-current small{color:#fff}
.wps-opt:focus-visible{outline:3px solid #92610A;outline-offset:2px}
.wps-pick{max-width:560px;margin:8px auto 24px;padding:24px 18px;border:1px solid #c5ddd0;border-top:6px solid #007440;border-radius:16px;background:#fff;box-shadow:0 6px 24px rgba(0,116,64,.08)}
.wps-pick .wps-opt{min-height:120px}
.wps-pick .wps-opt b{font-size:34px}
body.wps-picking main > :not(.wps-pick){display:none !important}
.wps-note{position:fixed;left:12px;right:12px;bottom:12px;z-index:50;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:12px;background:#005c33;color:#fff;font:600 14px/1.3 system-ui,sans-serif}
.wps-note button{min-height:40px;padding:6px 14px;border:0;border-radius:10px;background:#fff;color:#005c33;font-weight:700}
`;
function ensureCss(){if(document.getElementById('wps-css'))return;const s=document.createElement('style');s.id='wps-css';s.textContent=CSS;(document.head||document.documentElement).appendChild(s)}
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
function optButtons(onPick,showCounts,hereLabel){
 const wrap=el('div','wps-opts');
 Object.values(SITES).forEach(s=>{
  const b=el('button','wps-opt'+(s.id===cur.id&&cur.chosen?' is-current':''));b.type='button';b.dataset.site=s.id;
  b.append(el('b','',s.name),el('span','',s.blurb));
  if(showCounts&&s.id===cur.id&&cur.chosen)b.append(el('small','',hereLabel||'Last used'));
  b.addEventListener('click',()=>onPick(s.id));
  wrap.append(b);
 });
 return wrap;
}
function mountLabel(){
 if(document.getElementById('wps-site')||document.body.dataset.noSite)return;
 const header=document.querySelector('header.top, header.mission-header');if(!header)return;
 ensureCss();
 const b=el('p','wps-label');b.id='wps-site';b.setAttribute('aria-label','Site: '+cfg.name);
 b.append(el('span','wps-dot'),el('span','',cfg.name));
 const brand=header.querySelector('.wp-brand-slot');
 if(brand)brand.insertAdjacentElement('afterend',b);else header.insertAdjacentElement('afterbegin',b);
 /* brand.js inserts the logo later; keep the label right under it */
 window.addEventListener('workplanet-unlocked',()=>{const s=header.querySelector('.wp-brand-slot');if(s&&s.nextElementSibling!==b)s.insertAdjacentElement('afterend',b)});
}
function mountPicker(){
 const main=document.querySelector('main');if(!main||document.getElementById('wps-pick'))return;
 ensureCss();
 const box=el('section','wps-pick');box.id='wps-pick';box.setAttribute('aria-labelledby','wps-pick-h');
 const h=el('h2','','Which site?');h.id='wps-pick-h';
 box.append(h,optButtons(id=>{
  if(id===cur.id){
   if(!cur.chosen){try{og.set.call(LS,SITE_KEY,JSON.stringify({active:id,at:new Date().toISOString()}))}catch{};cur.chosen=true}
   markPicked(id);document.body.classList.remove('wps-picking');box.remove();window.scrollTo(0,0);
   try{window.dispatchEvent(new CustomEvent('workplanet-site',{detail:{id}}))}catch{}
  }else choose(id);
 },true));
 main.insertAdjacentElement('afterbegin',box);
 document.body.classList.add('wps-picking');
}
/* Another tab switched sites: this tab keeps its own site until reloaded. */
window.addEventListener('storage',e=>{
 if(!e||e.key!==SITE_KEY||!document.body)return;
 const now=readSite();if(now.id===cur.id||document.getElementById('wps-note'))return;
 ensureCss();
 const n=el('div','wps-note');n.id='wps-note';
 n.append(el('span','','Another tab switched to '+SITES[now.id].name+'. This page is still '+cfg.name+'.'));
 const r=el('button','','Reload');r.type='button';r.addEventListener('click',()=>location.reload());n.append(r);
 document.body.append(n);
});
function boot(){
 if(!document.body)return;
 if(document.body.dataset.workplanet||document.body.dataset.tracker)mountLabel();
 if(document.body.dataset.sitePicker&&!pickedThisSession())mountPicker();
 document.documentElement.dataset.site=cur.id;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

/* ---------- raw access to BOTH sites' keys (for whole-app backup and restore) ----------
   Reads and writes the real storage keys, so a backup taken while one site is open still holds both sites.
   Salem = the original "airron…" keys. Eugene = "wp.eugene." + the same key. */
const BK_SKIP=/^airron\.workplanet\.backup\.(premigration|prelogseed|prereactive|presupplies|presites|prerestore|prerestore\.prev)\.v1$/;
const EXTRA_KEYS=['wp.supplies.ini'];
const RAW={
 skip:k=>BK_SKIP.test(String(k)),
 isData:k=>isWP(k)&&!BK_SKIP.test(String(k)),
 extraKeys:EXTRA_KEYS.slice(),
 real(site,k){if(site==='extra')return k;const s=SITES[site];return s?s.prefix+k:null},
 get(site,k){const r=RAW.real(site,k);if(r==null||!LS||!og)return null;try{return og.get.call(LS,r)}catch{return null}},
 set(site,k,v){const r=RAW.real(site,k);if(r==null||!LS||!og)return false;try{og.set.call(LS,r,v);return true}catch{return false}},
 snapshot(){
  const out={salem:{},eugene:{},extra:{}};if(!LS||!og)return out;
  try{const n=og.len.get.call(LS);for(let i=0;i<n;i++){
   const k=og.key.call(LS,i);if(!k)continue;
   let v=null;try{v=og.get.call(LS,k)}catch{}if(v==null)continue;
   if(isWP(k)){if(!BK_SKIP.test(k))out.salem[k]=v}
   else if(k.startsWith(SITES.eugene.prefix)){const b=k.slice(SITES.eugene.prefix.length);if(isWP(b)&&!BK_SKIP.test(b))out.eugene[b]=v}
   else if(EXTRA_KEYS.indexOf(k)>=0)out.extra[k]=v;
  }}catch{}
  const sort=o=>Object.keys(o).sort().reduce((a,k)=>(a[k]=o[k],a),{});
  return {salem:sort(out.salem),eugene:sort(out.eugene),extra:sort(out.extra)};
 }
};

window.WPSite={
 id:cur.id,name:cfg.name,teams:cfg.teams,cfg:Object.assign({},cfg),chosen:cur.chosen,
 isSalem:cur.id==='salem',isEugene:cur.id==='eugene',
 SITES:JSON.parse(JSON.stringify(SITES)),SITE_KEY,
 list(){return Object.values(SITES).map(s=>Object.assign({},s))},
 choose,keyCount,pickedThisSession,markPicked,
 raw:RAW,
 /* the real storage key a tool key lives under for a site (for diagnostics/tests) */
 storageKey(k,id){const s=SITES[id||cur.id];return (s&&s.prefix&&isWP(k))?s.prefix+k:k}
};
})();
