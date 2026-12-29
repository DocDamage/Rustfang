import { installFont } from '../lettering/font.js';
import { customize, parseKey, recipe, sources, styles, total } from './catalog.js';
import { activities, collections, gearNames, pageOf, pageSize, slotOf } from './collections.js';
import { reviewDialog, reviewStore } from './review.js';
import { turntable } from './turntable.js';
import { stylist } from './stylist.js';

const el=id=>document.getElementById(id);
const say=text=>{el('message').textContent=text;};
const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on));
const review=reviewStore();
const {data}=review;
const people=sources.map(id=>recipe(id));
const list=people.map(p=>p.id.toUpperCase()+' · '+p.role);
el('numbers').textContent=sources.length.toLocaleString('en-US')+' originals  /  '+
  total.toLocaleString('en-US')+' remixes';
let player, fits, current, loading=0;
const sync=stylist(()=>current,(look,patch)=>{
  if(patch)player.change(patch);
  open(look,false,true);
});
function restyle(number) {
  const base=recipe(current.id,number);
  const {gearChoice,actionChoice,colors}=current;
  open(el('keep').checked?customize(base,gearChoice,actionChoice,colors):base);
}
const tabs=collections.map((name,page)=>{
  const button=document.createElement('button');
  button.textContent=name;
  button.onclick=()=>restyle(page*pageSize+slotOf(current.number));
  el('collections').append(button);
  return button;
});
const tiles=Array.from({length:pageSize},(_,index)=>{
  const button=document.createElement('button'), canvas=document.createElement('canvas');
  const tag=document.createElement('b');
  button.append(canvas,tag,document.createElement('em'));
  el('looks').append(button);
  button.onclick=()=>restyle(pageOf(current.number)*pageSize+index+1);
  return canvas;
});
for (const text of list) el('people').append(new Option(text,text));

function show() {
  const {state}=player;
  const {id,key,number,role,title,print}=current;
  const page=pageOf(number), offset=page*pageSize;
  const fit=fits?.[slotOf(number)];
  sync(current,fit);
  tabs.forEach((b,i)=>pressed(b,i===page));
  el('range').textContent=(offset+1)+'–'+(offset+pageSize)+' of '+styles.length;
  el('looks').setAttribute('aria-busy',String(!fits));
  const issue=data.issues[id];
  const saved=!!data.saved[key], rejected=!!data.rejected[key];
  el('source').textContent=id.toUpperCase()+'   /   '+(current.who+1)+' of '+people.length;
  el('role').textContent=role;
  el('key').textContent=key.split('~')[0].toUpperCase()+(key.includes('~')?' • Custom':'')+'  •  '+current.name;
  el('style').textContent=title;
  el('left').hidden=!state.compare;
  el('right').textContent=String(number).padStart(2,'0')+' / '+title;
  el('screen').classList.toggle('solo',!state.compare);
  const c=current.colors??{};
  el('chips').replaceChildren(...[c.top??current.top,c.pants??current.bottom,c.trim??current.accent].map(color=>{
    const chip=document.createElement('i');
    chip.style.backgroundColor='#'+color;
    return chip;
  }));
  const cut=fit?.cut==='original'?'':fit?.cut;
  el('traits').textContent=[current.mood,cut,print,gearNames[fit?.gear]].filter(Boolean).join('  /  ');
  el('activity').hidden=!fit?.activity;
  pressed(el('activity'),state.mode==='idle');
  if (fit?.activity) el('activity').textContent=(state.mode==='idle'?'Stop  ·  ':'▶  ')+activities[fit.activity];
  el('parts').textContent=fit?['Rig '+fit.headId.toUpperCase(),'Outfit '+fit.outfitId.toUpperCase(),
    fit.reason].filter(Boolean).join(' · '):'Checking fit…';
  const donor=fit && fit.headId!==fit.outfitId ? current.donor : null;
  el('donor').hidden=!donor;
  if (donor) el('donor').textContent='Inspect original '+donor.toUpperCase()+' ↗';
  el('count').textContent=review.count;
  el('flag').textContent=issue?'Clear flag':'Flag';
  el('save').textContent=saved?'★ Saved':'☆ Save look';
  el('reject').textContent=rejected?'Restore':'Reject';
  el('save').disabled=!!issue && !saved || !fits;
  el('reject').disabled=!fits;
  pressed(el('save'),saved);
  pressed(el('reject'),rejected);
  for (const [i,tile] of tiles.entries()) {
    const variant=recipe(id,offset+i+1), k=number===variant.number?key:variant.key;
    const btn=tile.parentElement;
    btn.title=variant.title;
    btn.setAttribute('aria-label',variant.title);
    btn.querySelector('b').textContent=variant.key.slice(7);
    pressed(btn,variant.number===number);
    btn.classList.toggle('rejected',!!data.rejected[k]);
    btn.lastChild.textContent=data.saved[k]?'★':data.rejected[k]?'×':'';
  }
  for (const b of el('focus').children) pressed(b,b.dataset.focus===state.focus);
  for (const id of ['compare','spin','gear']) pressed(el(id),state[id]);
  el('pose').value=state.mode;
  el('pause').disabled=state.mode==='stand';
  el('pause').textContent=state.paused?'Play':'Pause';
}

async function open(look,force=false,edit=false) {
  const page=pageOf(look.number);
  const reload=force || current?.id!==look.id || !fits || pageOf(current.number)!==page;
  if (current?.id!==look.id || force) el('issue').value=data.issues[look.id]||'';
  current=look;
  const {id,number}=look;
  history.replaceState(null,'','#'+look.key);
  player.change({number:slotOf(number)});
  if(!edit&&look.actionChoice)player.change({mode:look.activity?'idle':'stand',focus:'body',paused:false});
  if(!reload)player.style(slotOf(number),look);
  if (reload) {
    fits=null;
    delete document.body.dataset.ready;
  }
  say(data.issues[id]?'Flagged for repair':'');
  show();
  if (!reload) return;
  const request=++loading;
  el('status').textContent='Loading '+id.toUpperCase()+'…';
  el('status').hidden=false;
  try {
    const variants=[recipe(id),...Array.from({length:pageSize},(_,i)=>recipe(id,page*pageSize+i+1))];
    const fitted=await player.load(variants,tiles,review.blocked());
    if (request!==loading) return;
    fits=fitted;
    player.style(slotOf(number),look);
    show();
    el('status').hidden=true;
    document.body.dataset.ready=look.id;
  } catch (e) {
    if (request!==loading) return;
    el('status').textContent=e.message+' Use Reload art to retry.';
    console.error(e);
  }
}
function step(delta) {
  const id=sources[(current.who+sources.length+delta)%sources.length];
  open(recipe(id,current.number));
}
function wire() {
  reviewDialog(review,open);
  el('lookup').onsubmit=e=>{
    e.preventDefault();
    const q=el('search').value.toLowerCase().trim();
    const exact=parseKey(q);
    const i=list.findIndex(s=>s.toLowerCase().includes(q));
    if (!q || !exact && i<0) return say('No match. Try RF017A.');
    open(exact?.number?exact:recipe(exact?.id??sources[i],current.number));
    el('search').value='';
  };
  el('prev').onclick=()=>step(-1);
  el('next').onclick=()=>step(1);
  el('random').onclick=()=>{
    const available=people.filter(p=>!data.issues[p.id]);
    if (!available.length) return say('All originals flagged.');
    for (let attempt=0;attempt<100;attempt++) {
      const id=available[Math.floor(Math.random()*available.length)].id;
      const look=recipe(id,1+Math.floor(Math.random()*styles.length));
      if (!data.rejected[look.key]) return open(look);
    }
    say('No available look found.');
  };
  el('reload').onclick=()=>open(current,true);
  el('donor').onclick=()=>open(recipe(current.donor,1));
  const change=patch=>{player.change(patch);show();};
  const {state}=player;
  for (const b of el('focus').children) {
    b.onclick=()=>change({focus:b.dataset.focus,mode:'stand',angle:0,spin:false,paused:false});
  }
  el('turn').onclick=()=>change({angle:state.angle+Math.PI/2,spin:false});
  el('pose').onchange=e=>change({mode:e.target.value,focus:'body',paused:false});
  el('activity').onclick=()=>change({mode:state.mode==='idle'?'stand':'idle',focus:'body',paused:false});
  for (const [id,field] of [['spin','spin'],['pause','paused'],['compare','compare'],['gear','gear']]) {
    el(id).onclick=()=>change({[field]:!state[field]});
  }
  el('reset').onclick=()=>change({mode:'stand',focus:'body',spin:false,paused:false,angle:0,compare:true,gear:true});
  for (const [id,kind] of [['save','saved'],['reject','rejected']]) el(id).onclick=()=>{
    const ok=review.update(kind,current.key,!data[kind][current.key]);
    show();
    say(ok?'Review updated':'Session only. Export before leaving.');
  };
  el('flag').onclick=()=>{
    const id=current.id;
    if (!data.issues[id] && !el('issue').value) return say('Select a defect first.');
    const ok=review.update('issues',id,data.issues[id]?null:el('issue').value);
    open(current,true);
    if (!ok) say('Session only. Export before leaving.');
  };
  addEventListener('hashchange',()=>{
    const look=parseKey(location.hash.slice(1));
    if (look?.number) open(look);
  });
  addEventListener('keydown',e=>{
    if (el('book').open || e.altKey || e.ctrlKey || e.metaKey || /INPUT|SELECT/.test(e.target.tagName)) return;
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault();
      const i=(current.number-1+styles.length+(e.key==='ArrowLeft'?-1:1))%styles.length;
      restyle(i+1);
    }
  });
}
try {
  await installFont();
  player=turntable(el('stage'));
  wire();
  const link=parseKey(location.hash.slice(1));
  await open(link?.number?link:recipe('rf017a',1));
} catch (error) {
  el('status').textContent='Could not start the 3D view. '+error.message;
  console.error(error);
}
