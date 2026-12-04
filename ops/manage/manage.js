/* Manage: edit the shared Work Planet lists (window.WPStore). Big taps, minimal typing. */
(() => {
'use strict';
const S=window.WPStore;
const view=document.getElementById('mg-view'),tabsEl=document.getElementById('mg-tabs');
if(!S||!view)return;
function h(tag,attrs,...kids){
 const e=document.createElement(tag);
 Object.entries(attrs||{}).forEach(([k,v])=>{
  if(k==='class')e.className=v;else if(k==='on')Object.entries(v).forEach(([n,f])=>e.addEventListener(n,f));
  else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v);
 });
 kids.flat().forEach(c=>{if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c))});
 return e;
}
function toast(msg){const t=document.getElementById('mg-toast');t.textContent=msg;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2400)}
const TABS=[['buildings','Buildings'],['crew','Crew'],['teams','Teams'],['supplies','Supply items'],['checklist','Checklist'],['custom','Custom sections'],['backup','Backup & me']].concat(S.SITE&&S.SITE.id==='salem'?[['boss','Boss view']]:[]);
const state={tab:(location.hash||'').slice(1)||'buildings',team:'',editing:'',q:''};
if(!TABS.some(t=>t[0]===state.tab))state.tab='buildings';
function setTab(t){state.tab=t;state.editing='';history.replaceState(null,'','#'+t);render()}
function renderTabs(){tabsEl.replaceChildren(...TABS.map(([id,label])=>h('button',{type:'button','aria-pressed':String(state.tab===id),on:{click:()=>setTab(id)}},label)))}
function teamChips(){
 const teams=S.teams();if(!state.team||!teams.some(t=>t.id===state.team))state.team=S.defaultTeamId();
 if(teams.length<2)return null;
 return h('div',{class:'mg-chips',role:'group','aria-label':'Team'},teams.map(t=>h('button',{type:'button','aria-pressed':String(t.id===state.team),on:{click:()=>{state.team=t.id;state.editing='';render()}}},t.name)));
}
function addBar(ph,onAdd){
 const input=h('input',{type:'text',placeholder:ph,'aria-label':ph,autocomplete:'off',enterkeyhint:'done'});
 const go=()=>{const v=input.value.trim();if(!v)return;onAdd(v);};
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}});
 return h('div',{class:'mg-add'},input,h('button',{type:'button',class:'mg-btn primary',on:{click:go}},'Add'));
}
function editRow(key,value,onSave){
 const input=h('input',{type:'text',value,'aria-label':'New name',autocomplete:'off',enterkeyhint:'done'});
 const save=()=>{const v=input.value.trim();if(!v)return;state.editing='';onSave(v)};
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();save()}if(e.key==='Escape'){state.editing='';render()}});
 setTimeout(()=>{input.focus();input.select()},30);
 return h('li',{class:'mg-row'},h('div',{class:'mg-edit'},input,h('button',{type:'button',class:'mg-btn primary',on:{click:save}},'Save'),h('button',{type:'button',class:'mg-btn',on:{click:()=>{state.editing='';render()}}},'Cancel')));
}
function moveSelect(current,onPick){
 const teams=S.teams();if(teams.length<2)return null;
 const sel=h('select',{'aria-label':'Move to team',class:'mg-btn',on:{change:e=>onPick(e.target.value)}},teams.map(t=>h('option',{value:t.id,selected:t.id===current},t.name)));
 return sel;
}

/* ---------- buildings / crew ---------- */
function peopleOrPlaces(kind){
 const isB=kind==='buildings';
 const chips=teamChips();
 const items=isB?S.buildings(state.team):S.crew(state.team);
 const DAYS=[['1','Mon'],['2','Tue'],['3','Wed'],['4','Thu'],['5','Fri'],['6','Sat'],['0','Sun']];
 const todaySites=isB?S.scheduledOn(S.todayYmd(),state.team):[];
 if(isB)items.sort((a,b)=>{
  if(!!a.inactive!==!!b.inactive)return a.inactive?1:-1;
  const as=(a.days||[]).length,bs2=(b.days||[]).length;if(!as!==!bs2)return as? -1:1;
  return a.name.localeCompare(b.name);
 });
 else items.sort((a,b)=>a.name.localeCompare(b.name));
 const teamName=(S.teams().find(t=>t.id===state.team)||{}).name||'';
 function dayChips(x){
  const set=new Set((x.days||[]).map(Number));
  return h('div',{class:'mg-days',role:'group','aria-label':'Days we go to '+x.name},
   DAYS.map(([d,lab])=>h('button',{type:'button',class:'mg-day','aria-pressed':String(set.has(+d)),on:{click:()=>{
    const next=new Set(set);next.has(+d)?next.delete(+d):next.add(+d);
    S.setBuildingDays(x.id,[...next]);render();
   }}},lab)));
 }
 const list=h('ul',{class:'mg-list'},items.length?items.map(x=>{
  if(state.editing===x.id)return editRow(x.id,x.name,v=>{const ok=isB?S.renameBuilding(x.id,v):S.renameCrew(x.id,v);toast(ok?'Renamed everywhere':'Could not rename');render()});
  if(!isB)return h('li',{class:'mg-row'},
   h('span',{class:'mg-name'},x.name),
   h('button',{type:'button',class:'mg-btn',on:{click:()=>{state.editing=x.id;render()}}},'Rename'),
   moveSelect(x.team,id=>{S.setCrewTeam(x.id,id);toast('Moved');render()}),
   h('button',{type:'button',class:'mg-btn danger',on:{click:()=>{if(!confirm(`Remove ${x.name} from the crew list? Filed timesheets are kept.`))return;S.removeCrew(x.id);toast('Removed');render()}}},'Remove'));
  const note=x.inactive?'Not scheduled — kept for past visits':(!(x.days||[]).length?'Not on the weekly route':'');
  return h('li',{class:'mg-row mg-bldg'+(x.inactive?' is-inactive':'')},
   h('div',{class:'mg-bldg-main'},
    h('span',{class:'mg-name'},x.name,note?h('small',{},note):null),
    dayChips(x)),
   h('div',{class:'mg-bldg-act'},
    h('button',{type:'button',class:'mg-btn',on:{click:()=>{state.editing=x.id;render()}}},'Rename'),
    moveSelect(x.team,id=>{S.setBuildingTeam(x.id,id);toast('Moved');render()}),
    x.inactive?h('button',{type:'button',class:'mg-btn',on:{click:()=>{S.setBuildingInactive(x.id,false);toast('On the list again');render()}}},'Restore'):null,
    h('button',{type:'button',class:'mg-btn danger',on:{click:()=>{
     if(!confirm(`Remove ${x.name} from your building lists? Visits already logged are kept.`))return;
     S.removeBuilding(x.id);toast('Removed');render()}}},'Remove')));
 }):h('li',{class:'mg-empty'},isB?'No buildings yet. Add your first one below.':'No crew yet. Add names below.'));
 const todayCard=isB&&todaySites.length?h('div',{class:'mg-card mg-today'},
  h('h3',{},'Today’s route'+(teamName?' · '+teamName:'')),
  h('p',{},todaySites.join(' → '))):null;
 const scheduled=items.filter(x=>!x.inactive&&(x.days||[]).length).length;
 return [h('h2',{},isB?'Buildings':'Crew'),
  h('p',{class:'mg-hint'},isB?`${items.filter(x=>!x.inactive).length} building${items.length===1?'':'s'}${teamName?' for '+teamName:''}${scheduled?` · ${scheduled} on the weekly route`:''}`:`${items.length} on ${teamName||'the team'}`),
  chips,todayCard,list,addBar(isB?'New building name':'New crew name',v=>{isB?S.addBuilding(v,state.team):S.addCrew(v,state.team);toast('Added '+v);render()})];
}

/* ---------- teams ---------- */
function teamsView(){
 const teams=S.teams();
 const list=h('ul',{class:'mg-list'},teams.map(t=>{
  if(state.editing===t.id)return editRow(t.id,t.name,v=>{S.renameTeam(t.id,v);toast('Renamed');render()});
  const nb=S.buildings(t.id).length,nc=S.crew(t.id).length;
  return h('li',{class:'mg-row'},
   h('span',{class:'mg-name'},t.name,h('small',{},`${nb} building${nb===1?'':'s'} · ${nc} crew`)),
   h('button',{type:'button',class:'mg-btn',on:{click:()=>{state.editing=t.id;render()}}},'Rename'),
   teams.length>1?h('button',{type:'button',class:'mg-btn danger',on:{click:()=>{
    if(!confirm(`Remove ${t.name}? Its buildings and crew move to ${teams.find(x=>x.id!==t.id&&/team\s*9\b/i.test(x.name))?.name||'your main team'}. Filed sheets are kept.`))return;
    S.removeTeam(t.id);toast('Removed');render()}}},'Remove'):null);
 }));
 return [h('h2',{},'Teams'),list,
  addBar('New team name, e.g. Team 4',v=>{const t=S.addTeam(v);if(t)state.team=t.id;toast('Added '+v);render()})];
}

/* ---------- supplies ---------- */
function suppliesView(){
 const all=S.supplies();
 const q=state.q.toLowerCase();
 const shown=all.filter(s=>!q||(s.item+' '+s.unit+' '+s.cat).toLowerCase().includes(q));
 const cats=[...new Set(all.map(s=>s.cat||'Other'))].sort();
 const search=h('input',{type:'search',class:'mg-search',placeholder:'Search items','aria-label':'Search items',value:state.q,on:{input:e=>{state.q=e.target.value;const pos=e.target.selectionStart;render();const el=view.querySelector('.mg-search');el.focus();try{el.setSelectionRange(pos,pos)}catch{}}}});
 const groups=[];
 [...new Set(shown.map(s=>s.cat||'Other'))].sort().forEach(cat=>{
  groups.push(h('p',{class:'mg-cat'},cat));
  groups.push(h('ul',{class:'mg-list'},shown.filter(s=>(s.cat||'Other')===cat).sort((a,b)=>a.item.localeCompare(b.item)).map(s=>{
   if(state.editing===s.item){
    const iI=h('input',{type:'text',value:s.item,'aria-label':'Item name'}),iU=h('input',{type:'text',value:s.unit,'aria-label':'Unit',placeholder:'Unit (EA, QT, CS/6)'}),
     iC=h('input',{type:'text',value:s.cat,'aria-label':'Category',list:'mg-cats'});
    return h('li',{class:'mg-row'},h('div',{class:'mg-edit'},iI,iU,iC,
     h('button',{type:'button',class:'mg-btn primary',on:{click:()=>{const ok=S.updateSupply(s.item,iI.value,iU.value,iC.value);state.editing='';toast(ok?'Saved':'That name is already used');render()}}},'Save'),
     h('button',{type:'button',class:'mg-btn',on:{click:()=>{state.editing='';render()}}},'Cancel')));
   }
   return h('li',{class:'mg-row'},h('span',{class:'mg-name'},s.item,h('small',{},s.unit||'—')),
    h('button',{type:'button',class:'mg-btn',on:{click:()=>{state.editing=s.item;render()}}},'Edit'),
    h('button',{type:'button',class:'mg-btn danger',on:{click:()=>{if(!confirm(`Remove ${s.item} from the supply list?`))return;S.removeSupply(s.item);toast('Removed');render()}}},'Remove'));
  })));
 });
 const iI=h('input',{type:'text',placeholder:'Item name','aria-label':'New item name',autocomplete:'off'}),
  iU=h('input',{type:'text',placeholder:'Unit (EA, QT, CS/6)','aria-label':'New item unit',autocomplete:'off'}),
  iC=h('input',{type:'text',placeholder:'Category','aria-label':'New item category',list:'mg-cats',autocomplete:'off',value:state.lastCat||''});
 return [h('h2',{},'Supply items'),h('p',{class:'mg-hint'},`${all.length} items`),
  search,h('datalist',{id:'mg-cats'},cats.map(c=>h('option',{value:c}))),...groups,
  shown.length?null:h('p',{class:'mg-empty'},'No items match.'),
  h('div',{class:'mg-card'},h('h3',{},'Add an item'),h('div',{class:'mg-stack'},iI,iU,iC,
   h('button',{type:'button',class:'mg-btn primary big',on:{click:()=>{if(!iI.value.trim())return;state.lastCat=iC.value.trim();S.addSupply(iI.value,iU.value,iC.value);toast('Added');render()}}},'Add item')))];
}

/* ---------- checklist (Management Assistant "Today") ---------- */
const BLOCKS=[['pm','Afternoon'],['eve','Evening']];
function checklistView(){
 const c=S.checklist();
 if(!c||!Array.isArray(c.items))return [h('h2',{},'Checklist'),
  h('a',{class:'mg-btn primary big',href:'/ops/garten/'},'Open Management Assistant')];
 const save=()=>{S.saveChecklist(c);render()};
 const out=[h('h2',{},'Checklist')];
 BLOCKS.forEach(([b,label])=>{
  const items=c.items.filter(i=>i.block===b);
  out.push(h('p',{class:'mg-cat'},label));
  out.push(h('ul',{class:'mg-list'},items.length?items.map(i=>{
   if(state.editing===i.id)return editRow(i.id,i.text,v=>{i.text=v;save();toast('Saved')});
   const idx=c.items.indexOf(i);
   return h('li',{class:'mg-row'},h('span',{class:'mg-name',style:'font-weight:500;font-size:15px'},i.text),
    h('button',{type:'button',class:'mg-btn','aria-label':'Move up',on:{click:()=>{const prev=c.items.slice(0,idx).reverse().find(x=>x.block===b);if(!prev)return;const j=c.items.indexOf(prev);[c.items[j],c.items[idx]]=[c.items[idx],c.items[j]];save()}}},'↑'),
    h('button',{type:'button',class:'mg-btn',on:{click:()=>{state.editing=i.id;render()}}},'Edit'),
    h('button',{type:'button',class:'mg-btn danger',on:{click:()=>{if(!confirm('Remove this checklist item?'))return;c.items=c.items.filter(x=>x!==i);if(c.done)delete c.done[i.id];save();toast('Removed')}}},'Remove'));
  }):h('li',{class:'mg-empty'},'No items.')));
  out.push(addBar('Add a '+label.toLowerCase()+' item',v=>{c.items.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),block:b,text:v});save();toast('Added')}));
 });
 return out;
}

/* ---------- custom sections (become trackers in the Management Assistant) ---------- */
const FTYPES=[['text','Text'],['number','Number'],['date','Date'],['bool','Yes / No'],['longtext','Long text']];
const fid=()=>'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function customView(){
 const list=S.custom();
 const save=()=>{S.saveCustom(list);render()};
 const out=[h('h2',{},'Custom sections')];
 if(state.open){
  const c=list.find(x=>x.id===state.open);
  if(c){
   out.push(h('div',{class:'mg-card'},
    h('h3',{},c.name),
    h('ul',{class:'mg-list'},c.fields.map((f,i)=>{
     if(state.editing===f.id)return editRow(f.id,f.label,v=>{f.label=v;save();toast('Saved')});
     return h('li',{class:'mg-row'},h('span',{class:'mg-name'},f.label,h('small',{},(FTYPES.find(t=>t[0]===f.type)||FTYPES[0])[1])),
      h('button',{type:'button',class:'mg-btn',on:{click:()=>{state.editing=f.id;render()}}},'Rename'),
      i>0?h('button',{type:'button',class:'mg-btn','aria-label':'Move up',on:{click:()=>{[c.fields[i-1],c.fields[i]]=[c.fields[i],c.fields[i-1]];save()}}},'↑'):null,
      c.fields.length>1?h('button',{type:'button',class:'mg-btn danger',on:{click:()=>{if(!confirm(`Remove the field "${f.label}"? Entries keep what was typed, it just stops showing.`))return;c.fields.splice(i,1);save()}}},'Remove'):null);
    })),
    (()=>{const lab=h('input',{type:'text',placeholder:'New field name','aria-label':'New field name',autocomplete:'off'});
     const chips=h('div',{class:'mg-chips',role:'group','aria-label':'Field type'});let type='text';
     const draw=()=>chips.replaceChildren(...FTYPES.map(([k,l])=>h('button',{type:'button','aria-pressed':String(type===k),on:{click:()=>{type=k;draw()}}},l)));draw();
     return h('div',{class:'mg-stack'},lab,chips,h('button',{type:'button',class:'mg-btn primary big',on:{click:()=>{const v=lab.value.trim();if(!v)return;c.fields.push({id:fid(),label:v,type});save();toast('Field added')}}},'Add field'));})(),
    h('div',{class:'mg-stack',style:'margin-top:12px'},
     h('button',{type:'button',class:'mg-btn big',on:{click:()=>{const v=prompt('Section name',c.name);if(v&&v.trim()){c.name=v.trim();save()}}}},'Rename section'),
     h('button',{type:'button',class:'mg-btn danger big',on:{click:()=>{if(!confirm(`Remove the "${c.name}" section? Entries already saved stay in your backup.`))return;list.splice(list.indexOf(c),1);state.open='';save()}}},'Remove section'),
     h('button',{type:'button',class:'mg-btn big',on:{click:()=>{state.open='';state.editing='';render()}}},'← All sections'))));
   return out;
  }
  state.open='';
 }
 out.push(h('ul',{class:'mg-list'},list.length?list.map(c=>h('li',{class:'mg-row'},h('span',{class:'mg-name'},c.name,h('small',{},c.fields.map(f=>f.label).join(' · '))),
  h('button',{type:'button',class:'mg-btn primary',on:{click:()=>{state.open=c.id;state.editing='';render()}}},'Edit'))):h('li',{class:'mg-empty'},'No custom sections yet.')));
 out.push(addBar('New section name, e.g. Key log',v=>{const c={id:'s'+Date.now().toString(36),name:v,fields:[{id:fid(),label:'Date',type:'date'},{id:fid(),label:'Building',type:'text'},{id:fid(),label:'Notes',type:'longtext'}]};list.push(c);state.open=c.id;save();toast('Section added')}));
 
 return out;
}

/* ---------- backup & me ---------- */
function download(name,text){const a=h('a',{href:URL.createObjectURL(new Blob([text],{type:'application/json'})),download:name});document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600)}
function backupView(){
 const ini=h('input',{type:'text',value:S.initials(),maxlength:'6','aria-label':'Your initials',autocapitalize:'characters',autocomplete:'off',placeholder:'e.g. AK'});
 const SN={salem:'Salem',eugene:'Eugene',extra:'Settings'};
 const count=(pl,k)=>['salem','eugene','extra'].filter(x=>pl.sites[x][k].length).map(x=>`${SN[x]}: ${pl.sites[x][k].length}`).join('\n');
 const file=h('input',{type:'file',accept:'application/json,.json',hidden:true,on:{change:async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
   const obj=JSON.parse(await f.text());
   const pl=S.planRestore(obj);
   if(!pl.total)throw new Error('That backup is empty.');
   if(!pl.add&&!pl.diff){alert('Everything in this backup is already here. Nothing to add.');return}
   if(pl.add&&!confirm(`Add what is new from this backup?${pl.legacy?`\n\nThis is an older backup, so it goes into ${(S.SITE&&S.SITE.name)||'this site'}.`:''}\n\nNew lists:\n${count(pl,'add')}\n\nNothing here is overwritten. A copy of what is on this device is saved first.`))return;
   let replace=false;
   if(pl.diff)replace=confirm(`${pl.diff} list${pl.diff===1?' is':'s are'} different here than in the backup:\n${count(pl,'diff')}\n\nOK = replace them with the backup versions (on a new phone or domain, tap OK).\nCancel = keep what is here.\n\nA copy of what is on this device is saved first.`);
   if(!pl.add&&!replace)return;
   const r=S.restoreAll(obj,{replace});
   toast(`Added ${r.added}${r.replaced?`, replaced ${r.replaced}`:''}${r.kept?`, kept ${r.kept} as is`:''}${r.failed?`, ${r.failed} failed`:''}`);
   if(r.failed)alert(`${r.failed} list${r.failed===1?'':'s'} could not be saved (storage is full). Everything else was restored. The copy from before is under "Copy from before the last restore".`);
   setTimeout(()=>location.reload(),r.failed?400:1200);
  }catch(err){alert(err.message||'That file could not be read.')}}}});
 const day=new Date().toISOString().slice(0,10);
 return [h('h2',{},'Backup & me'),
  h('div',{class:'mg-card'},h('h3',{},'Your initials'),
   h('div',{class:'mg-add',style:'margin:0'},ini,h('button',{type:'button',class:'mg-btn primary',on:{click:()=>{S.setInitials(ini.value);toast('Saved')}}},'Save'))),
  h('div',{class:'mg-card'},h('h3',{},'Back up everything'),
   h('div',{class:'mg-stack'},
    h('button',{type:'button',class:'mg-btn primary big',on:{click:()=>{download(`work-planet-backup-${day}.json`,JSON.stringify(S.backupAll()));localStorage.setItem('airron.workplanet.lastFullBackup',new Date().toISOString());toast('Backup saved')}}},'Back up everything'),
    h('button',{type:'button',class:'mg-btn big',on:{click:()=>file.click()}},'Restore from a backup'),file)),
  S.preRestoreFile&&S.preRestoreFile()?h('div',{class:'mg-card'},h('h3',{},'Copy from before the last restore'),
   h('button',{type:'button',class:'mg-btn big',on:{click:()=>{const f=S.preRestoreFile();if(f)download(`work-planet-before-restore-${day}.json`,JSON.stringify(f))}}},'Download that copy')):null,
  S.hasSafetyBackup()?h('div',{class:'mg-card'},h('h3',{},'Copy from before the update'),
   h('button',{type:'button',class:'mg-btn big',on:{click:()=>{const f=S.safetyBackupFile();if(f)download(`work-planet-before-update-${day}.json`,JSON.stringify(f))}}},'Download that copy')):null];
}

/* ---------- boss view (share a read-only Team 9 page) ---------- */
let bossBox=null;
function bossView(){
 if(!bossBox){bossBox=h('section',{class:'wph-share mg-card',id:'wph-share'});if(window.Team9Share&&window.Team9Share.mount)window.Team9Share.mount(bossBox)}
 return [bossBox];
}

function render(){
 renderTabs();
 let kids;
 switch(state.tab){
  case 'crew':kids=peopleOrPlaces('crew');break;
  case 'teams':kids=teamsView();break;
  case 'supplies':kids=suppliesView();break;
  case 'checklist':kids=checklistView();break;
  case 'custom':kids=customView();break;
  case 'backup':kids=backupView();break;
  case 'boss':kids=bossView();break;
  default:kids=peopleOrPlaces('buildings');
 }
 view.replaceChildren(...kids.flat().filter(Boolean));
}
function safeRender(){
 if(state.editing)return;
 const ae=document.activeElement;
 if(ae&&view.contains(ae)&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
 render();
}
render();
if(S.onChange)S.onChange(safeRender);
window.addEventListener('workplanet-unlocked',safeRender);
})();
