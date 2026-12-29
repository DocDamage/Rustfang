// Generate a single-file review gallery from the two club-live --smoke runs.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {stories} from '../../src/render/world/club-stories.js';
import {programs} from '../../src/stages/clubs/program.js';

const dir=process.env.TRIP_CAPTURE||'/tmp/club-live';
const clubs=Array.from(stories,([title,bill])=>{
 const pics=['served','friend','live'].map(tag=>{
  const bytes=readFileSync(join(dir,bill.seed+'-'+tag+'.jpg'));
  if(bytes.readUInt16BE(0)!==0xffd8)throw Error('Missing JPEG for '+title+' '+tag);
  return bytes.toString('base64');
 });
 return {...bill,...programs.get(title),pics};
});
const output=join(dir,'Rustfang_Club_Guide.html');
writeFileSync(output,`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rustfang • After Hours</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#100d15;color:#fbf2dc;font:16px/1.5 system-ui,sans-serif}
main{max-width:1240px;margin:auto;padding:clamp(14px,3vw,44px)}
header,nav,.controls,.meta,.pager{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
header{padding-bottom:22px;border-bottom:1px solid #51343e}
h1,h2,p{margin:0} h1,h2{font:italic bold clamp(34px,5vw,58px)/1.07 Georgia,serif}
h1{color:#ffdc9f} h2{font-size:clamp(28px,3vw,38px)}
small,.label{font-size:12px;text-transform:uppercase;font-weight:750;letter-spacing:.14em;color:#fa9eaf}
select,button{font:inherit;color:inherit;background:#241c28;border:1px solid #68505b;border-radius:6px;
  padding:10px 14px;cursor:pointer}
select{max-width:100%} button:hover,select:hover{border-color:#ffe0ab}
button[aria-pressed=true]{color:#241421;background:#ffd08e;border-color:#ffd08e;font-weight:650}
nav{margin:20px 0} .pager{justify-content:start;gap:6px}
article{display:grid;grid-template-columns:minmax(0,1fr) 266px;gap:24px}
img{width:100%;aspect-ratio:16/9;border-radius:6px;display:block;background:#201a21}
aside{border-top:2px solid #dba36c;padding-top:14px}
aside p{font-size:15px;margin-top:4px}
section{margin-top:16px;border-top:1px solid #46333b;padding-top:12px}
ol{padding-left:1.28em;margin:6px 0}
li::marker{color:#d09a76}
.meta{padding:12px 0;font-size:14px;color:#e5cdbb}
footer{border-top:1px solid #51343e;margin-top:22px;padding-top:16px;color:#c2aebe;font-size:13px}
kbd{color:#231523;font:bold 13px system-ui;background:#ffe4b7;border-radius:4px;padding:2px 6px;margin-right:4px}
@media(max-width:900px){article{grid-template-columns:1fr}aside{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  section{margin:0;padding:0;border:0}}
@media(max-width:550px){aside{display:block}section{margin-top:14px}nav button{font-size:14px;padding:9px 12px}}
</style>
<main>
<header><div><small>Rustfang &nbsp; / &nbsp; 30 clubs &nbsp; • &nbsp; 90 in-game captures</small><h1>After Hours</h1>
  </div><select aria-label="Choose a venue" id="venue"></select></header>
<nav><div class="controls" id="tabs"><button>Bar</button><button>Regulars</button><button>Stage</button></div>
<div class="pager"><button id="back" aria-label="Previous club">←</button><span id="counter"></span>
  <button id="forward" aria-label="Next club">→</button></div></nav>
<article><div><img id="frame" alt=""><div class="meta"><span id="caption"></span>
  <span>960 × 540 &nbsp; / &nbsp; Game HUD on</span></div></div>
<aside><div><small id="district"></small><h2 id="title"></h2></div>
<section><div class="label">Behind the bar</div><p id="host"></p><p id="drink"></p></section>
<section><div class="label">Regulars by the door</div><p id="regulars"></p><p id="detail"></p></section>
<section><div class="label">On the playbill</div><ol id="bills"></ol></section></aside></article>
<footer><p><kbd>H</kbd> Talk, select or cheer &nbsp; <kbd>J</kbd> Next choice &nbsp; <kbd>R</kbd> Cancel or exit</p>
<p>In the gallery use ← and → to change clubs. Press 1, 2 or 3 to switch views.
  Names, stories and drinks belong to the fictional game world.</p>
<p>Map data © OpenStreetMap contributors · openstreetmap.org/copyright &nbsp; / &nbsp; USGS 3DEP</p></footer>
</main>
<script>
const data=${JSON.stringify(clubs).replaceAll("<","\\u003c")};
const el=id=>document.getElementById(id),put=(id,t)=>el(id).textContent=t;
const tabs=[...el('tabs').children],venue=el('venue');
let index=0,view=2;
data.forEach((v,i)=>venue.add(new Option(String(i+1).padStart(2,'0')+'   '+v.title+'   •   '+v.town,i)));
function show(i=index,k=view){
 index=(i+data.length)%data.length;view=k;
 const v=data[index],bill=v.shows[v.seed%3];
 venue.selectedIndex=index;
 tabs.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===view));
 put('counter',String(v.seed).padStart(2,'0')+' / 30');
 put('district',v.town+(v.seed<=13?' • CT':v.seed<=19?' • NY':' • NV'));put('title',v.title);
 put('host',v.host+' pours the '+v.drink+'.');put('drink',v.recipe+'.');
 put('regulars',v.guests.join(' and '));put('detail','Ask about the '+v.relic.toLowerCase()+'.');
 el('bills').replaceChildren(...v.shows.map(name=>{const li=document.createElement('li');li.textContent=name;
  return li}));
 const cap=[v.host+'   /   '+v.drink,v.guests[0]+'   /   House stories',bill+'   /   Live set'][k];
 put('caption',cap);el('frame').alt=v.title+' — '+cap;
 el('frame').src='data:image/jpeg;base64,'+v.pics[k];
}
venue.onchange=()=>show(venue.selectedIndex);
tabs.forEach((btn,k)=>btn.onclick=()=>show(index,k));
el('back').onclick=()=>show(index-1);el('forward').onclick=()=>show(index+1);
document.addEventListener('keydown',e=>{
 if(e.target===venue||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='ArrowLeft')show(index-1);
 if(e.key==='ArrowRight')show(index+1);
 if(['1','2','3'].includes(e.key))show(index,+e.key-1);
});
show();
</script></html>
`);
console.log(output);
