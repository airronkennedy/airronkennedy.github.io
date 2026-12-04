/* Team 9 boss view. Read-only: asks the sharing service for the latest snapshot every 60 seconds.
   The service checks the password; nothing here can change any data. All text is inserted with textContent. */
(() => {
'use strict';
const ENDPOINT='https://agdjsmtluawwmrkqazfl.supabase.co/functions/v1/team9-snapshot';
const PW_KEY='t9v-pw';
const TZ='America/Los_Angeles';
const $=id=>document.getElementById(id);
let pw='',timer=null,loading=false,lastGood=null;
try{pw=sessionStorage.getItem(PW_KEY)||''}catch{}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
const ptStamp=iso=>{try{return new Date(iso).toLocaleString('en-US',{timeZone:TZ,weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',hour12:true})+' PT'}catch{return ''}};
const shortDate=ymd=>{const [y,m,d]=String(ymd).split('-').map(Number);return new Date(y,m-1,d,12).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})};
const fmtH=h=>h==null?'':(Math.round(h*100)/100).toString()+' h';

async function call(action,password){
 const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),15000);
 try{
  const r=await fetch(ENDPOINT,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,password}),signal:ctl.signal,cache:'no-store'});
  let j={};try{j=await r.json()}catch{}
  return {status:r.status,body:j};
 }finally{clearTimeout(to)}
}
function show(loggedIn){$('login').hidden=loggedIn;$('app').hidden=!loggedIn}
function lockOut(msg){
 pw='';try{sessionStorage.removeItem(PW_KEY)}catch{}
 clearInterval(timer);timer=null;lastGood=null;
 $('content').replaceChildren();$('sheets').replaceChildren();$('updated').textContent='';$('note').hidden=true;
 show(false);$('login-err').textContent=msg||'';$('pw').value='';
}
function card(title,cls){const c=el('section','t9v-card'+(cls?' '+cls:''));if(title)c.append(el('h2','',title));return c}

function timesheetBlock(hc,list,total,emptyText){
 if(list&&list.length){
  list.forEach(t=>{
   hc.append(el('h3','',shortDate(t.date)));
   if(t.sites&&t.sites.length){
    const tb=el('table','t9v-table');
    const hr=el('tr');['Site','In','Out'].forEach(x=>hr.append(el('th','',x)));tb.append(hr);
    t.sites.forEach(s=>{const r=el('tr');r.append(el('td','',s.site),el('td','',s.in),el('td','',s.out));tb.append(r)});
    hc.append(tb);
   }
   if(t.crew&&t.crew.length){
    const tb=el('table','t9v-table');
    const hr=el('tr');[['Crew',''],['Start',''],['Finish',''],['Hours','n']].forEach(([x,c])=>hr.append(el('th',c,x)));tb.append(hr);
    t.crew.forEach(c=>{const r=el('tr');r.append(el('td','',c.name),el('td','',c.start),el('td','',c.finish),el('td','n',fmtH(c.hours)));tb.append(r)});
    hc.append(tb);
    hc.append(el('p','t9v-muted','Crew total: '+fmtH(t.totalCrewHours)));
   }
  });
  hc.append(el('p','t9v-total','Total crew hours shown: '+fmtH(total)));
 }else hc.append(el('p','t9v-muted',emptyText||'No timesheets yet.'));
}
function supplyBlock(su,sp){
 su.append(el('p','t9v-muted',[sp.sheet?'Sheet '+sp.sheet:'',sp.site?'Site: '+sp.site:'',sp.date?'Date: '+sp.date:''].filter(Boolean).join(' · ')));
 const ul=el('ul','t9v-list');sp.items.forEach(i=>{const li=el('li');li.append(el('span','',i.item),el('span','t9v-name',i.qty?'× '+i.qty:''));ul.append(li)});su.append(ul);
}
function renderSheets(snap){
 const out=[];
 const list=snap.teamSheets||[];
 if(!list.length){const c=card('Team Sheets');c.append(el('p','t9v-muted','No Team Sheets shared yet.'));return [c]}
 list.forEach(t=>{
  const c=card('Team Sheets · '+t.name+(t.label&&t.label!==t.name?' ('+t.label+')':''));
  if(t.sites&&t.sites.length){c.append(el('h3','','Sites'));c.append(el('p','t9v-muted',t.sites.join(' · ')))}
  if(t.members&&t.members.length){c.append(el('h3','','Crew'));c.append(el('p','t9v-muted',t.members.join(' · ')))}
  c.append(el('h3','','Timesheet hours · last 7 days'));
  timesheetBlock(c,t.timesheets,t.weekTotal,'No timesheets yet.');
  c.append(el('h3','','Supply sheets'));
  if(t.supplySheets&&t.supplySheets.length)t.supplySheets.forEach(sp=>{const b=el('div','t9v-sup');supplyBlock(b,sp);c.append(b)});
  else c.append(el('p','t9v-muted','No open supply sheets.'));
  out.push(c);
 });
 return out;
}
function render(snap,updatedAt){
 const out=[];
 /* status */
 const st=card('', 'is-green');
 st.append(el('p','t9v-muted',snap.dateLabel||''));
 const now=el('p','t9v-now',snap.status&&snap.status.building?snap.status.building:'No site recorded yet');
 if(snap.status&&snap.status.state){now.append(el('span','t9v-chip'+(snap.status.state==='On site now'?' live':''),snap.status.state))}
 st.append(now);
 if(snap.holiday)st.append(el('p','t9v-sub','Holiday: '+snap.holiday+' (not a regular visit day)'));
 out.push(st);
 /* route */
 const rc=card('Today’s route'+(snap.route&&snap.route.length?' · '+snap.route.length+' building'+(snap.route.length===1?'':'s'):''));
 if(snap.route&&snap.route.length){
  const ul=el('ul','t9v-list');
  snap.route.forEach(r=>{const li=el('li');li.append(el('span','t9v-name',r.name));
   li.append(el('span','t9v-chip'+(r.logged?' live':(r.inProgress?'':' warn'))+'',r.logged?'Logged':(r.inProgress?'On site':'Not logged yet')));ul.append(li)});
  rc.append(ul);
 }else rc.append(el('p','t9v-muted',snap.holiday?'No regular route today.':'Nothing scheduled today.'));
 if(snap.tomorrow&&snap.tomorrow.length){rc.append(el('h3','','Tomorrow'));rc.append(el('p','t9v-muted',snap.tomorrow.join(' · ')))}
 out.push(rc);
 /* schedule */
 const sc=card('Weekly schedule');
 if(snap.schedule&&snap.schedule.length){const dl=el('dl','t9v-sched');snap.schedule.forEach(d=>{dl.append(el('dt','',d.day),el('dd','',d.buildings.join(' · ')))});sc.append(dl)}
 else sc.append(el('p','t9v-muted','No schedule yet.'));
 out.push(sc);
 /* visits */
 const vc=card('Recent visits');
 const onSched=new Set((snap.buildings||[]).filter(b=>(b.days||[]).length).map(b=>b.name));
 const names=Object.keys(snap.visits||{}).filter(n=>onSched.has(n)||((snap.visits[n].recent||[]).length));
 if(names.length){
  names.forEach(n=>{
   const v=snap.visits[n],d=el('details','t9v-b'),sum=el('summary');
   const done=(v.recent||[]).find(x=>x.done);
   sum.append(el('span','',n),el('span','t9v-muted',(v.last30||0)+' in 30 days'+(done?' · last '+shortDate(done.date):'')));
   d.append(sum);
   if(!(v.recent||[]).length)d.append(el('p','t9v-muted','No visits logged yet.'));
   (v.recent||[]).forEach(x=>{
    const row=el('div','t9v-visit'+(x.holiday?' blank':''));
    row.append(el('b','',shortDate(x.date)+(x.holiday?' · '+x.holiday+' (no visit)':'')+(x.initials?' · '+x.initials:'')));
    if(x.remarks)row.append(el('span','',x.remarks));
    d.append(row);
   });
   vc.append(d);
  });
 }else vc.append(el('p','t9v-muted','No buildings yet.'));
 out.push(vc);
 /* hours */
 const hc=card('Timesheet hours · last 7 days');
 timesheetBlock(hc,snap.timesheets,snap.weekTotal,'No timesheets yet.');
 out.push(hc);
 /* supply */
 const su=card('Supply request');
 if(snap.supply&&snap.supply.items&&snap.supply.items.length)supplyBlock(su,snap.supply);
 else su.append(el('p','t9v-muted','No open supply request.'));
 out.push(su);
 /* supplies to bring from the warehouse */
 const sp2=card('Supplies to bring today');
 const sps=snap.supplies||{route:[],buildings:[]};
 if(sps.route&&sps.route.length){sps.route.forEach(s=>{sp2.append(el('h3','',s.name));const ul=el('ul','t9v-list');s.bring.forEach(i=>{const li=el('li');li.append(el('span','',i.item),el('span','t9v-name','\u00d7 '+i.bring+(i.unit?' '+i.unit:'')));ul.append(li)});sp2.append(ul)})}
 else sp2.append(el('p','t9v-muted','Nothing to bring for today\u2019s route.'));
 const withPar=(sps.buildings||[]).filter(b=>b.items.some(i=>i.par!=null||i.count!=null));
 if(withPar.length){const dt=el('details','t9v-b'),sm=el('summary');sm.textContent='Expected vs counted · '+withPar.length+' building'+(withPar.length===1?'':'s');dt.append(sm);
  withPar.forEach(b=>{dt.append(el('h3','',b.name));const tb=el('table','t9v-table');const hr=el('tr');[['Item',''],['Expected','n'],['Count','n'],['Bring','n']].forEach(([x,c])=>hr.append(el('th',c,x)));tb.append(hr);
   b.items.forEach(i=>{const r=el('tr');r.append(el('td','',i.item+(i.unit?' ('+i.unit+')':'')),el('td','n',i.par==null?'':String(i.par)),el('td','n',i.count==null?'':String(i.count)),el('td','n',i.bring==null?'':String(i.bring)));tb.append(r)});dt.append(tb)});
  sp2.append(dt)}
 out.push(sp2);
 /* buildings */
 const bc=card('Team 9 buildings'+(snap.buildings?' · '+snap.buildings.length:''));
 const ul=el('ul','t9v-list');(snap.buildings||[]).forEach(b=>{const li=el('li');li.append(el('span','t9v-name',b.name),el('span','t9v-muted',(b.days||[]).join(' ')||'—'));ul.append(li)});
 bc.append(ul);out.push(bc);
 $('content').replaceChildren(...out);
 $('sheets').replaceChildren(...renderSheets(snap));
}

async function refresh(){
 if(!pw||loading)return;
 loading=true;
 try{
  const r=await call('read',pw);
  if(r.status===401){lockOut('That password was not accepted.');return}
  if(r.status===429){$('note').textContent='Too many wrong tries. Try again in a few minutes.';$('note').hidden=false;return}
  if(r.status!==200||!r.body.ok){throw new Error('bad')}
  show(true);
  if(!r.body.snapshot){
   lastGood=null;
   const c=card('Nothing shared right now');c.append(el('p','t9v-muted','Sharing is off or nothing has been published yet. This page will fill in when it is.'));
   $('content').replaceChildren(c);$('sheets').replaceChildren();$('updated').textContent='Last updated: not yet';$('note').hidden=true;return;
  }
  lastGood=r.body;
  render(r.body.snapshot,r.body.updatedAt);
  $('updated').textContent='Last updated '+ptStamp(r.body.updatedAt);
  const age=Date.now()-new Date(r.body.updatedAt).getTime();
  $('note').hidden=!(age>24*3600*1000);
  if(age>24*3600*1000)$('note').textContent='This hasn’t been updated since '+ptStamp(r.body.updatedAt)+'. What you see may be out of date.';
 }catch{
  if(lastGood){$('note').textContent='Can’t refresh right now. Showing the last update from '+ptStamp(lastGood.updatedAt)+'.';$('note').hidden=false}
  else{show(true);$('note').textContent='Can’t load right now. Retrying…';$('note').hidden=false}
 }finally{loading=false}
}
function begin(){
 show(true);refresh();
 clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)refresh()},60000);
}
$('login').addEventListener('submit',async e=>{
 e.preventDefault();const v=$('pw').value;if(!v)return;
 $('login-err').textContent='';
 try{
  const r=await call('read',v);
  if(r.status===200&&r.body.ok){pw=v;try{sessionStorage.setItem(PW_KEY,v)}catch{}$('pw').value='';begin()}
  else if(r.status===429)$('login-err').textContent='Too many wrong tries. Try again in a few minutes.';
  else $('login-err').textContent=r.status===401?'That password was not accepted.':'Can’t check right now. Try again.';
 }catch{$('login-err').textContent='No connection. Try again.'}
});
function pick(which){
 const t=which==='sheets';
 $('content').hidden=t;$('sheets').hidden=!t;
 $('tab-team').setAttribute('aria-selected',String(!t));$('tab-sheets').setAttribute('aria-selected',String(t));
 try{sessionStorage.setItem('t9v-tab',which)}catch{}
 window.scrollTo(0,0);
}
$('tab-team').addEventListener('click',()=>pick('team'));
$('tab-sheets').addEventListener('click',()=>pick('sheets'));
try{if(sessionStorage.getItem('t9v-tab')==='sheets')pick('sheets')}catch{}
$('lock').addEventListener('click',()=>lockOut(''));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&pw)refresh()});
if(pw)begin();else show(false);
})();
