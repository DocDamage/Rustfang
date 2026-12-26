// Extract joint-local costume cages. The Blender face replaces the old skull, eyes and mouth.
import {mkdirSync,writeFileSync} from 'node:fs';
import {Color,Group} from 'three';
import {ALL_IDS} from '../../src/config/fighters.js';
import {buildDriver} from '../../src/drivers/rig.js';
import {design} from '../../src/drivers/atelier/cast.js';
import {features} from '../../src/drivers/atelier/features.js';
import {haircut} from '../../src/drivers/atelier/hair.js';
import {form} from '../../src/drivers/atelier/forms.js';
const dir=process.argv[2];
mkdirSync(dir,{recursive:true});
for(const id of ALL_IDS)for(const alt of [false,true]){
  const rig=buildDriver(id,alt),d=design(rig.d),parts={};
  const face=new Group(),size=d.height??(d.hat==='pomp'?.379:d.hat==='curls'?.36:.346);
  form(face,api=>(d.height?features:haircut)(api,d),[size*d.aspect,size,size]);
  face.position.copy(rig.face.position);
  const joints={hips:rig.hips,chest:rig.chest,face};
  rig.limbs.forEach((l,i)=>{
    for(const key of ['arm','hand','leg','shin'])joints[key+i]=l[key];
  });
  for(const [name,node] of Object.entries(joints)){
    const points=[],triangles=[],seen=new Map(),rgb=new Color();
    for(const mesh of node.children.filter(m=>m.isMesh)){
      const {position:p,color:c}=mesh.geometry.attributes;
      for(let i=0;i<p.count;i+=3){
        const face=[];
        for(let j=i;j<i+3;j++){
          const item=[p.getX(j),p.getY(j),p.getZ(j)].map(x=>Math.round(x*1e6));
          item.push(rgb.fromBufferAttribute(c,j).getHex());
          const key=item.join();
          if(!seen.has(key))seen.set(key,points.push(item)-1);
          face.push(seen.get(key));
        }
        if(new Set(face).size===3)triangles.push(face);
      }
    }
    parts[name]={points,triangles,offset:node.position.toArray()};
  }
  const file=id+(alt?'-alt':'');
  writeFileSync(dir+'/'+file+'.json',JSON.stringify({d,size,parts,file}));
}
