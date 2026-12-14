(function(){
'use strict';
var D={chars:null,foes:null},state={tab:'chars',sel:'',q:'',faction:'',group:'',role:'',tag:''};
var $=function(id){return document.getElementById(id)};
function el(tag,attrs,kids){var e=document.createElement(tag);if(attrs)for(var k in attrs){var v=attrs[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}
 (kids||[]).forEach(function(c){if(c==null||c===false)return;e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e}
var ICON_X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
function nice(k){return k.replace(/([A-Z])/g,' $1').replace(/[-_]/g,' ').replace(/^./,function(c){return c.toUpperCase()})}
function fmt(v){if(v==null||v==='')return '';if(typeof v==='object')return Array.isArray(v)?v.map(fmt).join(', '):Object.keys(v).map(function(k){return nice(k)+' '+fmt(v[k])}).join(', ');return String(v)}
function sec(title,body){return el('section',{class:'cx-sec'},[el('h3',{text:title}),body])}
function emptyP(t){return el('p',{class:'cx-empty',text:t||'Nothing written down yet.'})}
function kv(rows){var dl=el('dl',{class:'cx-kv'});rows.forEach(function(r){var val=fmt(r[1]);if(val==='')return;dl.appendChild(el('dt',{text:r[0]}));dl.appendChild(el('dd',{text:val}))});return dl.children.length?dl:null}
function para(t){return t?el('p',{text:t}):emptyP()}
function list(items){return items&&items.length?el('ul',null,items.map(function(i){return el('li',{text:i})})):emptyP()}
function det(title,chip,inner,open){var d=el('details',{class:'cx-det',open:open});d.appendChild(el('summary',null,[el('span',{text:title}),chip?el('span',{class:'cx-chip sm',text:chip}):null]));d.appendChild(el('div',{class:'in'},inner.filter(Boolean)));return d}
function h4(t){return el('h4',{text:t})}
function srcLine(arr){arr=(arr||[]).filter(Boolean);return arr.length?el('p',{class:'cx-src',text:'Source: '+arr.join(' · ')}):null}

/* ---------- data ---------- */
function load(){
 return Promise.all([fetch('/codex/characters.json').then(function(r){return r.json()}),fetch('/codex/enemies.json').then(function(r){return r.json()})]).then(function(a){D.chars=a[0];D.foes=a[1];D.byId={};D.chars.characters.forEach(function(c){D.byId[c.id]=c});});
}
function charText(c){return [c.name,c.shortName,c.title,c.role,c.faction,c.group,c.aliases.join(' '),c.tags.join(' '),c.backstory,c.appearance,c.personality].join(' ').toLowerCase()}
function foeText(f){return [f.name,f.epithet,f.tier,f.description,f.lore,f.attackName].join(' ').toLowerCase()}

/* ---------- filters ---------- */
function fillSelect(id,label,opts){var s=$(id);s.textContent='';s.appendChild(el('option',{value:'',text:label}));opts.forEach(function(o){s.appendChild(el('option',{value:o[0],text:o[1]}))})}
function setupFilters(){
 var cs=D.chars.characters;
 fillSelect('cx-faction','All factions',D.chars.factions.map(function(f){return [f.name,f.name]}));
 var groups={};cs.forEach(function(c){groups[c.group]=(groups[c.group]||0)+1});
 fillSelect('cx-group','All groups',Object.keys(groups).sort().map(function(g){return [g,nice(g)+' ('+groups[g]+')']}));
 fillSelect('cx-role','Tower or hero',[['tower','Tower'],['hero','Hero']]);
 var tags={};cs.forEach(function(c){c.tags.forEach(function(t){tags[t]=(tags[t]||0)+1})});
 fillSelect('cx-tag','Any tag',Object.keys(tags).sort().map(function(t){return [t,t+' ('+tags[t]+')']}));
}
function readControls(){state.q=$('cx-q').value.trim().toLowerCase();state.faction=$('cx-faction').value;state.group=$('cx-group').value;state.role=$('cx-role').value;state.tag=$('cx-tag').value}
function writeControls(){$('cx-q').value=state.q;$('cx-faction').value=state.faction;$('cx-group').value=state.group;$('cx-role').value=state.role;$('cx-tag').value=state.tag}

/* ---------- grid ---------- */
function gridChars(){
 var cs=D.chars.characters.filter(function(c){
  if(state.faction&&c.faction!==state.faction)return false;
  if(state.group&&c.group!==state.group)return false;
  if(state.role&&c.standRole.role!==state.role)return false;
  if(state.tag&&c.tags.indexOf(state.tag)<0)return false;
  if(state.q&&charText(c).indexOf(state.q)<0)return false;return true});
 var g=$('cx-grid');g.className='cx-grid';g.textContent='';
 cs.forEach(function(c){g.appendChild(el('button',{type:'button',class:'cx-card','data-id':c.id,'aria-current':state.sel===c.id?'true':'false','aria-label':c.name+', '+c.title,onclick:function(){select(c.id)}},[
  el('img',{src:'/codex/'+c.sprite,alt:'',width:84,height:92,loading:'lazy',decoding:'async'}),el('span',{class:'n',text:c.shortName}),el('span',{class:'t',text:c.title}),el('span',{class:'cx-chip sm',text:c.group==='hero'?'hero':c.group})]))});
 $('cx-count').textContent=cs.length+' of '+D.chars.characters.length+' characters'+(cs.length?'':'. Nothing matches, try clearing a filter.');
}
function gridFoes(){
 var fs=D.foes.enemies.filter(function(f){if(state.q&&foeText(f).indexOf(state.q)<0)return false;if(state.group&&f.tier!==state.group)return false;return true});
 var g=$('cx-grid');g.className='cx-grid';g.textContent='';
 fs.forEach(function(f){g.appendChild(el('button',{type:'button',class:'cx-card','data-id':f.id,'aria-current':state.sel===f.id?'true':'false','aria-label':f.name,onclick:function(){select(f.id)}},[
  el('img',{src:'/codex/'+f.sprite,alt:'',width:84,height:92,loading:'lazy',decoding:'async'}),el('span',{class:'n',text:f.name}),el('span',{class:'t',text:f.epithet||''}),el('span',{class:'cx-chip sm',text:f.tier})]))});
 $('cx-count').textContent=fs.length+' of '+D.foes.enemies.length+' enemies';
}
function gridAreas(){
 var as=D.foes.areas.filter(function(a){return !state.q||[a.name,a.epithet,a.description,a.lore].join(' ').toLowerCase().indexOf(state.q)>=0});
 var g=$('cx-grid');g.className='cx-grid cx-areas';g.textContent='';
 as.forEach(function(a){g.appendChild(el('button',{type:'button',class:'cx-area','data-id':a.id,'aria-current':state.sel===a.id?'true':'false',onclick:function(){select(a.id)}},[el('div',{class:'n',text:a.index+'. '+a.name}),el('div',{class:'t',text:a.epithet})]))});
 $('cx-count').textContent=as.length+' of '+D.foes.areas.length+' areas';
}
function render(){
 var ctr=$('cx-controls');
 ['cx-faction','cx-role','cx-tag'].forEach(function(id){$(id).parentNode.hidden=state.tab!=='chars'});
 $('cx-group').parentNode.hidden=state.tab==='areas';
 if(state.tab==='foes'){fillSelect('cx-group','All tiers',['regular','elite','boss','final'].map(function(t){return [t,nice(t)]}));$('cx-group').value=state.group}
 if(state.tab==='chars'){var gs={};D.chars.characters.forEach(function(c){gs[c.group]=(gs[c.group]||0)+1});fillSelect('cx-group','All groups',Object.keys(gs).sort().map(function(g){return [g,nice(g)+' ('+gs[g]+')']}));$('cx-group').value=state.group}
 if(state.tab==='chars')gridChars();else if(state.tab==='foes')gridFoes();else gridAreas();
 renderPanel();
}

/* ---------- panel ---------- */
function closePanel(){state.sel='';history.replaceState(null,'',location.pathname+location.search);render()}
function select(id){state.sel=id;history.replaceState(null,'','#'+id);render();var p=$('cx-panel');p.scrollTop=0;if(matchMedia('(max-width:980px)').matches){document.body.style.overflow='hidden';$('cx-panel').querySelector('.cx-close').focus()}}
function renderPanel(){
 var p=$('cx-panel'),lay=$('cx-layout');p.textContent='';
 var item=null,kind=state.tab;
 if(state.sel){if(kind==='chars')item=D.byId[state.sel];else if(kind==='foes')item=D.foes.enemies.filter(function(f){return f.id===state.sel})[0];else item=D.foes.areas.filter(function(a){return a.id===state.sel})[0]}
 if(!item){p.hidden=true;lay.className='cx-layout nopanel';document.body.style.overflow='';return}
 p.hidden=false;lay.className='cx-layout';
 p.appendChild(el('button',{type:'button',class:'cx-close','aria-label':'Close details',onclick:closePanel}));
 p.querySelector('.cx-close').innerHTML=ICON_X;
 if(kind==='chars')panelChar(p,item);else if(kind==='foes')panelFoe(p,item);else panelArea(p,item);
 if(!matchMedia('(max-width:980px)').matches)document.body.style.overflow='';
}
function chipRow(arr,onclick){return el('div',{class:'cx-chips'},arr.filter(Boolean).map(function(t){return onclick?el('button',{type:'button',class:'cx-chip',text:t,onclick:function(){onclick(t)}}):el('span',{class:'cx-chip',text:t})}))}
function panelChar(p,c){
 p.appendChild(el('div',{class:'cx-head'},[el('img',{src:'/codex/'+c.sprite,alt:c.name,width:104,height:114}),el('div',null,[el('h2',{text:c.name}),el('div',{class:'sub',text:c.title}),
  c.aliases.length||c.formerNames.length?el('div',{class:'cx-note',text:[c.aliases.length?'Also: '+c.aliases.join(', '):'',c.formerNames.length?'Formerly: '+c.formerNames.map(function(f){return f.name}).join(', ')+' (Stand)':''].filter(Boolean).join('. ')}):null])]));
 p.appendChild(chipRow([c.faction,c.role,c.rarity,c.group==='hero'?'Stand hero':c.group?'Stand '+c.group:''].filter(Boolean)));
 p.appendChild(sec('Appearance',para(c.appearance)));
 var pers=[];if(c.personality)pers.push(para(c.personality));
 p.appendChild(sec('Personality and traits',c.traits.length?chipRow(c.traits):emptyP()));
 if(c.quirks.length)p.appendChild(sec('Quirks',list(c.quirks)));
 p.appendChild(sec('Backstory',para(c.backstory)));
 p.appendChild(sec('Quotes',c.quotes.length?el('div',null,c.quotes.map(function(q){return el('p',{class:'cx-quote',text:'“'+q+'”'})})):emptyP()));
 p.appendChild(sec('Relationships',c.relationships.length?el('ul',null,c.relationships.map(function(r){var o=D.byId[r.with];return el('li',null,[o?el('button',{type:'button',class:'cx-link',text:o.shortName,onclick:function(){select(o.id)}}):r.with,' ('+r.kind+'): '+r.text])})):emptyP('No source names anyone yet.')));
 var a=c.abilities,pa=a.passive;
 var ab=el('div',null,[el('p',null,[el('b',{text:pa.name+'. '}),pa.description]),kv(Object.keys(pa.effects||{}).map(function(k){return [nice(k),pa.effects[k]]}))]);
 a.actives.forEach(function(x){ab.appendChild(h4('Starting weapon'));ab.appendChild(el('p',null,[el('b',{text:x.name+'. '}),x.description]));ab.appendChild(kv([['Interval (s)',x.numbers.intervalSeconds],['Damage',x.numbers.damage],['Max range',x.numbers.maxRange],['Radius',x.numbers.radius],['Evolves into',x.evolvedForms]]))});
 p.appendChild(sec('Abilities in Airron’s Fall',ab));
 p.appendChild(sec('Mechanic tags',c.tags.length?chipRow(c.tags,function(t){state.tag=t;writeControls();history.replaceState(null,'',location.pathname);state.sel='';render();window.scrollTo({top:0,behavior:'smooth'})}):emptyP()));
 var ap=el('div');
 c.appearances.forEach(function(x,i){ap.appendChild(appearance(c,x,i===0))});
 p.appendChild(sec('Where they show up',ap));
 var so=c.sources;p.appendChild(srcLine(['Data: '+Object.keys(so).filter(function(k){return so[k]}).map(function(k){return nice(k)+' '+so[k]}).join(' · ')]));
}
function appearance(c,x,open){
 var inner=[];
 if(x.game==='airrons-fall'){
  var u=x.unlock;inner.push(h4('How you unlock them'));inner.push(u.title?el('p',null,[el('b',{text:u.title+'. '}),u.description+(u.hint?' Hint: '+u.hint:'')]):emptyP());
 }else if(x.game==='airrons-quest'){
  var k=x.kit;
  inner.push(kv([['Starts in party',k.startsInParty?'Yes':'No'],['Class',k.startingClass+' ('+(k.classRole||'')+')'],['Subclass',k.startingSubclass+' ('+(k.subclassRole||'')+')'],['Kit template',k.kitTemplate]]));
  if(k.signatureAbility){inner.push(h4('Signature'));inner.push(el('p',null,[el('b',{text:k.signatureAbility.name+'. '}),nice(k.signatureAbility.kind)+', '+fmt(k.signatureAbility.params)]))}
  inner.push(h4('Class abilities'));inner.push(list(k.classAbilities.map(function(a){return a.name+' (lv '+a.unlockLevel+'): '+a.blurb})));
  inner.push(h4('Subclass abilities'));inner.push(list(k.subclassAbilities.map(function(a){return a.name+' (lv '+a.unlockLevel+'): '+a.blurb})));
  if(k.baseStatsTemplate)inner.push(kv([['Base stats (template)',k.baseStatsTemplate]]));
  var s=x.story;inner.push(h4('In the story'));
  if(s.displayName||s.title||s.wardfire)inner.push(kv([['Shown as',s.displayName],['Story title',s.title],['Wardfire',s.wardfire?s.wardfire.wardfire+', '+s.wardfire.place:'']]));
  inner.push(s.notes.length?el('ul',null,s.notes.map(function(n){return el('li',null,[n.text+' ',el('span',{class:'cx-note',text:'('+n.ref+')'})])})):emptyP('Not in the story script.'));
 }else if(x.game==='airrons-stand'){
  var d=x.design;
  if(d){inner.push(kv([['Stand role',x.role],['Group',d.group],['Role name',d.roleName],['Cost',d.cost]]));
   inner.push(h4('Mechanic'));inner.push(para(d.mechanic));
   if(d.base)inner.push(kv([['Base',d.base]]));
   if(d.paths&&d.paths.length){inner.push(h4('Upgrade paths'));d.paths.forEach(function(pp,i){inner.push(el('p',{class:'cx-path'},[el('b',{text:'Path '+(i+1)+', '+pp.name+'. '}),pp.identity+' ',el('span',{class:'cx-note',text:pp.tiers.join(' > ')})]))});}
   if(d.counters)inner.push(kv([['Counters',Array.isArray(d.counters)?d.counters.join(', '):Object.keys(d.counters).map(function(k){return k+' '+d.counters[k]}).join(', ')]]));
  }else inner.push(emptyP('Not in the Stand design.'));
  var b=x.currentBuild;inner.push(h4('Current build'));
  if(b&&b.inBuild){inner.push(kv([['Slot',b.slot],['Kind',b.kind],['Shown as',b.name+' ('+b.role+')'],['Cost',b.cost],['Description',b.description],['Base',b.baseKind+', range '+b.range+', rate '+b.rate+', damage '+b.damage+', pierce '+b.pierce]]));
   if(b.upgradePaths)b.upgradePaths.forEach(function(pp,i){inner.push(el('p',{class:'cx-path'},[el('b',{text:'Path '+(i+1)+'. '}),el('span',{class:'cx-note',text:pp.map(function(u){return u.name}).join(' > ')})]))});
   if(b.heroPerks)inner.push(el('p',{class:'cx-path'},[el('b',{text:'Hero perks. '}),el('span',{class:'cx-note',text:b.heroPerks.join(', ')})]));
  }else inner.push(emptyP('Not in the playable build yet.'));
  if(b&&b.campfireMenuHost)inner.push(kv([['Campfire menu',b.campfireMenuHost]]));
 }
 var t=x.title+(x.aka?' ('+x.aka+')':'');
 var chip=x.game==='airrons-fall'?'playable':x.game==='airrons-quest'?'work in progress':(x.role||'');
 inner.push(srcLine(x.sources));
 return det(t,chip,inner,open);
}
function panelFoe(p,f){
 p.appendChild(el('div',{class:'cx-head'},[el('img',{src:'/codex/'+f.sprite,alt:f.name,width:104,height:114}),el('div',null,[el('h2',{text:f.name}),el('div',{class:'sub',text:f.epithet})])]));
 p.appendChild(chipRow([f.tier,f.baseKind]));
 p.appendChild(sec('What it is',para(f.description)));
 p.appendChild(sec('Lore',para(f.lore||f.bible)));
 p.appendChild(sec('Attack',f.attackName?el('p',null,[el('b',{text:f.attackName+'. '}),f.attackText]):emptyP()));
 p.appendChild(sec('When it shows up',para(f.appears)));
 var st=kv(Object.keys(f.stats||{}).map(function(k){return [nice(k),f.stats[k]]}));
 p.appendChild(sec('Numbers',st||emptyP()));
 var ap=el('div');f.appearances.forEach(function(a){ap.appendChild(det(a.game==='airrons-fall'?'Airron’s Fall':a.game==='airrons-quest'?'Airron’s Quest':'Airron’s Stand',a.role,[kv([['Shown as',a.displayName],['Stats',a.stats],['Art',a.art]])].filter(Boolean),false))});
 p.appendChild(sec('Where they show up',ap));
 p.appendChild(srcLine(f.sources));
}
function panelArea(p,a){
 p.appendChild(el('div',{class:'cx-head'},[el('div',null,[el('h2',{text:a.name}),el('div',{class:'sub',text:a.epithet})])]));
 p.appendChild(sec('The place',para(a.description)));
 p.appendChild(sec('Lore',para(a.lore)));
 p.appendChild(sec('Mission',a.mission?el('p',null,[el('b',{text:a.mission.title+'. '}),a.mission.text]):emptyP()));
 p.appendChild(sec('Hazard',a.hazard&&a.hazard.kind!=='none'?el('p',null,[el('b',{text:a.hazard.name+'. '}),a.hazard.text]):emptyP('No hazard.')));
 p.appendChild(sec('Foes here',para(a.mixText)));
 p.appendChild(srcLine([a.source]));
}

/* ---------- boot ---------- */
function setTab(t,keep){state.tab=t;state.sel=keep||'';['chars','foes','areas'].forEach(function(k){$('tab-'+k).setAttribute('aria-selected',k===t?'true':'false')});if(!keep){state.group='';state.faction='';state.role='';state.tag=''}writeControls();render()}
function fromHash(){var h=decodeURIComponent(location.hash.replace('#',''));if(!h)return;
 if(D.byId[h]){state.tab='chars';state.sel=h}
 else if(D.foes.enemies.some(function(f){return f.id===h})){state.tab='foes';state.sel=h}
 else if(D.foes.areas.some(function(a){return a.id===h})){state.tab='areas';state.sel=h}
 ['chars','foes','areas'].forEach(function(k){$('tab-'+k).setAttribute('aria-selected',k===state.tab?'true':'false')})}
load().then(function(){
 setupFilters();fromHash();
 ['cx-q','cx-faction','cx-group','cx-role','cx-tag'].forEach(function(id){$(id).addEventListener(id==='cx-q'?'input':'change',function(){readControls();render()})});
 $('cx-clear').addEventListener('click',function(){state.q='';state.faction='';state.group='';state.role='';state.tag='';writeControls();render()});
 ['chars','foes','areas'].forEach(function(k){$('tab-'+k).addEventListener('click',function(){setTab(k)})});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&state.sel)closePanel()});
 addEventListener('hashchange',function(){fromHash();render()});
 render();
}).catch(function(e){$('cx-count').textContent='Could not load the codex data. Try refreshing.';console.error(e)});
})();
