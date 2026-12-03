/* Work Planet hub: "Team 9 · Where we're at" panel.
   Read-only. It reads what the tools already saved in this browser (team timesheet, daily log sheets,
   management assistant) and never writes to their data. Nothing is uploaded. */
(() => {
'use strict';
const TZ='America/Los_Angeles';
const LOGSHEET_KEY='airron.workplanet.logsheet.v1';
const GARTEN_NS='airron.workplanet.garten.v1.';
const $=id=>document.getElementById(id);
const trim=v=>typeof v==='string'?v.trim():'';
const pad=n=>String(n).padStart(2,'0');
function todayYmd(){
 const p=new Intl.DateTimeFormat('en-US',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const g=t=>p.find(x=>x.type===t).value;return `${g('year')}-${g('month')}-${g('day')}`;
}
const todayLong=()=>new Date().toLocaleDateString('en-US',{timeZone:TZ,weekday:'long',month:'long',day:'numeric'});
const timeNow=()=>new Date().toLocaleTimeString('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit',hour12:true})+' PT';
function readJSON(key){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v&&typeof v==='object'?v:null}catch{return null}}
const readG=k=>{try{const v=JSON.parse(localStorage.getItem(GARTEN_NS+k)||'null');return v==null?null:v}catch{return null}};
const num=v=>{if(v===''||v==null)return null;const n=Number(v);return Number.isFinite(n)?n:null};
const plural=(n,one,many)=>n+' '+(n===1?one:many||one+'s');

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
 const out={sites:0,done:0,current:'',last:'',crew:0};
 if(!sheet)return out;
 for(let i=0;i<9;i++){
  const s=trim(sheet['site-'+i]);if(!s)continue;
  out.sites++;out.last=s;
  if(trim(sheet['out-'+i]))out.done++;
  else if(trim(sheet['in-'+i]))out.current=s;
 }
 for(let i=0;i<12;i++){if(i!==9&&trim(sheet['name-'+i]))out.crew++}
 return out;
}
function logProgress(){
 const j=readJSON(LOGSHEET_KEY);
 const bs=j&&Array.isArray(j.buildings)?j.buildings:[];
 const ymd=todayYmd();
 let logged=0;
 bs.forEach(b=>{if((Array.isArray(b.entries)?b.entries:[]).some(e=>e&&e.date===ymd))logged++});
 return {buildings:bs.length,logged};
}
function attention(){
 const inv=(readG('inventory')||[]).filter(r=>{const a=num(r.onHand),b=num(r.reorderPoint);return a!=null&&b!=null&&a<=b}).length;
 const ord=(readG('orders')||[]).filter(r=>r.status!=='Delivered').length;
 const eq=(readG('equipment')||[]).filter(r=>r.status&&r.status!=='Ready'&&r.status!=='At vendor').length;
 const parts=[];
 if(ord)parts.push(plural(ord,'open order'));
 if(inv)parts.push(plural(inv,'low item'));
 if(eq)parts.push(plural(eq,'equipment issue'));
 return {total:ord+inv+eq,text:parts.join(' · ')};
}

function stat(label,value,note,href){
 const li=document.createElement('li');
 const a=document.createElement(href?'a':'div');if(href)a.href=href;a.className='wph-stat';
 const v=document.createElement('span');v.className='wph-stat-v';v.textContent=value;
 const l=document.createElement('span');l.className='wph-stat-l';l.textContent=label;
 const n=document.createElement('span');n.className='wph-stat-n';n.textContent=note||'';
 a.append(v,l,n);li.append(a);return li;
}

function render(){
 const W=window.WorkStatus,building=$('wph-building'),chip=$('wph-chip'),sub=$('wph-sub'),stats=$('wph-stats');
 if(!building)return;
 $('wph-date').textContent=todayLong();
 const sheet=todaySheet(),prog=siteProgress(sheet);
 const status=W?W.read():{building:'',date:''};
 let name='',state='';
 if(prog.current){name=prog.current;state='On site now'}
 else if(prog.sites&&prog.done===prog.sites){name=prog.last;state='Last site · all done'}
 else if(prog.sites){name=prog.last;state='Last site today'}
 else if(trim(status.building)){name=status.building.trim();state='Last timesheet'}
 building.textContent=name||'No site recorded yet';
 building.classList.toggle('is-empty',!name);
 chip.hidden=!state;chip.textContent=state;
 chip.classList.toggle('is-live',state==='On site now');
 if(name&&!prog.sites&&trim(status.date))sub.textContent='From the timesheet dated '+status.date.trim()+'. Nothing on today’s timesheet yet.';
 else if(prog.sites)sub.textContent='From today’s team timesheet.';
 else sub.textContent='Enter a site on today’s team timesheet and it shows up here.';

 const log=logProgress(),att=attention();
 stats.replaceChildren(
  stat('Sites today',prog.sites?prog.done+' of '+prog.sites:'—',prog.sites?'finished (out time entered)':'none on the timesheet yet','/tracker/'),
  stat('Log sheets today',log.buildings?log.logged+' of '+log.buildings:'—',log.buildings?(log.buildings===1?'building logged':'buildings logged'):'add a building','/ops/logsheet/'),
  stat('Crew on sheet',prog.crew?String(prog.crew):'—',prog.crew?'names on today’s timesheet':'no names yet','/tracker/'),
  stat('Needs attention',att.total?String(att.total):'0',att.total?att.text:'no open orders or low stock','/ops/garten/')
 );
 $('wph-fine').textContent='Read from the tools on this device. Nothing is uploaded. Updated '+timeNow()+'.';
}
render();
window.addEventListener('storage',render);
window.addEventListener('workplanet-unlocked',render);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
})();
