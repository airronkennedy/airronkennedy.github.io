/* Team setup dialog: team name/label, members, sites (with per-site item lists) and the shared supply item library.
   Everything is saved to this browser's localStorage only; the page reloads after Save so the sheets pick it up. */
(() => {
'use strict';
const NS='airron.workplanet.teams.v1.';
const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch{return d}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function h(tag,attrs,...kids){
 const e=document.createElement(tag);
 Object.entries(attrs||{}).forEach(([k,v])=>{
  if(k==='class')e.className=v;else if(k==='on')Object.entries(v).forEach(([n,f])=>e.addEventListener(n,f));
  else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v);
 });
 kids.flat().forEach(c=>{if(c!=null)e.append(c.nodeType?c:document.createTextNode(c))});
 return e;
}
let dlg=null,cfg,lib,tid;
const clone=o=>JSON.parse(JSON.stringify(o));

function open(){
 const live=rd(NS+'index',null);
 if(!live||!Array.isArray(live.teams))return;
 cfg=clone(live);lib=clone(rd(NS+'library',[]));tid=cfg.active||cfg.teams[0].id;
 if(!dlg){dlg=h('dialog',{class:'team-setup','aria-labelledby':'ts-title'});document.body.append(dlg);dlg.addEventListener('cancel',()=>{})}
 render();
 dlg.showModal();
}
const cur=()=>cfg.teams.find(t=>t.id===tid)||cfg.teams[0];

function render(){
 const t=cur();
 const cats=[...new Set(lib.map(x=>x.cat||'Other'))].sort();
 dlg.replaceChildren(
  h('h2',{id:'ts-title'},'Team setup'),
  h('p',{class:'ts-note'},'Set these per team. Nothing here is public: it is saved only in this browser. Sites and members feed the dropdowns on the timesheet and supply sheet.'),
  h('section',{},
   h('h3',{},'Team'),
   h('label',{},'Team',h('select',{id:'ts-team','aria-label':'Team being edited',on:{change:e=>{tid=e.target.value;render()}}},cfg.teams.map(x=>h('option',{value:x.id,selected:x.id===tid},x.name||'Team')))),
   h('label',{},'Team name (shown in the picker)',h('input',{id:'ts-name',value:t.name||'',autocomplete:'off',on:{input:e=>{t.name=e.target.value}}})),
   h('label',{},'Prints on the sheets as “Team”',h('input',{id:'ts-label',value:t.label||'',placeholder:'e.g. a number or short name',autocomplete:'off',on:{input:e=>{t.label=e.target.value}}})),
   h('label',{},'Members (one per line)',h('textarea',{id:'ts-members',rows:'4',on:{input:e=>{t.members=e.target.value.split('\n').map(x=>x.trim()).filter(Boolean)}}},(t.members||[]).join('\n'))),
   h('button',{type:'button',class:'danger',disabled:cfg.teams.length<2,on:{click:delTeam}},'Delete this team…')
  ),
  h('section',{},
   h('h3',{},'Sites for this team'),
   h('p',{class:'ts-note'},'Each site can carry every item in the library or just the ones you pick. A new site starts with all items.'),
   (t.sites||[]).map((s,i)=>siteRow(t,s,i,cats)),
   h('div',{class:'ts-add'},h('input',{id:'ts-newsite','aria-label':'New site name',placeholder:'New site name',autocomplete:'off'}),h('button',{type:'button',on:{click:()=>{const el=document.getElementById('ts-newsite'),v=el.value.trim();if(!v)return;if(t.sites.some(x=>x.name.toLowerCase()===v.toLowerCase())){el.select();return}t.sites.push({name:v,items:null});render()}}},'Add site'))
  ),
  h('section',{},
   h('h3',{},'Supply item library (shared by all teams)'),
   h('p',{class:'ts-note'},lib.length+' items. Add as many as you need; renaming an item here does not rename it on sheets you already filled in.'),
   h('input',{type:'search',id:'ts-search','aria-label':'Search items',placeholder:'Search items',autocomplete:'off',on:{input:filterLib}}),
   h('div',{class:'ts-lib',id:'ts-lib'},lib.map((x,i)=>itemRow(x,i))),
   h('div',{class:'ts-add ts-add-item'},
    h('input',{id:'ni-name','aria-label':'New item name',placeholder:'Item name',autocomplete:'off'}),
    h('input',{id:'ni-unit','aria-label':'New item unit',placeholder:'Unit (EA, QT, CS/6…)',autocomplete:'off'}),
    h('input',{id:'ni-cat','aria-label':'New item category',placeholder:'Category',list:'ts-cats',autocomplete:'off'}),
    h('datalist',{id:'ts-cats'},cats.map(c=>h('option',{value:c}))),
    h('button',{type:'button',on:{click:addItem}},'Add item'))
  ),
  h('section',{},
   h('h3',{},'Bring in the original tracker'),
   h('p',{class:'ts-note'},'Copies filed timesheets and the working supply sheet from the original Timesheet/Supply Sheet on this device into the team above. The original is not changed.'),
   h('button',{type:'button',on:{click:importOld}},'Copy from original tracker')
  ),
  h('div',{class:'ts-foot'},
   h('button',{type:'button',class:'primary',on:{click:save}},'Save & close'),
   h('button',{type:'button',on:{click:()=>dlg.close()}},'Cancel'))
 );
}
function siteRow(t,s,i,cats){
 const n=s.items==null?lib.length:s.items.length;
 const det=h('details',{class:'ts-site-items'},
  h('summary',{},(s.items==null?'All '+lib.length+' items':n+' of '+lib.length+' items')+' · choose'),
  h('div',{class:'ts-pick-tools'},
   h('button',{type:'button',on:{click:()=>{s.items=null;render()}}},'All'),
   h('button',{type:'button',on:{click:()=>{s.items=[];render()}}},'None')),
  cats.map(c=>h('fieldset',{},h('legend',{},c),lib.filter(x=>(x.cat||'Other')===c).map(x=>
   h('label',{class:'ts-chk'},h('input',{type:'checkbox',checked:s.items==null||s.items.includes(x.item),on:{change:e=>{
     const all=s.items==null?lib.map(y=>y.item):s.items;
     s.items=e.target.checked?[...new Set([...all,x.item])]:all.filter(v=>v!==x.item);
     if(s.items.length===lib.length)s.items=null;
     det.querySelector('summary').textContent=(s.items==null?'All '+lib.length+' items':s.items.length+' of '+lib.length+' items')+' · choose';
   }}}),' '+x.item+' ('+x.unit+')'))))
 );
 return h('div',{class:'ts-site'},
  h('div',{class:'ts-site-head'},
   h('input',{value:s.name,'aria-label':'Site name',autocomplete:'off',on:{input:e=>{s.name=e.target.value}}}),
   h('button',{type:'button','aria-label':'Delete site '+s.name,class:'danger',on:{click:()=>{if(confirm('Delete site “'+s.name+'” from this team? Filed sheets keep their text.')){t.sites.splice(i,1);render()}}}},'Delete')),
  det);
}
function itemRow(x,i){
 return h('div',{class:'ts-item','data-q':(x.item+' '+(x.cat||'')).toLowerCase()},
  h('input',{value:x.item,'aria-label':'Item name',autocomplete:'off',on:{input:e=>{const old=x.item;x.item=e.target.value;cfg.teams.forEach(t=>(t.sites||[]).forEach(s=>{if(s.items){const k=s.items.indexOf(old);if(k>=0)s.items[k]=x.item}}))}}}),
  h('input',{value:x.unit,'aria-label':'Unit',class:'u',autocomplete:'off',on:{input:e=>{x.unit=e.target.value}}}),
  h('input',{value:x.cat||'','aria-label':'Category',class:'c',list:'ts-cats',autocomplete:'off',on:{input:e=>{x.cat=e.target.value}}}),
  h('button',{type:'button','aria-label':'Delete item '+x.item,class:'danger',on:{click:()=>{
    if(!confirm('Delete “'+x.item+'” from the library?'))return;
    cfg.teams.forEach(t=>(t.sites||[]).forEach(s=>{if(s.items)s.items=s.items.filter(v=>v!==x.item)}));
    lib.splice(i,1);render();}}},'×'));
}
function filterLib(e){
 const q=e.target.value.trim().toLowerCase();
 document.querySelectorAll('#ts-lib .ts-item').forEach(r=>{r.hidden=!!q&&!r.dataset.q.includes(q)});
}
function addItem(){
 const n=document.getElementById('ni-name'),u=document.getElementById('ni-unit'),c=document.getElementById('ni-cat');
 const name=n.value.trim();if(!name){n.focus();return}
 if(lib.some(x=>x.item.toLowerCase()===name.toLowerCase())){alert('That item is already in the library.');n.select();return}
 lib.push({item:name,unit:u.value.trim()||'EA',cat:c.value.trim()||'Other'});
 render();
 const l=document.getElementById('ts-lib');l.scrollTop=l.scrollHeight;
}
function delTeam(){
 const t=cur();
 if(cfg.teams.length<2)return;
 if(!confirm('Delete team “'+(t.name||'Team')+'” and its saved timesheets and supply sheets on this device? This cannot be undone.'))return;
 ['sheet','archive','drafts','slots'].forEach(k=>{try{localStorage.removeItem(NS+t.id+'.'+k)}catch{}});
 cfg.teams=cfg.teams.filter(x=>x.id!==t.id);
 tid=cfg.teams[0].id;if(cfg.active===t.id)cfg.active=tid;
 render();
}
function importOld(){
 const t=cur();
 if(!confirm('Copy the original tracker\u2019s filed days and supply sheet into “'+(t.name||'Team')+'”? Days already filed for this team are kept.'))return;
 const oldA=rd('airron-team-tracker-archive-v1',{}),oldS=rd('airron-team-tracker-v1',{}),oldD=rd('airron-team-tracker-drafts-v1',{});
 const A=rd(NS+t.id+'.archive',{}),D=rd(NS+t.id+'.drafts',{});
 let n=0;Object.keys(oldA||{}).forEach(k=>{if(!A[k]){A[k]=oldA[k];n++}});
 Object.keys(oldD||{}).forEach(k=>{if(!D[k])D[k]=oldD[k]});
 wr(NS+t.id+'.archive',A);wr(NS+t.id+'.drafts',D);
 const sl=rd(NS+t.id+'.slots',null);
 const sup=Object.fromEntries(Object.entries(oldS||{}).filter(([k])=>/^(supply-|staff-|filled-)/.test(k)));
 if(!sl&&Object.keys(sup).length){sup._team=t.id;wr(NS+t.id+'.slots',{slots:[sup,{},{},{}],active:0})}
 const known=new Set(t.sites.map(s=>s.name.toLowerCase()));
 let added=0;
 Object.values(A).forEach(day=>Object.keys(day||{}).filter(k=>/^site-\d$/.test(k)).forEach(k=>{const v=String(day[k]||'').trim();if(v&&!known.has(v.toLowerCase())){known.add(v.toLowerCase());t.sites.push({name:v,items:null});added++}}));
 alert('Copied '+n+' filed day'+(n===1?'':'s')+(added?' and added '+added+' site name'+(added===1?'':'s')+' to this team':'')+'. Press Save & close to apply.');
 render();
}
function save(){
 cfg.teams.forEach(t=>{t.name=(t.name||'').trim()||'Team';t.sites=(t.sites||[]).filter(s=>s.name.trim())});
 lib=lib.filter(x=>x.item.trim());
 cfg.active=tid;
 if(!wr(NS+'index',cfg)||!wr(NS+'library',lib)){alert('Saving is unavailable in this browser.');return}
 location.reload();
}
document.addEventListener('click',e=>{if(e.target.closest('#team-setup'))open()});
})();
