// Export the same roads, track centre lines and ride locations the game instantiates.
import {readFileSync,writeFileSync} from 'node:fs';
import {griftworld} from '../src/stages/world/griftworld.js';
import {loadOrlando} from '../src/stages/world/grift-orlando.js';
global.fetch=async url=>new Response(readFileSync(url));
await loadOrlando();
const p=griftworld();
const svg=[`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1390" viewBox="0 0 1600 1390">
<rect width="1600" height="1390" fill="#131c31"/>
<style>text{font-family:Arial,sans-serif;fill:#fff1d4;font-weight:bold}.small{font-size:17px;fill:#9fcbcf}.city{
  font-size:19px;letter-spacing:1px;paint-order:stroke;stroke:#17243b;stroke-width:6px}</style>
<text x="52" y="67" font-size="48" letter-spacing="3">GRIFTWORLD</text>
<text x="54" y="103" font-size="20" fill="#ffbe48">PARK GUIDE   /   3.2 × 3.2 KM INSIDE THE GOLD LINE</text>
<text x="1176" y="87" text-anchor="end" font-size="22">N ↑</text>
<rect x="48" y="136" width="1144" height="1144" rx="8" fill="#34425a"/>
<rect x="180" y="268" width="880" height="880" fill="#17464c"/>`];
const X=x=>+(620+.275*x).toFixed(1),Z=z=>+(708+.275*z).toFixed(1);
const circle=(x,z,r,col)=>svg.push(`<circle cx="${X(x)}" cy="${Z(z)}" r="${r}" fill="${col}"/>`);
for(const {path,width} of p.roads.filter(r=>r.name===undefined))svg.push(`<polyline points="${path.map(([x,
  z])=>X(x)+','+Z(z)).join(' ')}" stroke="#829394" stroke-width="${width*.22}"/>`);
svg.push('<rect x="180" y="268" width="880" height="880" fill="none" stroke="#ffbc40" stroke-width="3"/>');
circle(0,0,26,'#229fce');
for(const a of p.coast){
  if(a.asset==='toll gateway')circle(a.x,a.z,7,'#ffe376');
  if(a.motion||a.thrill)circle(a.x,a.z,4,'#59efe0');
}
const routes=p.trains.filter(r=>!r.rail);
svg.push('<text x="1232" y="170" font-size="23">COASTERS</text>');
routes.forEach((r,i)=>{
  const pts=r.segments,x=pts.reduce((n,a)=>n+a.x,0)/pts.length,z=pts.reduce((n,a)=>n+a.z,0)/pts.length;
  svg.push(`<polygon points="${pts.map(a=>X(a.x)+','+Z(a.z))
    .join(' ')}" stroke="#ff7864" stroke-width="4" fill="none" stroke-linejoin="round"/>`);
  circle(x,z,16,'#131c31');
  const y=217+i*65;
  svg.push(`<text x="${X(x)}" y="${Z(z)+6}" text-anchor="middle" font-size="18">${i+1}</text>
  <text x="1232" y="${y}" font-size="21">${String(i+1).padStart(2,'0')}   ${r.title??'Panic Pier'}</text>
  <text class="small" x="1273" y="${y+24}">${Math.round(r.length)} m</text>`);
});
for(const [label,x,z] of [['INTERNATIONAL DR',0,2000],['SAND PINES ESTATES BLVD',-1880,
  0],['MAJOR BLVD',1860,0],['OAK CHASE CT',0,-1830]]){
  svg.push(`<text class="city" transform="translate(${X(x)} ${Z(z)}) rotate(${x?
    -90:0})" text-anchor="middle">${label}</text>`);
}
for(const [x,z,name] of [[0,-310,'BIG TOP'],[-745,-745,'RANSOM REEF'],[745,-745,
  'CLOWN HEIGHTS'],[-745,745,'CRASH CARNIVAL'],[745,745,'SPIN CITY']]){
  svg.push(`<text x="${X(x)}" y="${Z(z)+5}" text-anchor="middle" class="city" style="font-size:13px">${name}</text>`);
}
svg.push(`<circle cx="1242" cy="1100" r="7" fill="#ffe376"/><text x="1263" y="1107" font-size="19">Town entrance</text>
<circle cx="1242" cy="1150" r="5" fill="#59efe0"/><text x="1263" y="1157" font-size="19">Moving ride</text>
<path stroke="#ff7864" stroke-width="4" d="M1232 1200h20"/><text x="1263" y="1207" font-size="19">Coaster track</text>
<path stroke="#fff1d4" stroke-width="3" d="M52 1324v10h137.5v-10"/><text x="205" y="1340" font-size="17">500 m</text>
<text x="1192" y="1340" text-anchor="end" class="small">RUSTFANG   /   WORLD TOUR</text></svg>`);
writeFileSync('docs/griftworld/Guide.svg',svg.join('\n'));
