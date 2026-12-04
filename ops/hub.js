/* Work Planet hub: today at a glance.
   - Today's route with one button per stop: In (time in on the timesheet) -> Out (time out + Daily Log Sheet visit) -> Logged.
     Times go on the Timesheet/Supply Sheet row for that building, filed for today; nothing is overwritten.
   - A stop with times already on the timesheet but no log shows Log. "Log the rest" logs every open stop at once.
   - Tapping a building name opens its Daily Log Sheet.
   - Other teams' stops (when a site has more than one team on the route) only get Log.
   - The Back up button shows only when no backup has been made in 7 days. */
(() => {
'use strict';
const TZ='America/Los_Angeles';
const TRACKER_KEY='airron-team-tracker-v1',ARCHIVE_KEY='airron-team-tracker-archive-v1',DRAFTS_KEY='airron-team-tracker-drafts-v1';
const TS_FIELD=/^(team|sheet-date|site-\d+|in-\d+|out-\d+|name-\d+|start-\d+|finish-\d+|note-\d+)$/;
const SITE_ROWS=9;
const $=id=>document.getElementById(id);
const trim=v=>typeof v==='string'?v.trim():'';
const low=v=>trim(v).toLowerCase();
const S=()=>window.WPStore;
function todayYmd(){
 const p=new Intl.DateTimeFormat('en-US',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const g=t=>p.find(x=>x.type===t).value;return `${g('year')}-${g('month')}-${g('day')}`;
}
const todayLong=()=>new Date().toLocaleDateString('en-US',{timeZone:TZ,weekday:'long',month:'long',day:'numeric'});
const nowTime=()=>new Date().toLocaleTimeString('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit',hour12:true});
function formatLong(ymd){const [y,m,d]=ymd.split('-').map(Number);return new Date(Date.UTC(y,m-1,d,12)).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'long',month:'long',day:'numeric',year:'numeric'})}
function readJSON(key){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:null}catch{return null}}
function writeJSON(key,v){try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}}
function addDaysYmd(ymd,n){const p=ymd.split('-').map(Number);const d=new Date(p[0],p[1]-1,p[2]+n);const pad=x=>String(x).padStart(2,'0');return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
const parseDate=v=>{const st=S();return st&&st.parseDate?st.parseDate(v):null};
const tsOnly=o=>{const r={};Object.keys(o||{}).forEach(k=>{if(TS_FIELD.test(k)&&typeof o[k]==='string')r[k]=o[k]});return r};
const hasContent=o=>Object.keys(o||{}).some(k=>k!=='sheet-date'&&TS_FIELD.test(k)&&trim(o[k]));

/* ---------- today's timesheet (same rules as the Timesheet page) ---------- */
function sheetForToday(){
 const ymd=todayYmd();
 const w=readJSON(TRACKER_KEY)||{};
 const arch=readJSON(ARCHIVE_KEY)||{},drafts=readJSON(DRAFTS_KEY)||{};
 const wd=parseDate(w['sheet-date']);
 if(wd===ymd)return {sheet:Object.assign({},w),ymd,rescue:null};
 if(!wd&&!arch[ymd])return {sheet:Object.assign({},w,{'sheet-date':formatLong(ymd)}),ymd,rescue:null};
 const base=arch[ymd]||drafts[ymd]||{'sheet-date':formatLong(ymd)};
 const keep={};Object.keys(w).forEach(k=>{if(!TS_FIELD.test(k))keep[k]=w[k]});
 const sheet=Object.assign(keep,tsOnly(base));if(!trim(sheet['sheet-date']))sheet['sheet-date']=formatLong(ymd);
 return {sheet,ymd,rescue:(wd&&wd!==ymd&&hasContent(w))?{day:wd,data:tsOnly(w)}:null};
}
function rowsOf(sheet){
 const out=[];
 for(let i=0;i<SITE_ROWS;i++){const s=trim(sheet['site-'+i]);if(s)out.push({i,site:s,in:trim(sheet['in-'+i]),out:trim(sheet['out-'+i])})}
 return out;
}
function rowFor(sheet,name){return rowsOf(sheet).find(r=>low(r.site)===low(name))||null}
function saveSheet(t){
 const arch=readJSON(ARCHIVE_KEY)||{},drafts=readJSON(DRAFTS_KEY)||{};
 if(t.rescue){drafts[t.rescue.day]=t.rescue.data;if(!arch[t.rescue.day])arch[t.rescue.day]=t.rescue.data}
 const ts=tsOnly(t.sheet);arch[t.ymd]=ts;drafts[t.ymd]=ts;
 writeJSON(TRACKER_KEY,t.sheet);writeJSON(ARCHIVE_KEY,arch);writeJSON(DRAFTS_KEY,drafts);
 if(window.WorkStatus)window.WorkStatus.syncFromTracker(t.sheet);
 const st=S();if(st&&st.noteChange)st.noteChange(TRACKER_KEY);
}
function rawSnap(){const r={};[TRACKER_KEY,ARCHIVE_KEY,DRAFTS_KEY,'airron-work-status-v1'].forEach(k=>{try{r[k]=localStorage.getItem(k)}catch{}});return r}
function restoreSnap(r){Object.keys(r).forEach(k=>{try{if(r[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,r[k])}catch{}});const st=S();if(st&&st.noteChange)st.noteChange(TRACKER_KEY)}
/* Put the time on this building's row (adds the building to the first empty row if needed). */
function punch(name,kind){
 const t=sheetForToday(),sh=t.sheet;
 let r=rowFor(sh,name);
 if(!r){
  let i=-1;for(let k=0;k<SITE_ROWS;k++){if(!trim(sh['site-'+k])&&!trim(sh['in-'+k])&&!trim(sh['out-'+k])){i=k;break}}
  if(i<0)return null;
  sh['site-'+i]=name;r={i,site:name,in:'',out:''};
 }
 if(!trim(sh.team)){const site=(S()&&S().SITE)||{};if(site.myTeam)sh.team=String(site.myTeam)}
 const time=nowTime();
 if(kind==='in'){if(!r.in)sh['in-'+r.i]=time}
 else sh['out-'+r.i]=time;
 saveSheet(t);
 return time;
}

/* ---------- route data ---------- */
function filterKey(){return 'wp.view.team.'+(((S()&&S().SITE)||{}).id||'salem')}
function readFilter(){try{const v=sessionStorage.getItem(filterKey());if(v==='all'||/^[0-9]+$/.test(v))return v}catch{}return 'all'}
function writeFilter(v){try{sessionStorage.setItem(filterKey(),v)}catch{}}
function teamsWithBuildings(){const st=S();return st&&st.buildingsByTeam?st.buildingsByTeam().filter(t=>t.buildings.length):[]}
function viewOf(ymd){
 const st=S();
 const built=teamsWithBuildings();
 const showFilter=built.length>1;
 let f=readFilter();
 if(!showFilter||(f!=='all'&&!built.some(t=>String(t.n)===f)))f='all';
 const all=st&&st.scheduledByTeam?st.scheduledByTeam(ymd):[];
 const routes=all.filter(t=>t.stops.length&&(f==='all'||String(t.n)===f)).sort((x,y)=>(y.mine?1:0)-(x.mine?1:0));
 const stops=[];routes.forEach(t=>t.stops.forEach(n=>{if(!stops.some(x=>low(x)===low(n)))stops.push(n)}));
 return {f,showFilter,built,routes,stops};
}
function renderFilter(vt){
 const box=$('wph-tfilter');if(!box)return;
 if(!vt.showFilter){box.hidden=true;box.replaceChildren();return}
 box.hidden=false;
 const chip=(id,label)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',vt.f===id?'true':'false');b.addEventListener('click',()=>{writeFilter(id);render()});return b};
 box.replaceChildren(chip('all','All teams'),...vt.built.map(t=>chip(String(t.n),t.name)));
}

/* ---------- small UI helpers ---------- */
function toast(msg,undo){
 let t=$('wph-toast');
 if(!t){t=el('div','wph-toast');t.id='wph-toast';t.setAttribute('role','status');document.body.append(t)}
 t.replaceChildren(document.createTextNode(msg));
 if(undo){const b=el('button','wph-toast-undo','Undo');b.type='button';b.addEventListener('click',()=>{clearTimeout(toast.t);t.classList.remove('on');undo();render()});t.append(b)}
 t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),undo?7000:2600);
}
let askedIni=false;
function ensureInitials(){
 const st=S();
 return new Promise(resolve=>{
  const have=st&&st.initials&&st.initials();
  if(have||askedIni)return resolve(have||'');
  askedIni=true;
  const dlg=el('dialog','wph-ini');dlg.id='wp-ini-dialog';
  dlg.innerHTML='<form method="dialog" class="wph-ini-form"><h3>Your initials</h3><input id="wp-ini-input" type="text" maxlength="6" autocapitalize="characters" autocomplete="off" aria-label="Your initials" /><div class="wph-ini-bar"><button type="submit" class="primary" value="ok">Save</button><button type="submit" value="skip">Skip</button></div></form>';
  document.body.append(dlg);
  const input=dlg.querySelector('#wp-ini-input');
  dlg.addEventListener('close',()=>{const v=(input.value||'').trim().toUpperCase().slice(0,6);if(v&&st.setInitials)st.setInitials(v);dlg.remove();resolve(v||(st.initials&&st.initials())||'')},{once:true});
  dlg.showModal();setTimeout(()=>input.focus(),50);
 });
}
function logOne(name,ymd,ini){const st=S();if(st.hasVisit(name,ymd))return '';const r=st.logVisit(name,ymd,ini);return r&&r.ok&&!r.already?(r.building||name):''}
function logHref(name){return '/ops/logsheet/#n/'+encodeURIComponent(name)}

/* ---------- actions ---------- */
async function tapIn(name){
 const before=rawSnap();
 const time=punch(name,'in');
 if(!time){toast('Timesheet rows are full');return}
 toast(name+' in '+time,()=>restoreSnap(before));
 render();
}
async function tapOut(name){
 const ymd=todayYmd();
 const ini=await ensureInitials();
 const before=rawSnap();
 const time=punch(name,'out');
 if(!time){toast('Timesheet rows are full');return}
 const logged=logOne(name,ymd,ini);
 toast(name+' out '+time+(logged?' · logged':''),()=>{restoreSnap(before);if(logged)S().unlogVisit(logged,ymd)});
 render();
}
async function tapLog(names,ask){
 const ymd=todayYmd();
 const ini=await ensureInitials();
 if(ask&&!confirm('Log '+names.join(', ')+'?'))return;
 const did=names.map(n=>logOne(n,ymd,ini)).filter(Boolean);
 toast(did.length?(did.length===1?'Logged '+did[0]:'Logged '+did.length+' stops'):'Already logged',did.length?()=>did.forEach(n=>S().unlogVisit(n,ymd)):null);
 render();
}

/* ---------- render ---------- */
function stopRow(x){
 const li=el('li');li.dataset.stop=x.name;
 const main=el('div','wph-routemain');
 const a=el('a','wph-stopname',x.name);a.href=logHref(x.name);main.append(a);
 const r=x.row;
 const times=r&&(r.in||r.out)?((r.in||'?')+(r.out?' – '+r.out:'')):'';
 if(x.holiday)main.append(el('span','',x.holiday));
 else if(times)main.append(el('span','',r.out?times:'In '+r.in));
 const SP=window.WPSupplies,sb=SP&&SP.byName?SP.byName(x.name):null,nd=sb?SP.needs(sb.id):[];
 if(nd.length&&!x.logged){const s=el('a','wph-supply','Bring: '+nd.map(n=>n.qty+' '+(n.unit?n.unit+' ':'')+n.item).join(', '));s.href='/ops/supplies/#b/'+encodeURIComponent(sb.id);main.append(s)}
 li.append(main);
 const btn=(label,cls,fn)=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b};
 if(x.holiday)li.append(el('span','wph-chipok','—'));
 else if(x.mine&&r&&r.in&&!r.out)li.append(btn('Out','primary',()=>tapOut(x.name)));
 else if(x.logged)li.append(el('span','wph-chipok','✓'));
 else if(!x.mine||(r&&r.out))li.append(btn('Log','',()=>tapLog([x.name])));
 else li.append(btn('In','',()=>tapIn(x.name)));
 li.classList.toggle('is-done',!!x.logged);
 return li;
}
function render(){
 const st=S();
 const title=$('wph-building');if(!title)return;
 $('wph-date').textContent=todayLong();
 const site=(st&&st.SITE)||{name:'Salem',defaultTeam:'Team 9'};
 const k=$('wph-kicker');if(k)k.textContent=site.name+' · '+(site.defaultTeam||'Team 9');
 const box=$('wph-route');
 if(!st||st.readOnly){box.hidden=true;title.textContent='';return}
 const ymd=todayYmd();
 const vt=viewOf(ymd);
 renderFilter(vt);
 const mineStops=st.scheduledOn(ymd).map(low);
 const sheet=sheetForToday().sheet;
 const hol=st.isHoliday&&st.isHoliday(ymd)?(st.holidayName(ymd)||'Holiday'):'';
 const groups=vt.routes.map(t=>({team:t,items:t.stops.map(name=>({name,mine:mineStops.includes(low(name)),row:rowFor(sheet,name),logged:!!st.hasVisit(name,ymd),holiday:hol}))}));
 const items=groups.reduce((a,g)=>a.concat(g.items),[]);
 const open=items.filter(x=>!x.logged&&!x.holiday);

 /* headline: on site now / next stop / done */
 const onSite=rowsOf(sheet).find(r=>r.in&&!r.out);
 const next=open.find(x=>x.mine&&!(x.row&&x.row.out))||open.find(x=>!(x.row&&x.row.out));
 let head='',chip='';
 if(onSite){head=onSite.site;chip='In '+onSite.in}
 else if(hol){head=hol;chip=''}
 else if(next){head=next.name;chip='Next'}
 else if(items.length){head='Route done';chip=''}
 else{head='No route today';chip=''}
 title.textContent=head;
 title.classList.toggle('is-empty',!onSite&&!next);
 const c=$('wph-chip');c.hidden=!chip;c.textContent=chip;c.classList.toggle('is-live',!!onSite);

 const kids=[];
 const evening=st.isEvening&&st.isEvening();
 if(items.length){
  const ul=el('ul','wph-routelist');
  if(vt.showFilter&&groups.length>1)groups.forEach(g=>{const sub=el('li','wph-tgroup');sub.append(el('h4','',g.team.name));const inner=el('ul','wph-routelist');g.items.forEach(x=>inner.append(stopRow(x)));sub.append(inner);ul.append(sub)});
  else items.forEach(x=>ul.append(stopRow(x)));
  kids.push(ul);
  if(open.length>1){const b=el('button','wph-rest','Log the rest ('+open.length+')');b.type='button';b.addEventListener('click',()=>tapLog(open.map(x=>x.name),true));kids.push(b)}
 }
 if(evening){
  const tv=viewOf(addDaysYmd(ymd,1));
  const sec=el('div','wph-tomorrow');
  sec.append(el('h3','','Tomorrow'),el('p','wph-route-meta',tv.stops.length?tv.stops.join(' · '):'—'));
  kids.push(sec);
  const rep=el('a','button wph-eodlink','End-of-shift report');rep.href='/ops/garten/#report';kids.push(rep);
 }
 box.replaceChildren(...kids);
 box.hidden=!kids.length;
 renderBackup();
}

/* ---------- backup only when due ---------- */
function lastBackupAt(){
 const vals=[];
 try{vals.push(localStorage.getItem('airron.workplanet.lastFullBackup')||'')}catch{}
 try{vals.push(JSON.parse(localStorage.getItem('airron.workplanet.garten.v1.lastBackup')||'""')||'')}catch{}
 return vals.filter(Boolean).sort().pop()||'';
}
function renderBackup(){
 const b=$('wph-backup');if(!b)return;
 const st=S();
 const last=lastBackupAt();
 const due=!last||(Date.now()-new Date(last).getTime())>7*864e5;
 b.hidden=!(st&&!st.readOnly&&st.backupAll&&due);
}
function doBackup(){
 const st=S();if(!st||!st.backupAll)return;
 const day=todayYmd();
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(st.backupAll())],{type:'application/json'}));a.download='work-planet-backup-'+day+'.json';
 document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600);
 try{localStorage.setItem('airron.workplanet.lastFullBackup',new Date().toISOString())}catch{}
 toast('Backed up');renderBackup();
}
{const b=$('wph-backup');if(b)b.addEventListener('click',doBackup)}

function safeRender(){if(document.querySelector('dialog[open]'))return;render()}
render();
if(S()&&S().onChange)S().onChange(safeRender);
window.addEventListener('workplanet-unlocked',safeRender);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)safeRender()});
setInterval(()=>{if(!document.hidden)safeRender()},60000);
})();
