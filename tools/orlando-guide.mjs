import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const roads=Array.from({length:4},(_,i)=>JSON.parse(gunzipSync(readFileSync('assets/stages/orlando/roads'+i+'.gz'))))
  .flat();
const wet=gunzipSync(readFileSync('assets/stages/orlando/water.gz'));
const svg=[`<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1800">
<rect width="1500" height="1800" fill="#121f31"/>
<style>text{font-family:Arial,sans-serif;fill:#ffefd0;font-weight:bold}.label{paint-order:stroke;stroke:#121f31;
  stroke-width:7px;font-size:24px}</style>
<text x="40" y="67" font-size="45">ORLANDO   /   GRIFTWORLD</text>
<text x="40" y="112" font-size="22">15 × 16 KM   •   IN-GAME COVERAGE</text>
<text x="1420" y="87" font-size="28">N ↑</text>
<g transform="translate(0 140)">
<rect width="1500" height="1600" fill="#1b393e"/>`];
const water=[];
for(let j=0;j<800;j++){
  let start=-1;
  for(let i=0;i<=750;i++){
    const k=3751*j*5+i*5;
    if(i!==750&&(wet[k>>3]&(128>>(k&7)))){if(start<0)start=i;}
    else if(start!==-1){water.push(`M${start*2} ${j*2}h${(i-start)*2}v2H${start*2}Z`);start=-1;}
  }
}
svg.push(`<path fill="#307fb0" d="${water.join('')}"/>`);
for(const major of [false,true]){
  const paths=[];
  for(const [,w,path] of roads)if((w>=12)===major){
    paths.push('M'+path.map(([x,z])=>Math.round(400+x/100)+','+Math.round(1100+z/100)).join(' '));
  }
  svg.push(`<path d="${paths.join('')}" fill="none" stroke="${major?
    '#ffc467':'#8bafa2'}" stroke-width="${major?2:1}"/>`);
}
svg.push('<rect x="240" y="940" width="320" height="320" rx="4" fill="#772941" stroke="#ffbe52" stroke-width="5"/>');
for(const [x,z,name] of [[0,0,'GRIFTWORLD'],[0,305,'10.24 km²'],[8903,-7445,'Downtown Orlando'],
  [8668,-6937,'Church Street'],[-98,3218,'International Drive'],[-1532,2675,'Sand Lake Road'],
  [1250,-4500,'Kirkman Road']])
  svg.push(`<text x="${400+x*.1}" y="${1100+z*.1}" class="label" text-anchor="middle">${name}</text>`);
svg.push('</g><path stroke="#fff1de" stroke-width="4" d="M30 1760v10h100v-10"/><text x="145" ' +
  'y="1778" font-size="21">1 km</text><text x="1475" y="1778" text-anchor="end" ' +
  'font-size="19">2025 TIGER/Line roads and water   •   fictional park shown in ' +
  'red</text></svg>');
writeFileSync('/tmp/Orlando_Coverage.svg',svg.join('\n'));
