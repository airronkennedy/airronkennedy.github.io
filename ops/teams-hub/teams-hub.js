/* Teams hub: every team of the current site (Salem 10, Eugene 3) on one page.
   Each card shows the team's buildings, today's stops (logged or not), open supply needs and log status,
   with big-tap add/edit for buildings and their cleaning days. Everything is read from and written to
   the shared store (WPStore), so the hub, route, Daily Log Sheets, Supplies and Management Assistant
   all update together. Nothing is uploaded; nothing is deleted (a building you stop cleaning keeps its history). */
(() => {
'use strict';
const S=window.WPStore,SUP=()=>window.WPSupplies;
const app=document.getElementById('th-app');
if(!S||!app){if(app)app.textContent='Work Planet is not ready. Reload the page.';return}
const SITE=S.site();
const DAY_ORDER=[1,2,3,4,5,6,0];
const DAY_SHORT=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const LOGSHEET_KEY='airron.workplanet.logsheet.v1';
const OPEN_KEY='wp.teamshub.open.'+SITE.id;
const trim=v=>typeof v==='string'?v.trim().replace(/\s+/g,' '):'';
const low=v=>trim(v).toLowerCase();
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const btn=(c,x,fn)=>{const b=el('button',c,x);b.type='button';if(fn)b.addEventListener('click',fn);return b};
const daysText=d=>{const s=DAY_ORDER.filter(x=>(d||[]).includes(x));if(!s.length)return 'No days set';if(s.length===5&&[1,2,3,4,5].every(x=>s.includes(x)))return 'Mon–Fri';return s.map(x=>DAY_SHORT[x]).join(', ')};
const fmtDate=ymd=>{const [y,m,d]=ymd.split('-').map(Number);return new Date(y,m-1,d,12).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})};
let openSet=new Set();try{openSet=new Set(JSON.parse(sessionStorage.getItem(OPEN_KEY)||'[]'))}catch{}
const saveOpen=()=>{try{sessionStorage.setItem(OPEN_KEY,JSON.stringify([...openSet]))}catch{}};

document.getElementById('th-title').textContent=SITE.name+' teams';
document.getElementById('th-lede').textContent=SITE.id==='salem'
 ?SITE.teams+' teams. Team 9 is yours, with everything you have saved. Tap a team to see and manage it.'
 :SITE.teams+' teams. Add each team’s buildings and the days they’re cleaned, then the route, logs and supplies follow.';

function lastVisits(){
 const out={};let ls=null;try{ls=JSON.parse(localStorage.getItem(LOGSHEET_KEY)||'null')}catch{}
 if(ls&&Array.isArray(ls.buildings))ls.buildings.forEach(b=>{let last='';(b.entries||[]).forEach(e=>{if(S.isVisit(e)&&e.date>last)last=e.date});if(last)out[low(b.name)]=last});
 return out;
}
function teamData(t,today,last){
 const blds=t.teamId?S.buildings(t.teamId).filter(b=>!b.inactive):[];
 const stops=t.teamId?S.scheduledOn(today,t.teamId):[];
 const logged=stops.filter(n=>S.hasVisit(n,today));
 let need=0,needB=0;
 if(SUP())blds.forEach(b=>{try{const n=SUP().needs(b.id).length;if(n){need+=n;needB++}}catch{}});
 let lastAll='';blds.forEach(b=>{const l=last[low(b.name)];if(l&&l>lastAll)lastAll=l});
 return {blds,stops,logged,need,needB,lastAll};
}
function fact(k,v){const li=el('li');li.append(el('span','k',k));const s=el('span','v');if(v instanceof Node)s.append(v);else s.textContent=v;li.append(s);return li}

function render(){
 if(document.querySelector('dialog[open]'))return;
 const today=S.todayYmd(),holiday=S.holidayName(today),last=lastVisits();
 const teams=S.siteTeams();
 const rows=teams.map(t=>({t,d:teamData(t,today,last)}));
 const tot={teams:rows.filter(r=>r.d.blds.length).length,blds:rows.reduce((a,r)=>a+r.d.blds.length,0),stops:rows.reduce((a,r)=>a+r.d.stops.length,0),logged:rows.reduce((a,r)=>a+r.d.logged.length,0),need:rows.reduce((a,r)=>a+r.d.need,0)};
 const frag=document.createDocumentFragment();
 frag.append(el('p','th-date',new Date().toLocaleDateString('en-US',{timeZone:'America/Los_Angeles',weekday:'long',month:'long',day:'numeric'})+(holiday?' · '+holiday+' (left blank)':'')));
 const sum=el('ul','th-sum');sum.setAttribute('aria-label','All teams today');
 [[tot.teams+' of '+teams.length,'Teams set up'],[String(tot.blds),'Buildings'],[tot.logged+' / '+tot.stops,'Stops logged today'],[String(tot.need),'Supplies to bring']].forEach(([v,l])=>{const li=el('li');li.append(el('b','',v),el('span','',l));sum.append(li)});
 frag.append(sum);
 if(!tot.blds)frag.append(el('p','th-emptynote','Start here: tap a team, then “Add first building”. Add the days it’s cleaned and it shows up on today’s route, the log sheets and Supplies.'));
 const list=el('ul','th-list');
 rows.forEach(({t,d})=>list.append(card(t,d,today)));
 frag.append(list);
 app.replaceChildren(frag);
}

function card(t,d,today){
 const li=el('li','th-card'+(d.blds.length?'':' is-empty')+(t.mine?' is-mine':''));li.id='team-'+t.n;
 const open=openSet.has(t.n);
 const head=btn('th-head','',()=>{if(openSet.has(t.n))openSet.delete(t.n);else openSet.add(t.n);saveOpen();render();const c=document.getElementById('team-'+t.n);if(c&&openSet.has(t.n))c.scrollIntoView({block:'nearest'})});
 head.setAttribute('aria-expanded',open?'true':'false');
 const nm=el('span');const title=el('span','th-name',t.name);nm.append(title);
 if(t.mine)nm.append(el('span','th-badge','Your team'));
 nm.append(el('span','th-lead',t.lead?'Lead: '+t.lead:(d.blds.length?d.blds.length+(d.blds.length===1?' building':' buildings'):'Not set up yet')));
 head.append(nm,el('span','th-caret',open?'▾':'▸'));
 li.append(head);
 if(d.blds.length){
  const facts=el('ul','th-facts');
  facts.append(fact('Buildings',d.blds.map(b=>b.name).join(', ')));
  if(d.stops.length){
   const s=el('span');d.stops.forEach((n,i)=>{if(i)s.append(', ');const ok=d.logged.some(x=>low(x)===low(n));s.append(el('span',ok?'th-ok':'th-open',n+(ok?' ✓':'')))});
   s.append(' · '+d.logged.length+' of '+d.stops.length+' logged');
   facts.append(fact('Today',s));
  }else facts.append(fact('Today','No stops scheduled'));
  facts.append(fact('Supplies',d.need?d.need+(d.need===1?' item':' items')+' to bring ('+d.needB+(d.needB===1?' building':' buildings')+')':'Nothing to bring'));
  facts.append(fact('Log',d.lastAll?'Last visit logged '+fmtDate(d.lastAll):'No visits logged yet'));
  li.append(facts);
 }else{
  li.append(el('p','th-emptynote','No buildings yet. Add the first building and the days it’s cleaned.'));
 }
 if(open||!d.blds.length){
  const body=el('div','th-body');
  if(d.blds.length){
   const ul=el('ul','th-blds');
   d.blds.slice().sort((a,b)=>a.name.localeCompare(b.name)).forEach(b=>{
    const r=el('li');const bb=btn('th-bld','',()=>editBuilding(t,b));
    const l=el('span');l.append(el('b','',b.name),el('small','',daysText(b.days)));
    bb.append(l,el('span','e','Edit'));bb.setAttribute('aria-label','Edit '+b.name);r.append(bb);ul.append(r);
   });
   body.append(ul);
  }
  const row=el('div',d.blds.length?'th-row2':'');
  row.append(btn('th-btn primary'+(d.blds.length?' sm':''),d.blds.length?'+ Add building':'+ Add first building',()=>editBuilding(t,null)));
  if(d.blds.length||open)row.append(btn('th-btn sm',t.lead?'Team lead: '+t.lead:'Set team lead',()=>editLead(t)));
  body.append(row);
  if(d.blds.length){
   const links=el('div','th-links');
   [['Daily Log Sheets','/ops/logsheet/'],['Supplies','/ops/supplies/'],['Team Sheets','/ops/teams/'],['Manage','/ops/manage/']].forEach(([x,h])=>{const a=el('a','',x);a.href=h;links.append(a)});
   body.append(links);
  }
  li.append(body);
 }
 return li;
}

/* ---------- dialogs ---------- */
function dialog(title,lead){
 const d=el('dialog','th-dlg');const h=el('h2','',title);h.id='th-dlg-h'+Date.now();d.setAttribute('aria-labelledby',h.id);
 d.append(h);if(lead)d.append(el('p','',lead));
 d.addEventListener('close',()=>{d.remove();render()});
 document.body.append(d);return d;
}
function findSiteBuilding(name){return S.buildings().find(b=>low(b.name)===low(name))||null}
function teamNameOf(id){const t=S.teams().find(x=>x.id===id);return t?t.name:'another team'}
function editBuilding(t,b){
 const isNew=!b;
 const d=dialog(isNew?'Add a building to '+t.name:'Edit '+b.name,isNew?'Type the building name, then tap the days it’s cleaned. It starts on today’s route from today forward.':'Change the name or the days it’s cleaned. Logged visits stay with it.');
 const lab=el('label','f','Building name');lab.htmlFor='th-bname';
 const inp=el('input');inp.type='text';inp.id='th-bname';inp.autocomplete='off';inp.maxLength=60;inp.value=b?b.name:'';inp.setAttribute('autocapitalize','characters');
 const dl=el('label','f','Cleaned on');
 let days=new Set(b?b.days:[]);
 const grid=el('div','th-days');grid.setAttribute('role','group');grid.setAttribute('aria-label','Days cleaned');
 const paint=()=>grid.querySelectorAll('.th-day').forEach(x=>x.setAttribute('aria-pressed',days.has(Number(x.dataset.d))?'true':'false'));
 DAY_ORDER.forEach(x=>{const c=btn('th-day',DAY_SHORT[x].slice(0,3),()=>{days.has(x)?days.delete(x):days.add(x);paint()});c.dataset.d=x;grid.append(c)});
 const quick=el('div','th-quick');
 quick.append(btn('','Mon–Fri',()=>{days=new Set([1,2,3,4,5]);paint()}),btn('','Clear days',()=>{days=new Set();paint()}));
 const err=el('p','th-err');err.setAttribute('role','alert');
 const save=btn('th-btn primary',isNew?'Add building':'Save',()=>{
  const name=trim(inp.value);err.textContent='';
  if(!name){err.textContent='Type the building name.';inp.focus();return}
  const dup=findSiteBuilding(name);
  if(dup&&(!b||dup.id!==b.id)){err.textContent=dup.inactive?name+' is already on the list (not cleaned right now). Turn it back on in Manage.':name+' is already on '+teamNameOf(dup.team)+'.';return}
  let id=b&&b.id;
  if(isNew){
   const tid=S.ensureSiteTeam(t.n);
   const nb=S.addBuilding(name,tid);if(!nb){err.textContent='That name can’t be used.';return}
   id=nb.id;
  }else if(name!==b.name){if(!S.renameBuilding(b.id,name)){err.textContent='Could not rename.';return}}
  S.setBuildingDays(id,[...days]);
  if(!openSet.has(t.n)){openSet.add(t.n);saveOpen()}
  toast(isNew?name+' added to '+t.name+'.':'Saved.');
  d.close();
 });
 const cancel=btn('th-btn sm th-cancel','Cancel',()=>d.close());
 d.append(lab,inp,dl,quick,grid,err,save,cancel);
 if(!isNew){
  d.append(btn('th-del','Not cleaned anymore (keeps its history)',()=>{
   if(!confirm('Take '+b.name+' off '+t.name+'’s route? Its logged visits and supplies are kept, and you can turn it back on in Manage.'))return;
   S.setBuildingInactive(b.id,true);toast(b.name+' is off the route. History kept.');d.close();
  }));
 }
 paint();d.showModal();if(isNew)inp.focus();
}
function editLead(t){
 const d=dialog(t.name+' lead','Who leads this team? Shown on the team card.');
 const lab=el('label','f','Team lead');lab.htmlFor='th-lead';
 const inp=el('input');inp.type='text';inp.id='th-lead';inp.autocomplete='off';inp.maxLength=60;inp.value=t.lead||'';
 const save=btn('th-btn primary','Save',()=>{S.saveSiteTeam(t.n,{lead:inp.value});toast('Saved.');d.close()});
 d.append(lab,inp,save,btn('th-btn sm th-cancel','Cancel',()=>d.close()));
 d.showModal();inp.focus();
}
let tt=null;
function toast(msg){let n=document.querySelector('.th-toast');if(!n){n=el('div','th-toast');n.setAttribute('role','status');document.body.append(n)}n.textContent=msg;clearTimeout(tt);tt=setTimeout(()=>n.remove(),2600)}

/* open the team from #team-N links */
const m=/^#team-(\d+)$/.exec(location.hash||'');if(m){openSet.add(Number(m[1]));saveOpen()}
render();
if(m){const c=document.getElementById('team-'+m[1]);if(c)setTimeout(()=>c.scrollIntoView({block:'start'}),50)}
if(S.onChange)S.onChange(()=>render());
window.addEventListener('workplanet-unlocked',render);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
})();
