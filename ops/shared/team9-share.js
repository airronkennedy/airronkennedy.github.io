/* Work Planet: "Share with boss".
   Builds a read-only snapshot (Team 9 tracker data plus Team Sheets) from the data on this device and uploads it so a boss
   can open /ops/team9-view/ on their own phone behind the tracker password.
   - Publishing only READS local data. It never writes, changes or deletes anything in your Work Planet keys.
   - Included: today's route and status, the weekly schedule, Team 9 buildings, recent Daily Log Sheet visits
     and remarks, timesheet hours (last 7 days), the current supply request.
   - Team Sheets (every team's sites, crew, last 7 filed days, supply sheets) have their own section.
   - Never included: timesheet notes, signatures, the Management Assistant, backups, your initials list.
   - The only thing saved on this device is the share setting (key wp.share.team9.v1: on/off, the tracker
     password you typed, last publish time). It is not an "airron*" key, so it is not part of backups. */
(() => {
'use strict';
if(window.Team9Share)return;
/* The boss view is Salem Team 9 only. On any other site (Eugene) nothing is published and the hub shows a short note. */
if(window.WPSite&&!window.WPSite.isSalem){
 const note=()=>{const box=document.getElementById('wph-share');if(!box)return;
  const h=document.createElement('h2');h.className='wph-section';h.id='share-h';h.textContent='Share with boss';
  const p=document.createElement('p');p.className='wph-share-lead';
  p.textContent='Share with boss sends Salem Team 9 only. Nothing from '+window.WPSite.name+' is uploaded. Choose Salem when you open Work Planet to turn it on or off.';
  box.replaceChildren(h,p)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',note);else note();
 return;
}
const ENDPOINT='https://agdjsmtluawwmrkqazfl.supabase.co/functions/v1/team9-snapshot';
const VIEW_URL='https://airronkennedy.com/ops/team9-view/';
const STATE_KEY='wp.share.team9.v1';
const LOGSHEET_KEY='airron.workplanet.logsheet.v1';
const TRACKER_KEY='airron-team-tracker-v1',ARCHIVE_KEY='airron-team-tracker-archive-v1';
const TZ='America/Los_Angeles';
const DEBOUNCE_MS=4000,RETRY_MS=60000,MAX_VISITS=15,MAX_DAYS=7;
const trim=v=>typeof v==='string'?v.trim().replace(/\s+/g,' '):'';
const low=v=>trim(v).toLowerCase();
const S=()=>window.WPStore;
function rj(k){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'?v:null}catch{return null}}
function loadState(){const s=rj(STATE_KEY)||{};return {enabled:!!s.enabled,pw:typeof s.pw==='string'?s.pw:'',lastAt:s.lastAt||'',lastHash:s.lastHash||''}}
function saveState(s){try{localStorage.setItem(STATE_KEY,JSON.stringify(s))}catch{}}
let state=loadState(),busy=false,lastError='',timer=null,retry=null,listeners=[];
function todayYmd(){
 const p=new Intl.DateTimeFormat('en-US',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const g=t=>p.find(x=>x.type===t).value;return `${g('year')}-${g('month')}-${g('day')}`;
}
function addDays(ymd,n){const [y,m,d]=ymd.split('-').map(Number);const dt=new Date(y,m-1,d,12);dt.setDate(dt.getDate()+n);
 return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`}
function dowOf(ymd){const [y,m,d]=ymd.split('-').map(Number);return new Date(y,m-1,d,12).getDay()}
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function longDate(ymd){const [y,m,d]=ymd.split('-').map(Number);return new Date(y,m-1,d,12).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})}
/* "7:30 AM" -> minutes since midnight (no am/pm: 7-11 = AM, 12 and 1-6 = PM). */
function mins(s){
 const m=trim(s).match(/^(\d{1,2})(?::?(\d{2}))?\s*([ap])?\.?m?\.?$/i);if(!m)return null;
 let h=+m[1];const mi=m[2]?+m[2]:0;if(h>23||mi>59)return null;
 const ap=(m[3]||'').toLowerCase();
 if(ap==='p'&&h<12)h+=12;else if(ap==='a'&&h===12)h=0;else if(!ap&&(h===12||(h>=1&&h<=6)))h=h===12?12:h+12;
 return h*60+mi;
}
function hours(a,b){const x=mins(a),y=mins(b);if(x==null||y==null)return null;let d=y-x;if(d<=0)return null;return Math.round(d/60*100)/100}

function team9Buildings(){
 const st=S();if(!st)return [];
 return st.buildings(st.defaultTeamId()).filter(b=>!b.inactive);
}
function sheetYmd(sheet){const st=S();return sheet&&st&&st.parseDate?st.parseDate(sheet['sheet-date']||''):null}
function sheetIsTeam9(sheet){const t=trim(sheet&&sheet.team);return !t||/\b9\b/.test(t)}
function timesheetOf(ymd,sheet,anyTeam){
 if(!sheet||(!anyTeam&&!sheetIsTeam9(sheet)))return null;
 const sites=[],crew=[];
 for(let i=0;i<9;i++){const s=trim(sheet['site-'+i]);if(s)sites.push({site:s,in:trim(sheet['in-'+i]),out:trim(sheet['out-'+i]),hours:hours(sheet['in-'+i],sheet['out-'+i])})}
 for(let i=0;i<12;i++){const n=trim(sheet['name-'+i]);if(!n)continue;
  const h=hours(sheet['start-'+i],sheet['finish-'+i]);
  crew.push({name:n,start:trim(sheet['start-'+i]),finish:trim(sheet['finish-'+i]),hours:h})}
 if(!sites.length&&!crew.length)return null;
 const total=Math.round(crew.reduce((a,c)=>a+(c.hours||0),0)*100)/100;
 return {date:ymd,sites,crew,totalCrewHours:total,filledBy:trim(sheet['filled-by'])};
}
function supplyOf(sheet,anyTeam){
 if(!sheet||(!anyTeam&&trim(sheet['supply-team'])&&!/\b9\b/.test(trim(sheet['supply-team']))))return null;
 const items=[];
 for(let i=0;i<18;i++){
  let choice=trim(sheet['supply-choice-'+i]),free=trim(sheet['supply-'+i]);
  const item=(!choice||choice==='__other')?free:choice;
  if(item)items.push({item,qty:trim(sheet['supply-qty-'+i])});
 }
 if(!items.length)return null;
 let site=trim(sheet['supply-site']);if(site==='__other')site=trim(sheet['supply-site-other']);
 return {site,date:trim(sheet['supply-date']),team:trim(sheet['supply-team']),items};
}
/* Supplies (expected / count / bring from warehouse) for Team 9 buildings; read straight from the shared supplies key. */
function suppliesOf(today){
 const st=S();if(!st)return {route:[],buildings:[]};
 const d=rj('airron.workplanet.supplies.v1');if(!d||!d.lists)return {route:[],buildings:[]};
 const num=v=>{const n=Number(v);return v===''||v==null||!isFinite(n)?null:n};
 const bringOf=x=>{const m=num(x.bring);if(m!=null)return m;const p=num(x.par),c=num(x.count);return p!=null&&c!=null?Math.max(Math.round((p-c)*100)/100,0):null};
 const names=new Set(team9Buildings().map(b=>low(b.name))),bs=st.buildings(),all=[];
 Object.keys(d.lists).forEach(id=>{
  const b=bs.find(x=>x.id===id);if(!b||b.inactive||!names.has(low(b.name)))return;
  const items=((d.lists[id]||{}).items||[]).map(x=>({item:trim(x.item).slice(0,80),unit:trim(x.unit).slice(0,12),par:num(x.par),count:num(x.count),bring:bringOf(x)})).filter(x=>x.item);
  if(items.length)all.push({name:b.name,items});
 });
 const route=st.scheduledOn(today).map(n=>{const b=all.find(x=>low(x.name)===low(n));return b?{name:b.name,bring:b.items.filter(i=>(i.bring||0)>0)}:null}).filter(x=>x&&x.bring.length);
 return {route,buildings:all};
}
/* Team Sheets (/ops/teams/): every team's sites, members, last 7 filed days and its four supply sheets. Notes and signatures are left out. */
function teamSheets(today){
 const NS='airron.workplanet.teams.v1.',cfg=rj(NS+'index');
 if(!cfg||!Array.isArray(cfg.teams))return [];
 const out=cfg.teams.map(t=>{
  const working=rj(NS+t.id+'.sheet'),archive=rj(NS+t.id+'.archive')||{},slots=rj(NS+t.id+'.slots');
  const days={};
  Object.keys(archive).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).forEach(k=>{const x=timesheetOf(k,archive[k],true);if(x)days[k]=x});
  const wy=sheetYmd(working);if(wy){const x=timesheetOf(wy,working,true);if(x)days[wy]=x}
  const timesheets=Object.keys(days).filter(k=>k<=today).sort().reverse().slice(0,MAX_DAYS).map(k=>days[k]);
  const supplySheets=[];
  ((slots&&Array.isArray(slots.slots))?slots.slots:[]).slice(0,4).forEach((d,i)=>{const x=supplyOf(d,true);if(x){x.sheet=i+1;supplySheets.push(x)}});
  if(!supplySheets.length){const x=supplyOf(working,true);if(x){x.sheet=1;supplySheets.push(x)}}
  return {name:trim(t.name)||'Team',label:trim(t.label),sites:(t.sites||[]).map(x=>trim(x&&x.name)).filter(Boolean),members:(t.members||[]).map(m=>trim(typeof m==='string'?m:(m&&m.name))).filter(Boolean),
   timesheets,weekTotal:Math.round(timesheets.reduce((a,x)=>a+x.totalCrewHours,0)*100)/100,supplySheets};
 });
 out.sort((a,b)=>(/\b9\b/.test(b.name+' '+b.label)?1:0)-(/\b9\b/.test(a.name+' '+a.label)?1:0));
 return out;
}
function build(){
 const st=S();if(!st)return null;
 const today=todayYmd(),team=st.defaultTeamId();
 const teams=st.teams(),tname=(teams.find(t=>t.id===team)||{}).name||'Team 9';
 const blds=team9Buildings();
 const working=rj(TRACKER_KEY),archive=rj(ARCHIVE_KEY)||{};
 /* status (same idea as the hub): on site now / last site from today's sheet */
 let sheetToday=null;
 if(working&&sheetYmd(working)===today)sheetToday=working;else if(archive[today])sheetToday=archive[today];
 let cur='',last='';
 if(sheetToday)for(let i=0;i<9;i++){const s=trim(sheetToday['site-'+i]);if(!s)continue;last=s;if(trim(sheetToday['in-'+i])&&!trim(sheetToday['out-'+i]))cur=s}
 const status={building:cur||last,state:cur?'On site now':(last?'Last site':'')};
 /* route */
 const holiday=st.isHoliday(today)?st.holidayName(today):'';
 const route=st.scheduledOn(today).map(name=>({name,logged:st.hasVisit(name,today),inProgress:low(name)===low(cur)}));
 const tomorrow=st.scheduledOn(addDays(today,1));
 const schedule=[1,2,3,4,5,6,0].map(d=>({day:DAYS[d],buildings:st.scheduledOn(d,team)})).filter(x=>x.buildings.length);
 /* visits (Team 9 buildings only) */
 const ls=rj(LOGSHEET_KEY),visits={};
 blds.forEach(b=>{
  const lb=ls&&Array.isArray(ls.buildings)?ls.buildings.find(x=>low(x.name)===low(b.name)):null;
  const rows=((lb&&lb.entries)||[]).filter(e=>e&&/^\d{4}-\d{2}-\d{2}$/.test(e.date||'')&&e.date<=today&&(st.isVisit(e)||e.holiday))
   .sort((a,c)=>a.date<c.date?1:-1).slice(0,MAX_VISITS)
   .map(e=>e.holiday?{date:e.date,done:false,holiday:trim(e.holiday),remarks:'',initials:''}:{date:e.date,done:true,holiday:'',remarks:trim(e.remarks).slice(0,300),initials:trim(e.initials).slice(0,6)});
  const count30=((lb&&lb.entries)||[]).filter(e=>e&&e.date<=today&&e.date>addDays(today,-30)&&st.isVisit(e)).length;
  visits[b.name]={recent:rows,last30:count30};
 });
 /* timesheets: today's working sheet + filed days, newest first, Team 9 only */
 const days={};
 Object.keys(archive).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).forEach(k=>{const t=timesheetOf(k,archive[k]);if(t)days[k]=t});
 const wy=sheetYmd(working);if(wy){const t=timesheetOf(wy,working);if(t)days[wy]=t}
 const timesheets=Object.keys(days).filter(k=>k<=today).sort().reverse().slice(0,MAX_DAYS).map(k=>days[k]);
 const weekTotal=Math.round(timesheets.reduce((a,t)=>a+t.totalCrewHours,0)*100)/100;
 return {v:1,team:tname,date:today,dateLabel:longDate(today),holiday,status,route,tomorrow,schedule,
  buildings:blds.map(b=>({name:b.name,days:(b.days||[]).slice().sort().map(d=>DAYS[d].slice(0,3))})),
  visits,timesheets,weekTotal,supply:supplyOf(working),supplies:suppliesOf(today),teamSheets:teamSheets(today)};
}
function hashOf(o){const s=JSON.stringify(o);let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return String(h)+':'+s.length}

async function call(body){
 const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),15000);
 try{
  const r=await fetch(ENDPOINT,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:ctl.signal});
  let j={};try{j=await r.json()}catch{}
  return {status:r.status,body:j};
 }finally{clearTimeout(to)}
}
function emit(){listeners.slice().forEach(fn=>{try{fn(api.status())}catch{}})}
async function publish(force){
 if(!state.enabled||!state.pw||busy)return false;
 const snap=build();if(!snap)return false;
 const h=hashOf(snap);
 if(!force&&h===state.lastHash&&state.lastAt)return true;
 busy=true;emit();
 try{
  const r=await call({action:'publish',password:state.pw,snapshot:Object.assign({},snap,{publishedAt:new Date().toISOString()})});
  if(r.status===200&&r.body.ok){state.lastAt=r.body.updatedAt||new Date().toISOString();state.lastHash=h;saveState(state);lastError='';return true}
  lastError=r.status===401?'The tracker password was not accepted. Turn sharing off and on again.':(r.status===429?'Too many wrong tries. Try again in a few minutes.':'Could not publish. Will retry.');
  if(r.status!==401&&r.status!==429)scheduleRetry();
  return false;
 }catch{lastError='No connection. Will retry.';scheduleRetry();return false}
 finally{busy=false;emit()}
}
function scheduleRetry(){clearTimeout(retry);retry=setTimeout(()=>publish(false),RETRY_MS)}
function schedule(){
 if(!state.enabled)return;
 clearTimeout(timer);timer=setTimeout(()=>publish(false),DEBOUNCE_MS);
}
async function enable(pw){
 pw=String(pw||'');if(!pw)return {ok:false,error:'Enter the tracker password.'};
 const snap=build();if(!snap)return {ok:false,error:'Work Planet is not ready yet. Reload and try again.'};
 busy=true;emit();
 try{
  const r=await call({action:'publish',password:pw,snapshot:Object.assign({},snap,{publishedAt:new Date().toISOString()})});
  if(r.status===200&&r.body.ok){state={enabled:true,pw,lastAt:r.body.updatedAt||new Date().toISOString(),lastHash:hashOf(snap)};saveState(state);lastError='';return {ok:true}}
  return {ok:false,error:r.status===401?'That password was not accepted.':(r.status===429?'Too many wrong tries. Try again in a few minutes.':'Could not reach the sharing service. Try again.')};
 }catch{return {ok:false,error:'No connection. Try again.'}}
 finally{busy=false;emit()}
}
async function disable(){
 const pw=state.pw;
 state={enabled:false,pw:'',lastAt:'',lastHash:''};saveState(state);lastError='';clearTimeout(timer);clearTimeout(retry);
 if(pw){try{await call({action:'clear',password:pw})}catch{}}
 emit();return true;
}
const api={
 VIEW_URL,build,
 status(){return {enabled:state.enabled,busy,lastAt:state.lastAt,error:lastError}},
 enable,disable,publishNow(){return publish(true)},
 onStatus(fn){if(typeof fn==='function')listeners.push(fn)}
};
window.Team9Share=api;

/* ---------- auto-publish ---------- */
function start(){
 if(!S())return;
 if(S().onChange)S().onChange(schedule);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state.enabled)schedule()});
 window.addEventListener('online',()=>{if(state.enabled)schedule()});
 setInterval(()=>{if(state.enabled&&!document.hidden)publish(false)},10*60*1000); /* picks up a new day */
 if(state.enabled)schedule();
}
if(S())start();else window.addEventListener('load',start);

/* ---------- control on the hub ---------- */
function mountUi(){
 const box=document.getElementById('wph-share');if(!box)return;
 const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
 const ptTime=iso=>{try{return new Date(iso).toLocaleString('en-US',{timeZone:TZ,month:'short',day:'numeric',hour:'numeric',minute:'2-digit',hour12:true})+' PT'}catch{return ''}};
 const h=el('h2','wph-section','Share with boss');h.id='share-h';
 const lead=el('p','wph-share-lead','Your boss gets a read-only copy on their own phone: Team 9’s route, schedule, buildings, recent visits, timesheet hours and supply requests, plus your Team Sheets. Your notes and signatures are never included. Nothing can be edited from their phone.');
 const row=el('div','wph-share-row');
 const label=el('label','wph-switch');const cb=document.createElement('input');cb.type='checkbox';cb.id='share-toggle';cb.setAttribute('role','switch');
 const lt=el('span','','Share Team 9 with boss');label.append(cb,lt);
 const pub=el('button','wph-share-btn','Publish now');pub.type='button';pub.id='share-publish';
 const copy=el('button','wph-share-btn','Copy boss link');copy.type='button';copy.id='share-copy';
 row.append(label,pub,copy);
 const form=el('form','wph-share-form');form.hidden=true;form.setAttribute('autocomplete','off');
 const pl=el('label','','Tracker password (the same one the Team Task Tracker uses)');pl.setAttribute('for','share-pw');
 const pw=document.createElement('input');pw.type='password';pw.id='share-pw';pw.autocomplete='off';pw.setAttribute('autocapitalize','off');
 const go=el('button','wph-share-btn primary','Turn on sharing');go.type='submit';
 const cancel=el('button','wph-share-btn','Cancel');cancel.type='button';
 const ferr=el('p','wph-share-err');ferr.setAttribute('role','alert');
 form.append(pl,pw,go,cancel,ferr);
 const stat=el('p','wph-share-status');stat.id='share-status';stat.setAttribute('aria-live','polite');
 box.replaceChildren(h,lead,row,form,stat);
 function paint(){
  const s=api.status();
  cb.checked=s.enabled;pub.disabled=!s.enabled||s.busy;copy.disabled=!s.enabled;
  if(s.error)stat.textContent=s.error;
  else if(s.busy)stat.textContent='Publishing…';
  else if(s.enabled)stat.textContent='Sharing is on'+(s.lastAt?'. Last published '+ptTime(s.lastAt)+'.':'.')+' It updates itself when you change something. Boss link: airronkennedy.com/ops/team9-view/';
  else stat.textContent='Sharing is off. Nothing is uploaded.';
  stat.classList.toggle('is-error',!!s.error);
 }
 cb.addEventListener('change',()=>{
  if(cb.checked){cb.checked=false;form.hidden=false;ferr.textContent='';pw.value='';pw.focus()}
  else{form.hidden=true;if(confirm('Stop sharing? Your boss will no longer see Team 9.')){disable()}else{cb.checked=true}}
 });
 cancel.addEventListener('click',()=>{form.hidden=true;pw.value='';paint()});
 form.addEventListener('submit',async e=>{
  e.preventDefault();go.disabled=true;ferr.textContent='';
  const r=await enable(pw.value);go.disabled=false;
  if(r.ok){pw.value='';form.hidden=true;paint()}else ferr.textContent=r.error;
 });
 pub.addEventListener('click',()=>{publish(true)});
 copy.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(VIEW_URL);stat.textContent='Boss link copied: '+VIEW_URL}
  catch{stat.textContent='Boss link: '+VIEW_URL}
 });
 api.onStatus(paint);paint();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountUi);else mountUi();
})();
