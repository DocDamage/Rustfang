import { writeFileSync, existsSync, statSync } from 'node:fs';
import { ALL_IDS } from '../../src/config/fighters.js';
import { driverOf } from '../../src/drivers/roster.js';

const folder = new URL('./review/detail/', import.meta.url);
const capture = key => {
  const pose = 'poses/'+key+'.png', roster = 'roster/'+key+'.png';
  const modified = path => statSync(new URL(path,folder),{throwIfNoEntry:false})?.mtimeMs ?? 0;
  return modified(pose)>modified(roster) ? pose : roster;
};
const sections = [
  ['Drivers', ALL_IDS.flatMap(id=>[false,true].map(alt=>{
    const key = id+(alt?'-alt':'');
    return [capture(key),driverOf(id,alt).name,key];
  }))],
  ['Pedestrians',Array.from({length:7},(_,i)=>['../spring/corrected/enhanced'+i*5+'stride.jpg','Stride '+(i+1),'Five-character group'])],
  ['Machines',['vesper','scent-trail','baker-street-alt','mayfly-ii','punchline'].flatMap(id=>['car','robot'].map(form=>['../motion/'+id+'-'+form+'.jpg',id,form]))]
];
const compare = ['baseline/sawtooth-medium.png','improved/sawtooth-native.png'];
const escape = name=>name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const exists=path=>existsSync(new URL(path,folder));
const cards = sections.map(([section,items],i)=>'<section id="set'+i+'" '+(i?'hidden':'')+'>'+items.filter(([path])=>exists(path)).map(([path,title,id])=>
  `<a href="${path}" target="_blank" rel="noopener"><img loading="lazy" alt="${escape(title)}" src="${path}"><b>${escape(title)}</b><small>${escape(id)}</small></a>`).join('')+'</section>').join('');
const proof = compare.every(exists) ? `<section id="set3" hidden><div class="compare"><img src="${compare[0]}" alt="Before"><img id="after" src="${compare[1]}" alt="After"><span>After</span><span>Before</span></div>
<input aria-label="Reveal improved view" type="range" value="50" oninput="document.getElementById('after').style.clipPath='inset(0 '+(100-this.value)+'% 0 0)'">
<p>Same camera, 900 × 640 display. Drag to compare the old Medium render with native resolution and revised shading.</p></section>` : '';
writeFileSync(new URL('index.html',folder),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rustfang · Model review</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:22px;background:#131417;color:#f3efdf;font:16px system-ui;max-width:1540px}
h1{font-size:clamp(23px,3vw,40px);margin:0}em{font-style:normal;color:#ff852e}
nav{display:flex;flex-wrap:wrap;gap:6px;padding:14px 0 20px}
button{cursor:pointer;background:#303239;color:inherit;font:bold 15px system-ui;border:0;border-radius:3px;padding:11px 16px}
button[aria-pressed=true]{background:#c5d941;color:#151719}
section:not([hidden]){display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))}
#set1,#set2{grid-template-columns:repeat(auto-fit,minmax(min(100%,530px),1fr))}
a{background:#24262c;color:inherit;text-decoration:none;border:1px solid #41424a;overflow:hidden;border-radius:5px}
a:hover{border-color:#ff852e}img{width:100%;display:block}b,small{display:block;padding:10px 14px 0}small{color:#c3c2c6;padding:3px 14px 13px}
#set3{max-width:900px;grid-template-columns:1fr;margin:auto}input{width:100%;accent-color:#c5d941}.compare{position:relative}
#after{position:absolute;inset:0;clip-path:inset(0 50% 0 0)}span{position:absolute;top:10px;left:10px;background:#151719;padding:4px 10px}span+span{left:auto;right:10px}p{margin:0}
</style><h1><em>RUSTFANG</em> / Model review</h1>
<nav>${[...sections.map(([name])=>name),...(proof?['Compare detail']:[])].map((name,i)=>'<button aria-pressed="'+(!i)+'">'+name+'</button>').join('')}</nav>
${cards}${proof}
<script>const buttons=[...document.querySelectorAll('button')];buttons.forEach((button,i)=>button.onclick=()=>buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);document.getElementById('set'+j).hidden=i!==j}))</script></html>`);
