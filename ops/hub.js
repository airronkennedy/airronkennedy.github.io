/* Work Planet hub: "Team 9 · Where we're at" panel.
   Shows the current location from today's timesheet, today's scheduled route (one-tap
   "Log visit" / "Log the rest", always asks first, never overwrites existing visits),
   and how many Team 9 buildings are on the list. Nothing is uploaded. */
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

function toast(msg){
 let t=$('wph-toast');
 if(!t){t=document.createElement('div');t.id='wph-toast';t.className='wph-toast';t.setAttribute('role','status');document.body.append(t)}
 t.textContent=msg;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600);
}
function logStops(names,ymd){
 const S=window.WPStore;if(!S||S.readOnly)return 0;
 const ini=(S.initials&&S.initials())||'';
 let n=0;
 names.forEach(nm=>{if(S.hasVisit(nm,ymd))return;const r=S.logVisit(nm,ymd,ini);if(r&&r.ok&&!r.already)n++});
 return n;
}
function renderRoute(){
 const box=$('wph-route');if(!box)return;
 const S=window.WPStore;
 if(!S||S.readOnly||!S.scheduledOn){box.hidden=true;box.replaceChildren();return}
 const ymd=todayYmd();
 const route=S.scheduledOn(ymd);
 if(!route.length){box.hidden=true;box.replaceChildren();return}
 const hol=S.isHoliday&&S.isHoliday(ymd)?(S.holidayName(ymd)||'Holiday'):'';
 const items=route.map(name=>({name,logged:!!S.hasVisit(name,ymd),holiday:!!hol}));
 const leftover=items.filter(x=>!x.logged&&!x.holiday);
 const h3=document.createElement('h3');h3.textContent="Today's route · "+items.length+' building'+(items.length===1?'':'s');
 const meta=document.createElement('p');meta.className='wph-route-meta';
 meta.textContent=hol?hol+' is left blank on the log sheets. No visit is expected tonight.':(leftover.length?(leftover.length+' not logged on a Daily Log Sheet yet. Routes can change, so skip any stop you didn’t go to.'):'Every stop is logged.');
 const ul=document.createElement('ul');ul.className='wph-routelist';
 items.forEach(x=>{
  const li=document.createElement('li');
  const main=document.createElement('div');main.className='wph-routemain';
  const strong=document.createElement('strong');strong.textContent=x.name;
  const st=document.createElement('span');
  const detail=x.holiday?(hol+' — left blank'):x.logged?'':'Not logged yet';
  if(detail){st.textContent=detail;main.append(strong,st)}else main.append(strong);
  li.append(main);
  if(x.logged){const chip=document.createElement('span');chip.className='wph-chipok';chip.textContent='Logged';li.append(chip)}
  else if(x.holiday){const chip=document.createElement('span');chip.className='wph-chipok';chip.textContent='Holiday';li.append(chip)}
  else{
   const btn=document.createElement('button');btn.type='button';btn.textContent='Log visit';btn.setAttribute('data-log',x.name);
   btn.addEventListener('click',()=>{
    if(!confirm('Log a visit at '+x.name+' for today? It will be marked all duties completed. Existing log entries are not changed.'))return;
    const n=logStops([x.name],ymd);toast(n?('Logged '+x.name):'Already logged');render();
   });
   li.append(btn);
  }
  ul.append(li);
 });
 const actions=document.createElement('div');actions.className='wph-route-actions';
 if(leftover.length>1){
  const rest=document.createElement('button');rest.type='button';rest.className='primary';rest.textContent='Log the rest of today’s route';rest.setAttribute('data-logrest','1');
  rest.addEventListener('click',()=>{
   const names=leftover.map(x=>x.name);
   if(!confirm('Log visits at '+names.join(', ')+' for today? Each will be marked all duties completed. You can change or remove a day on its Daily Log Sheet. Existing log entries are not changed.'))return;
   const n=logStops(names,ymd);toast(n?('Logged '+n+' visit'+(n===1?'':'s')):'Nothing new to log');render();
  });
  actions.append(rest);
 }
 const links=document.createElement('p');links.className='wph-route-links';
 const a1=document.createElement('a');a1.href='/ops/garten/#today';a1.textContent='Open in Management Assistant →';
 const a2=document.createElement('a');a2.href='/ops/logsheet/';a2.textContent='Open Daily Log Sheets →';
 links.append(a1,a2);
 box.replaceChildren(h3,meta,ul,actions,links);
 box.hidden=false;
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
 renderRoute();
 $('wph-fine').textContent='Read from the tools on this device. Nothing is uploaded. Updated '+timeNow()+'.';
}
render();
window.addEventListener('storage',render);
window.addEventListener('workplanet-unlocked',render);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
})();
