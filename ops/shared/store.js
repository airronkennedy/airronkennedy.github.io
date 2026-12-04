/* Work Planet shared store: one master list of teams, buildings, crew, supply items, your initials
   and custom sections, used by every Work Planet tool (Team Task Tracker, Team Sheets, Daily Log Sheets,
   Management Assistant). Browser-only (localStorage). Nothing is uploaded.

   Safety:
   - Before the first migration, a raw copy of every existing "airron*" localStorage key is saved under
     BACKUP_KEY. It is never overwritten after that.
   - Migration and syncing only ADD names, or apply a rename/remove you made in Manage. Logs, entries,
     timesheets and orders are never deleted. A Daily Log Sheets building that has visits is never removed.
   - Each tool keeps its own data in its own key, in the same format as before. The store keeps the
     tools' building/crew/item lists in step with the master list (two-way: what you add or remove in a tool
     is picked up here too). */
(() => {
'use strict';
const KEY='airron.workplanet.shared.v1';
const BACKUP_KEY='airron.workplanet.backup.premigration.v1';
const LOGSHEET_KEY='airron.workplanet.logsheet.v1';
const TEAMS_NS='airron.workplanet.teams.v1.';
const GARTEN_NS='airron.workplanet.garten.v1.';
const TRACKER_KEY='airron-team-tracker-v1',ARCHIVE_KEY='airron-team-tracker-archive-v1';
const DUTIES='All duties completed (restrooms, wipe downs, vacuum, mop, trash)';
const TEAM9_BUILDINGS=['DAYBREAK','TEAM 9 TOTE','BLM','OCB'];
const SCHEDULE_SEED='team9-v1';
const LOG_SEED='team9-logs-v1';
const LOG_SEED_THROUGH='2026-12-03';
const LOG_SEED_BACKUP='airron.workplanet.backup.prelogseed.v1';
const REACTIVE_SEED='reactive-v1';
const REACTIVE_BACKUP='airron.workplanet.backup.prereactive.v1';
const SUPPLIES_BACKUP='airron.workplanet.backup.presupplies.v1';
const CHANGE_EVT='workplanet-change';
/* Site context (Salem / Eugene) from /ops/shared/site.js. Salem keeps every Team 9 seed and default exactly as before;
   Eugene starts empty (no Team 9 buildings, route, printed-log seed or Salem inventory) with "Team 1" as its first team. */
const SITE=(window.WPSite&&window.WPSite.cfg)||{id:'salem',name:'Salem',teams:10,defaultTeam:'Team 9',myTeam:9,seeds:true};
const SEEDS=SITE.seeds!==false;
const DEFAULT_TEAM=SITE.defaultTeam||'Team 9';
const DEFAULT_TEAM_RE=new RegExp('team\\s*'+(DEFAULT_TEAM.match(/\d+/)||['9'])[0]+'\\b','i');
const SITES_BACKUP='airron.workplanet.backup.presites.v1';
const ROSTER_KEY='airron.workplanet.siteteams.v1';
/* Page-1 start dates from the Dec 3, 2026 printed Team 9 log sheets (10 scheduled days before that Thursday). */
const LOG_SEED_STARTS={BLM:'2026-11-19',GDB:'2026-11-19',DHSA:'2026-10-29',MPFSY:'2026-09-24',OLCC:'2026-09-24'};
const HOLIDAYS={'2026-11-26':'Thanksgiving','2026-12-24':'Christmas Eve','2026-12-25':'Christmas'};
function isHoliday(ymd){return !!HOLIDAYS[ymd]}
function holidayName(ymd){return HOLIDAYS[ymd]||''}
function isVisit(e){return !!(e&&e.date&&!e.holiday&&(e.all||trim(e.remarks)))}
function addDaysYmd(ymd,n){
 if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(ymd||''))return null;
 const [y,m,d]=ymd.split('-').map(Number);const dt=new Date(y,m-1,d,12);dt.setDate(dt.getDate()+n);
 return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
}
function scheduledWalk(days,start,n){
 const want=new Set((days||[]).map(Number)),out=[];let d=start;
 while(out.length<n&&d&&d<'2032-01-01'){if(want.has(dowOf(d)))out.push(d);d=addDaysYmd(d,1)}
 return out;
}
/* Team 9 weekly route (from Airron's paper timesheet, Dec 2026). MPFS and MPFSY are different buildings. SDS was replaced by GDB. */
const TEAM9_PLAN={
 1:['BLM','GDB','C365'],
 2:['BLM','DHSA','DOCP','MBA','GDB'],
 3:['BLM','GDB'],
 4:['BLM','DHSA','MPFSY','OLCC','GDB'],
 5:['BLM','BOA','DOCP','OCB','GDB','MPFS']
};
function isLandMgmt(name){
 const n=low(name);if(!n||n==='blm')return false;
 return /\bland management\b/.test(n)||/^bureau of land management\b/.test(n)||n.replace(/[^a-z]/g,'')==='bureauoflandmanagement';
}
function dowOf(ymd){
 if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(ymd||''))return null;
 const [y,m,d]=ymd.split('-').map(Number);return new Date(y,m-1,d,12).getDay();
}
function planOf(teamId){if(!M.plans[teamId]||typeof M.plans[teamId]!=='object')M.plans[teamId]={};return M.plans[teamId]}
function pullFromPlans(name){
 Object.keys(M.plans||{}).forEach(tid=>Object.keys(M.plans[tid]||{}).forEach(d=>{
  M.plans[tid][d]=(M.plans[tid][d]||[]).filter(n=>low(n)!==low(name));
 }));
}
function renameInPlans(oldName,newName){
 const o=low(oldName);
 Object.keys(M.plans||{}).forEach(tid=>Object.keys(M.plans[tid]||{}).forEach(d=>{
  M.plans[tid][d]=(M.plans[tid][d]||[]).map(n=>low(n)===o?newName:n);
 }));
}

const TZ='America/Los_Angeles';

const trim=v=>typeof v==='string'?v.trim().replace(/\s+/g,' '):'';
const low=v=>trim(v).toLowerCase();
const uid=p=>(p||'x')+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clone=o=>JSON.parse(JSON.stringify(o));
function raw(k){try{return localStorage.getItem(k)}catch{return null}}
function rj(k){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?null:v}catch{return null}}
const SKIP_NOTIFY={};[BACKUP_KEY,LOG_SEED_BACKUP,REACTIVE_BACKUP,SUPPLIES_BACKUP,SITES_BACKUP,'airron.workplanet.backup.prerestore.v1'].forEach(k=>SKIP_NOTIFY[k]=1);
const changeListeners=[];
let notifyDepth=0,notifyPending=false;
function notify(detail){
 if(!ready)return;
 if(notifyDepth){notifyPending=true;return}
 notifyDepth++;
 try{
  const ev={type:CHANGE_EVT,detail:detail||{}};
  changeListeners.slice().forEach(fn=>{try{fn(ev)}catch(e){console.warn(e)}});
  try{window.dispatchEvent(new CustomEvent(CHANGE_EVT,{detail:ev.detail}))}catch(e){}
 }finally{
  notifyDepth--;
  if(notifyPending){notifyPending=false;notify(detail)}
 }
}
function noteChange(key){notify({key:key||''})}
function onChange(fn){
 if(typeof fn!=='function')return ()=>{};
 changeListeners.push(fn);
 const onStorage=e=>{if(e&&e.key&&/^airron/.test(e.key)&&!SKIP_NOTIFY[e.key])fn({type:'storage',key:e.key,event:e})};
 try{window.addEventListener('storage',onStorage)}catch(e){}
 return ()=>{const i=changeListeners.indexOf(fn);if(i>=0)changeListeners.splice(i,1);try{window.removeEventListener('storage',onStorage)}catch(e){}};
}
function wj(k,v){try{localStorage.setItem(k,JSON.stringify(v));if(k&&/^airron/.test(k)&&!SKIP_NOTIFY[k])notify({key:k});return true}catch{return false}}
const isPlaceholder=s=>/^Example (site|vehicle|vendor|shelf)\b/i.test(trim(s));
function todayYmd(){
 const p=new Intl.DateTimeFormat('en-US',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const g=t=>p.find(x=>x.type===t).value;return `${g('year')}-${g('month')}-${g('day')}`;
}
function hourPT(d){
 const p=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'2-digit',hour12:false,hourCycle:'h23'}).formatToParts(d||new Date());
 const h=p.find(x=>x.type==='hour');return h?parseInt(h.value,10)%24:0;
}
function isEvening(d){return hourPT(d)>=19}
const MONTHS={january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12,jan:1,feb:2,mar:3,apr:4,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12};
function ymdOf(y,m,d){if(y<100)y+=2000;const dt=new Date(Date.UTC(y,m-1,d));if(!y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d)return null;return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`}
function parseDate(s){
 s=trim(s);if(!s)return null;let m;
 if((m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)))return ymdOf(+m[1],+m[2],+m[3]);
 if((m=s.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})$/)))return ymdOf(+m[3],+m[1],+m[2]);
 if((m=s.match(/^(?:[A-Za-z]+,?\s+)?([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/))){const mo=MONTHS[m[1].toLowerCase()];if(mo)return ymdOf(+m[3],mo,+m[2])}
 return null;
}

/* ---------- master shape ---------- */
function blank(){return {v:1,created:new Date().toISOString(),initials:'',teams:[],buildings:[],crew:[],supplies:null,custom:[],removed:{buildings:[],crew:[],supplies:[]},sync:{},plans:{},scheduleSeed:'',logSeed:'',reactiveSeed:''}}
function normalize(m){
 const b=blank();if(!m||typeof m!=='object')return b;
 const o=Object.assign(b,m);
 ['teams','buildings','crew','custom'].forEach(k=>{if(!Array.isArray(o[k]))o[k]=[]});
 if(o.supplies!=null&&!Array.isArray(o.supplies))o.supplies=null;
 o.removed=Object.assign({buildings:[],crew:[],supplies:[]},o.removed||{});
 if(!o.sync||typeof o.sync!=='object')o.sync={};
 if(!o.plans||typeof o.plans!=='object')o.plans={};
 o.buildings.forEach(b=>{if(!Array.isArray(b.days))b.days=[];if(typeof b.inactive!=='boolean')b.inactive=!!b.inactive});
 if(typeof o.logSeed!=='string')o.logSeed='';
 if(typeof o.reactiveSeed!=='string')o.reactiveSeed='';
 o.buildings.forEach(b=>{if(b.added!=null&&typeof b.added!=='string')b.added=''});
 return o;
}
let M=null;
function load(){M=normalize(rj(KEY));return M}
function persist(){return wj(KEY,M)}
const defaultTeam=()=>M.teams.find(t=>DEFAULT_TEAM_RE.test(t.name))||M.teams[0]||null;
function ensureTeam9(){
 if(!M.teams.length)M.teams.push({id:'t'+uid(''),name:DEFAULT_TEAM});
 return defaultTeam();
}
const findBy=(list,name,field)=>list.find(x=>low(x[field||'name'])===low(name));
function unremove(kind,name){M.removed[kind]=M.removed[kind].filter(n=>n!==low(name))}
function addB(name,teamId,opts){
 name=trim(name);if(!name||isPlaceholder(name))return null;
 if(opts&&opts.absorb&&M.removed.buildings.includes(low(name)))return null;
 let b=findBy(M.buildings,name);
 if(!b){b={id:uid('b'),name,team:teamId||(defaultTeam()||{}).id||'',days:[],inactive:false};M.buildings.push(b)}
 else if(!b.team&&teamId)b.team=teamId;
 if(!(opts&&opts.absorb))unremove('buildings',name);
 return b;
}
function addC(name,teamId,opts){
 name=trim(name);if(!name)return null;
 if(opts&&opts.absorb&&M.removed.crew.includes(low(name)))return null;
 let c=findBy(M.crew,name);
 if(!c){c={id:uid('c'),name,team:teamId||(defaultTeam()||{}).id||''};M.crew.push(c)}
 if(!(opts&&opts.absorb))unremove('crew',name);
 return c;
}
function addS(item,unit,cat,opts){
 item=trim(item);if(!item)return null;
 if(!Array.isArray(M.supplies))M.supplies=[];
 if(opts&&opts.absorb&&M.removed.supplies.includes(low(item)))return null;
 let s=findBy(M.supplies,item,'item');
 if(!s){s={item,unit:trim(unit),cat:trim(cat)||'Other'};M.supplies.push(s)}
 if(!(opts&&opts.absorb))unremove('supplies',item);
 return s;
}

/* ---------- backup (raw copy of every airron* key) ---------- */
function allKeys(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^airron/.test(k)&&k!==BACKUP_KEY&&k!==LOG_SEED_BACKUP&&k!==REACTIVE_BACKUP&&k!==SUPPLIES_BACKUP&&k!==SITES_BACKUP&&!/^airron\.workplanet\.backup\.prerestore(\.prev)?\.v1$/.test(k))out.push(k)}}catch{}return out.sort()}
function snapshotAll(){const data={};allKeys().forEach(k=>{const v=raw(k);if(v!=null)data[k]=v});return data}
function safetyBackup(){
 if(raw(BACKUP_KEY))return true;
 return wj(BACKUP_KEY,{at:new Date().toISOString(),note:'Raw copy of every Work Planet key, taken before the shared-list migration.',data:snapshotAll()});
}

/* ---------- migration (first run only) ---------- */
function migrate(){
 const t9=ensureTeam9();
 /* Teams from Team Sheets keep their ids so the two stay linked. An untouched auto-created "Team 1" becomes Team 9. */
 const ti=rj(TEAMS_NS+'index');
 if(ti&&Array.isArray(ti.teams)&&ti.teams.length){
  const only=SEEDS&&ti.teams.length===1&&/^team 1$/i.test(trim(ti.teams[0].name))&&!(ti.teams[0].sites||[]).length&&!(ti.teams[0].members||[]).length;
  if(only){t9.id=ti.teams[0].id}
  else{
   M.teams=[];
   ti.teams.forEach(t=>M.teams.push({id:t.id,name:trim(t.name)||'Team'}));
   if(SEEDS&&!M.teams.some(t=>/team\s*9\b/i.test(t.name)))M.teams.unshift({id:'t'+uid(''),name:'Team 9'});
  }
 }
 const T9=defaultTeam().id;
 if(SEEDS)TEAM9_BUILDINGS.forEach(n=>addB(n,T9));
 if(SEEDS&&window.TRACKER_SUPPLIES&&typeof window.TRACKER_SUPPLIES==='object')Object.keys(window.TRACKER_SUPPLIES).forEach(n=>addB(n,T9));
 /* Names typed on Team 9 timesheets (working sheet + every filed day). */
 const sheets=[rj(TRACKER_KEY)];const arch=rj(ARCHIVE_KEY);if(arch&&typeof arch==='object')Object.keys(arch).forEach(d=>sheets.push(arch[d]));
 sheets.forEach(s=>{if(!s||typeof s!=='object')return;
  for(let i=0;i<9;i++)addB(s['site-'+i],T9);
  for(let i=0;i<12;i++)if(i!==9)addC(s['name-'+i],T9);
 });
 const ls=rj(LOGSHEET_KEY);
 if(ls&&!M.initials)M.initials=trim(ls.initials)||((ls.buildings||[]).find(b=>trim(b.initials))||{}).initials||'';
 M.initials=trim(M.initials).slice(0,6);
 M.migrated=new Date().toISOString();
}

/* ---------- two-way list sync helpers ---------- */
/* cur = names in the tool now, snap = names we last left in the tool, want = master names.
   Returns {absorbAdd, absorbDel, next}: names the tool added / removed since last time, and the tool's new list. */
function diff(cur,snap,want){
 const L=a=>new Set(a.map(low));
 const c=L(cur),s=L(snap||[]),w=L(want);
 const firstRun=!snap;
 const absorbAdd=cur.filter(n=>!s.has(low(n))&&!w.has(low(n)));
 const absorbDel=firstRun?[]:snap.filter(n=>!c.has(low(n))&&w.has(low(n)));
 return {absorbAdd,absorbDel};
}

/* Daily Log Sheets: buildings[] {id,name,initials,entries}. */
function syncLogsheet(){
 let ls=rj(LOGSHEET_KEY);
 const had=!!ls;
 if(!ls||typeof ls!=='object')ls={v:2,buildings:[],selected:'',initials:M.initials||''};
 if(!Array.isArray(ls.buildings))ls.buildings=[];
 const cur=ls.buildings.map(b=>trim(b.name)).filter(Boolean);
 const snap=M.sync.logsheet;
 const {absorbAdd,absorbDel}=diff(cur,snap,M.buildings.map(b=>b.name));
 absorbAdd.forEach(n=>addB(n,null,{absorb:snap?false:true}));
 absorbDel.forEach(n=>removeBuildingMaster(n));
 const want=new Set(M.buildings.map(b=>low(b.name)));
 /* remove ones we put there that are no longer in the master, unless they have visits */
 if(snap){const s=new Set(snap.map(low));ls.buildings=ls.buildings.filter(b=>want.has(low(b.name))||!s.has(low(b.name))||(b.entries||[]).length)}
 M.buildings.forEach(b=>{const x=ls.buildings.find(y=>low(y.name)===low(b.name));if(x)x.name=b.name;else ls.buildings.push({id:uid('b'),name:b.name,initials:'',entries:[]})});
 {const seen=new Map(),out=[];ls.buildings.forEach(b=>{const k=low(b.name);if(seen.has(k)){const keep=seen.get(k),have=new Set((keep.entries||[]).map(e=>e.date));(b.entries||[]).forEach(e=>{if(e&&e.date&&!have.has(e.date)){keep.entries.push(e);have.add(e.date)}});keep.entries.sort((a,c)=>a.date<c.date?-1:1);if(ls.selected===b.id)ls.selected=keep.id}else{seen.set(k,b);out.push(b)}});ls.buildings=out;}
 if(!ls.selected&&ls.buildings[0])ls.selected=ls.buildings[0].id;
 if(!trim(ls.initials)&&M.initials)ls.initials=M.initials;
 M.sync.logsheet=ls.buildings.map(b=>b.name);
 if(had||ls.buildings.length)wj(LOGSHEET_KEY,ls);
}

/* Team Sheets: index {teams:[{id,name,label,members[],sites[{name,items?}]}],active}, library [{item,unit,cat}] */
function syncTeams(){
 let ti=rj(TEAMS_NS+'index');
 if(!ti||!Array.isArray(ti.teams))ti={teams:[],active:''};
 const snapAll=M.sync.teams||null;
 /* teams: absorb teams added/removed in Team Sheets */
 const curT=ti.teams.map(t=>t.id);
 if(snapAll){
  ti.teams.forEach(t=>{if(!snapAll[t.id]&&!M.teams.some(x=>x.id===t.id))M.teams.push({id:t.id,name:trim(t.name)||'Team'})});
  Object.keys(snapAll).forEach(id=>{if(!curT.includes(id)&&snapAll[id].tool)removeTeamMaster(id)});
 }else ti.teams.forEach(t=>{if(!M.teams.some(x=>x.id===t.id))M.teams.push({id:t.id,name:trim(t.name)||'Team'})});
 ensureTeam9();
 {const T9=defaultTeam().id;
  M.buildings.forEach(b=>{if(!b.team||!M.teams.some(t=>t.id===b.team))b.team=T9});
  M.crew.forEach(c=>{if(!c.team||!M.teams.some(t=>t.id===c.team))c.team=T9});}
 /* Removed-in-master teams that we had put in the tool: drop them from the tool only if they have nothing on them. */
 if(snapAll)ti.teams=ti.teams.filter(t=>M.teams.some(x=>x.id===t.id)||!snapAll[t.id]);
 const next={};
 M.teams.forEach(mt=>{
  let t=ti.teams.find(x=>x.id===mt.id);
  if(!t){t={id:mt.id,name:mt.name,label:'',members:[],sites:[]};ti.teams.push(t)}
  if(snapAll&&snapAll[mt.id]&&trim(t.name)!==trim(snapAll[mt.id].name||t.name))mt.name=trim(t.name)||mt.name; // renamed in Team Sheets
  t.name=mt.name;
  if(!Array.isArray(t.sites))t.sites=[];if(!Array.isArray(t.members))t.members=[];
  const sn=snapAll&&snapAll[mt.id];
  /* sites */
  const curS=t.sites.map(s=>trim(s.name)).filter(Boolean);
  const wantS=M.buildings.filter(b=>b.team===mt.id).map(b=>b.name);
  const dS=diff(curS,sn?sn.sites:null,wantS);
  dS.absorbAdd.forEach(n=>{if(!findBy(M.buildings,n))addB(n,mt.id,{absorb:!sn})}); // a name another team owns is left alone
  dS.absorbDel.forEach(n=>removeBuildingMaster(n));
  const wantS2=new Set(M.buildings.filter(b=>b.team===mt.id).map(b=>low(b.name)));
  if(sn){const s=new Set((sn.sites||[]).map(low));t.sites=t.sites.filter(x=>wantS2.has(low(x.name))||!s.has(low(x.name)))}
  M.buildings.filter(b=>b.team===mt.id).forEach(b=>{const x=t.sites.find(y=>low(y.name)===low(b.name));if(x)x.name=b.name;else t.sites.push({name:b.name})});
  /* members */
  const curC=t.members.map(trim).filter(Boolean);
  const wantC=M.crew.filter(c=>c.team===mt.id).map(c=>c.name);
  const dC=diff(curC,sn?sn.members:null,wantC);
  dC.absorbAdd.forEach(n=>{if(!findBy(M.crew,n))addC(n,mt.id,{absorb:!sn})});
  dC.absorbDel.forEach(n=>removeCrewMaster(n));
  const wantC2=new Set(M.crew.filter(c=>c.team===mt.id).map(c=>low(c.name)));
  if(sn){const s=new Set((sn.members||[]).map(low));t.members=t.members.filter(x=>wantC2.has(low(x))||!s.has(low(x)))}
  M.crew.filter(c=>c.team===mt.id).forEach(c=>{if(!t.members.some(x=>low(x)===low(c.name)))t.members.push(c.name)});
  /* remember only the names this team owns in the master, so names owned elsewhere are never removed by us */
  next[mt.id]={name:t.name,sites:t.sites.map(x=>x.name).filter(n=>wantS2.has(low(n))||M.buildings.some(b=>b.team===mt.id&&low(b.name)===low(n))),members:t.members.filter(n=>M.crew.some(c=>c.team===mt.id&&low(c.name)===low(n))),tool:true};
 });
 /* buildings/crew with no team go to Team 9 so they still show up somewhere */
 const T9=defaultTeam().id;
 M.buildings.forEach(b=>{if(!b.team||!M.teams.some(t=>t.id===b.team))b.team=T9});
 M.crew.forEach(c=>{if(!c.team||!M.teams.some(t=>t.id===c.team))c.team=T9});
 if(!ti.active||!ti.teams.some(t=>t.id===ti.active))ti.active=T9;
 M.sync.teams=next;
 wj(TEAMS_NS+'index',ti);
 /* supply item library */
 let lib=rj(TEAMS_NS+'library');
 if(!Array.isArray(lib))lib=null;
 if(M.supplies==null){
  const seed=lib||(window.TEAM_SUPPLY_CATALOG||null);
  if(seed){M.supplies=[];seed.forEach(x=>x&&addS(x.item,x.unit,x.cat))}
 }
 if(Array.isArray(M.supplies)){
  if(lib){
   const snap=M.sync.library||null;
   const d=diff(lib.map(x=>trim(x.item)).filter(Boolean),snap,M.supplies.map(s=>s.item));
   d.absorbAdd.forEach(n=>{const x=lib.find(y=>low(y.item)===low(n));addS(n,x.unit,x.cat,{absorb:!snap})});
   d.absorbDel.forEach(n=>removeSupplyMaster(n));
  }
  const out=M.supplies.map(s=>({item:s.item,unit:s.unit||'',cat:s.cat||'Other'}));
  M.sync.library=out.map(s=>s.item);
  wj(TEAMS_NS+'library',out);
 }
}

/* Management Assistant: lists.sites (dropdown suggestions). */
function syncGarten(){
 let L=rj(GARTEN_NS+'lists');
 if(!L||!Array.isArray(L.sites)){ // same starter shape the Management Assistant creates, with your sites filled in
  L={sites:[],vehicles:['Example vehicle 1'],vendors:['Example vendor 1'],locations:['Example shelf A','Example shelf B'],
   categories:['Chemicals & cleaners','Paper goods','Trash liners','Gloves & PPE','Restroom','Scrubbers & tools','Equipment & parts','Office supplies','Other']};
 }
 const real=L.sites.filter(s=>!isPlaceholder(s));
 const snap=M.sync.garten||null;
 const d=diff(real,snap,M.buildings.map(b=>b.name));
 d.absorbAdd.forEach(n=>addB(n,null,{absorb:!snap}));
 d.absorbDel.forEach(n=>removeBuildingMaster(n));
 const want=new Set(M.buildings.map(b=>low(b.name)));
 let sites=L.sites.filter(s=>!isPlaceholder(s));
 if(snap){const s=new Set(snap.map(low));sites=sites.filter(x=>want.has(low(x))||!s.has(low(x)))}
 M.buildings.forEach(b=>{if(!sites.some(x=>low(x)===low(b.name)))sites.push(b.name)});
 if(sites.length)L.sites=sites; // starter placeholders drop away once real sites exist
 M.sync.garten=L.sites.slice();
 wj(GARTEN_NS+'lists',L);
}

/* Team Task Tracker (/tracker/): its building list comes from supplies.js. Add the master's other
   buildings to it in memory, using the shared supply items, so they show in its pickers. */
function augmentTracker(){
 const inv=window.TRACKER_SUPPLIES;if(!inv||typeof inv!=='object')return;
 const items=(M.supplies||[]).map(s=>({item:s.item,unit:s.unit||''}));
 const have=new Set(Object.keys(inv).map(low));
 const t9=defaultTeam();
 M.buildings.filter(b=>!t9||b.team===t9.id).forEach(b=>{if(!have.has(low(b.name)))inv[b.name]=items});
}

function removeBuildingMaster(name){
 const i=M.buildings.findIndex(b=>low(b.name)===low(name));
 if(i>=0)M.buildings.splice(i,1);
 if(!M.removed.buildings.includes(low(name)))M.removed.buildings.push(low(name));
 pullFromPlans(name);
}
function removeCrewMaster(name){
 const i=M.crew.findIndex(c=>low(c.name)===low(name));
 if(i>=0)M.crew.splice(i,1);
 if(!M.removed.crew.includes(low(name)))M.removed.crew.push(low(name));
}
function removeSupplyMaster(item){
 if(!Array.isArray(M.supplies))return;
 const i=M.supplies.findIndex(s=>low(s.item)===low(item));
 if(i>=0)M.supplies.splice(i,1);
 if(!M.removed.supplies.includes(low(item)))M.removed.supplies.push(low(item));
}
function removeTeamMaster(id){
 const i=M.teams.findIndex(t=>t.id===id);if(i<0)return;
 M.teams.splice(i,1);ensureTeam9();
 const T9=defaultTeam().id;
 M.buildings.forEach(b=>{if(b.team===id)b.team=T9});
 M.crew.forEach(c=>{if(c.team===id)c.team=T9});
}

/* ---------- rename across tools (keeps the log history attached) ---------- */
function renameInTools(kind,oldName,newName){
 const o=low(oldName);
 const fixSnap=a=>Array.isArray(a)?a.map(n=>low(n)===o?newName:n):a;
 if(kind==='building'){
  renameInPlans(oldName,newName);
  const patchSheet=s=>{if(!s||typeof s!=='object')return;for(let i=0;i<9;i++)if(low(s['site-'+i])===o)s['site-'+i]=newName};
  const tw=rj(TRACKER_KEY);if(tw){patchSheet(tw);wj(TRACKER_KEY,tw)}
  ;[ARCHIVE_KEY,'airron-team-tracker-drafts-v1'].forEach(k=>{const a=rj(k);if(a&&typeof a==='object'){Object.keys(a).forEach(d=>patchSheet(a[d]));wj(k,a)}});
  const tix=rj(TEAMS_NS+'index');
  if(tix&&Array.isArray(tix.teams))tix.teams.forEach(t=>['.sheet','.archive','.drafts','.slots'].forEach(suf=>{
   const a=rj(TEAMS_NS+t.id+suf);if(!a)return;
   if(suf==='.sheet'){patchSheet(a);wj(TEAMS_NS+t.id+suf,a)}
   else if(typeof a==='object'){Object.keys(a).forEach(d=>{if(a[d]&&typeof a[d]==='object')patchSheet(a[d])});wj(TEAMS_NS+t.id+suf,a)}
  }));
  const ls=rj(LOGSHEET_KEY);
  if(ls&&Array.isArray(ls.buildings)){
   const clash=ls.buildings.find(b=>low(b.name)===low(newName));
   const src=ls.buildings.find(b=>low(b.name)===o);
   if(src&&clash&&clash!==src){ // merge visits into the one that already has the new name
    const seen=new Set(clash.entries.map(e=>e.date));(src.entries||[]).forEach(e=>{if(!seen.has(e.date))clash.entries.push(e)});
    clash.entries.sort((a,b)=>a.date<b.date?-1:1);ls.buildings=ls.buildings.filter(b=>b!==src);
    if(ls.selected===src.id)ls.selected=clash.id;
   }else if(src)src.name=newName;
   wj(LOGSHEET_KEY,ls);
  }
  M.sync.logsheet=fixSnap(M.sync.logsheet);
  const ti=rj(TEAMS_NS+'index');
  if(ti&&Array.isArray(ti.teams)){ti.teams.forEach(t=>(t.sites||[]).forEach(s=>{if(low(s.name)===o)s.name=newName}));wj(TEAMS_NS+'index',ti)}
  Object.values(M.sync.teams||{}).forEach(s=>{s.sites=fixSnap(s.sites)});
  const L=rj(GARTEN_NS+'lists');
  if(L&&Array.isArray(L.sites)){L.sites=L.sites.map(s=>low(s)===o?newName:s);wj(GARTEN_NS+'lists',L)}
  M.sync.garten=fixSnap(M.sync.garten);
 }else if(kind==='crew'){
  const ti=rj(TEAMS_NS+'index');
  if(ti&&Array.isArray(ti.teams)){ti.teams.forEach(t=>{t.members=(t.members||[]).map(m=>low(m)===o?newName:m)});wj(TEAMS_NS+'index',ti)}
  Object.values(M.sync.teams||{}).forEach(s=>{s.members=fixSnap(s.members)});
 }else if(kind==='supply'){
  const lib=rj(TEAMS_NS+'library');
  if(Array.isArray(lib)){lib.forEach(x=>{if(low(x.item)===o)x.item=newName});wj(TEAMS_NS+'library',lib)}
  M.sync.library=fixSnap(M.sync.library);
 }
}

/* ---------- run on every Work Planet page ---------- */
let ready=false;
function syncAll(){
 syncTeams();      // teams first, so buildings know their team
 syncLogsheet();
 syncGarten();
 syncTeams();      // second pass hands names picked up from the other tools to every tool
 syncLogsheet();
 augmentTracker();
 persist();
}
function init(){
 if(ready)return M;
 load();
 const first=!M.migrated;
 if(first){
  if(!safetyBackup()){ // could not take the safety copy: do not touch anything
   M=normalize(null);ensureTeam9();if(SEEDS)TEAM9_BUILDINGS.forEach(n=>addB(n,defaultTeam().id));
   ready=true;API.readOnly=true;augmentTracker();return M;
  }
  migrate();
 }
 try{
  if(SEEDS){seedSchedule();syncAll();mergeLandIntoBLM();retireSDS();syncAll();seedLogSheets();seedAddedDates()}
  else{syncAll();seedAddedDates()}
 }catch(e){console.warn('Work Planet store sync skipped',e)}
 try{seedSites()}catch(e){console.warn('Work Planet site setup skipped',e)}
 ready=true;return M;
}

/* One-time (or version-bumped) Team 9 schedule seed. Never overwrites days or plan order the user already set. */
function mergeLandIntoBLM(){
 const aliases=M.buildings.filter(b=>isLandMgmt(b.name));
 if(!aliases.length)return; // do not recreate BLM if it was renamed
 const T9=defaultTeam().id;
 let blm=findBy(M.buildings,'BLM');
 if(!blm)blm=addB('BLM',T9);
 else blm.name='BLM';
 if(blm&&!blm.team)blm.team=T9;
 aliases.filter(b=>b!==blm).forEach(b=>{
  renameInTools('building',b.name,'BLM');
  M.buildings=M.buildings.filter(x=>x!==b);
 });
}
function retireSDS(){
 M.buildings.forEach(b=>{if(/^sds$/.test(low(b.name))){b.inactive=true;b.days=[];pullFromPlans(b.name)}});
}
function daysFromPlan(name){
 if(!SEEDS)return [];
 return Object.keys(TEAM9_PLAN).filter(d=>TEAM9_PLAN[d].some(n=>low(n)===low(name))).map(Number).sort();
}
function seedSchedule(){
 if(M.scheduleSeed===SCHEDULE_SEED)return;
 const already=!!M.scheduleSeed;
 const T9=defaultTeam().id;
 mergeLandIntoBLM();
 retireSDS();
 Object.keys(TEAM9_PLAN).forEach(d=>TEAM9_PLAN[d].forEach(name=>{
  if(M.removed.buildings.includes(low(name)))return;
  const b=addB(name,T9);if(!b)return;
  if(!b.team)b.team=T9;
  if(!Array.isArray(b.days))b.days=[];
  if(!b.days.length&&!b.inactive)b.days=daysFromPlan(name);
 }));
 const plan=planOf(T9);
 Object.keys(TEAM9_PLAN).forEach(d=>{
  const seeded=TEAM9_PLAN[d].filter(n=>findBy(M.buildings,n)&&!findBy(M.buildings,n).inactive&&!M.removed.buildings.includes(low(n)));
  if(!already||!Array.isArray(plan[d])||!plan[d].length)plan[d]=seeded;
  else{
   const have=new Set(plan[d].map(low));
   seeded.forEach(n=>{if(!have.has(low(n)))plan[d].push(n)});
  }
 });
 M.scheduleSeed=SCHEDULE_SEED;
}


/* One-time Team 9 Daily Log Sheets seed from the printed Dec 3, 2026 packets.
   Merge-only: existing entries are never changed or removed. Future dates are not marked done.
   Holidays that fall on a scheduled day are stored as blank rows (so print matches the paper sheets). */
function seedLogSheets(){
 if(M.logSeed===LOG_SEED)return;
 if(!raw(LOG_SEED_BACKUP)){
  if(!wj(LOG_SEED_BACKUP,{at:new Date().toISOString(),note:'Raw copy of every Work Planet key, taken before the Team 9 daily-log seed.',data:snapshotAll()}))return;
 }
 let ls=rj(LOGSHEET_KEY);
 if(!ls||typeof ls!=='object')ls={v:2,buildings:[],selected:'',initials:M.initials||''};
 if(!Array.isArray(ls.buildings))ls.buildings=[];
 Object.keys(LOG_SEED_STARTS).forEach(name=>{
  const start=LOG_SEED_STARTS[name];
  const bldg=findBy(M.buildings,name);
  if(!bldg)return; // do not recreate a building the user removed or renamed
  let lb=ls.buildings.find(x=>low(x.name)===low(bldg.name));
  if(!lb){lb={id:uid('b'),name:bldg.name,initials:'',entries:[]};ls.buildings.push(lb)}
  if(!Array.isArray(lb.entries))lb.entries=[];
  const have=new Set(lb.entries.map(e=>e&&e.date).filter(Boolean));
  const days=Array.isArray(bldg.days)&&bldg.days.length?bldg.days.slice():daysFromPlan(name);
  let d=start;
  while(d&&d<=LOG_SEED_THROUGH){
   const dow=dowOf(d);
   if(days.includes(dow)&&!HOLIDAYS[d]&&!have.has(d)){
    lb.entries.push({date:d,all:true,remarks:DUTIES,initials:''});
    have.add(d);
   }
   d=addDaysYmd(d,1);
  }
  Object.keys(HOLIDAYS).forEach(hd=>{
   if(!days.includes(dowOf(hd))||have.has(hd))return;
   lb.entries.push({date:hd,all:false,remarks:'',initials:'',holiday:HOLIDAYS[hd]});
   have.add(hd);
  });
  lb.entries.sort((a,c)=>a.date<c.date?-1:1);
 });
 if(!ls.selected&&ls.buildings[0])ls.selected=ls.buildings[0].id;
 if(!wj(LOGSHEET_KEY,ls))return;
 M.logSeed=LOG_SEED;
 persist();
}

/* ---------- daily log visit (used by the timesheet "Log this visit" prompt) ---------- */
function logVisit(siteName,ymd,initials){
 siteName=trim(siteName);if(!siteName||!/^\d{4}-\d{2}-\d{2}$/.test(ymd||''))return {ok:false};
 init();
 let ls=rj(LOGSHEET_KEY);
 if(!ls||typeof ls!=='object')ls={v:2,buildings:[],selected:'',initials:M.initials||''};
 if(!Array.isArray(ls.buildings))ls.buildings=[];
 let b=ls.buildings.find(x=>low(x.name)===low(siteName));
 if(!b){b={id:uid('b'),name:siteName,initials:'',entries:[]};ls.buildings.push(b)}
 if(!Array.isArray(b.entries))b.entries=[];
 if(b.entries.some(e=>e.date===ymd))return {ok:true,already:true,building:b.name};
 const ini=trim(initials)||trim(b.initials)||trim(ls.initials)||M.initials||'';
 b.entries.push({date:ymd,all:true,remarks:DUTIES,initials:ini.slice(0,6)});
 b.entries.sort((x,y)=>x.date<y.date?-1:1);
 if(!ls.selected)ls.selected=b.id;
 if(!wj(LOGSHEET_KEY,ls))return {ok:false};
 if(!findBy(M.buildings,siteName)){addB(siteName,null);M.sync.logsheet=ls.buildings.map(x=>x.name);persist()}
 return {ok:true,building:b.name,initials:ini};
}
function hasVisit(siteName,ymd){
 const ls=rj(LOGSHEET_KEY);if(!ls||!Array.isArray(ls.buildings))return false;
 const b=ls.buildings.find(x=>low(x.name)===low(siteName));
 return !!(b&&(b.entries||[]).some(e=>e.date===ymd&&isVisit(e)));
}

function unlogVisit(siteName,ymd){
 const ls=rj(LOGSHEET_KEY);if(!ls||!Array.isArray(ls.buildings))return false;
 const b=ls.buildings.find(x=>low(x.name)===low(siteName));if(!b)return false;
 const n=(b.entries||[]).length;b.entries=(b.entries||[]).filter(e=>e.date!==ymd);
 return n!==b.entries.length&&wj(LOGSHEET_KEY,ls);
}

/* ---------- whole-Work-Planet backup / restore ---------- */
const PRE_KEY='airron.workplanet.backup.prerestore.v1',PRE_PREV='airron.workplanet.backup.prerestore.prev.v1';
const BK_SITES=['salem','eugene'];
const RAWAPI=()=>(window.WPSite&&window.WPSite.raw)||null;
/* A backup holds BOTH sites (Salem and Eugene) plus the tracker keys, whichever site is open when it is taken. */
function backupAll(){
 const R=RAWAPI();
 if(!R)return {app:'Work Planet',kind:'full-backup',v:1,at:new Date().toISOString(),data:snapshotAll()};
 const s=R.snapshot();
 return {app:'Work Planet',kind:'full-backup',v:2,at:new Date().toISOString(),sites:{salem:s.salem,eugene:s.eugene},extra:s.extra};
}
/* Turn any backup file into {salem:{},eugene:{},extra:{},legacy}. A v1 file has no site tag, so it goes into the site that is open. */
function backupParts(obj){
 const R=RAWAPI();
 const okKey=k=>/^airron/.test(k)&&!(R?R.skip(k):false)&&k!==BACKUP_KEY;
 const clean=m=>{const o={};if(m&&typeof m==='object')Object.keys(m).forEach(k=>{if(okKey(k)&&typeof m[k]==='string')o[k]=m[k]});return o};
 if(!obj||typeof obj!=='object')throw new Error('That file is not a Work Planet backup.');
 if(obj.sites&&typeof obj.sites==='object'){
  const extra={};if(obj.extra&&typeof obj.extra==='object')((R&&R.extraKeys)||[]).forEach(k=>{if(typeof obj.extra[k]==='string')extra[k]=obj.extra[k]});
  return {salem:clean(obj.sites.salem),eugene:clean(obj.sites.eugene),extra,legacy:false};
 }
 if(obj.data&&typeof obj.data==='object'){
  const out={salem:{},eugene:{},extra:{},legacy:true};out[SITE.id==='eugene'?'eugene':'salem']=clean(obj.data);return out;
 }
 throw new Error('That file is not a Work Planet backup.');
}
function localGet(site,k){const R=RAWAPI();if(R)return R.get(site,k);return site==='salem'||site===SITE.id?raw(k):null}
/* What restoring would do: per site, keys that are new here, identical, or different. Writes nothing. */
function planRestore(obj){
 const parts=backupParts(obj);
 const plan={legacy:parts.legacy,sites:{},add:0,same:0,diff:0,total:0};
 ['salem','eugene','extra'].forEach(site=>{
  const r={add:[],same:[],diff:[]};
  Object.keys(parts[site]).forEach(k=>{
   const v=parts[site][k],cur=localGet(site,k);
   (cur==null?r.add:cur===v?r.same:r.diff).push(k);
  });
  plan.sites[site]=r;plan.add+=r.add.length;plan.same+=r.same.length;plan.diff+=r.diff.length;
 });
 plan.total=plan.add+plan.same+plan.diff;plan.parts=parts;
 return plan;
}
/* Additive by default: keys that are new are added, keys that already exist are kept as they are here.
   Only with {replace:true} are differing keys swapped for the backup's version. A full copy of what is here
   is saved first; if that copy cannot be saved, nothing is touched. */
function restoreAll(obj,opts){
 const R=RAWAPI(),replace=!!(opts&&opts.replace);
 const plan=planRestore(obj);
 if(!plan.total)throw new Error('That backup is empty.');
 if(!R&&(plan.sites.eugene.add.length+plan.sites.eugene.diff.length)&&SITE.id!=='eugene')throw new Error('This page cannot restore Eugene.');
 const snap=backupAll();
 const had=raw(PRE_KEY);
 if(had!=null){try{localStorage.setItem(PRE_PREV,had)}catch{}}
 if(!wj(PRE_KEY,snap)){
  try{localStorage.removeItem(PRE_PREV)}catch{}
  if(!wj(PRE_KEY,snap)){if(had!=null)try{localStorage.setItem(PRE_KEY,had)}catch{}throw new Error('There is not enough room on this phone to save a safety copy first, so nothing was changed. Back up and clear some space.')}
 }
 let added=0,replaced=0,kept=0,failed=0;
 ['salem','eugene','extra'].forEach(site=>{
  const r=plan.sites[site],vals=plan.parts[site];
  const put=(k,v)=>R?R.set(site,k,v):(()=>{try{localStorage.setItem(k,v);return true}catch{return false}})();
  r.add.forEach(k=>{put(k,vals[k])?added++:failed++});
  r.diff.forEach(k=>{if(replace){put(k,vals[k])?replaced++:failed++}else kept++});
 });
 ready=false;M=null;
 return {added,replaced,kept,failed,same:plan.same};
}
function preRestoreFile(){const b=rj(PRE_KEY);return b&&(b.sites||b.data)?b:null}

function firstVisitDate(name){
 const ls=rj(LOGSHEET_KEY);if(!ls||!Array.isArray(ls.buildings))return '';
 const b=ls.buildings.find(x=>low(x.name)===low(name));
 const dates=(b&&b.entries||[]).map(e=>e&&e.date).filter(d=>/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d||'')).sort();
 return dates[0]||'';
}
function buildingAdded(b){
 if(!b)return '';
 if(b.added&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(b.added))return b.added;
 const k=Object.keys(LOG_SEED_STARTS).find(n=>low(n)===low(b.name));
 return (k&&LOG_SEED_STARTS[k])||firstVisitDate(b.name)||'';
}
function packetAnchor(days,added,today){
 const want=new Set((days||[]).map(Number));
 if(want.has(dowOf(today)))return today;
 let d=today;
 while(d&&d>added&&d>'2020-01-01'){d=addDaysYmd(d,-1);if(d>=added&&want.has(dowOf(d)))return d}
 d=today;
 for(let i=0;i<400&&d&&d<'2032-01-01';i++){if(d>=added&&want.has(dowOf(d)))return d;d=addDaysYmd(d,1)}
 return today;
}
/* Centered-on-today packet: up to 10 scheduled days before the anchor, the anchor, then enough days for two 22-row pages. Dates before the building was added are omitted. Holidays stay in the date list (printed blank). */
function packetDatesFor(name,today){
 init();today=today||todayYmd();
 const b=findBy(M.buildings,name);if(!b||b.inactive)return [];
 const days=(b.days&&b.days.length)?b.days.slice():daysFromPlan(name);
 if(!days.length)return [];
 const added=buildingAdded(b)||today;
 const anchor=packetAnchor(days,added,today);
 const before=[];let d=addDaysYmd(anchor,-1);
 while(before.length<10&&d&&d>=added){if(days.includes(dowOf(d)))before.push(d);d=addDaysYmd(d,-1)}
 before.reverse();
 const rest=scheduledWalk(days,addDaysYmd(anchor,1),33);
 return before.concat(anchor,rest);
}
function seedAddedDates(){
 if(M.reactiveSeed===REACTIVE_SEED)return;
 if(!raw(REACTIVE_BACKUP)){
  if(!wj(REACTIVE_BACKUP,{at:new Date().toISOString(),note:'Raw copy of every Work Planet key, taken before the reactive / added-date update.',data:snapshotAll()}))return;
 }
 M.buildings.forEach(b=>{
  if(b.added&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(b.added))return;
  const k=SEEDS?Object.keys(LOG_SEED_STARTS).find(n=>low(n)===low(b.name)):null;
  const created=typeof M.created==='string'&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}/.test(M.created)?M.created.slice(0,10):'';
  const early=(created&&created<todayYmd())?created:'2026-01-01';
  b.added=(k&&LOG_SEED_STARTS[k])||firstVisitDate(b.name)||early;
 });
 M.reactiveSeed=REACTIVE_SEED;
 persist();
}

/* ---------- sites (Salem / Eugene) and the teams hub roster ----------
   Additive and idempotent: the first time this runs for a site it saves a raw copy of every key of that site
   under SITES_BACKUP (never overwritten), then creates the roster key. No existing key is changed. */
function seedSites(){
 if(rj(ROSTER_KEY))return;
 if(!raw(SITES_BACKUP)){
  if(!wj(SITES_BACKUP,{at:new Date().toISOString(),site:SITE.id,note:'Raw copy of every Work Planet key, taken before the Salem / Eugene split.',data:snapshotAll()}))return;
 }
 const n=Math.max(1,Number(SITE.teams)||1),teams=[];
 for(let i=1;i<=n;i++)teams.push({n:i,lead:'',note:''});
 wj(ROSTER_KEY,{v:1,site:SITE.id,created:new Date().toISOString(),teams});
}
function rosterRaw(){const r=rj(ROSTER_KEY);return r&&Array.isArray(r.teams)?r:{v:1,site:SITE.id,teams:[]}}
/* The store team that backs hub team number n ("Team n"); Salem Team 9 is your existing team. */
function storeTeamFor(n){
 const re=new RegExp('^\\s*team\\s*0*'+n+'\\s*$','i');
 let t=M.teams.find(x=>re.test(x.name));
 if(!t&&SITE.myTeam===n)t=defaultTeam();
 if(!t){const loose=new RegExp('team\\s*0*'+n+'\\b','i');t=M.teams.find(x=>loose.test(x.name))}
 return t||null;
}
function siteTeams(){
 init();const r=rosterRaw(),n=Math.max(Number(SITE.teams)||0,r.teams.length);const out=[];
 for(let i=1;i<=n;i++){
  const e=r.teams.find(x=>x&&x.n===i)||{n:i,lead:'',note:''};
  const t=storeTeamFor(i);
  out.push({n:i,name:'Team '+i,lead:trim(e.lead),note:trim(e.note),teamId:t?t.id:'',teamName:t?t.name:'',mine:SITE.myTeam===i});
 }
 return out;
}
function saveSiteTeam(n,patch){
 init();const r=rosterRaw();let e=r.teams.find(x=>x&&x.n===n);
 if(!e){e={n,lead:'',note:''};r.teams.push(e);r.teams.sort((a,b)=>a.n-b.n)}
 if(patch&&'lead' in patch)e.lead=trim(patch.lead).slice(0,60);
 if(patch&&'note' in patch)e.note=trim(patch.note).slice(0,200);
 return wj(ROSTER_KEY,r);
}
/* Make sure hub team n has a store team (created only when you add its first building). */
function ensureSiteTeam(n){
 init();const t=storeTeamFor(n);if(t)return t.id;
 const nt={id:'t'+uid(''),name:'Team '+n};M.teams.push(nt);syncAll();return nt.id;
}
/* Route for one team only. Unlike the old scheduledOn fallback, buildings on other teams are never mixed in. */
function scheduledOnFor(ymd,teamId){
 const date=typeof ymd==='number'?'':(ymd||todayYmd());
 const dow=typeof ymd==='number'?ymd:dowOf(date);if(dow==null||!teamId)return[];
 const p=(M.plans[teamId]||{})[dow]||[];
 const ok=n=>{const b=findBy(M.buildings,n);if(!b||b.inactive||b.team!==teamId)return false;
  const added=buildingAdded(b);return !date||!added||added<=date};
 const out=[];p.forEach(n=>{if(ok(n)&&!out.some(x=>low(x)===low(n)))out.push(findBy(M.buildings,n).name)});
 M.buildings.filter(b=>ok(b.name)&&(b.days||[]).includes(dow)&&!out.some(n=>low(n)===low(b.name))).forEach(b=>out.push(b.name));
 return out;
}

/* ---------- public API (used by Manage and the tools) ---------- */
const API={
 KEY,BACKUP_KEY,DUTIES,SITE:Object.assign({},SITE),SITES_BACKUP,ROSTER_KEY,
 site(){return Object.assign({},SITE)},
 siteTeams,saveSiteTeam,ensureSiteTeam,readOnly:false,LOG_SEED,LOG_SEED_THROUGH,LOG_SEED_STARTS,HOLIDAYS,
 init,todayYmd,parseDate,
 get(){init();return clone(M)},
 teams(){init();return clone(M.teams)},
 defaultTeamId(){init();return (defaultTeam()||{}).id||''},
 buildings(teamId){init();return clone(teamId?M.buildings.filter(b=>b.team===teamId):M.buildings)},
 scheduledOn(ymd,teamId){init();return scheduledOnFor(ymd,teamId||defaultTeam().id)},
 /* One team's route. Always limited to that team, so Salem Team 9 (and the boss view) stay Team 9 only. */
 scheduledByTeam(ymd){init();return siteTeams().map(t=>({n:t.n,name:t.name,teamId:t.teamId,mine:!!t.mine,stops:t.teamId?scheduledOnFor(ymd,t.teamId):[]}))},
 buildingsByTeam(){init();return siteTeams().map(t=>({n:t.n,name:t.name,teamId:t.teamId,mine:!!t.mine,buildings:t.teamId?clone(M.buildings.filter(b=>b.team===t.teamId&&!b.inactive)):[]}))},
 setBuildingDays(id,days){init();const b=M.buildings.find(x=>x.id===id);if(!b)return false;
  days=[...new Set((days||[]).map(Number).filter(d=>d>=0&&d<=6))].sort();
  b.days=days;if(days.length)b.inactive=false;
  const tid=b.team||defaultTeam().id,plan=planOf(tid);
  for(let d=0;d<=6;d++){
   const list=(plan[d]||[]).filter(n=>low(n)!==low(b.name));
   if(days.includes(d))list.push(b.name);
   plan[d]=list;
  }
  persist();return true},
 setBuildingInactive(id,on){init();const b=M.buildings.find(x=>x.id===id);if(!b)return false;
  b.inactive=!!on;if(b.inactive){b.days=[];pullFromPlans(b.name)}persist();return true},
 crew(teamId){init();return clone(teamId?M.crew.filter(c=>c.team===teamId):M.crew)},
 supplies(){init();return clone(M.supplies||[])},
 custom(){init();return clone(M.custom||[])},
 initials(){init();return M.initials||''},
 setInitials(v){init();M.initials=trim(v).toUpperCase().slice(0,6);persist();return M.initials},
 addBuilding(name,teamId){init();const existed=!!findBy(M.buildings,name);const b=addB(name,teamId);if(b&&teamId)b.team=teamId;if(b&&!existed&&!b.added)b.added=todayYmd();syncAll();return b},
 renameBuilding(id,name){init();name=trim(name);const b=M.buildings.find(x=>x.id===id);if(!b||!name)return false;
  const dup=findBy(M.buildings,name);if(dup&&dup!==b){renameInTools('building',b.name,dup.name);M.buildings=M.buildings.filter(x=>x!==b);syncAll();return true}
  renameInTools('building',b.name,name);b.name=name;syncAll();return true},
 setBuildingTeam(id,teamId){init();const b=M.buildings.find(x=>x.id===id);if(b&&M.teams.some(t=>t.id===teamId)){b.team=teamId;syncAll()}},
 removeBuilding(id){init();const b=M.buildings.find(x=>x.id===id);if(b){removeBuildingMaster(b.name);syncAll()}},
 addCrew(name,teamId){init();const c=addC(name,teamId);if(c&&teamId)c.team=teamId;syncAll();return c},
 renameCrew(id,name){init();name=trim(name);const c=M.crew.find(x=>x.id===id);if(!c||!name)return false;
  const dup=findBy(M.crew,name);if(dup&&dup!==c){renameInTools('crew',c.name,dup.name);M.crew=M.crew.filter(x=>x!==c);syncAll();return true}
  renameInTools('crew',c.name,name);c.name=name;syncAll();return true},
 setCrewTeam(id,teamId){init();const c=M.crew.find(x=>x.id===id);if(c&&M.teams.some(t=>t.id===teamId)){c.team=teamId;syncAll()}},
 removeCrew(id){init();const c=M.crew.find(x=>x.id===id);if(c){removeCrewMaster(c.name);syncAll()}},
 addTeam(name){init();name=trim(name);if(!name)return null;let t=findBy(M.teams,name);if(!t){t={id:'t'+uid(''),name};M.teams.push(t)}syncAll();return t},
 renameTeam(id,name){init();const t=M.teams.find(x=>x.id===id);name=trim(name);if(t&&name){t.name=name;if(M.sync.teams&&M.sync.teams[id])M.sync.teams[id].name=name;
  const ti=rj(TEAMS_NS+'index');if(ti&&Array.isArray(ti.teams)){const x=ti.teams.find(y=>y.id===id);if(x){x.name=name;wj(TEAMS_NS+'index',ti)}}
  syncAll()}},
 removeTeam(id){init();if(M.teams.length<2)return false;removeTeamMaster(id);syncAll();return true},
 addSupply(item,unit,cat){init();const s=addS(item,unit,cat);syncAll();return s},
 updateSupply(oldItem,item,unit,cat){init();const s=findBy(M.supplies||[],oldItem,'item');if(!s)return false;item=trim(item)||s.item;
  if(low(item)!==low(s.item)){if(findBy(M.supplies,item,'item'))return false;renameInTools('supply',s.item,item);s.item=item}
  s.unit=trim(unit);s.cat=trim(cat)||'Other';syncAll();return true},
 removeSupply(item){init();removeSupplyMaster(item);syncAll()},
 saveCustom(list){init();M.custom=Array.isArray(list)?list:[];persist()},
 /* Management Assistant checklist (lives in its own key, shape {items:[{id,block,text}],date,done,note}) */
 checklist(){return rj(GARTEN_NS+'checklist')},
 saveChecklist(c){return wj(GARTEN_NS+'checklist',c)},
 isHoliday,holidayName,isVisit,scheduledWalk,hourPT,isEvening,onChange,noteChange,buildingAdded,
 logPacketStart(name){init();const b=findBy(M.buildings,name);return buildingAdded(b)||''},
 logPacketDates(name,today){return packetDatesFor(name,today)},
 logVisit,hasVisit,unlogVisit,backupAll,restoreAll,planRestore,preRestoreFile,
 /* Supplies: raw copy of every key, taken once before the supplies data is first created */
 supplyBackup(){if(raw(SUPPLIES_BACKUP))return true;return wj(SUPPLIES_BACKUP,{at:new Date().toISOString(),note:'Raw copy of every Work Planet key, taken before the Supplies tool was first used.',data:snapshotAll()})},
 hasSafetyBackup(){return !!raw(BACKUP_KEY)},
 safetyBackupFile(){const b=rj(BACKUP_KEY);return b?{app:'Work Planet',kind:'full-backup',v:1,at:b.at,data:b.data}:null}
};
window.WPStore=API;
init();
/* Share with boss: when it is switched on (setting key wp.share.team9.v1), load the publisher so any tool keeps the boss view current. */
try{
 const sh=JSON.parse(localStorage.getItem('wp.share.team9.v1')||'null');
 if(SITE.id==='salem'&&sh&&sh.enabled&&!window.Team9Share&&!document.querySelector('script[src*="team9-share.js"]')){
  const sc=document.createElement('script');sc.src='/ops/shared/team9-share.js?v=20261204s';sc.async=true;(document.head||document.documentElement).appendChild(sc);
 }
}catch{}
})();
