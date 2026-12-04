(() => {
'use strict';
const NS='airron.workplanet.teams.v1.';
let storageOK=true;
const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch{storageOK=false;return d}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));if(window.WPStore&&window.WPStore.noteChange)window.WPStore.noteChange(k);return true}catch{storageOK=false;return false}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
/* Teams, sites and members live in one index; the supply item library is shared by all teams. */
let cfg=rd(NS+'index',null);
{const want=new URLSearchParams(location.search).get('team');if(want){try{history.replaceState(null,'',location.pathname+location.hash)}catch{}}const ix=rd(NS+'index',null);if(want&&ix&&Array.isArray(ix.teams)&&ix.teams.some(t=>t.id===want)&&ix.active!==want){ix.active=want;wr(NS+'index',ix);cfg=ix}}
if(!cfg||!Array.isArray(cfg.teams)||!cfg.teams.length){cfg={teams:[{id:'t'+uid(),name:'Team 1',label:'',members:[],sites:[]}],active:''};wr(NS+'index',cfg)}
let library=rd(NS+'library',null);
if(!Array.isArray(library)){library=(window.TEAM_SUPPLY_CATALOG||[]).map(x=>({item:x.item,unit:x.unit,cat:x.cat}));wr(NS+'library',library)}
const teamById=id=>cfg.teams.find(t=>t.id===id);
const team=teamById(cfg.active)||cfg.teams[0];
if(cfg.active!==team.id){cfg.active=team.id;wr(NS+'index',cfg)}
const storageKey=NS+team.id+'.sheet',archiveKey=NS+team.id+'.archive',draftsKey=NS+team.id+'.drafts',slotsKey=NS+team.id+'.slots';
const app=document.getElementById('tracker-app'),status=document.getElementById('save-status');
const buildings=(team.sites||[]).map(x=>x.name);
const tz='America/Los_Angeles';
let active='timesheet',saved={},archive={},drafts={},currentDay='';
saved=rd(storageKey,{});if(!saved||typeof saved!=='object'||Array.isArray(saved))saved={};
archive=rd(archiveKey,{});if(!archive||typeof archive!=='object'||Array.isArray(archive))archive={};
drafts=rd(draftsKey,{});if(!drafts||typeof drafts!=='object'||Array.isArray(drafts))drafts={};
/* The supply site list and item list depend on which team a sheet slot belongs to. */
let slotTeam=team;
function invItems(siteName){
 const st=(slotTeam.sites||[]).find(x=>x.name===siteName);
 if(!st)return [];
 const only=Array.isArray(st.items)?new Set(st.items):null;
 return library.filter(x=>!only||only.has(x.item));
}
const makeOption=(value,text)=>new Option(text,value);
const siteInput=document.getElementById('supply-site'),site=document.createElement('select');
site.id='supply-site';site.setAttribute('aria-label','Supply request site');
function fillSiteOptions(){const keep=site.value;site.replaceChildren(makeOption('','Choose site…'));(slotTeam.sites||[]).forEach(x=>site.add(makeOption(x.name,x.name)));site.add(makeOption('__other','Other / type site…'));if([...site.options].some(o=>o.value===keep))site.value=keep}
fillSiteOptions();
const siteWrap=document.createElement('span');siteWrap.className='site-field';
siteInput.replaceWith(siteWrap);siteWrap.append(site);
const siteOther=document.createElement('input');siteOther.id='supply-site-other';siteOther.setAttribute('aria-label','Other site name');siteOther.placeholder='Type site';siteOther.hidden=true;siteWrap.append(siteOther);
const sitePrint=document.createElement('span');sitePrint.className='site-print';siteWrap.append(sitePrint);
const supplyRows=[];
for(let i=0;i<18;i++){
 const free=document.getElementById(`supply-${i}`),row=document.createElement('div');row.className='supply-row';
 free.replaceWith(row);free.classList.remove('ruled');free.placeholder='Type item and unit';free.hidden=true;
 const choice=document.createElement('select');choice.id=`supply-choice-${i}`;choice.setAttribute('aria-label',`Supply needed line ${i+1}`);
 const slot=document.createElement('span');slot.className='item-slot';slot.append(choice,free);
 const qty=document.createElement('input');qty.id=`supply-qty-${i}`;qty.className='supply-qty';qty.placeholder='Qty';qty.setAttribute('aria-label',`Quantity for supply line ${i+1}`);qty.inputMode='decimal';qty.maxLength=12;
 const print=document.createElement('span');print.className='supply-print';row.append(slot,qty,print);
 supplyRows.push({row,choice,free,qty,print});
}
const list=document.createElement('datalist');list.id='building-options';buildings.forEach(b=>list.append(makeOption(b,b)));app.append(list);
for(let i=0;i<9;i++)document.getElementById(`site-${i}`).setAttribute('list',list.id);
const fields=[...app.querySelectorAll('.paper input,.paper select')];
const timesheetFields=[...document.getElementById('timesheet').querySelectorAll('input,select')].filter(el=>el.id);
const MONTHS={january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12,jan:1,feb:2,mar:3,apr:4,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12};
function todayYmd(){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const get=t=>parts.find(p=>p.type===t).value;
 return `${get('year')}-${get('month')}-${get('day')}`;
}
function formatLong(ymd){
 const [y,m,d]=ymd.split('-').map(Number);
 if(!y||!m||!d)return ymd;
 return new Date(Date.UTC(y,m-1,d,12)).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'long',month:'long',day:'numeric',year:'numeric'});
}
function validYmd(y,m,d){
 if(y<100)y+=2000;
 if(!y||m<1||m>12||d<1||d>31)return null;
 const dt=new Date(Date.UTC(y,m-1,d));
 if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d)return null;
 return `${String(y).padStart(4,'0')}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}
function parseDate(raw){
 const s=String(raw||'').trim();
 if(!s)return null;
 let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
 if(m)return validYmd(+m[1],+m[2],+m[3]);
 m=s.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})$/);
 if(m)return validYmd(+m[3],+m[1],+m[2]);
 m=s.match(/^(?:[A-Za-z]+,?\s+)?([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
 if(m){const month=MONTHS[m[1].toLowerCase()];if(month)return validYmd(+m[3],month,+m[2])}
 return null;
}
function persist(key,value){try{localStorage.setItem(key,JSON.stringify(value));if(window.WPStore&&window.WPStore.noteChange)window.WPStore.noteChange(key);return true}catch{storageOK=false;return false}}
function timesheetSnapshot(){return Object.fromEntries(timesheetFields.map(el=>[el.id,el.value]))}
function timesheetHasContent(data){return Object.entries(data||{}).some(([k,v])=>k!=='sheet-date'&&!(k==='team'&&v===team.label)&&String(v||'').trim())}
function fillTeamLabel(){const t=document.getElementById('team');if(t&&!t.value.trim()&&team.label)t.value=team.label}
function applyTimesheet(data){
 timesheetFields.forEach(el=>{el.value=data&&typeof data[el.id]==='string'?data[el.id]:''});
 fillTeamLabel();
}
function clearTimesheetFields(){timesheetFields.forEach(el=>{el.value=''});fillTeamLabel()}
function filingDate(){return parseDate(document.getElementById('sheet-date').value)||todayYmd()}
function populateChoices(preserve){
 const items=invItems(site.value);
 supplyRows.forEach(({choice,free})=>{
  const previous=choice.value,previousLabel=choice.selectedOptions[0]?.textContent||previous;
  choice.replaceChildren(makeOption('','Select item…'));
  const groups=new Map();
  items.forEach(({item,unit,cat})=>{const g=cat||'Other';if(!groups.has(g)){const og=document.createElement('optgroup');og.label=g;groups.set(g,og)}groups.get(g).append(makeOption(item,`${item} (${unit})`))});
  groups.forEach(og=>choice.append(og));
  choice.add(makeOption('__other','Other / type item…'));
  if(preserve&&previous){
   if(previous==='__other'||items.some(x=>x.item===previous))choice.value=previous;
   else{free.value=previousLabel;choice.value='__other'}
  }
 });
}
populateChoices(false);
timesheetFields.forEach(el=>{if(typeof saved[el.id]==='string')el.value=saved[el.id]});
const today=todayYmd();
const workingDate=parseDate(document.getElementById('sheet-date').value);
if(workingDate&&workingDate!==today){
 const snap=timesheetSnapshot();
 if(timesheetHasContent(snap)){
  drafts[workingDate]=snap;
  persist(draftsKey,drafts);
  // Rescue an unfiled previous day so starting today does not drop it.
  if(!archive[workingDate]){archive[workingDate]=snap;persist(archiveKey,archive)}
 }
 if(archive[today])applyTimesheet(archive[today]);
 else if(drafts[today])applyTimesheet(drafts[today]);
 else{clearTimesheetFields();document.getElementById('sheet-date').value=formatLong(today)}
}else if(!workingDate){
 if(archive[today])applyTimesheet(archive[today]);
 else document.getElementById('sheet-date').value=formatLong(today);
}
currentDay=parseDate(document.getElementById('sheet-date').value)||today;
function renderLines(){
 siteOther.hidden=site.value!=='__other';
 sitePrint.textContent=site.value==='__other'?siteOther.value:site.value;
  supplyRows.forEach(({row,choice,free,qty,print})=>{
  const other=choice.value==='__other';free.hidden=!other;row.classList.toggle('custom-item',other);
  const entry=invItems(site.value).find(x=>x.item===choice.value);
  const item=other?free.value:(entry?`${entry.item} (${entry.unit})`:'');
  print.textContent=[item,qty.value?`Qty: ${qty.value}`:''].filter(Boolean).join(' — ');
 });
}
const supplyEl=document.getElementById('supply');
const supplyFields=fields.filter(el=>supplyEl.contains(el));
function supplySnap(){const o=Object.fromEntries(supplyFields.map(el=>[el.id,el.value]));o._team=slotTeam.id;return o}
function snapshot(){return Object.fromEntries(timesheetFields.map(el=>[el.id,el.value]))}
let slots=[{},{},{},{}],activeSlot=0;
{const st=rd(slotsKey,null);
 if(st&&Array.isArray(st.slots)){slots=[0,1,2,3].map(i=>st.slots[i]&&typeof st.slots[i]==='object'?st.slots[i]:{});activeSlot=Math.min(3,Math.max(0,+st.active||0))}
 else if(saved&&typeof saved==='object'&&Object.keys(saved).some(k=>/^supply-/.test(k)))slots[0]=Object.fromEntries(Object.entries(saved).filter(([k])=>/^(supply-|staff-|filled-)/.test(k)))}
function applySupply(d){
 d=d||{};
 slotTeam=teamById(d._team)||team;
 fillSiteOptions();
 let st=typeof d['supply-site']==='string'?d['supply-site']:'';
 const other=typeof d['supply-site-other']==='string'?d['supply-site-other']:'';
 site.value=st;
 if(st&&site.value!==st){site.value='__other';siteOther.value=st}
 populateChoices(false);
 supplyFields.forEach(el=>{
  if(el===site)return;
  if(el===siteOther&&site.value==='__other'&&st&&siteOther.value===st)return;
  const v=d[el.id];el.value=typeof v==='string'?v:'';
 });
 if(site.value==='__other'&&!siteOther.value&&other)siteOther.value=other;
 supplyRows.forEach(({choice,free})=>{
  if(!choice.value&&free.value)choice.value='__other';
  if(!choice.value&&d[choice.id]){free.value=d[choice.id];choice.value='__other'}
 });
 const dt=document.getElementById('supply-date');
 if(dt&&!String(dt.value||'').trim())dt.value=formatLong(todayYmd());
 const tm=document.getElementById('supply-team');
 if(tm&&!tm.value.trim()&&slotTeam.label)tm.value=slotTeam.label;
 renderLines();
}

/* Every change is filed under the sheet's date (no Save button). */
function worthFiling(d){return Object.entries(d||{}).some(([k,v])=>!/^(sheet-date|team|site-\d+)$/.test(k)&&String(v||'').trim())}
function autoFile(){
 const ymd=parseDate(document.getElementById('sheet-date').value);if(!ymd)return;
 const data=timesheetSnapshot();
 if(!archive[ymd]&&!worthFiling(data))return;
 if(JSON.stringify(archive[ymd])===JSON.stringify(data))return;
 const isNew=!archive[ymd];
 archive[ymd]=data;drafts[ymd]=data;currentDay=ymd;
 try{localStorage.setItem(archiveKey,JSON.stringify(archive));localStorage.setItem(draftsKey,JSON.stringify(drafts))}catch{storageOK=false}
 if(isNew)setTimeout(refreshDayList,0);
}
function save(message){
 try{
  const data=snapshot();
  localStorage.setItem(storageKey,JSON.stringify(data));
  autoFile();
  if(window.WPStore&&window.WPStore.noteChange)window.WPStore.noteChange(storageKey);
  slots[activeSlot]=supplySnap();
  localStorage.setItem(slotsKey,JSON.stringify({slots,active:activeSlot}));
  status.textContent=message||'Saved.';
 }catch{storageOK=false;status.textContent='Saving is unavailable in this browser. Print a copy before leaving.'}
}
if(!storageOK)status.textContent='Saving is unavailable in this browser. Print a copy before leaving.';
function refreshDayList(){
 const sel=document.getElementById('filed-days');
 if(!sel)return;
 const todayKey=todayYmd();
 const current=parseDate(document.getElementById('sheet-date').value)||currentDay||todayKey;
 const days=Object.keys(archive).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).sort().reverse();
 sel.replaceChildren();
 sel.add(makeOption(todayKey,`${formatLong(todayKey)}${archive[todayKey]?' (today, filed)':' (today)'}`));
 days.forEach(ymd=>{if(ymd!==todayKey)sel.add(makeOption(ymd,formatLong(ymd)))});
 if(![...sel.options].some(o=>o.value===current))sel.add(makeOption(current,`${formatLong(current)} (open)`),sel.options[1]||null);
 sel.value=current;
}
function openFiledDay(ymd,stash=true){
 if(!ymd)return;
 if(stash){
  const from=parseDate(document.getElementById('sheet-date').value)||currentDay;
  const snap=timesheetSnapshot();
  if(from&&(timesheetHasContent(snap)||parseDate(snap['sheet-date']))){drafts[from]=snap;persist(draftsKey,drafts)}
 }
 currentDay=ymd;
 if(archive[ymd])applyTimesheet(archive[ymd]);
 else if(drafts[ymd])applyTimesheet(drafts[ymd]);
 else{clearTimesheetFields();document.getElementById('sheet-date').value=formatLong(ymd)}
 if(!document.getElementById('sheet-date').value)document.getElementById('sheet-date').value=formatLong(ymd);
 save();
 refreshDayList();
}
function fileSheet(){
 const ymd=filingDate();
 const dateEl=document.getElementById('sheet-date');
 if(!parseDate(dateEl.value))dateEl.value=formatLong(ymd);
 const data=timesheetSnapshot();
 archive[ymd]=data;
 drafts[ymd]=data;
 currentDay=ymd;
 if(!persist(archiveKey,archive)||!persist(draftsKey,drafts)){
  status.textContent='Saving is unavailable in this browser. Print a copy before leaving.';
  return;
 }
  save(`Filed for ${formatLong(ymd)}.`);
 refreshDayList();
}
const tabs=[...document.querySelectorAll('[data-sheet]')];
const pageStyle=document.createElement('style');document.head.append(pageStyle);
function syncCopy(){
 document.querySelectorAll('.print-copy').forEach(c=>c.remove());
 if(!document.body.classList.contains('two-copies'))return;
 const original=document.getElementById('supply'),layout=document.querySelector('.supply-layout');
 const focus=document.activeElement,hadSel=focus&&focus.setSelectionRange&&focus.tagName==='INPUT';
 let a=0,b=0;if(hadSel){try{a=focus.selectionStart;b=focus.selectionEnd}catch{}}
 const keep=supplySnap();slots[activeSlot]=keep;
 const copies=[];
 for(let n=0;n<4;n++){
  if(n===activeSlot){original.style.order=String(n);continue}
  applySupply(slots[n]);
  const copy=original.cloneNode(true);copy.removeAttribute('id');copy.classList.add('print-copy');copy.setAttribute('aria-hidden','true');copy.style.order=String(n);
  const originals=original.querySelectorAll('input,select');
  copy.querySelectorAll('input,select').forEach((el,i)=>{el.value=originals[i].value;el.removeAttribute('id');el.tabIndex=-1;if(el.tagName==='INPUT')el.readOnly=true;else el.disabled=true});
  copies.push(copy);
 }
 applySupply(keep);
 if(hadSel&&document.activeElement===focus){try{focus.setSelectionRange(a,b)}catch{}}
 copies.forEach(c=>layout.append(c));
}
let copyTimer=0;
function scheduleCopy(){clearTimeout(copyTimer);copyTimer=setTimeout(syncCopy,140)}
function applyPrintSize(){renderLines();const two=active==='supply'&&document.getElementById('two-up').checked;document.body.classList.toggle('two-copies',two);pageStyle.textContent=two?'@page{size:letter portrait;margin:.35in}':'@page{size:Letter portrait;margin:0}';syncCopy()}
fields.forEach(el=>{
 const changed=()=>{if(el===site)populateChoices(true);renderLines();save();scheduleCopy();refreshSlotTabs();if(el.id==='sheet-date')refreshDayList()};
 el.addEventListener('input',changed);
 // Some browsers dispatch only change for native select pickers.
 if(el.tagName==='SELECT')el.addEventListener('change',changed);
});
function select(sheet){active=sheet;tabs.forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.sheet===sheet));b.tabIndex=b.dataset.sheet===sheet?0:-1});document.getElementById('timesheet-panel').hidden=sheet!=='timesheet';document.getElementById('supply-panel').hidden=sheet!=='supply';document.querySelector('.two-up').hidden=sheet!=='supply';document.querySelector('.slot-bar').hidden=sheet!=='supply';applyPrintSize()}
tabs.forEach((b,i)=>{b.onclick=()=>select(b.dataset.sheet);b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?1:1-i;tabs[next].focus();select(tabs[next].dataset.sheet)}}});
document.getElementById('two-up').onchange=applyPrintSize;
document.getElementById('print').onclick=()=>{document.activeElement?.blur();applyPrintSize();window.print()};
document.getElementById('zoom').onclick=()=>{const zoomed=document.body.classList.toggle('paper-enlarged');const button=document.getElementById('zoom');button.setAttribute('aria-pressed',String(zoomed));button.textContent=zoomed?'Fit paper':'Enlarge paper'};
window.addEventListener('beforeprint',applyPrintSize);
document.getElementById('filed-days').addEventListener('change',e=>{const ymd=e.target.value||todayYmd();openFiledDay(ymd)});
document.getElementById('clear').onclick=()=>{if(confirm(`Clear this ${active==='timesheet'?'timesheet':`supply request (sheet ${activeSlot+1} of 4)`} on this device? This cannot be undone.`)){
  if(active==='timesheet'){
   const ymd=parseDate(document.getElementById('sheet-date').value)||currentDay||todayYmd();
   clearTimesheetFields();
   document.getElementById('sheet-date').value=formatLong(ymd);
   delete drafts[ymd];
   persist(draftsKey,drafts);
   const kept=archive[ymd]?`Timesheet cleared. The filed copy for ${formatLong(ymd)} is unchanged until you Save.`:'Timesheet cleared.';
   save(kept);
  }else{
   applySupply({_team:slotTeam.id});
   save();
   syncCopy();refreshSlotTabs();
  }
}};
/* ---- Teams: picker, 4-up sheet slots, hand-off to the Garten trackers (added for the multi-team template) ---- */
const teamPicker=document.getElementById('team-picker'),slotTeamSel=document.getElementById('slot-team');
function fillTeamSelect(sel,val){sel.replaceChildren();cfg.teams.forEach(t=>sel.add(makeOption(t.id,t.name||'Team')));sel.value=val}
fillTeamSelect(teamPicker,team.id);fillTeamSelect(slotTeamSel,slotTeam.id);
teamPicker.addEventListener('change',()=>{save();cfg.active=teamPicker.value;wr(NS+'index',cfg);location.reload()});
document.getElementById('team-add').onclick=()=>{
 const name=(prompt('Name for the new team (only shown in the team picker):')||'').trim();
 if(!name)return;
 save();
 const t={id:'t'+uid(),name,label:'',members:[],sites:[]};
 cfg.teams.push(t);cfg.active=t.id;wr(NS+'index',cfg);location.reload();
};
/* Member names offered on the NAME / signature lines. */
{const dl=document.createElement('datalist');dl.id='member-options';
 (team.members||[]).forEach(m=>dl.append(makeOption(m,m)));app.append(dl);
 document.querySelectorAll('[id^="name-"],#staff-signature,#filled-by').forEach(el=>el.setAttribute('list',dl.id));}
/* 4 independent sheets for the 4-up page. */
const slotTabs=[...document.querySelectorAll('[data-slot]')],copyTarget=document.getElementById('slot-copy-target');
function slotSite(i){const d=i===activeSlot?supplySnap():(slots[i]||{});return d['supply-site']==='__other'?(d['supply-site-other']||''):(d['supply-site']||'')}
function refreshSlotTabs(){
 slotTabs.forEach((b,i)=>{const st=slotSite(i);b.textContent='Sheet '+(i+1)+(st?' · '+(st.length>14?st.slice(0,13)+'…':st):'');b.setAttribute('aria-selected',String(i===activeSlot));b.tabIndex=i===activeSlot?0:-1});
 slotTeamSel.value=slotTeam.id;
 const keep=copyTarget.value;copyTarget.replaceChildren(makeOption('all','all other sheets'));
 [0,1,2,3].filter(i=>i!==activeSlot).forEach(i=>copyTarget.add(makeOption(String(i),'sheet '+(i+1))));
 if([...copyTarget.options].some(o=>o.value===keep))copyTarget.value=keep;
}
function switchSlot(n){
 if(n===activeSlot)return;
 slots[activeSlot]=supplySnap();activeSlot=n;
 applySupply(slots[n]);save();syncCopy();refreshSlotTabs();
}
slotTabs.forEach((b,i)=>{b.onclick=()=>switchSlot(i);b.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:3))%4;switchSlot(n);slotTabs[n].focus()}}});
slotTeamSel.addEventListener('change',()=>{
 const t=teamById(slotTeamSel.value);if(!t)return;
 const d=supplySnap(),old=slotTeam;
 d._team=t.id;
 if(!d['supply-team'].trim()||d['supply-team']===old.label)d['supply-team']=t.label||'';
 slots[activeSlot]=d;applySupply(d);save();syncCopy();refreshSlotTabs();
});
document.getElementById('slot-copy').onclick=()=>{
 const src=supplySnap(),all=copyTarget.value==='all';
 const targets=all?[0,1,2,3].filter(i=>i!==activeSlot):[+copyTarget.value];
 if(!confirm(`Copy sheet ${activeSlot+1} onto ${all?'the other 3 sheets':'sheet '+(targets[0]+1)}? Whatever is on ${all?'them':'it'} now will be replaced.`))return;
 targets.forEach(i=>{slots[i]=Object.assign({},src)});
 save(`Sheet ${activeSlot+1} copied to ${all?'the other 3 sheets':'sheet '+(targets[0]+1)}.`);syncCopy();refreshSlotTabs();
};
/* Hand-off: supply sheets feed the Garten Supply orders and Inventory trackers (same browser storage). */
const GK='airron.workplanet.garten.v1.';
function slotLines(d){
 const out=[];
 for(let i=0;i<18;i++){
  const ch=d['supply-choice-'+i]||'',free=(d['supply-'+i]||'').trim(),qty=(d['supply-qty-'+i]||'').trim();
  const name=ch==='__other'||(!ch&&free)?free:ch;
  if(!name)continue;
  const lib=library.find(x=>x.item===name);
  out.push({item:name,unit:lib?lib.unit:'',cat:lib?lib.cat:'',qty});
 }
 return out;
}
function slotData(i){return i===activeSlot?supplySnap():(slots[i]||{})}
function sendOrders(indices){
 const rows=rd(GK+'orders',[]),list=Array.isArray(rows)?rows:[];
 let added=0,updated=0;
 indices.forEach(i=>{
  const d=slotData(i),lines=slotLines(d);
  if(!lines.length)return;
  const t=teamById(d._team)||team;
  const ymd=parseDate(d['supply-date'])||todayYmd();
  const siteName=d['supply-site']==='__other'?(d['supply-site-other']||''):(d['supply-site']||'');
  const items=lines.map(l=>`${l.qty?l.qty+' × ':''}${l.item}${l.unit?' ('+l.unit+')':''}`).join('\n');
  const src=`${team.id}|${i}|${ymd}`;
  const ex=list.find(r=>r.src===src);
  if(ex){ex.items=items;ex.site=siteName;ex.team=t.name;updated++}
  else{list.push({id:uid(),date:ymd,site:siteName,team:t.name,items,status:'Requested',signature:false,notes:'From Team sheets',src});added++}
 });
 if(!added&&!updated){status.textContent='Nothing to send yet: pick items on the sheet first.';return}
 if(!wr(GK+'orders',list)){status.textContent='Saving is unavailable in this browser.';return}
 status.textContent=`Supply orders: ${added} added, ${updated} updated. Open Management Assistant > Orders to manage them.`;
}
function sendInventory(indices){
 const inv=rd(GK+'inventory',[]),list=Array.isArray(inv)?inv:[];
 const have=new Set(list.map(r=>String(r.item||'').toLowerCase()));
 let added=0;
 indices.forEach(i=>slotLines(slotData(i)).forEach(l=>{
  if(have.has(l.item.toLowerCase()))return;
  have.add(l.item.toLowerCase());
  list.push({id:uid(),item:l.item,category:l.cat,location:'',unit:l.unit,onHand:'',reorderPoint:'',received:'',fifo:'',src:'team-sheets'});added++;
 }));
 if(!wr(GK+'inventory',list)){status.textContent='Saving is unavailable in this browser.';return}
 status.textContent=added?`Inventory: ${added} new item${added>1?'s':''} added (set on-hand and reorder point in Management Assistant > Inventory).`:'Those items are already in Inventory.';
}
document.getElementById('to-orders').onclick=()=>sendOrders([activeSlot]);
document.getElementById('to-orders-all').onclick=()=>sendOrders([0,1,2,3]);
document.getElementById('to-inventory').onclick=()=>sendInventory([0,1,2,3]);
window.addEventListener('storage',e=>{if(e.key===NS+'index'||e.key===NS+'library')location.reload()});

applySupply(slots[activeSlot]);
fillTeamLabel();
refreshSlotTabs();
refreshDayList();
save(status.textContent);syncCopy();
})();
