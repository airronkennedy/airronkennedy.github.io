/* Work Planet hub: "Team 9 · Where we're at" panel.
   Read-only. Shows the current location from today's timesheet, plus how many Team 9
   buildings are on the lists (tracker catalog, timesheets, daily log sheets, Team Sheets).
   Never writes to the other tools. Nothing is uploaded. */
(() => {
'use strict';
const TZ='America/Los_Angeles';
const LOGSHEET_KEY='airron.workplanet.logsheet.v1';
const TEAMS_NS='airron.workplanet.teams.v1.';
const $=id=>document.getElementById(id);
const trim=v=>typeof v==='string'?v.trim():'';
function todayYmd(){
 const p=new Intl.DateTimeFormat('en-US',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const g=t=>p.find(x=>x.type===t).value;return `${g('year')}-${g('month')}-${g('day')}`;
}
const todayLong=()=>new Date().toLocaleDateString('en-US',{timeZone:TZ,weekday:'long',month:'long',day:'numeric'});
const timeNow=()=>new Date().toLocaleTimeString('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit',hour12:true})+' PT';
function readJSON(key){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v&&typeof v==='object'?v:null}catch{return null}}

/* Today's timesheet: the working sheet if it is dated today, else today's filed copy. */
function todaySheet(){
 const W=window.WorkStatus;if(!W)return null;
 const ymd=todayYmd(),working=readJSON(W.TRACKER_KEY);
 const dated=s=>{const v=trim(s);return v===todayLong()||v===ymd||v===new Date().toLocaleDateString('en-US',{timeZone:TZ,weekday:'long',month:'long',day:'numeric',year:'numeric'})};
 if(working&&dated(working['sheet-date']))return working;
 const arch=readJSON(W.ARCHIVE_KEY);
 if(arch&&arch[ymd]&&typeof arch[ymd]==='object')return arch[ymd];
 return null;
}
function siteProgress(sheet){
 const out={sites:0,done:0,current:'',last:''};
 if(!sheet)return out;
 for(let i=0;i<9;i++){
  const s=trim(sheet['site-'+i]);if(!s)continue;
  out.sites++;out.last=s;
  if(trim(sheet['out-'+i]))out.done++;
  else if(trim(sheet['in-'+i]))out.current=s;
 }
 return out;
}
function addName(set,raw){
 const s=trim(raw);if(!s||s==='__other')return;
 const key=s.toLowerCase();if(!set.has(key))set.set(key,s);
}
function addSitesFromSheet(set,sheet){
 if(!sheet||typeof sheet!=='object')return;
 for(let i=0;i<9;i++)addName(set,sheet['site-'+i]);
}
/* Unique Team 9 buildings from the lists already on this device, plus the tracker catalog. */
function buildingCount(){
 if(window.WPStore&&!window.WPStore.readOnly){try{return window.WPStore.buildings(window.WPStore.defaultTeamId()).filter(b=>!b.inactive).length}catch{}}
 const set=new Map();
 const catalog=window.TRACKER_SUPPLIES;
 if(catalog&&typeof catalog==='object')Object.keys(catalog).forEach(k=>addName(set,k));
 const logs=readJSON(LOGSHEET_KEY);
 if(logs&&Array.isArray(logs.buildings))logs.buildings.forEach(b=>b&&addName(set,b.name));
 const W=window.WorkStatus;
 if(W){
  addSitesFromSheet(set,readJSON(W.TRACKER_KEY));
  const arch=readJSON(W.ARCHIVE_KEY);
  if(arch)Object.keys(arch).forEach(day=>addSitesFromSheet(set,arch[day]));
 }
 const teams=readJSON(TEAMS_NS+'index');
 if(teams&&Array.isArray(teams.teams)){
  const named=teams.teams.filter(t=>/team\s*9/i.test(t.name||'')||/team\s*9/i.test(t.label||''));
  (named.length?named:teams.teams).forEach(t=>(t.sites||[]).forEach(s=>addName(set,s&&s.name)));
 }
 return set.size;
}

function stat(label,value,note){
 const li=document.createElement('li');
 const box=document.createElement('div');box.className='wph-stat';
 const v=document.createElement('span');v.className='wph-stat-v';v.textContent=value;
 const l=document.createElement('span');l.className='wph-stat-l';l.textContent=label;
 const n=document.createElement('span');n.className='wph-stat-n';n.textContent=note||'';
 box.append(v,l,n);li.append(box);return li;
}

function render(){
 const W=window.WorkStatus,building=$('wph-building'),chip=$('wph-chip'),sub=$('wph-sub'),stats=$('wph-stats');
 if(!building)return;
 $('wph-date').textContent=todayLong();
 const sheet=todaySheet(),prog=siteProgress(sheet);
 const status=W?W.read():{building:'',date:''};
 let name='',state='';
 if(prog.current){name=prog.current;state='On site now'}
 else if(prog.last){name=prog.last;state='Last site'}
 else if(trim(status.building)){name=status.building.trim();state='Last site'}
 building.textContent=name||'No site recorded yet';
 building.classList.toggle('is-empty',!name);
 chip.hidden=!state;chip.textContent=state;
 chip.classList.toggle('is-live',state==='On site now');
 if(name&&!prog.sites&&trim(status.date))sub.textContent='From the timesheet dated '+status.date.trim()+'. Nothing on today’s timesheet yet.';
 else if(prog.sites)sub.textContent='From today’s team timesheet.';
 else sub.textContent='Enter a site on today’s team timesheet and it shows up here.';

 const n=buildingCount();
 const today=(window.WPStore&&!window.WPStore.readOnly&&window.WPStore.scheduledOn)?window.WPStore.scheduledOn(todayYmd()):[];
 const tiles=[];
 tiles.push(stat(today.length===1?'Today':'Today',today.length?String(today.length):'0',today.length?today.join(' · ')+' scheduled':'no buildings scheduled today'));
 tiles.push(stat(n===1?'Team 9 building':'Team 9 buildings',n?String(n):'—',n?'on the list':'add buildings in Daily Log Sheets or the tracker'));
 stats.replaceChildren(...tiles);
 $('wph-fine').textContent='Read from the tools on this device. Nothing is uploaded. Updated '+timeNow()+'.';
}
render();
window.addEventListener('storage',render);
window.addEventListener('workplanet-unlocked',render);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
})();
