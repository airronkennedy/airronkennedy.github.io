/* Work Planet hub: "Team 9 · Where we're at" panel.
   Shows the current location from today's timesheet, today's scheduled route (one-tap
   "Log visit" / "Log the rest", always asks first, never overwrites existing visits),
   and how many buildings are on the list. Today's count and route cover every team
   in the site; a team filter appears when more than one team has buildings. When only
   Team 9 has buildings (Salem today), the panel looks and acts as it always has. */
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

/* Team filter (session only, default All teams). Hidden when just one team has buildings, so Salem Team 9 stays unchanged. */
function filterKey(){return 'wp.view.team.'+(((window.WPStore&&window.WPStore.SITE)||{}).id||'salem')}
function readFilter(){try{const v=sessionStorage.getItem(filterKey());if(v==='all'||/^[0-9]+$/.test(v))return v}catch{}return 'all'}
function writeFilter(v){try{sessionStorage.setItem(filterKey(),v)}catch{}}
function teamsWithBuildings(){
 const S=window.WPStore;
 if(S&&S.buildingsByTeam)return S.buildingsByTeam().filter(t=>t.buildings.length);
 if(S&&!S.readOnly){try{const b=S.buildings(S.defaultTeamId()).filter(x=>!x.inactive);return b.length?[{n:9,name:'Team 9',teamId:S.defaultTeamId(),mine:true,buildings:b}]:[]}catch{}}
 return [];
}
function routeByTeam(ymd){
 const S=window.WPStore;
 if(S&&S.scheduledByTeam)return S.scheduledByTeam(ymd);
 return [{n:9,name:'Team 9',mine:true,stops:(S&&S.scheduledOn)?S.scheduledOn(ymd):[]}];
}
function viewOf(ymd){
 const built=teamsWithBuildings();
 const showFilter=built.length>1;
 let f=readFilter();
 if(!showFilter)f='all';
 else if(f!=='all'&&!built.some(t=>String(t.n)===f)){f='all'}
 const routes=routeByTeam(ymd).filter(t=>t.stops.length&&(f==='all'||String(t.n)===f));
 const blds=f==='all'?built:built.filter(t=>String(t.n)===f);
 const stops=[];routes.forEach(t=>t.stops.forEach(n=>{if(!stops.some(x=>x.toLowerCase()===n.toLowerCase()))stops.push(n)}));
 return {f,showFilter,built,routes,blds,stops,buildingCount:blds.reduce((n,t)=>n+t.buildings.length,0)};
}
function renderFilter(vt){
 let box=$('wph-tfilter');
 if(!box){const stats=$('wph-stats');if(!stats||!stats.parentNode)return;box=document.createElement('div');box.id='wph-tfilter';box.className='wph-tfilter';box.setAttribute('role','group');box.setAttribute('aria-label','Team');stats.parentNode.insertBefore(box,stats)}
 if(!vt.showFilter){box.hidden=true;box.replaceChildren();return}
 box.hidden=false;
 const chip=(id,label)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',vt.f===id?'true':'false');b.addEventListener('click',()=>{writeFilter(id);render()});return b};
 const kids=[chip('all','All teams')];
 vt.built.forEach(t=>kids.push(chip(String(t.n),t.name)));
 box.replaceChildren(...kids);
}

/* Unique buildings from the lists already on this device, plus the tracker catalog (fallback if the store is not ready). */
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

function addDaysYmd(ymd,n){
 const p=ymd.split('-').map(Number);const d=new Date(p[0],p[1]-1,p[2]+n);
 const pad=x=>String(x).padStart(2,'0');
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
}
function toast(msg,opts){
 let t=$('wph-toast');
 if(!t){t=document.createElement('div');t.id='wph-toast';t.className='wph-toast';t.setAttribute('role','status');document.body.append(t)}
 t.replaceChildren();t.append(document.createTextNode(msg));
 if(opts&&opts.undo){const b=document.createElement('button');b.type='button';b.className='wph-toast-undo';b.textContent='Undo';b.addEventListener('click',()=>{clearTimeout(toast.t);t.classList.remove('on');opts.undo()});t.append(b)}
 t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),(opts&&opts.undo)?7000:2600);
}
let askedIni=false;
function ensureInitials(){
 const S=window.WPStore;
 return new Promise(resolve=>{
  const have=S&&S.initials&&S.initials();
  if(have||askedIni)return resolve(have||'');
  askedIni=true;
  const dlg=document.createElement('dialog');dlg.id='wp-ini-dialog';dlg.className='wph-ini';
  dlg.innerHTML='<form method="dialog" class="wph-ini-form"><h3>Your initials</h3><p>Saved on this phone for Daily Log Sheets. Asked once.</p><input id="wp-ini-input" type="text" maxlength="6" autocapitalize="characters" autocomplete="off" aria-label="Your initials" /><div class="wph-ini-bar"><button type="submit" class="primary" id="wp-ini-save" value="ok">Save</button><button type="submit" value="skip">Skip for now</button></div></form>';
  document.body.append(dlg);
  const input=dlg.querySelector('#wp-ini-input');
  dlg.addEventListener('close',()=>{const v=(input.value||'').trim().toUpperCase().slice(0,6);if(v&&S.setInitials)S.setInitials(v);dlg.remove();resolve(v||(S.initials&&S.initials())||'')},{once:true});
  dlg.showModal();setTimeout(()=>input.focus(),50);
 });
}
function logStops(names,ymd,ini){
 const S=window.WPStore;if(!S||S.readOnly)return {n:0,names:[]};
 ini=ini!=null?ini:((S.initials&&S.initials())||'');
 const did=[];
 names.forEach(nm=>{if(S.hasVisit(nm,ymd))return;const r=S.logVisit(nm,ymd,ini);if(r&&r.ok&&!r.already)did.push(r.building||nm)});
 return {n:did.length,names:did};
}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function renderRoute(){
 const box=$('wph-route');if(!box)return;
 const S=window.WPStore;
 if(!S||S.readOnly||!S.scheduledOn){box.hidden=true;box.replaceChildren();return}
 const ymd=todayYmd();
 const evening=S.isEvening&&S.isEvening();
 const vt=viewOf(ymd);
 const route=vt.stops;
 const hol=S.isHoliday&&S.isHoliday(ymd)?(S.holidayName(ymd)||'Holiday'):'';
 const groups=vt.routes.map(t=>({team:t,items:t.stops.map(name=>({name,logged:!!S.hasVisit(name,ymd),holiday:!!hol}))}));
 const items=groups.reduce((a,g)=>a.concat(g.items),[]);
 const leftover=items.filter(x=>!x.logged&&!x.holiday);
 const showGroups=vt.showFilter&&groups.length>1;
 if(!route.length&&!evening){box.hidden=true;box.replaceChildren();return}
 const doLog=async(names)=>{
  const ini=await ensureInitials();
  const label=names.length===1?('Log a visit at '+names[0]+' for today? It will be marked all duties completed. Existing log entries are not changed.'):('Log visits at '+names.join(', ')+' for today? Each will be marked all duties completed. You can change or remove a day on its Daily Log Sheet. Existing log entries are not changed.');
  if(!confirm(label))return;
  const r=logStops(names,ymd,ini);
  toast(r.n?(r.n===1?('Logged '+r.names[0]):('Logged '+r.n+' visits')):'Already logged', r.n?{undo:()=>{r.names.forEach(n=>S.unlogVisit(n,ymd));render()}}:null);
  render();
 };
 const kids=[];
 if(evening&&leftover.length){
  const ban=el('div','wph-eod');ban.setAttribute('data-eod-banner','1');ban.setAttribute('role','status');
  ban.append(el('strong','','Still unlogged tonight'),el('p','',leftover.map(x=>x.name).join(', ')+'. Log them before you go, or skip any stop you didn’t visit.'));
  kids.push(ban);
 }
 if(route.length){
  const h3=el('h3','',"Today's route · "+items.length+' building'+(items.length===1?'':'s'));
  const meta=el('p','wph-route-meta',hol?hol+' is left blank on the log sheets. No visit is expected tonight.':(leftover.length?(leftover.length+' not logged on a Daily Log Sheet yet. Routes can change, so skip any stop you didn’t go to.'):'Every stop is logged.'));
  const ul=el('ul','wph-routelist');
  const addItem=(ul,x)=>{
   const li=document.createElement('li');
   const main=el('div','wph-routemain');
   const strong=el('strong','',x.name);
   const detail=x.holiday?(hol+' — left blank'):x.logged?'':'Not logged yet';
   if(detail){main.append(strong,el('span','',detail))}else main.append(strong);
   const SP=window.WPSupplies,sb=SP&&SP.byName?SP.byName(x.name):null,nd=sb?SP.needs(sb.id):[];
   if(nd.length){const a=document.createElement('a');a.className='wph-supply';a.href='/ops/supplies/#b/'+encodeURIComponent(sb.id);a.setAttribute('data-supplies',x.name);a.textContent='Bring: '+nd.map(n=>n.qty+' '+(n.unit?n.unit+' ':'')+n.item).join(', ');main.append(a)}
   li.append(main);
   if(x.logged)li.append(el('span','wph-chipok','Logged'));
   else if(x.holiday)li.append(el('span','wph-chipok','Holiday'));
   else{
    const btn=document.createElement('button');btn.type='button';btn.textContent='Log visit';btn.setAttribute('data-log',x.name);
    btn.addEventListener('click',()=>doLog([x.name]));
    li.append(btn);
   }
   ul.append(li);
  };
  if(showGroups)groups.forEach(g=>{const sub=el('li','wph-tgroup');sub.append(el('h4','',g.team.name));const inner=el('ul','wph-routelist');g.items.forEach(x=>addItem(inner,x));sub.append(inner);ul.append(sub)});
  else items.forEach(x=>addItem(ul,x));
  const actions=el('div','wph-route-actions');
  if(leftover.length>1){
   const rest=document.createElement('button');rest.type='button';rest.className='primary';rest.textContent='Log the rest of today’s route';rest.setAttribute('data-logrest','1');
   rest.addEventListener('click',()=>doLog(leftover.map(x=>x.name)));
   actions.append(rest);
  }
  const links=el('p','wph-route-links');
  const a1=document.createElement('a');a1.href='/ops/garten/#today';a1.textContent='Open in Management Assistant →';
  const a2=document.createElement('a');a2.href='/ops/logsheet/';a2.textContent='Open Daily Log Sheets →';
  links.append(a1,a2);
  kids.push(h3,meta,ul,actions,links);
 }
 if(evening){
  const tomV=viewOf(addDaysYmd(ymd,1));
  const tom=tomV.stops;
  const tomNote=tomV.routes.length>1?tomV.routes.map(t=>t.name+': '+t.stops.join(' · ')).join(' · '):(tom.join(' · '));
  const sec=el('section','wph-tomorrow');sec.setAttribute('data-tomorrow','1');sec.setAttribute('aria-label',"Tomorrow's route");
  sec.append(el('h3','',"Tomorrow's route"+(tom.length?(' · '+tom.length+' building'+(tom.length===1?'':'s')):'')),
   el('p','wph-route-meta',tom.length?tomNote:'Nothing scheduled tomorrow.'));
  kids.push(sec);
 }
 box.replaceChildren(...kids);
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

 const vt=viewOf(todayYmd());
 const n=vt.buildingCount||buildingCount();
 const today=vt.stops;
 const todayNote=vt.routes.length>1?vt.routes.map(t=>t.name+': '+t.stops.join(' · ')).join(' · ')+' scheduled':(today.length?today.join(' · ')+' scheduled':'no buildings scheduled today');
 const tiles=[];
 tiles.push(stat('Today',today.length?String(today.length):'0',today.length?todayNote:'no buildings scheduled today'));
 const site=(window.WPStore&&window.WPStore.SITE)||{name:'Salem',defaultTeam:'Team 9'};
 const tl=site.defaultTeam||'Team 9';
 const bLabel=(vt.blds.length<=1)?((vt.blds[0]?vt.blds[0].name:tl)+(n===1?' building':' buildings')):(n===1?'Building':'Buildings');
 const bNote=n?(vt.blds.length>1?vt.blds.map(t=>t.buildings.length+' on '+t.name).join(' · '):'on the list'):(site.id==='eugene'?'add buildings on the Teams hub':'add buildings in Daily Log Sheets or the tracker');
 tiles.push(stat(bLabel,n?String(n):'—',bNote));
 const k=$('wph-kicker');if(k)k.textContent=site.name+' · '+tl+' · Where we’re at';
 const tlink=$('wph-teams-link');if(tlink)tlink.textContent=site.name+' teams ('+(site.teams||'')+')';
 renderFilter(vt);
 stats.replaceChildren(...tiles);
 renderRoute();
 $('wph-fine').textContent='Read from the tools on this device. Nothing is uploaded. Updated '+timeNow()+'.';
}
function safeRender(){if(document.querySelector('dialog[open]'))return;render()}
render();
if(window.WPStore&&window.WPStore.onChange)window.WPStore.onChange(safeRender);
window.addEventListener('workplanet-unlocked',safeRender);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)safeRender()});
})();
