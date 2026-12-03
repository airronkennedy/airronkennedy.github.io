/* Timesheet bridge (Team Task Tracker and Team Sheets).
   - When a site gets a TIME OUT, offer a one-tap "Log this visit" on that building's Daily Log Sheet
     (all duties done + your initials). It always asks first; "Not now" stops asking for that site that day.
   - On the tracker, crew names from Manage are offered on the NAME lines.
   - If the site rows are empty, they are filled with that day's Team 9 route (he only types times). */
(() => {
'use strict';
const S=window.WPStore;if(!S||S.readOnly)return;
const $=id=>document.getElementById(id);
if(!$('out-0')||!$('site-0'))return;
const isTracker=!!document.body.dataset.tracker;
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const nice=ymd=>{const [y,m,d]=ymd.split('-').map(Number);const dt=new Date(y,m-1,d,12);return `${DOW[dt.getDay()]} ${MON[m-1]} ${d}`};

/* styles (white + Garten green, works on both pages) */
const css=document.createElement('style');
css.textContent=`.wpb{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100vw - 20px));z-index:60;background:#fff;color:#1a1a1a;border:1px solid #007440;border-top:5px solid #007440;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.28);padding:14px 14px 12px;font:15px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}
.wpb p{margin:0 0 10px;color:#1a1a1a}.wpb b{color:#005c33}.wpb small{display:block;color:#4a4a4a;font-size:13px;margin-top:2px}
.wpb .wpb-row{display:flex;gap:8px;flex-wrap:wrap}
.wpb button{flex:1;min-height:50px;border-radius:12px;border:1px solid #007440;background:#fff;color:#007440;font:600 16px system-ui,-apple-system,sans-serif;cursor:pointer;padding:8px 12px}
.wpb button.go{background:#007440;color:#fff}
.wpb input{width:100%;min-height:46px;margin:0 0 10px;padding:8px 12px;border:1px solid #c5ddd0;border-radius:10px;font:16px system-ui,-apple-system,sans-serif;text-transform:uppercase;color:#1a1a1a;background:#fff}
@media print{.wpb{display:none!important}}`;
document.head.append(css);

let box=null,timer=null,showing='';
function close(){if(box){box.remove();box=null}showing='';clearTimeout(timer)}
function show(build){close();box=document.createElement('div');box.className='wpb';box.setAttribute('role','dialog');box.setAttribute('aria-live','polite');build(box);document.body.append(box)}
function btn(label,cls,fn){const b=document.createElement('button');b.type='button';b.textContent=label;if(cls)b.className=cls;b.addEventListener('click',fn);return b}
function done(site,ymd,ini){
 show(el=>{
  const p=document.createElement('p');p.innerHTML='';const b=document.createElement('b');b.textContent='✓ Logged '+site;p.append(b,` for ${nice(ymd)}${ini?' · '+ini:''}.`);
  const row=document.createElement('div');row.className='wpb-row';
  row.append(btn('Undo','',()=>{S.unlogVisit(site,ymd);close()}),btn('OK','go',close));
  el.append(p,row);
 });
 timer=setTimeout(close,6000);
}
const askedKey=(site,ymd)=>'wp-logask:'+ymd+':'+site.toLowerCase();
function offer(i){
 const site=($('site-'+i).value||'').trim(),out=($('out-'+i).value||'').trim();
 if(!site||!out)return;
 const ymd=S.parseDate(($('sheet-date')||{}).value)||S.todayYmd();
 if(S.hasVisit(site,ymd))return;
 try{if(sessionStorage.getItem(askedKey(site,ymd)))return}catch{}
 if(showing===askedKey(site,ymd)&&box)return; // already asking about this one
 const ini=S.initials();
 show(el=>{
  const p=document.createElement('p');const b=document.createElement('b');b.textContent=site;
  p.append('Done at ',b,`? Log this visit on its Daily Log Sheet for ${nice(ymd)}.`);
  const sm=document.createElement('small');sm.textContent='All duties completed'+(ini?' · initials '+ini:'');p.append(sm);
  el.append(p);
  let input=null;
  if(!ini){input=document.createElement('input');input.placeholder='Your initials (asked once)';input.maxLength=6;input.setAttribute('aria-label','Your initials');input.autocapitalize='characters';el.append(input)}
  const row=document.createElement('div');row.className='wpb-row';
  row.append(btn('Not now','',()=>{try{sessionStorage.setItem(askedKey(site,ymd),'1')}catch{}close()}),
   btn('Log this visit','go',()=>{
    let use=ini;if(input){use=(input.value||'').trim().toUpperCase();if(use)S.setInitials(use)}
    const r=S.logVisit(site,ymd,use);
    if(r.ok)done(r.building||site,ymd,r.initials||use);else close();
   }));
  el.append(row);
 });
 showing=askedKey(site,ymd);
}
for(let i=0;i<9;i++){
 const out=$('out-'+i);if(!out)continue;
 out.addEventListener('change',()=>offer(i));
 out.addEventListener('blur',()=>offer(i));
}
/* Tracker: crew names from Manage on the NAME lines. */
if(isTracker){
 const dl=document.createElement('datalist');dl.id='wp-crew-options';
 S.crew(S.defaultTeamId()).map(c=>c.name).sort().forEach(n=>{const o=document.createElement('option');o.value=n;dl.append(o)});
 document.body.append(dl);
 document.querySelectorAll('[id^="name-"],#staff-signature,#filled-by').forEach(el=>{if(!el.getAttribute('list'))el.setAttribute('list',dl.id)});
}

/* Prefill empty site rows with the scheduled route for the date on the sheet. Never overwrites a typed site. */
function pageTeamId(){
 if(isTracker)return S.defaultTeamId();
 try{const ti=JSON.parse(localStorage.getItem('airron.workplanet.teams.v1.index')||'null');if(ti&&ti.active)return ti.active}catch{}
 return S.defaultTeamId();
}
function sitesEmpty(){for(let i=0;i<9;i++){const el=$('site-'+i);if(el&&(el.value||'').trim())return false}return true}
function prefillSites(){
 if(!sitesEmpty())return;
 const ymd=S.parseDate(($('sheet-date')||{}).value)||S.todayYmd();
 const sites=S.scheduledOn(ymd,pageTeamId());
 if(!sites.length)return;
 sites.slice(0,9).forEach((name,i)=>{const el=$('site-'+i);if(!el)return;el.value=name;el.dispatchEvent(new Event('input',{bubbles:true}))});
}
prefillSites();
['sheet-date','filed-days','clear'].forEach(id=>{const el=$(id);if(el)el.addEventListener(id==='clear'?'click':'change',()=>setTimeout(prefillSites,id==='clear'?500:50))});
if(S.onChange)S.onChange(()=>{
 prefillSites();
 if(isTracker){
  const dl=document.getElementById('wp-crew-options');if(!dl)return;
  dl.replaceChildren();
  S.crew(S.defaultTeamId()).map(c=>c.name).sort().forEach(n=>{const o=document.createElement('option');o.value=n;dl.append(o)});
 }
});
})();
