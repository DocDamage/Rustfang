// Extract native mesh primitives and exact transforming rig samples. Blender authors added plates over these.
import { articulated } from './articulation.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { Matrix4 } from 'three';
import { ALL_IDS,FIGHTERS,GUESTS } from '../../src/config/fighters.js';
import { loadLook } from '../../src/vehicles/roster.js';
import { variantLook } from '../../src/vehicles/boss-variants.js';
import { fitKit } from '../../src/garage/fit.js';
import { createLoss } from '../../src/build/dress.js';
import { MOUNTS } from '../../src/garage/mounts.js';
import { createPlacer } from '../../src/render/rig/placer.js';
import { createSkeleton,solveSkeleton } from '../../src/render/rig/skeleton.js';
import { createCarMotion } from '../../src/vehicles/car-motion.js';
import { buildEach } from '../../src/render/shapes.js';
import { SOCKETS } from '../../src/config/signature.js';
import { COLORS } from '../../src/garage/colors.js';
const dir=process.argv[2];if(!dir)throw Error('Supply extraction directory');fs.mkdirSync(dir,{recursive:true});
const designs=JSON.parse(fs.readFileSync(new URL('./sheet-designs.json',import.meta.url)));
for(const id of ALL_IDS.filter((id)=>!GUESTS.includes(id))){
 for(const alt of [false,true]){
 const key=id+(alt?'-alt':'');const {model:base,style}=alt?variantLook(id,await loadLook(id)):await loadLook(id);
 const shells=articulated(id,alt,style.rig);
 const model={...base,parts:[...base.parts,...shells]};
 const d=designs[id];const kit=fitKit(id,model.parts,{});const parts=[...model.parts,...kit.pieces];
 const colors={...model.colors,...COLORS};const list=[];const chunks=[];let offset=0;
 const targets=new Set([...d.armor,...d.weapon]);
 for(const p of parts){
  const pieces=p.shape.flat(4).filter(x=>x.kind!=='blenderMesh');const data=[];
  for(const shape of pieces){
   const geo=buildEach([shape],colors,()=>0,false)[0];const a=geo.attributes.position.array;
   const buf=Buffer.from(a.buffer,a.byteOffset,a.byteLength);chunks.push(buf);
   data.push({start:offset,count:a.length/3,color:shape.color,glow:Boolean(shape.glow),decal:shape.decal??null});
   offset+=buf.length;geo.dispose();
  }
  list.push({name:p.name,side:p.side,sign:p.sign??null,bone:p.bone,host:p.host??null,
    when:p.when??null,axle:p.axle??null,
   car:p.car??null,bot:p.bot??null,gear:p.gear??null,work:p.work??null,shapes:data,
     target:targets.has(p.name)?(d.weapon.includes(p.name)?'weapon':'armor'):null});
 }
 for(const name of targets)if(!parts.some(p=>p.name===name))throw Error(key+' missing '+name);
 const mesh={bones:parts.map(()=>({matrixWorld:new Matrix4()})),marks:{tint(){}}};
 const placer=createPlacer(model.parts,mesh,style.rig,MOUNTS[id].lostWheels);placer.wear(kit);
 const bones=createSkeleton(),pose=style.base.GUARD,rig=style.rig;
 const feet=rig.stance.map(s=>({...s,y:0,pitch:0}));solveSkeleton(bones,pose,rig,...feet);
 const car=createCarMotion();const loss=createLoss();const work=Object.fromEntries(SOCKETS.map(s=>[s,0]));
 const frames=[];const I=new Matrix4();
 function sample(frame,shown,gear,active=null,amount=0){
  for(const s of SOCKETS)work[s]=s===active?amount:0;
  placer.place(I,I,bones,{car,shown,gear,loss,drawn:pose,boosting:false,work});
  frames.push({frame,shown,gear,active,amount,mats:mesh.bones.map(b=>b.matrixWorld.toArray())});
 }
 for(let f=1;f<=25;f++)sample(f,(f-1)/24,0);
 for(let f=26;f<=49;f++)sample(f,1-(f-25)/24,0);
 for(let f=50;f<=62;f++)sample(f,(f-50)/12,0);
 for(let i=0;i<3;i++){const s=SOCKETS[i];const start=63+i*24;
   for(let j=0;j<=24;j++)sample(start+j,1,0,s,Math.sin(j*Math.PI/24));}
 for(let j=0;j<=24;j++)sample(136+j,1,Math.sin(j*Math.PI/24));
 const metadata={id,key,alt,shells,colors,parts:list,frames,style:alt?d.alternate:d.original,
   baseCount:model.parts.length,reference:
     `docs/images/vehicles/turnarounds/${String(ALL_IDS.indexOf(id)+1).padStart(2,'0')}-${id}.webp`};
 fs.writeFileSync(path.join(dir,key+'.bin'),Buffer.concat(chunks));
 fs.writeFileSync(path.join(dir,key+'.json'),JSON.stringify(metadata));console.log(key,parts.length,offset,'bytes');
 }
}
