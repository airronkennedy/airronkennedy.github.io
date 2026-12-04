/* Management Assistant: barebones, browser-only trackers for the management assistant role.
   Data lives in localStorage (namespaced "airron.workplanet.garten.v1."). Nothing is uploaded. */
(() => {
'use strict';
const NS='airron.workplanet.garten.v1.';
const TEAMS_NS='airron.workplanet.teams.v1.';
const app=document.getElementById('gp-app');
if(!app)return;
let memOnly=false;const mem={};
const rd=(k,d)=>{try{const v=localStorage.getItem(NS+k);return v==null?d:JSON.parse(v)}catch{return k in mem?mem[k]:d}};
const wr=(k,v)=>{try{localStorage.setItem(NS+k,JSON.stringify(v));if(window.WPStore&&window.WPStore.noteChange)window.WPStore.noteChange(NS+k)}catch{memOnly=true;mem[k]=v;warn()}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function warn(){const w=document.getElementById('gp-memwarn');if(w)w.hidden=!memOnly}
/* ---------- helpers ---------- */
function h(tag,attrs,...kids){
 const e=document.createElement(tag);
 Object.entries(attrs||{}).forEach(([k,v])=>{
  if(k==='class')e.className=v;else if(k==='on')Object.entries(v).forEach(([n,f])=>e.addEventListener(n,f));
  else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v);
 });
 kids.flat().forEach(c=>{if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c))});
 return e;
}
const pad=n=>String(n).padStart(2,'0');
const todayStr=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const dparse=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3],12):null};
const fmtDate=s=>{const d=dparse(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):(s||'')};
const fmtLong=s=>{const d=dparse(s);return d?d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}):''};
function parseTime(v){
 let s=String(v||'').trim().toLowerCase().replace(/\./g,'');
 if(!s)return '';
 const m=s.match(/^(\d{1,2})(?::?(\d{2}))?\s*([ap])?m?$/);
 if(!m)return null;
 let hh=+m[1];const mm=+(m[2]||0),ap=m[3];
 if(mm>59)return null;
 if(ap){if(hh<1||hh>12)return null;if(ap==='p'&&hh<12)hh+=12;if(ap==='a'&&hh===12)hh=0}
 else{if(hh>23)return null;if(hh>=1&&hh<=8&&m[1].length===1)hh+=12} // no AM/PM typed: 1-8 means PM (the shift is 12:30 PM to 8:30 PM)
 return pad(hh)+':'+pad(mm);
}
function fmt12(t){
 if(!/^\d{2}:\d{2}$/.test(t||''))return '';
 let hh=+t.slice(0,2);const ap=hh>=12?'PM':'AM';hh=hh%12||12;return `${hh}:${t.slice(3)} ${ap}`;
}
const toMin=t=>+t.slice(0,2)*60+ +t.slice(3);
const nowTime=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
function span(a,b,brk){ // minutes between two HH:MM times (overnight safe), minus break
 if(!a||!b)return null;let x=toMin(a),y=toMin(b);if(y<x)y+=1440;return Math.max(0,y-x-(+brk||0));
}
const hrs=m=>m==null?'':(Math.round(m/60*100)/100)+' h';
function toast(msg,opts){
 const t=document.getElementById('gp-toast');t.replaceChildren();t.append(document.createTextNode(msg));
 if(opts&&opts.undo){const b=document.createElement('button');b.type='button';b.className='gp-toast-undo';b.textContent='Undo';b.addEventListener('click',()=>{clearTimeout(toast.t);t.classList.remove('on');opts.undo()});t.append(b)}
 t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),(opts&&opts.undo)?7000:2600)
}
/* ---------- shared lists (sites, vehicles, vendors, locations, categories) ---------- */
const STARTERS={
 sites:['Example site 1','Example site 2'],
 vehicles:['Example vehicle 1'],
 vendors:['Example vendor 1'],
 locations:['Example shelf A','Example shelf B'],
 categories:['Chemicals & cleaners','Paper goods','Trash liners','Gloves & PPE','Restroom','Scrubbers & tools','Equipment & parts','Office supplies','Other']
};
const LIST_LABEL={sites:'Sites',vehicles:'Vehicles',vendors:'Vendors',locations:'Storage locations',categories:'Inventory categories'};
function lists(){const l=rd('lists',null);if(l)return l;const s=JSON.parse(JSON.stringify(STARTERS));wr('lists',s);return s}
function teamIndex(){try{const v=JSON.parse(localStorage.getItem(TEAMS_NS+'index')||'null');return v&&Array.isArray(v.teams)?v:null}catch{return null}}
function teamLibrary(){try{const v=JSON.parse(localStorage.getItem(TEAMS_NS+'library')||'null');return Array.isArray(v)?v:[]}catch{return[]}}
function siteChoices(){
 const set=new Set(lists().sites.filter(s=>!/^Example site/.test(s)||true));
 const ti=teamIndex();if(ti)ti.teams.forEach(t=>(t.sites||[]).forEach(s=>set.add(s.name)));
 return [...set];
}
const teamNames=()=>{const ti=teamIndex();return ti?ti.teams.map(t=>t.name):[]};
function dl(id,vals){let d=document.getElementById(id);if(d)d.remove();d=h('datalist',{id},[...new Set(vals)].map(v=>h('option',{value:v})));document.body.append(d)}
function refreshDatalists(){
 const L=lists();
 dl('dl-sites',siteChoices());dl('dl-vehicles',L.vehicles);dl('dl-vendors',L.vendors);dl('dl-locations',L.locations);dl('dl-categories',L.categories);
 dl('dl-items',[...teamLibrary().map(x=>x.item),...rd('inventory',[]).map(r=>r.item)]);
}
/* ---------- tracker definitions ---------- */
const T=(k,label,type,o)=>Object.assign({k,label,type},o||{});
const STATUS_ORDER=['Requested','Assembled','Out for delivery','Delivered'];
const DEFS={
 receiving:{title:'Receiving log',hint:'Log each delivery: compare to the PO or packing slip, note shortages or damage, and tell the manager.',
  fields:[T('date','Date','date',{def:todayStr}),T('vendor','Vendor','text',{list:'dl-vendors',ph:'Vendor'}),T('ref','PO / packing slip #','text'),
   T('items','Items received','longtext'),T('expected','Expected qty','number'),T('received','Received qty','number'),
   T('notes','Damage / shortage notes','longtext'),T('notified','Manager notified','bool')],
  title_:r=>r.vendor||'Delivery',sub:r=>[fmtDate(r.date),r.ref&&'#'+r.ref].filter(Boolean).join(' · '),
  chips:r=>{const c=[];const e=num(r.expected),g=num(r.received);
   if(e!=null||g!=null)c.push({t:`Expected ${e??'?'} / received ${g??'?'}`});
   if(e!=null&&g!=null&&g<e)c.push({t:`Short ${e-g}`,c:'warn'});if(e!=null&&g!=null&&g>e)c.push({t:`Over ${g-e}`,c:'warn'});
   const issue=(e!=null&&g!=null&&g!==e)||(r.notes||'').trim();
   if(r.notified)c.push({t:'Manager notified',c:'ok'});else if(issue)c.push({t:'Notify manager',c:'bad'});return c},
  body:r=>[r.items,r.notes&&('Notes: '+r.notes)].filter(Boolean).join('\n'),sort:r=>r.date},
 inventory:{title:'Inventory',hint:'On hand vs reorder point. Rows at or below the reorder point are flagged LOW. Use FIFO: use the oldest received date first.',
  fields:[T('item','Item','text',{req:true,list:'dl-items',ph:'Item'}),T('category','Category','text',{list:'dl-categories'}),T('location','Location','text',{list:'dl-locations'}),
   T('unit','Unit','text',{ph:'EA, CS/6…'}),T('onHand','On hand','number'),T('reorderPoint','Reorder point','number'),T('received','Received date (FIFO)','date'),T('fifo','FIFO note','text')],
  title_:r=>r.item,sub:r=>[r.category,r.location].filter(Boolean).join(' · '),
  chips:r=>{const c=[];if(num(r.onHand)!=null)c.push({t:`${r.onHand}${r.unit?' '+r.unit:''} on hand`});if(num(r.reorderPoint)!=null)c.push({t:'Reorder at '+r.reorderPoint});
   if(low(r))c.push({t:'LOW',c:'bad'});if(r.received)c.push({t:'Rec’d '+fmtDate(r.received)});return c},
  body:r=>r.fifo||'',rowClass:r=>low(r)?'low':'',sort:r=>(r.item||'').toLowerCase(),asc:true,
  filters:[{id:'low',label:'Low stock only',test:low}],
  onAutofill:(row,k)=>{if(k==='item'){const x=teamLibrary().find(l=>l.item.toLowerCase()===String(row.item||'').toLowerCase());if(x){if(!row.unit)row.unit=x.unit;if(!row.category)row.category=x.cat}}}},
 orders:{title:'Supply orders & deliveries',hint:'Internal supply requests: assemble, deliver, get the signature. Supply sheets on Team sheets can add rows here.',
  fields:[T('date','Request date','date',{def:todayStr}),T('team','Team','text',{list:'dl-teams'}),T('site','Site / location','text',{list:'dl-sites'}),T('items','Items','longtext'),
   T('status','Status','select',{opts:STATUS_ORDER,def:()=> 'Requested'}),T('signature','Signature obtained','bool'),T('notes','Notes','longtext')],
  onSave:r=>{if(r.status==='Delivered'){if(!r.deliveredOn)r.deliveredOn=todayStr()}else delete r.deliveredOn},
  title_:r=>r.site||'Supply order',sub:r=>[fmtDate(r.date),r.team].filter(Boolean).join(' · '),
  chips:r=>{const c=[{t:r.status||'Requested',c:r.status==='Delivered'?'ok':r.status==='Out for delivery'?'warn':''}];
   if(r.signature)c.push({t:'Signed',c:'ok'});else if(r.status==='Delivered')c.push({t:'Need signature',c:'bad'});return c},
  body:r=>[r.items,r.notes&&('Notes: '+r.notes)].filter(Boolean).join('\n'),quick:'status',
  hideDone:{label:'Hide delivered',test:r=>r.status==='Delivered'},sort:r=>r.date},
 equipment:{title:'Equipment',hint:'Status and last inspection per machine. Remove unsafe items from service and tell your manager.',
  fields:[T('item','Item / ID','text',{req:true,ph:'Item or ID'}),T('status','Status','select',{opts:['Ready','Needs repair','Out of service','At vendor'],def:()=> 'Ready'}),
   T('inspected','Last inspected','date'),T('notes','Notes','longtext'),T('log','Repair log','log')],
  title_:r=>r.item,sub:r=>r.inspected?'Inspected '+fmtDate(r.inspected):'',
  chips:r=>{const c=[{t:r.status||'Ready',c:r.status==='Ready'?'ok':r.status==='At vendor'?'warn':'bad'}];if((r.log||[]).length)c.push({t:r.log.length+' repair entr'+(r.log.length===1?'y':'ies')});return c},
  body:r=>{const l=(r.log||[]).slice().sort((a,b)=>(b.d||'').localeCompare(a.d||''))[0];return [r.notes,l&&('Latest: '+fmtDate(l.d)+' · '+l.n)].filter(Boolean).join('\n')},
  quick:'status',sort:r=>(r.item||'').toLowerCase(),asc:true,rowClass:r=>r.status&&r.status!=='Ready'&&r.status!=='At vendor'?'low':''},
 laundryStock:{title:'Stock & par levels',hint:'Clean on hand vs par. Flagged LOW when clean stock is under par.',
  fields:[T('item','Item','text',{req:true}),T('clean','Clean on hand','number'),T('away','At laundry / dirty','number'),T('par','Par level','number'),T('notes','Notes','text')],
  title_:r=>r.item,sub:r=>'',chips:r=>{const c=[];if(num(r.clean)!=null)c.push({t:r.clean+' clean'});if(num(r.away)!=null)c.push({t:r.away+' at laundry / dirty'});if(num(r.par)!=null)c.push({t:'Par '+r.par});if(lowPar(r))c.push({t:'LOW',c:'bad'});return c},
  body:r=>r.notes||'',rowClass:r=>lowPar(r)?'low':'',sort:r=>(r.item||'').toLowerCase(),asc:true,
  seed:[{item:'Microfiber cloths'},{item:'Mop-heads'}]},
 laundryLog:{title:'Drop-off / pickup log',hint:'',
  fields:[T('date','Date','date',{def:todayStr}),T('action','Action','select',{opts:['Drop-off','Pickup'],def:()=> 'Drop-off'}),T('item','Item','text',{ph:'Microfiber cloths, mop-heads…'}),T('qty','Qty','number'),T('notes','Notes','text')],
  title_:r=>`${r.action||'Drop-off'}: ${r.item||''}`.trim(),sub:r=>fmtDate(r.date),chips:r=>num(r.qty)!=null?[{t:'Qty '+r.qty}]:[],body:r=>r.notes||'',sort:r=>r.date},
 vehicles:{title:'Vehicle checks',hint:'Condition check each time you take a company vehicle: fuel, clean, PPE and equipment stocked, damage or maintenance concerns.',
  fields:[T('vehicle','Vehicle','text',{req:true,list:'dl-vehicles'}),T('date','Date','date',{def:todayStr}),T('mileage','Mileage','number'),
   T('fuel','Fuel level','select',{opts:['','Full','3/4','1/2','1/4','Low / empty']}),T('clean','Clean','bool'),T('stocked','PPE / equipment stocked','bool'),
   T('service','Service needed','bool'),T('notes','Damage / maintenance notes','longtext')],
  title_:r=>r.vehicle,sub:r=>fmtDate(r.date),
  chips:r=>{const c=[];if(num(r.mileage)!=null)c.push({t:Number(r.mileage).toLocaleString('en-US')+' mi'});if(r.fuel)c.push({t:'Fuel '+r.fuel,c:/Low/.test(r.fuel)?'bad':''});
   c.push(r.clean?{t:'Clean',c:'ok'}:{t:'Not clean',c:'warn'});c.push(r.stocked?{t:'Stocked',c:'ok'}:{t:'Not stocked',c:'warn'});if(r.service)c.push({t:'Service needed',c:'bad'});return c},
  body:r=>r.notes||'',rowClass:r=>r.service?'low':'',sort:r=>r.date},
 office:{title:'Office tasks',hint:'Email and voicemail follow-ups, filing and scanning, printer and supply issues.',
  fields:[T('type','Type','select',{opts:['Email follow-up','Voicemail follow-up','Filing / scanning','Printer / copier','Office supplies','Other'],def:()=> 'Email follow-up'}),
   T('task','Task','text',{req:true}),T('date','Date','date',{def:todayStr}),T('status','Status','select',{opts:['To do','In progress','Waiting','Done'],def:()=> 'To do'}),T('notes','Notes','longtext')],
  title_:r=>r.task,sub:r=>[r.type,fmtDate(r.date)].filter(Boolean).join(' · '),chips:r=>[{t:r.status||'To do',c:r.status==='Done'?'ok':r.status==='Waiting'?'warn':''}],
  body:r=>r.notes||'',quick:'status',hideDone:{label:'Hide done',test:r=>r.status==='Done'},sort:r=>r.date},
 fillin:{title:'Fill-in custodial log',hint:'Times are 12-hour AM/PM. Type like 5:00 PM or tap Now.',
  fields:[T('date','Date','date',{def:todayStr}),T('site','Site','text',{list:'dl-sites'}),T('tasks','Tasks done','longtext'),T('start','Start time','time'),T('end','End time','time')],
  title_:r=>r.site||'Fill-in custodial',sub:r=>[fmtDate(r.date),r.start&&r.end&&`${fmt12(r.start)} – ${fmt12(r.end)}`].filter(Boolean).join(' · '),
  chips:r=>{const m=span(r.start,r.end,0);return m!=null?[{t:hrs(m)}]:[]},body:r=>r.tasks||'',sort:r=>r.date},
 hours:{title:'Hours',hint:'Scheduled Mon–Fri 12:30 PM – 8:30 PM. Weeks run Monday to Sunday. Over 40 h in a week is flagged for overtime.',
  fields:[T('date','Date','date',{def:todayStr}),T('in','Clock in','time'),T('out','Clock out','time'),T('brk','Unpaid break (min)','number'),T('notes','Notes','text')],
  title_:r=>fmtLong(r.date)||r.date,sub:r=>[r.in&&fmt12(r.in),r.out?fmt12(r.out):(r.in?'on the clock':'')].filter(Boolean).join(' – '),
  chips:r=>{const m=span(r.in,r.out,r.brk);if(m!=null)return [{t:hrs(m),c:'ok'}];return r.in&&!r.out?[{t:'On the clock',c:'warn'}]:[]},body:r=>r.notes||'',sort:r=>r.date+(r.in||'')}
};
function num(v){if(v===''||v==null)return null;const n=Number(v);return Number.isFinite(n)?n:null}
function low(r){const a=num(r.onHand),b=num(r.reorderPoint);return a!=null&&b!=null&&a<=b}
function lowPar(r){const a=num(r.clean),b=num(r.par);return a!=null&&b!=null&&a<b}
/* ---------- checklist ---------- */
const CHECK_DEFAULTS={
 pm:['Clock in and review the manager’s priorities for the day','Check email and route messages','Check voicemail, log and route messages','Receive deliveries: compare to PO / packing slip, log shortages or damage, notify manager','Process, label, stage and store new supplies (FIFO)','Update inventory records and flag low stock','Prepare internal supply orders and assemble materials','Set tonight’s delivery schedule','Follow up on repair requests and equipment status','Scan and file documents; organize forms','Check printers, copiers and office supplies','Manager / admin support tasks'],
 eve:['Vehicle condition check: fuel, clean, PPE and equipment stocked','Load deliveries safely; confirm order sheets','Deliver to sites and get signatures','Test equipment before deployment; update equipment status','Laundry: sort, stage, drop-off / pickup, distribute; check par levels','Respond to field supply and equipment needs; send updates','Fill-in custodial coverage if needed (log it)','Tidy supply, equipment and laundry areas','Report vehicle damage or maintenance concerns; refuel if needed','Update logs; end-of-shift notes for the manager','Clock out']
};
function checklist(){
 let c=rd('checklist',null);
 if(!c||!Array.isArray(c.items)){c={items:[],date:'',done:{},note:''};['pm','eve'].forEach(b=>CHECK_DEFAULTS[b].forEach(t=>c.items.push({id:uid(),block:b,text:t})))}
 if(c.date!==todayStr()){c.date=todayStr();c.done={};c.note=''}
 wr('checklist',c);return c;
}
/* ---------- row UI ---------- */
const state={tab:'today',q:{},hide:{},low:{},edit:false};
const BASE_TABS=[['today','Today'],['report','End of shift'],['week','This week'],['receiving','Receiving'],['inventory','Inventory'],['orders','Orders'],['equipment','Equipment'],['laundry','Laundry'],['vehicles','Vehicles'],['office','Office'],['fillin','Fill-in'],['hours','Hours'],['start','First week & safety'],['setup','Setup & backup']];
let TABS=BASE_TABS.map(x=>x.slice());
/* ---------- connected data (shared lists, timesheets, log sheets) ---------- */
const WPS=window.WPStore||null;
const LOGSHEET_KEY='airron.workplanet.logsheet.v1',TRACKER_KEY='airron-team-tracker-v1',TRACKER_ARCHIVE='airron-team-tracker-archive-v1';
const rawj=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?null:v}catch{return null}};
const lc=v=>String(v||'').trim().toLowerCase();
const FIELD_TYPES={text:'text',number:'number',date:'date',bool:'bool',longtext:'longtext'};
function syncCustomDefs(){
 Object.keys(DEFS).forEach(k=>{if(k.indexOf('c_')===0)delete DEFS[k]});
 TABS=BASE_TABS.map(x=>x.slice());
 const custom=(WPS&&WPS.custom?WPS.custom():[]).filter(c=>c&&c.id&&c.name&&Array.isArray(c.fields)&&c.fields.length);
 custom.forEach(c=>{
  const key='c_'+c.id;
  const fs=c.fields.map(f=>T(f.id,f.label||'Field',FIELD_TYPES[f.type]||'text',f.type==='date'?{def:todayStr}:(f.type||'text')==='text'&&/building|site/i.test(f.label||'')?{list:'dl-sites'}:{}));
  const first=fs.find(f=>f.type==='text')||fs[0],date=fs.find(f=>f.type==='date');
  DEFS[key]={title:c.name,hint:'Your own section. Change its fields in Manage (⚙ on the Work Planet hub).',fields:fs,
   title_:r=>(first.type==='date'?fmtLong(r[first.k]):first.type==='bool'?(r[first.k]?'Yes':'No'):r[first.k])||c.name,
   sub:r=>date&&date!==first?fmtDate(r[date.k]):'',
   chips:r=>fs.filter(f=>f!==first&&f.type==='bool').map(f=>({t:f.label+(r[f.k]?': yes':': no'),c:r[f.k]?'ok':''})),
   body:r=>fs.filter(f=>f!==first&&f!==date&&f.type!=='bool').map(f=>r[f.k]!=null&&String(r[f.k]).trim()?f.label+': '+r[f.k]:'').filter(Boolean).join('\n'),
   sort:r=>date?r[date.k]||'':''};
  TABS.splice(TABS.length-1,0,[key,c.name]);
 });
 if(!TABS.some(t=>t[0]===state.tab))state.tab='today';
}
syncCustomDefs();
function tsSheets(){ // Team 9 timesheets: filed days plus the working sheet, keyed by YYYY-MM-DD
 const out={};const arch=rawj(TRACKER_ARCHIVE)||{};
 Object.keys(arch).forEach(d=>{if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&arch[d]&&typeof arch[d]==='object')out[d]=arch[d]});
 const w=rawj(TRACKER_KEY);const wd=w&&WPS?WPS.parseDate(w['sheet-date']):null;
 if(w&&wd)out[wd]=w; // the working sheet is the newest copy of its day
 return out;
}
function teamSheetSets(){ // Team Sheets archives per team
 const out=[];const ti=rawj('airron.workplanet.teams.v1.index');
 if(ti&&Array.isArray(ti.teams))ti.teams.forEach(t=>{const a=rawj('airron.workplanet.teams.v1.'+t.id+'.archive');if(a&&typeof a==='object'&&Object.keys(a).length)out.push({name:t.name||'Team',days:a})});
 return out;
}
function sheetSites(sheet){const r=[];if(!sheet)return r;for(let i=0;i<9;i++){const st=String(sheet['site-'+i]||'').trim();if(st)r.push({site:st,in:String(sheet['in-'+i]||'').trim(),out:String(sheet['out-'+i]||'').trim()})}return r}
function timedSites(sheet){return sheetSites(sheet).filter(x=>x.in||x.out)}
function entryIsVisit(e){return WPS&&WPS.isVisit?WPS.isVisit(e):!!(e&&e.date&&!e.holiday&&(e.all||(e.remarks||'').trim()))}
function collectVisits(){
 const visits={};const add=(name,d)=>{const k=lc(name);if(!k)return;(visits[k]=visits[k]||new Set()).add(d)};
 logBuildings().forEach(b=>(b.entries||[]).forEach(e=>{if(entryIsVisit(e))add(b.name,e.date)}));
 const sheets=tsSheets();Object.keys(sheets).forEach(d=>timedSites(sheets[d]).forEach(x=>add(x.site,d)));
 teamSheetSets().forEach(t=>Object.keys(t.days).forEach(d=>timedSites(t.days[d]).forEach(x=>add(x.site,d))));
 return visits;
}
function sheetCrew(sheet){const r=[];if(!sheet)return r;for(let i=0;i<12;i++){if(i===9)continue;const n=String(sheet['name-'+i]||'').trim();if(!n)continue;const a=parseTime(sheet['start-'+i]),b=parseTime(sheet['finish-'+i]);r.push({name:n,mins:a&&b?span(a,b,0):null,open:!!a&&!b})}return r}
function logBuildings(){const ls=rawj(LOGSHEET_KEY);return ls&&Array.isArray(ls.buildings)?ls.buildings:[]}
function addDaysStr(s,n){const d=dparse(s);d.setDate(d.getDate()+n);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`}
/* Tracker supply request -> Orders */
function trackerSupply(){
 const w=rawj(TRACKER_KEY);if(!w)return null;
 const site=w['supply-site']==='__other'?String(w['supply-site-other']||'').trim():String(w['supply-site']||'').trim();
 const items=[];
 for(let i=0;i<18;i++){
  const ch=String(w['supply-choice-'+i]||'').trim(),free=String(w['supply-'+i]||'').trim(),q=String(w['supply-qty-'+i]||'').trim();
  const name=ch==='__other'?free:(ch||free);if(!name)continue;items.push(name+(q?' x'+q:''));
 }
 if(!items.length)return null;
 const date=(WPS&&WPS.parseDate(w['supply-date']))||todayStr();
 const src='tracker:'+date+':'+lc(site)+':'+items.join('|').toLowerCase();
 return {site,items,date,src,team:String(w['supply-team']||'').trim()};
}
function supplyCard(){
 const r=trackerSupply();if(!r)return null;
 const have=rows('orders').some(o=>o.src===r.src);
 if(have)return null;
 return h('section',{class:'gp-block gp-connect'},h('h3',{},'Supply request on the Team Task Tracker'),
  h('p',{class:'gp-meta'},`${r.site||'No site picked'} · ${r.items.length} item${r.items.length===1?'':'s'} · ${fmtDate(r.date)}`),
  h('p',{class:'gp-body'},r.items.join('\n')),
  h('div',{class:'gp-bar'},h('button',{type:'button',class:'gp-btn primary',on:{click:()=>{const all=rows('orders');
   all.push({id:uid(),date:r.date,team:r.team||'Team 9',site:r.site,items:r.items.join('\n'),status:'Requested',signature:false,notes:'From the Team Task Tracker supply request',src:r.src});
   wr('orders',all);toast('Added to Orders');render()}}},'Add to Orders')));
}
/* Supplies to bring (shared supplies data, see /ops/supplies/) */
function supplyNeeds(){const SP=window.WPSupplies;if(!SP||!SP.routeNeeds)return [];try{return SP.routeNeeds().filter(s=>s.needs.length)}catch{return []}}
function supplyLine(name){const SP=window.WPSupplies;if(!SP||!SP.byName)return null;const b=SP.byName(name);if(!b)return null;const nd=SP.needs(b.id);if(!nd.length)return null;
 return h('a',{class:'gp-supply','data-supplies':name,href:'/ops/supplies/#b/'+encodeURIComponent(b.id)},'Bring: '+nd.map(n=>n.qty+' '+(n.unit?n.unit+' ':'')+n.item).join(', '))}
function supplyNeedCard(){
 const list=supplyNeeds();if(!list.length)return null;
 const SP=window.WPSupplies,ymd=todayStr();
 const todo=list.filter(s=>!rows('orders').some(o=>o.src==='supplies:'+ymd+':'+s.id&&o.items===SP.ordersText(s.id)));
 return h('section',{class:'gp-block gp-connect','data-supply-need':'1'},h('h3',{},'Supplies to bring from the warehouse'),
  h('p',{class:'gp-body'},list.map(s=>s.name+': '+s.needs.map(n=>n.qty+' '+(n.unit?n.unit+' ':'')+n.item).join(', ')).join('\n')),
  h('div',{class:'gp-bar'},todo.length?h('button',{type:'button',class:'gp-btn primary','data-supply-order':'1',on:{click:()=>{todo.forEach(s=>SP.addToOrders(s.id));toast('Added to Orders');render()}}},'Add to Orders'):h('span',{class:'gp-chip ok'},'In Orders'),
   h('a',{class:'gp-btn',href:'/ops/supplies/'},'Open Supplies \u2192')))}
function lowCard(){
 const lows=rows('inventory').filter(low);if(!lows.length)return null;
 if(rows('orders').some(o=>o.status!=='Delivered'&&String(o.src||'').startsWith('low:')))return null;
 return h('section',{class:'gp-block gp-connect'},h('h3',{},`${lows.length} item${lows.length===1?' is':'s are'} low`),
  h('p',{class:'gp-body'},lows.map(r=>`${r.item}: ${r.onHand}${r.unit?' '+r.unit:''} on hand (reorder at ${r.reorderPoint})`).join('\n')),
  h('div',{class:'gp-bar'},h('button',{type:'button',class:'gp-btn primary',on:{click:()=>{const all=rows('orders');
   all.push({id:uid(),date:todayStr(),team:'',site:'Stock room / restock',items:lows.map(r=>`${r.item}${r.unit?' ('+r.unit+')':''}: restock, ${r.onHand} on hand, reorder at ${r.reorderPoint}`).join('\n'),status:'Requested',signature:false,notes:'Made from low stock',src:'low:'+todayStr()});
   wr('orders',all);toast('Supply request added to Orders');render()}}},'Make a supply request')));
}
/* This week: visits per building (no nightly expectation) and timesheet hours */
const wk={off:0};
function viewWeek(){
 const start=addDaysStr(weekStart(todayStr()),wk.off*7),end=addDaysStr(start,6);
 const inWk=d=>d>=start&&d<=end;
 const out=[h('h2',{},'This week'),
  h('div',{class:'gp-bar'},[[0,'This week'],[-1,'Last week'],[-2,'2 weeks ago']].map(([o,l])=>h('button',{type:'button',class:'gp-btn'+(wk.off===o?' primary':''),'aria-pressed':String(wk.off===o),on:{click:()=>{wk.off=o;render()}}},l))),
  h('p',{class:'gp-date'},`${fmtDate(start)} – ${fmtDate(end)}`)];
 /* visits: log-sheet visits (not holiday blanks) + timesheet rows that have an in or out time (a prefilled name alone is not a visit) */
 const visits=collectVisits();
 const sheets=tsSheets();
 const today=todayStr();
 const teams=WPS?WPS.teams():[];
 const blds=(WPS?WPS.buildings():logBuildings().map(b=>({name:b.name,team:'',days:[],inactive:false}))).filter(b=>!b.inactive);
 const dayNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
 const weekDays=[];for(let i=0;i<7;i++)weekDays.push(addDaysStr(start,i));
 const check=[],visited=[],other=[];
 blds.forEach(b=>{
  const all=[...(visits[lc(b.name)]||[])].sort();
  const wkDays=all.filter(inWk);
  const schedDays=Array.isArray(b.days)?b.days.map(Number):[];
  const onRoute=weekDays.filter(d=>schedDays.includes((dparse(d)||{getDay:()=>-1}).getDay()));
  const due=onRoute.filter(d=>d<=today); // do not flag days still ahead this week
  const missed=due.filter(d=>!all.includes(d)&&!(WPS&&WPS.isHoliday&&WPS.isHoliday(d)));
  const team=(teams.find(t=>t.id===b.team)||{}).name||'';
  const rec={name:b.name,team,days:wkDays,onRoute,missed,last:(all.filter(d=>d<start).pop()||'')};
  if(missed.length)check.push(rec);
  else if(wkDays.length||onRoute.some(d=>d>today))visited.push(rec);
  else other.push(rec);
 });
 const multi=teams.length>1;
 const when=arr=>arr.map(d=>dayNames[(dparse(d)||{getDay:()=>0}).getDay()]).join(', ');
 if(check.length)out.push(h('section',{class:'gp-block gp-connect'},h('h3',{},`On the schedule, no visit logged yet (${check.length})`),
  h('p',{class:'gp-meta'},'These were on this week’s route and don’t have a visit logged yet. Routes can change, so this is just a check.'),
  h('ul',{class:'gp-wk'},check.sort((a,b)=>a.name.localeCompare(b.name)).map(x=>h('li',{},h('strong',{},x.name),h('span',{},[multi&&x.team,'scheduled '+when(x.onRoute),x.days.length?'visited '+when(x.days):'','check: '+when(x.missed)].filter(Boolean).join(' · ')))))));
 out.push(h('section',{class:'gp-block'},h('h3',{},`Visited (${visited.filter(x=>x.days.length).length})`),
  visited.filter(x=>x.days.length).length?h('ul',{class:'gp-wk'},visited.filter(x=>x.days.length).sort((a,b)=>a.name.localeCompare(b.name)).map(x=>h('li',{},h('strong',{},x.name),h('span',{},[multi&&x.team,x.onRoute.length?'route '+when(x.onRoute):'not on this week’s route',x.days.map(d=>fmtDate(d).split(',')[0]).join(', ')].filter(Boolean).join(' · '))))):h('p',{class:'gp-empty'},'No visits logged yet this week.'),
  h('p',{},h('a',{class:'gp-btn',href:'/ops/logsheet/'},'Open Daily Log Sheets →'))));
 if(other.length)out.push(h('section',{class:'gp-block'},h('h3',{},`Not on this week’s schedule (${other.length})`),
  h('p',{class:'gp-meta'},'On the list, but not scheduled these days. No action needed.'),
  h('ul',{class:'gp-wk'},other.sort((a,b)=>a.name.localeCompare(b.name)).map(x=>h('li',{},h('strong',{},x.name),h('span',{},[multi&&x.team,x.last?'last visit '+fmtDate(x.last):'no visits on record'].filter(Boolean).join(' · ')))))));
 /* hours from timesheets (crew START / FINISH) */
 const sets=[{name:'Team 9 · Team Task Tracker',days:sheets},...teamSheetSets()];
 sets.forEach(set=>{
  const per={};let open=0,daysWorked=0;
  Object.keys(set.days).filter(inWk).forEach(d=>{const crew=sheetCrew(set.days[d]);if(crew.length)daysWorked++;crew.forEach(c=>{const k=lc(c.name);const nm=(WPS?WPS.crew().find(m=>lc(m.name)===k):null);per[k]=per[k]||{name:nm?nm.name:c.name,mins:0,days:0,open:0};if(c.mins!=null){per[k].mins+=c.mins;per[k].days++}if(c.open){open++;per[k].open++}})});
  const list=Object.values(per).sort((a,b)=>b.mins-a.mins);
  if(!list.length&&set!==sets[0])return;
  const total=list.reduce((a,b)=>a+b.mins,0);
  out.push(h('section',{class:'gp-block'},h('h3',{},'Timesheet hours: '+set.name),
   h('p',{class:'gp-meta'},list.length?`${hrs(total)} total · ${daysWorked} day${daysWorked===1?'':'s'} on the sheet${open?` · ${open} start time${open===1?'':'s'} without a finish`:''}`:'No crew times on timesheets this week.'),
   list.length?h('ul',{class:'gp-wk'},list.map(x=>h('li',{},h('strong',{},x.name),h('span',{},[x.days?`${hrs(x.mins)||'0 h'} · ${x.days} day${x.days===1?'':'s'}`:'',x.open?'no finish time yet':''].filter(Boolean).join(' · '))))):null));
 });
 const mine=rows('hours').filter(r=>inWk(r.date)).reduce((a,r)=>a+(span(r.in,r.out,r.brk)||0),0);
 out.push(h('p',{class:'gp-meta'},`Your own clocked hours this week (Hours tab): ${hrs(mine)||'0 h'}.`));
 return out;
}
function badge(id){
 try{
  if(id==='today'){const c=checklist();const left=c.items.filter(i=>!c.done[i.id]).length;return left||''}
  if(id==='week'&&WPS){const t=todayStr(),start=addDaysStr(weekStart(t),wk.off*7);let n=0;
    const visits=collectVisits();
    WPS.buildings().filter(b=>!b.inactive).forEach(b=>{for(let i=0;i<7;i++){const d=addDaysStr(start,i);if(d<=t&&(b.days||[]).includes((dparse(d)||{getDay:()=>-1}).getDay())&&!(visits[lc(b.name)]||new Set()).has(d)&&!(WPS.isHoliday&&WPS.isHoliday(d)))n++}});
    return n||''}
  if(id==='start'){const o=onboard();return o.items.filter(i=>!o.done[i.id]).length||''}
  if(id==='inventory')return rd('inventory',[]).filter(low).length||'';
  if(id==='orders')return rd('orders',[]).filter(r=>r.status!=='Delivered').length||'';
  if(id==='equipment')return rd('equipment',[]).filter(r=>r.status&&r.status!=='Ready').length||'';
  if(id==='office')return rd('office',[]).filter(r=>r.status!=='Done').length||'';
 }catch{}
 return '';
}
function rows(id){const d=DEFS[id];let r=rd(id,null);if(r==null){r=(d.seed||[]).map(x=>Object.assign({id:uid()},x));wr(id,r)}return r}
function renderTabs(){
 const bar=document.getElementById('gp-tabs');bar.replaceChildren();
 TABS.forEach(([id,label],i)=>{const b=badge(id);
  bar.append(h('button',{type:'button',role:'tab',id:'tab-'+id,'aria-selected':String(state.tab===id),'aria-controls':'panel','tabindex':state.tab===id?'0':'-1',on:{click:()=>go(id),keydown:e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:TABS.length-1))%TABS.length;go(TABS[n][0]);document.getElementById('tab-'+TABS[n][0]).focus()}}}},label,b?h('span',{class:'gp-badge','aria-label':b+' open'},String(b)):null));
 });
}
function go(id){state.tab=id;try{history.replaceState(null,'','#'+id)}catch{}render()}
function render(){
 refreshDatalists();dl('dl-teams',teamNames());
 renderTabs();renderBackupNag();
 const p=document.getElementById('panel');p.replaceChildren();p.setAttribute('aria-labelledby','tab-'+state.tab);
 const id=state.tab;
 if(id==='today')p.append(...viewToday());
 else if(id==='report')p.append(...viewReport());
 else if(id==='week')p.append(...viewWeek());
 else if(id==='start')p.append(...viewStart());
 else if(id==='laundry')p.append(h('h2',{},'Laundry'),h('p',{class:'gp-hint'},'Microfiber cloths and mop-heads: counts against par, plus a drop-off / pickup log.'),...viewList('laundryStock'),...viewList('laundryLog'));
 else if(id==='hours')p.append(...viewHours());
 else if(id==='setup')p.append(...viewSetup());
 else p.append(h('h2',{},DEFS[id].title),h('p',{class:'gp-hint'},DEFS[id].hint),...[id==='orders'?supplyCard():null,id==='orders'?supplyNeedCard():null,(id==='orders'||id==='inventory')?lowCard():null].filter(Boolean),...viewList(id));
}
const listFns={};
function viewList(id,noBar){
 const d=DEFS[id];
 const compute=()=>{const all=rows(id);const q=(state.q[id]||'').toLowerCase();
 let list=all.slice().sort((a,b)=>{const x=String(d.sort?d.sort(a):''),y=String(d.sort?d.sort(b):'');return d.asc?x.localeCompare(y):y.localeCompare(x)});
 if(d.hideDone&&state.hide[id])list=list.filter(r=>!d.hideDone.test(r));
 if(d.filters&&state.low[id])list=list.filter(d.filters[0].test);
 if(q)list=list.filter(r=>JSON.stringify(r).toLowerCase().includes(q));
 return listBody(id,list,all.length)};
 listFns[id]=compute;
 const out=[];
 if(id==='laundryStock'||id==='laundryLog')out.push(h('h3',{class:'gp-sub'},d.title),d.hint?h('p',{class:'gp-hint'},d.hint):null);
 if(!noBar)out.push(h('div',{class:'gp-bar'},
  h('button',{type:'button',class:'gp-btn primary',on:{click:()=>openForm(id,null)}},'+ Add'),
  h('button',{type:'button',class:'gp-btn',on:{click:()=>exportCsv(id)}},'Export CSV'),
  h('input',{type:'search',class:'gp-search','aria-label':'Search '+d.title,placeholder:'Search',value:state.q[id]||'',on:{input:e=>{state.q[id]=e.target.value;relist(id)}}}),
  d.hideDone?h('label',{class:'gp-tog'},h('input',{type:'checkbox',checked:!!state.hide[id],on:{change:e=>{state.hide[id]=e.target.checked;render()}}}),' '+d.hideDone.label):null,
  d.filters?h('label',{class:'gp-tog'},h('input',{type:'checkbox',checked:!!state.low[id],on:{change:e=>{state.low[id]=e.target.checked;render()}}}),' '+d.filters[0].label):null
 ));
 out.push(h('div',{class:'gp-list','data-list':id},compute()));
 return out;
}
function relist(id){const el=document.querySelector(`[data-list="${id}"]`);if(el&&listFns[id])el.replaceChildren(...listFns[id]())}
function listBody(id,list,total){
 if(!list.length)return [h('p',{class:'gp-empty'},total?'No rows match.':'Nothing here yet. Tap + Add to log your first entry.')];
 const d=DEFS[id];
 return list.map(r=>{
  const chips=d.chips(r);
  const body=d.body?d.body(r):'';
  const quick=d.quick?h('select',{class:'gp-quick','aria-label':`${d.title_(r)} ${d.fields.find(f=>f.k===d.quick).label}`,on:{change:e=>{const all=rows(id);const x=all.find(y=>y.id===r.id);x[d.quick]=e.target.value;if(d.onSave)d.onSave(x);wr(id,all);render()}}},d.fields.find(f=>f.k===d.quick).opts.map(o=>h('option',{value:o,selected:(r[d.quick]||d.fields.find(f=>f.k===d.quick).def?.())===o},o))):null;
  return h('article',{class:'gp-row '+(d.rowClass?d.rowClass(r):'')},
   h('div',{class:'gp-row-main'},
    h('h3',{},d.title_(r)||'(untitled)'),
    d.sub(r)?h('p',{class:'gp-meta'},d.sub(r)):null,
    chips.length?h('p',{class:'gp-chips'},chips.map(c=>h('span',{class:'gp-chip '+(c.c||'')},c.t))):null,
    body?h('p',{class:'gp-body'},body):null),
   h('div',{class:'gp-row-act'},quick,h('button',{type:'button',class:'gp-btn','aria-label':'Edit '+(d.title_(r)||'row'),on:{click:()=>openForm(id,r.id)}},'Edit')));
 });
}
/* ---------- add / edit dialog ---------- */
let dialog;
function openForm(id,rowId){
 const d=DEFS[id],all=rows(id);
 const row=rowId?JSON.parse(JSON.stringify(all.find(r=>r.id===rowId))):{id:uid()};
 if(!rowId)d.fields.forEach(f=>{if(f.def)row[f.k]=f.def();if(f.type==='log')row[f.k]=[];if(f.type==='bool')row[f.k]=false});
 if(!dialog){dialog=h('dialog',{class:'gp-dialog','aria-labelledby':'gp-dtitle'});document.body.append(dialog)}
 const inputs={};
 const form=h('form',{method:'dialog',novalidate:true});
 form.append(h('h2',{id:'gp-dtitle'},(rowId?'Edit ':'Add ')+(id==='laundryStock'?'stock row':id==='laundryLog'?'log entry':d.title.toLowerCase())));
 d.fields.forEach(f=>{
  const fid='f-'+f.k;let el;
  if(f.type==='longtext')el=h('textarea',{id:fid,rows:'3'},row[f.k]||'');
  else if(f.type==='select')el=h('select',{id:fid},f.opts.map(o=>h('option',{value:o,selected:(row[f.k]||'')===o},o||'—')));
  else if(f.type==='bool')el=h('input',{id:fid,type:'checkbox',checked:!!row[f.k]});
  else if(f.type==='date')el=h('input',{id:fid,type:'date',value:row[f.k]||''});
  else if(f.type==='number')el=h('input',{id:fid,type:'number',step:'any',inputmode:'decimal',value:row[f.k]??''});
  else if(f.type==='time')el=h('input',{id:fid,type:'text',inputmode:'text',autocomplete:'off',placeholder:'e.g. 12:30 PM',value:fmt12(row[f.k]),on:{blur:e=>{const t=parseTime(e.target.value);if(t!=null)e.target.value=fmt12(t)}}});
  else if(f.type==='log'){el=logEditor(row[f.k]||[]);}
  else el=h('input',{id:fid,type:'text',autocomplete:'off',placeholder:f.ph||'',list:f.list||null,value:row[f.k]||''});
  inputs[f.k]=el;
  if(f.type==='bool')form.append(h('label',{class:'gp-check',for:fid},el,' '+f.label));
  else if(f.type==='time')form.append(h('div',{class:'gp-field'},h('label',{for:fid},f.label),h('div',{class:'gp-timewrap'},el,h('button',{type:'button',class:'gp-btn',on:{click:()=>{el.value=fmt12(nowTime())}}},'Now'))));
  else if(f.type==='log')form.append(h('div',{class:'gp-field'},h('span',{class:'gp-lbl'},f.label),el));
  else form.append(h('div',{class:'gp-field'},h('label',{for:fid},f.label+(f.req?' *':'')),el));
 });
 const err=h('p',{class:'gp-err',role:'alert'});
 form.append(err,h('div',{class:'gp-foot'},
  h('button',{type:'submit',class:'gp-btn primary'},'Save'),
  h('button',{type:'button',class:'gp-btn',on:{click:()=>dialog.close()}},'Cancel'),
  rowId?h('button',{type:'button',class:'gp-btn danger',on:{click:()=>{if(confirm('Delete this row? This cannot be undone.')){wr(id,all.filter(r=>r.id!==rowId));dialog.close();render();toast('Deleted')}}}},'Delete'):null));
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const out=Object.assign({},row);
  for(const f of d.fields){
   const el=inputs[f.k];
   if(f.type==='bool')out[f.k]=el.checked;
   else if(f.type==='log')out[f.k]=el.getLog();
   else if(f.type==='time'){const t=parseTime(el.value);if(t==null){err.textContent=`${f.label}: use a time like 12:30 PM.`;el.focus();return}out[f.k]=t}
   else out[f.k]=el.value.trim?el.value.trim():el.value;
   if(f.req&&!String(out[f.k]).trim()){err.textContent=`${f.label} is required.`;el.focus();return}
  }
  if(d.onAutofill)d.fields.forEach(f=>d.onAutofill(out,f.k));
  if(d.onSave)d.onSave(out);
  const cur=rows(id);const i=cur.findIndex(r=>r.id===out.id);
  if(i>=0)cur[i]=out;else cur.push(out);
  wr(id,cur);dialog.close();render();toast('Saved');
 });
 dialog.replaceChildren(form);dialog.showModal();
}
function logEditor(entries){
 const box=h('div',{class:'gp-log'}),list=h('div',{});
 const add=(e)=>{const row=h('div',{class:'gp-logrow'},h('input',{type:'date','aria-label':'Repair entry date',value:e.d||todayStr()}),h('input',{type:'text','aria-label':'Repair entry note',placeholder:'What happened / who was called',value:e.n||''}),h('button',{type:'button',class:'gp-btn danger','aria-label':'Remove entry',on:{click:()=>row.remove()}},'×'));list.append(row)};
 entries.forEach(add);
 box.append(list,h('button',{type:'button',class:'gp-btn',on:{click:()=>add({})}},'+ Add repair entry'));
 box.getLog=()=>[...list.children].map(r=>({d:r.children[0].value,n:r.children[1].value.trim()})).filter(x=>x.n||x.d);
 return box;
}
/* ---------- Today ---------- */
function todayYmdSafe(){return (WPS&&WPS.todayYmd)?WPS.todayYmd():todayStr()}
let askedIni=false;
function ensureInitials(){
 return new Promise(resolve=>{
  const have=WPS&&WPS.initials&&WPS.initials();
  if(have||askedIni)return resolve(have||'');
  askedIni=true;
  const dlg=document.createElement('dialog');dlg.id='wp-ini-dialog';dlg.className='gp-ini';
  dlg.innerHTML='<form method="dialog" class="gp-ini-form"><h3>Your initials</h3><p>Saved on this phone for Daily Log Sheets. Asked once.</p><input id="wp-ini-input" type="text" maxlength="6" autocapitalize="characters" autocomplete="off" aria-label="Your initials" /><div class="gp-bar"><button type="submit" class="gp-btn primary" id="wp-ini-save" value="ok">Save</button><button type="submit" class="gp-btn" value="skip">Skip for now</button></div></form>';
  document.body.append(dlg);
  const input=dlg.querySelector('#wp-ini-input');
  dlg.addEventListener('close',()=>{const v=(input.value||'').trim().toUpperCase().slice(0,6);if(v&&WPS.setInitials)WPS.setInitials(v);dlg.remove();resolve(v||(WPS.initials&&WPS.initials())||'')},{once:true});
  dlg.showModal();setTimeout(()=>input.focus(),50);
 });
}
function logStops(names,ymd,ini){
 if(!WPS||WPS.readOnly)return {n:0,names:[]};
 ini=ini!=null?ini:((WPS.initials&&WPS.initials())||'');
 const did=[];
 names.forEach(nm=>{if(WPS.hasVisit(nm,ymd))return;const r=WPS.logVisit(nm,ymd,ini);if(r&&r.ok&&!r.already)did.push(r.building||nm)});
 return {n:did.length,names:did};
}
function viewTodayRoute(){
 if(!WPS)return [];
 const ymd=todayYmdSafe();
 const route=WPS.scheduledOn(ymd);
 if(!route.length)return [];
 const hol=WPS.isHoliday&&WPS.isHoliday(ymd)?(WPS.holidayName(ymd)||'Holiday'):'';
 const sheet=tsSheets()[ymd];
 const by={};sheetSites(sheet).forEach(x=>{by[lc(x.site)]=x});
 const items=route.map(name=>{
  const logged=WPS.hasVisit(name,ymd);
  const ts=by[lc(name)]||null;
  const timed=!!(ts&&(ts.in||ts.out));
  return {name,logged,timed,holiday:!!hol,in:ts&&ts.in||'',out:ts&&ts.out||''};
 });
 const leftover=items.filter(x=>!x.logged&&!x.holiday);
 const status=x=>{
  if(x.holiday)return hol+' — left blank';
  if(x.logged)return 'Logged'+(x.timed?` · ${x.in||'?'} – ${x.out||'still there'}`:'');
  if(x.timed)return `On the timesheet ${x.in||'?'} – ${x.out||'still there'} · not logged yet`;
  return 'Not logged yet';
 };
 const doLog=async(names)=>{
  const ini=await ensureInitials();
  const label=names.length===1?('Log a visit at '+names[0]+' for today? It will be marked all duties completed. Existing log entries are not changed.'):('Log visits at '+names.join(', ')+' for today? Each will be marked all duties completed. You can change or remove a day on its Daily Log Sheet. Existing log entries are not changed.');
  if(!confirm(label))return;
  const r=logStops(names,ymd,ini);
  toast(r.n?(r.n===1?('Logged '+r.names[0]):('Logged '+r.n+' visits')):'Already logged', r.n?{undo:()=>{r.names.forEach(n=>WPS.unlogVisit(n,ymd));render()}}:null);
  render();
 };
 const evening=WPS.isEvening&&WPS.isEvening();
 const tom=addDaysStr(ymd,1),tomRoute=evening?WPS.scheduledOn(tom):[];
 const out=[];
 if(evening&&leftover.length)out.push(h('div',{class:'gp-eod','data-eod-banner':'1',role:'status'},h('strong',{},'Still unlogged tonight'),h('p',{},leftover.map(x=>x.name).join(', ')+'. Log them before you go, or skip any stop you didn’t visit.')));
 out.push(h('section',{class:'gp-block gp-connect gp-route','aria-label':"Today's route"},
  h('h3',{},"Today's route · "+items.length+' building'+(items.length===1?'':'s')),
  h('p',{class:'gp-meta'},hol?hol+' is left blank on the log sheets. No visit is expected tonight.':(leftover.length?(leftover.length+' not logged on a Daily Log Sheet yet. Routes can change, so skip any stop you didn’t go to.'):'Every stop is logged.')),
  h('ul',{class:'gp-wk gp-routelist'},items.map(x=>h('li',{},
   h('div',{class:'gp-routemain'},h('strong',{},x.name),(x.logged&&!x.timed&&!x.holiday)?null:h('span',{},status(x)),supplyLine(x.name)),
   x.logged?h('span',{class:'gp-chip ok'},'Logged'):x.holiday?h('span',{class:'gp-chip warn'},'Holiday'):h('button',{type:'button',class:'gp-btn','data-log':x.name,on:{click:()=>doLog([x.name])}},'Log visit')
  ))),
  leftover.length>1?h('div',{class:'gp-bar'},h('button',{type:'button',class:'gp-btn primary','data-logrest':'1',on:{click:()=>doLog(leftover.map(x=>x.name))}},'Log the rest of today’s route')):null,
  h('p',{class:'gp-links'},
   h('a',{class:'gp-btn',href:'/tracker/'},'Open timesheet →'),
   h('a',{class:'gp-btn',href:'/ops/logsheet/'},'Open Daily Log Sheets →'),
   h('a',{class:'gp-btn',href:'/ops/manage/'},'Change weekdays →'))));
 if(evening)out.push(h('section',{class:'gp-block gp-tomorrow','data-tomorrow':'1','aria-label':"Tomorrow's route"},
  h('h3',{},"Tomorrow's route"+(tomRoute.length?(' · '+tomRoute.length+' building'+(tomRoute.length===1?'':'s')):'')),
  h('p',{class:'gp-meta'},tomRoute.length?tomRoute.join(' · '):'Nothing scheduled tomorrow.')));
 return out;
}
function viewToday(){
 const c=checklist();
 const total=c.items.length,done=c.items.filter(i=>c.done[i.id]).length;
 const out=[h('h2',{},'Today'),
  h('p',{class:'gp-date'},fmtLong(todayStr()))];
 out.push(...viewTodayRoute());
 out.push(h('p',{class:'gp-hint'},'Shift: 12:30 PM – 8:30 PM. This list resets every day. Tap Edit list to change the items.'),
  h('p',{class:'gp-progress'},`${done} of ${total} done`,h('progress',{max:String(total||1),value:String(done),'aria-label':'Checklist progress'})));
 const sc=supplyCard(),lc2=lowCard(),sn=supplyNeedCard();if(sc)out.push(sc);if(sn)out.push(sn);if(lc2)out.push(lc2);
 const onClock=rows('hours').some(r=>r.in&&!r.out);
 out.push(h('section',{class:'gp-block gp-quickadd','aria-label':'Quick add'},h('h3',{},'Quick add'),
  h('div',{class:'gp-bar'},
   h('button',{type:'button',class:'gp-btn primary',on:{click:clockToggle}},onClock?'Clock out now':'Clock in now'),
   ...[['receiving','+ Delivery received'],['vehicles','+ Vehicle check'],['orders','+ Supply order'],['equipment','+ Equipment issue'],['office','+ Office task'],['fillin','+ Fill-in work']]
    .map(([k,l])=>h('button',{type:'button',class:'gp-btn',on:{click:()=>openForm(k,null)}},l)),
   h('button',{type:'button',class:'gp-btn',on:{click:()=>go('report')}},'End-of-shift report →'))));
 [['pm','Afternoon block','Admin, communication routing, receiving and processing, inventory, supply orders, repairs, manager support'],['eve','Evening block','Deliveries, vehicle and equipment readiness, laundry, field support, fill-in custodial']].forEach(([b,label,sub])=>{
  const items=c.items.filter(i=>i.block===b);
  out.push(h('section',{class:'gp-block'},h('h3',{},label),h('p',{class:'gp-meta'},sub),
   h('ul',{class:'gp-checks'},items.map(i=>state.edit?
    h('li',{},h('input',{type:'text','aria-label':'Item text',value:i.text,on:{change:e=>{i.text=e.target.value.trim()||i.text;wr('checklist',c)}}}),h('button',{type:'button',class:'gp-btn danger','aria-label':'Delete item',on:{click:()=>{c.items=c.items.filter(x=>x!==i);wr('checklist',c);render()}}},'×')):
    h('li',{},h('label',{class:'gp-chk'},h('input',{type:'checkbox',checked:!!c.done[i.id],on:{change:e=>{if(e.target.checked)c.done[i.id]=true;else delete c.done[i.id];wr('checklist',c);render();document.querySelector('.gp-progress').scrollIntoView?.({block:'nearest'})}}}),h('span',{},i.text))))),
   state.edit?h('div',{class:'gp-add'},h('input',{type:'text',id:'add-'+b,'aria-label':'New '+label+' item',placeholder:'Add an item',autocomplete:'off'}),h('button',{type:'button',class:'gp-btn',on:{click:()=>{const el=document.getElementById('add-'+b),v=el.value.trim();if(!v)return;c.items.push({id:uid(),block:b,text:v});wr('checklist',c);render()}}},'Add')):null));
 });
 out.push(h('div',{class:'gp-field'},h('label',{for:'shift-note'},'Shift notes (cleared tomorrow)'),h('textarea',{id:'shift-note',rows:'3',on:{input:e=>{c.note=e.target.value;wr('checklist',c)}}},c.note||'')));
 out.push(h('div',{class:'gp-bar'},
  h('button',{type:'button',class:'gp-btn',on:{click:()=>{state.edit=!state.edit;render()}}},state.edit?'Done editing':'Edit list'),
  h('button',{type:'button',class:'gp-btn',on:{click:()=>{c.done={};wr('checklist',c);render()}}},'Uncheck all'),
  state.edit?h('button',{type:'button',class:'gp-btn danger',on:{click:()=>{if(confirm('Replace the checklist with the starter items from the offer letter?')){const n=checklist();n.items=[];['pm','eve'].forEach(b=>CHECK_DEFAULTS[b].forEach(t=>n.items.push({id:uid(),block:b,text:t})));n.done={};wr('checklist',n);render()}}}},'Reset to starter items'):null));
 return out;
}
/* ---------- Hours ---------- */
function weekStart(s){const d=dparse(s);if(!d)return '';const dow=(d.getDay()+6)%7;d.setDate(d.getDate()-dow);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`}
function viewHours(){
 const all=rows('hours');
 const open=all.find(r=>r.in&&!r.out);
 const weeks={};all.forEach(r=>{const w=weekStart(r.date);if(!w)return;const m=span(r.in,r.out,r.brk);weeks[w]=(weeks[w]||0)+(m||0)});
 const keys=Object.keys(weeks).sort().reverse().slice(0,6);
 const thisWk=weekStart(todayStr());if(!keys.includes(thisWk))keys.unshift(thisWk),weeks[thisWk]=weeks[thisWk]||0;
 const out=[h('h2',{},'Hours'),h('p',{class:'gp-hint'},DEFS.hours.hint),
  h('div',{class:'gp-bar'},
   h('button',{type:'button',class:'gp-btn primary',on:{click:clockToggle}},open?'Clock out now':'Clock in now'),
   h('button',{type:'button',class:'gp-btn',on:{click:()=>openForm('hours',null)}},'+ Add day'),
   h('button',{type:'button',class:'gp-btn',on:{click:()=>exportCsv('hours')}},'Export CSV'))];
 out.push(h('div',{class:'gp-weeks'},keys.map(w=>{const m=weeks[w],ot=m>2400;return h('div',{class:'gp-week '+(ot?'ot':'')},
  h('strong',{},'Week of '+fmtDate(w)),h('span',{},hrs(m)||'0 h'),ot?h('span',{class:'gp-chip bad'},'Overtime: '+hrs(m-2400)+' over 40'):h('span',{class:'gp-chip'},m>2400-300?hrs(2400-m)+' to 40 h':'Under 40 h'))})));
 out.push(...viewList('hours',true));
 return out;
}
function clockToggle(){
 const cur=rows('hours');const o=cur.find(r=>r.in&&!r.out);
 if(o){o.out=nowTime();wr('hours',cur);toast('Clocked out '+fmt12(o.out))}else{cur.push({id:uid(),date:todayStr(),in:nowTime(),out:'',brk:'',notes:''});wr('hours',cur);toast('Clocked in '+fmt12(nowTime()))}
 render();
}
/* ---------- End-of-shift report ---------- */
function shiftReport(){
 const t=todayStr(),c=checklist(),L=[`Shift report: ${fmtLong(t)}`];
 const today=k=>rows(k).filter(r=>r.date===t);
 const hr=today('hours');
 if(hr.length)L.push('Hours: '+hr.map(r=>r.out?`${fmt12(r.in)} – ${fmt12(r.out)} (${hrs(span(r.in,r.out,r.brk))})`:`clocked in at ${fmt12(r.in)}, still on the clock`).join('; '));
 const done=c.items.filter(i=>c.done[i.id]).length;
 L.push(`Checklist: ${done} of ${c.items.length} done`);
 const sec=(title,lines)=>{if(lines.length){L.push('',title+':');lines.forEach(x=>L.push('- '+x))}};
 const tsToday=tsSheets()[t];
 sec('Sites visited (timesheet)',timedSites(tsToday).map(x=>x.site+`: ${x.in||'?'} – ${x.out||'still there'}`));
 const crewT=sheetCrew(tsToday);
 if(crewT.length)L.push('Crew on the timesheet: '+crewT.map(x=>x.name+(x.mins!=null?' ('+hrs(x.mins)+')':'')).join(', '));
 sec('Daily log sheets logged today',logBuildings().filter(b=>(b.entries||[]).some(e=>e.date===t)).map(b=>{const e=b.entries.find(x=>x.date===t);return b.name+(e.all?': all duties completed':'')+(e.initials?' ('+e.initials+')':'')}));
 sec('Deliveries received',today('receiving').map(r=>{const e=num(r.expected),g=num(r.received);const bits=[(r.vendor||'Delivery')+(r.ref?' #'+r.ref:'')];
  if(e!=null||g!=null)bits.push(`expected ${e??'?'}, received ${g??'?'}`+(e!=null&&g!=null&&g<e?` (SHORT ${e-g})`:e!=null&&g!=null&&g>e?` (OVER ${g-e})`:''));
  if((r.notes||'').trim())bits.push(r.notes.trim());const issue=(e!=null&&g!=null&&g!==e)||(r.notes||'').trim();
  if(issue&&!r.notified)bits.push('NOT YET REPORTED TO MANAGER');return bits.join(': ')}));
 sec('Delivered to sites',rows('orders').filter(r=>r.deliveredOn===t).map(r=>(r.site||'Order')+(r.signature?' (signed)':' (no signature yet)')));
 sec('Open supply orders',rows('orders').filter(r=>r.status!=='Delivered').map(r=>`${r.site||'Order'}: ${r.status||'Requested'}`));
 sec('Equipment not ready',rows('equipment').filter(r=>r.status&&r.status!=='Ready').map(r=>`${r.item}: ${r.status}${r.notes?' – '+r.notes:''}`));
 sec('Vehicle checks',today('vehicles').map(r=>[r.vehicle,r.fuel&&'fuel '+r.fuel,r.service&&'SERVICE NEEDED',(r.notes||'').trim()].filter(Boolean).join(', ')));
 sec('Supplies to bring from the warehouse (route)',supplyNeeds().map(s=>s.name+': '+s.needs.map(n=>n.qty+' '+(n.unit?n.unit+' ':'')+n.item).join(', ')));
 sec('Low stock',rows('inventory').filter(low).map(r=>`${r.item}: ${r.onHand}${r.unit?' '+r.unit:''} on hand (reorder at ${r.reorderPoint})`));
 sec('Laundry under par',rows('laundryStock').filter(lowPar).map(r=>`${r.item}: ${r.clean} clean, par ${r.par}`));
 sec('Laundry drop-off / pickup',today('laundryLog').map(r=>`${r.action||'Drop-off'}: ${r.item||''}${num(r.qty)!=null?' x'+r.qty:''}`));
 sec('Fill-in custodial',today('fillin').map(r=>{const m=span(r.start,r.end,0);return `${r.site||'Site'}${m!=null?' ('+hrs(m)+')':''}${r.tasks?': '+r.tasks.replace(/\s*\n\s*/g,'; '):''}`}));
 sec('Office follow-ups still open',rows('office').filter(r=>r.status!=='Done').map(r=>`${r.task} (${r.status||'To do'})`));
 if((c.note||'').trim())L.push('','Notes:',c.note.trim());
 return L.join('\n');
}
function viewReport(){
 const ct=rd('contact',{email:'',phone:''});
 const text=h('textarea',{id:'rep-text',rows:'16','aria-label':'Report text'},shiftReport());
 const subj='Shift report '+fmtDate(todayStr());
 const saveCt=()=>wr('contact',ct);
 const copy=async()=>{try{await navigator.clipboard.writeText(text.value);toast('Copied')}catch{text.select();try{document.execCommand('copy');toast('Copied')}catch{toast('Select the text and copy it')}}};
 return [h('h2',{},'End-of-shift report'),
  h('p',{class:'gp-hint'},'Built from what you logged today. Edit the text if you need to, then copy it or send it to your manager.'),
  h('div',{class:'gp-bar'},
   h('button',{type:'button',class:'gp-btn primary',on:{click:copy}},'Copy'),
   navigator.share?h('button',{type:'button',class:'gp-btn',on:{click:()=>navigator.share({title:subj,text:text.value}).catch(()=>{})}},'Share…'):null,
   h('button',{type:'button',class:'gp-btn',on:{click:()=>{location.href=`mailto:${encodeURIComponent(ct.email||'')}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(text.value)}`}}},'Email'),
   h('button',{type:'button',class:'gp-btn',on:{click:()=>{location.href=`sms:${(ct.phone||'').replace(/[^\d+]/g,'')}?&body=${encodeURIComponent(text.value)}`}}},'Text'),
   h('button',{type:'button',class:'gp-btn',on:{click:()=>{text.value=shiftReport();toast('Refreshed')}}},'Refresh')),
  text,
  h('section',{class:'gp-block'},h('h3',{},'Send to'),h('p',{class:'gp-meta'},'Optional. Fills in the Email and Text buttons. Saved on this device only.'),
   h('div',{class:'gp-field'},h('label',{for:'ct-email'},'Manager email'),h('input',{type:'text',id:'ct-email',inputmode:'email',autocomplete:'off',value:ct.email||'',on:{change:e=>{ct.email=e.target.value.trim();saveCt()}}})),
   h('div',{class:'gp-field'},h('label',{for:'ct-phone'},'Manager phone'),h('input',{type:'text',id:'ct-phone',inputmode:'tel',autocomplete:'off',value:ct.phone||'',on:{change:e=>{ct.phone=e.target.value.trim();saveCt()}}})))];
}
/* ---------- First week & safety ---------- */
const ONBOARD_DEFAULTS=[
 'Ask how you clock in officially (these trackers are your own notes, not the official timesheet)',
 'Ask what work information you may keep on a personal phone; follow that (the role protects confidential info)',
 'Ask how your manager wants updates (text, email, call) and when; add it under End of shift → Send to',
 'Ask who to contact in the evening if the manager is unavailable',
 'Get keys, building access and any alarm codes you are issued',
 'Learn where supplies, equipment and laundry are stored; add them under Setup → Storage locations',
 'Get the list of service sites and contacts; add the sites under Setup',
 'Learn how receiving works: where POs and packing slips are kept and how shortages are reported',
 'Find out what inventory system the team already uses',
 'Get the vendor list (supplies, repairs, laundry); add them under Setup',
 'Learn the laundry schedule: drop-off and pickup days, par levels for microfiber and mop-heads',
 'Learn the equipment repair process and who approves repairs',
 'Learn the company vehicle(s): keys, fuel card, inspection and damage reporting; add them under Setup',
 'Find the Safety Data Sheets (SDS) and the chemicals your team uses',
 'Get your required PPE (gloves, eye protection, safety vest, etc.)',
 'Learn the delivery paperwork: what needs a signature and where it gets filed',
 'Export your first backup (Setup & backup)'
];
function onboard(){
 let o=rd('onboard',null);
 if(!o||!Array.isArray(o.items)){o={items:ONBOARD_DEFAULTS.map(t=>({id:uid(),text:t})),done:{}};wr('onboard',o)}
 return o;
}
const SAFETY=[
 ['Chemicals','Read the label and the Safety Data Sheet before using a product, and dilute only as the label says.','Never mix chemicals. Bleach with ammonia or with acid cleaners gives off toxic gas.','Keep every chemical in a labeled container, including spray bottles you fill.','Wear the PPE the label calls for.'],
 ['Floors & lifting','Put out wet-floor signs before mopping and leave them until the floor is dry.','Lift with your legs and keep the load close; use a cart, dolly or a second person for heavy or awkward loads.'],
 ['Equipment','Check cords, plugs and guards before use.','If something is damaged or unsafe, take it out of service, tag it and tell your manager (log it under Equipment).'],
 ['Vehicles & deliveries','Do a walk-around before driving and log it under Vehicles.','Secure the load so nothing shifts. No phone use while driving.','Report any damage or maintenance concern right away.'],
 ['Incidents','Report injuries, spills and near misses to your manager right away.','Follow each customer site’s own rules.']
];
function viewStart(){
 const o=onboard();const left=o.items.filter(i=>!o.done[i.id]).length;
 return [h('h2',{},'First week & safety'),
  h('p',{class:'gp-hint'},'Things to learn and ask about when you start. This list does not reset daily.'),
  h('p',{class:'gp-progress'},`${o.items.length-left} of ${o.items.length} done`,h('progress',{max:String(o.items.length||1),value:String(o.items.length-left),'aria-label':'First week progress'})),
  h('section',{class:'gp-block'},h('h3',{},'First week'),
   h('ul',{class:'gp-checks'},o.items.map(i=>h('li',{},h('label',{class:'gp-chk'},h('input',{type:'checkbox',checked:!!o.done[i.id],on:{change:e=>{if(e.target.checked)o.done[i.id]=true;else delete o.done[i.id];wr('onboard',o);render()}}}),h('span',{},i.text))))),
   h('div',{class:'gp-add'},h('input',{type:'text',id:'add-onboard','aria-label':'Add a first-week item',placeholder:'Add an item',autocomplete:'off'}),
    h('button',{type:'button',class:'gp-btn',on:{click:()=>{const el=document.getElementById('add-onboard'),v=el.value.trim();if(!v)return;o.items.push({id:uid(),text:v});wr('onboard',o);render()}}},'Add'))),
  h('section',{class:'gp-block'},h('h3',{},'Safety quick reference'),
   h('p',{class:'gp-meta'},'General reminders only. Garten Services training, procedures and each site’s rules come first.'),
   ...SAFETY.map(([t,...xs])=>h('div',{class:'gp-safe'},h('h4',{},t),h('ul',{},xs.map(x=>h('li',{},x))))))];
}
/* ---------- backup reminder ---------- */
function renderBackupNag(){
 const el=document.getElementById('gp-backup');if(!el)return;
 const has=['receiving','inventory','orders','equipment','vehicles','office','fillin','hours','laundryLog'].some(k=>(rd(k,null)||[]).length);
 const full=(()=>{try{return localStorage.getItem('airron.workplanet.lastFullBackup')||''}catch{return ''}})();const own=rd('lastBackup','');const last=[own,full].filter(Boolean).sort().pop()||'';const days=last?(Date.now()-Date.parse(last))/864e5:Infinity;
 if(!has||days<7){el.hidden=true;el.replaceChildren();return}
 el.hidden=false;
 el.replaceChildren(h('span',{},(last?`Last backup was ${Math.floor(days)} days ago.`:'You have not backed up yet.')+' Your entries live only in this browser, so clearing it or losing the phone erases them. '),
  h('a',{class:'gp-btn primary',href:'/ops/manage/#backup'},'Back up everything'));
}
/* ---------- CSV ---------- */
function csvCell(v){let s=v==null?'':String(v);if(/^[=+@]/.test(s)||(/^-/.test(s)&&!/^-?\d+(\.\d+)?$/.test(s)))s="'"+s;return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}
function exportCsv(id){
 const d=DEFS[id];const head=d.fields.map(f=>f.label);const extra=[];
 if(id==='hours')extra.push('Hours');if(id==='fillin')extra.push('Hours');
 const lines=[[...head,...extra].map(csvCell).join(',')];
 rows(id).slice().sort((a,b)=>String(d.sort?d.sort(a):'').localeCompare(String(d.sort?d.sort(b):''))).forEach(r=>{
  const cells=d.fields.map(f=>f.type==='time'?fmt12(r[f.k]):f.type==='bool'?(r[f.k]?'Yes':'No'):f.type==='log'?(r[f.k]||[]).map(x=>`${x.d}: ${x.n}`).join(' | '):r[f.k]);
  if(id==='hours')cells.push(span(r.in,r.out,r.brk)!=null?(Math.round(span(r.in,r.out,r.brk)/60*100)/100):'');
  if(id==='fillin')cells.push(span(r.start,r.end,0)!=null?(Math.round(span(r.start,r.end,0)/60*100)/100):'');
  lines.push(cells.map(csvCell).join(','));
 });
 download(`ops-${id}-${todayStr()}.csv`,'\ufeff'+lines.join('\r\n'),'text/csv;charset=utf-8');
 toast('CSV exported');
}
function download(name,text,type){
 const a=h('a',{href:URL.createObjectURL(new Blob([text],{type})),download:name});document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
/* ---------- Setup & backup ---------- */
function dataKeys(){return ['checklist','receiving','inventory','orders','equipment','laundryStock','laundryLog','vehicles','office','fillin','hours','lists','onboard','contact',...((WPS&&WPS.custom?WPS.custom():[]).filter(c=>c&&c.id).map(c=>'c_'+c.id))]}
function viewSetup(){
 const L=lists();
 const out=[h('h2',{},'Setup & backup'),
  h('p',{class:'gp-hint'},'Lists that feed the dropdown suggestions. Anything marked “Example” is a starter placeholder: delete it and add yours.'),
  h('p',{class:'gp-warn',id:'gp-memwarn',hidden:!memOnly},'This browser is blocking storage, so changes are lost when you leave. Export a backup before closing.')];
 Object.keys(LIST_LABEL).forEach(k=>{
  out.push(h('section',{class:'gp-block'},h('h3',{},LIST_LABEL[k]),
   h('ul',{class:'gp-tags'},L[k].map((v,i)=>h('li',{},h('span',{class:/^Example/.test(v)?'ex':''},v),h('button',{type:'button','aria-label':'Remove '+v,on:{click:()=>{L[k].splice(i,1);wr('lists',L);render()}}},'×')))),
   h('div',{class:'gp-add'},h('input',{type:'text',id:'new-'+k,'aria-label':'Add to '+LIST_LABEL[k],placeholder:'Add yours',autocomplete:'off',on:{keydown:e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('addb-'+k).click()}}}}),
    h('button',{type:'button',id:'addb-'+k,class:'gp-btn',on:{click:()=>{const el=document.getElementById('new-'+k),v=el.value.trim();if(!v)return;if(!L[k].includes(v))L[k].push(v);wr('lists',L);render()}}},'Add'))));
 });
 const ti=teamIndex();
 out.push(h('section',{class:'gp-block'},h('h3',{},'Teams & supply sheets'),
  h('p',{class:'gp-meta'},ti?`${ti.teams.length} team${ti.teams.length===1?'':'s'} set up. Sites from your teams also appear in the site suggestions here.`:'No teams set up yet.'),
  h('p',{},h('a',{class:'gp-btn',href:'/ops/teams/'},'Open Team sheets (timesheet & supply request) →'))));
 out.push(h('section',{class:'gp-block'},h('h3',{},'Backup'),
  h('p',{class:'gp-meta'},'Easiest: one file for every Work Planet tool (timesheets, log sheets, Team Sheets, this assistant and your lists).'),
  h('p',{},h('a',{class:'gp-btn primary',href:'/ops/manage/#backup'},'Back up everything (all tools) →')),
  h('p',{class:'gp-meta'},'Or just these trackers. Import replaces what is here.'),
  h('div',{class:'gp-bar'},
   h('button',{type:'button',class:'gp-btn',on:{click:exportAll}},'Export these trackers (JSON)'),
   h('label',{class:'gp-btn gp-file'},'Import backup…',h('input',{type:'file',accept:'application/json,.json','aria-label':'Import backup file',on:{change:importAll}})),
   h('button',{type:'button',class:'gp-btn danger',on:{click:()=>{if(confirm('Erase ALL tracker data on this device? Export a backup first.')&&confirm('Really erase everything?')){dataKeys().forEach(k=>{try{localStorage.removeItem(NS+k)}catch{}});toast('Erased');render()}}}},'Erase all data'))));
 return out;
}
function exportAll(){
 const data={};dataKeys().forEach(k=>{const v=rd(k,null);if(v!=null)data[k]=v});
 download(`ops-trackers-backup-${todayStr()}.json`,JSON.stringify({app:'airron-workplanet-garten',version:1,exported:new Date().toISOString(),data},null,1),'application/json');
 wr('lastBackup',new Date().toISOString());renderBackupNag();
 toast('Backup exported. Save the file somewhere safe (email it to yourself or put it in cloud storage).');
}
function importAll(e){
 const f=e.target.files[0];if(!f)return;
 const r=new FileReader();
 r.onload=()=>{
  try{
   const j=JSON.parse(r.result);
   if(!j||j.app!=='airron-workplanet-garten'||typeof j.data!=='object')throw new Error('bad');
   if(!confirm('Replace the data on this device with this backup?'))return;
   dataKeys().forEach(k=>{if(k in j.data)wr(k,j.data[k])});
   toast('Backup imported');render();
  }catch{alert('That file is not a backup from this page.')}
  e.target.value='';
 };
 r.readAsText(f);
}
/* ---------- boot ---------- */
app.append(
 h('p',{class:'gp-warn',id:'gp-memwarn',hidden:true},'This browser is blocking storage, so changes are lost when you leave. Export a backup before closing.'),
 h('p',{class:'gp-warn gp-backup',id:'gp-backup',hidden:true}),
 h('p',{class:'gp-links'},h('a',{class:'gp-btn',href:'/ops/teams/'},'Team timesheet & supply sheets →')),
 h('div',{id:'gp-tabs',class:'gp-tabs',role:'tablist','aria-label':'Trackers'}),
 h('div',{id:'panel',class:'gp-panel',role:'tabpanel'}));
const hash=location.hash.slice(1);
if(TABS.some(t=>t[0]===hash))state.tab=hash;
function safeRender(){
 if(document.querySelector('dialog[open]'))return;
 const ae=document.activeElement;
 if(ae&&app.contains(ae)&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
 syncCustomDefs();render();
}
render();
if(WPS&&WPS.onChange)WPS.onChange(safeRender);
window.addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(TABS.some(x=>x[0]===t)&&t!==state.tab){state.tab=t;render()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)safeRender()});
})();
