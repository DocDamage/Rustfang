import {inked} from "../ink/shared.js";
import {Group,Mesh,BufferGeometry,Float32BufferAttribute,MeshLambertMaterial,BoxGeometry,
  CylinderGeometry,OctahedronGeometry} from 'three';
// Simulation maintains a 1150 m margin around the fighters. A detached
// camera or changed fleet must fall back to the complete list.
export function visibleFleet(t,eye,other){
 const covered=e=>t.focus?.some(([x,z])=>Math.abs(e.x-x)<450&&Math.abs(e.z-z)<450);
 return t.buffer&&t.count===t.cars.length&&covered(eye)&&(!other||covered(other))?t.buffer:t.cars;
}
export function transitView(t,cityInk=false){
 const root=new Group(),pool=[],box=new BoxGeometry(),wheel=new CylinderGeometry(.47,.47,.32,10);
 const paints=new Map(),bodies=new Map(),finish=new MeshLambertMaterial({vertexColors:true});
 if(cityInk)inked(finish);
 // One reusable body per paint and silhouette. Flashing lamps stay independent.
 function batch(g,key){
  const parts=g.children.filter(m=>![0xff2e1b,0x278eff].includes(m.material.color.getHex()));
  if(!bodies.has(key)){
   const points=[],colors=[],indices=[],normals=[];
   for(const m of parts){
    m.updateMatrix();
    const copy=m.geometry.clone().applyMatrix4(m.matrix),base=points.length/3;
    points.push(...copy.attributes.position.array);
    normals.push(...copy.attributes.normal.array);
    for(const i of copy.index.array)indices.push(base+i);
    for(let i=0;i<copy.attributes.position.count;i++)colors.push(...m.material.color.toArray());
    copy.dispose();
   }
   const geo=new BufferGeometry();
   for(const [name,values] of [['position',points],['normal',normals],['color',colors]])
    geo.setAttribute(name,new Float32BufferAttribute(values,3));
   geo.setIndex(indices);
   bodies.set(key,geo);
  }
  g.remove(...parts);
  g.add(new Mesh(bodies.get(key),finish));
 }
 function part(g,geo,color,x,y,z,w=1,h=1,d=1){
  if(!paints.has(color)){
   const material=new MeshLambertMaterial({color});
   paints.set(color,cityInk?inked(material):material);
  }
  const o=new Mesh(geo,paints.get(color));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o;
 }
 function build(a){
  const g=new Group(),col=a.taxi?0xffbe00:a.police?0x172338:a.tanker?0xc54c27:[0xb93b37,
    0x5783ac,0xecd082,0x82a67e][a.road%4];
  const z=a.tanker?3:0;
  part(g,box,col,0,.74,0,2.34,.79,a.tanker?10:4.9);
  part(g,box,0x284353,0,1.45,z,2.08,.78,2.65);
  part(g,box,col,0,1.9,z,2.2,.16,2.8);
  if(a.taxi){
   part(g,box,0x232628,0,2.05,0,1.24,.16,.55);
   part(g,box,0xfff3b1,0,2.24,0,1.12,.26,.45);
   for(const side of [-1,1])for(let i=0;i<12;i++)
    part(g,box,0x14161b,side*1.176,.85+i%2*.14,(i-6)*.16,.035,.14,.16);
  }
  if(a.tanker){
   const tank=part(g,new CylinderGeometry(1.22,1.22,6.2,16),0xc6c9c8,0,2.14,-1.6);
   tank.rotation.x=Math.PI/2;
   for(const v of [-4,-1,1])part(g,new CylinderGeometry(1.25,1.25,.23,16),col,0,2.14,v).rotation.x=Math.PI/2;
  }
  for(const s of [-1,1]){
   for(const v of a.tanker?[-4,-3,1,4]:[-1.55,1.55])part(g,wheel,0x191b22,s*1.12,.48,v).rotation.z=1.57;
   part(g,box,0xffffca,s*.75,.86,a.tanker?5:2.45,.58,.29,.09);
   part(g,box,0xdb321c,s*.75,.83,a.tanker?-5:-2.45,.5,.29,.09);
   if(a.police){
    part(g,box,0xf6f0e0,s*1.17,.8,0,.08,.7,2.4);
    part(g,box,s>0?0xff2e1b:0x278eff,s*.45,2.1,0,.85,.28,.4);
   }
  }
  batch(g,[col,!!a.tanker,!!a.taxi,!!a.police].join(':'));
  root.add(g);return g;
 }
 const water=t.floods.map(f=>{
  const m=part(root,box,0x21999d,f.x,-1,f.z,129,.2,129);
  m.material.transparent=true;m.material.opacity=.72;return m;
 });
 const tokens=t.relics.map(r=>part(root,new OctahedronGeometry(1.2),0xffb32a,r.x,2,r.z));
 function update(eye,other){
  for(const o of pool)o.visible=false;
  for(const a of visibleFleet(t,eye,other)){
   if((eye.x-a.x)**2+(eye.z-a.z)**2>350**2&&
      (!other||(other.x-a.x)**2+(other.z-a.z)**2>350**2))continue;
   const key=a.road+':'+a.police+':'+a.tanker+':'+!!a.taxi;
   let g=pool.find(o=>!o.visible&&o.name===key);
   if(!g){g=build(a);g.name=key;pool.push(g);}
   g.visible=true;g.position.set(a.x,a.y+(a.crash?1.1:.08),a.z);
   g.rotation.set(0,a.yaw+(a.crash?.48:0),a.crash?1.36:0,'YXZ');
  }
  for(const [i,m] of water.entries())m.position.y=t.floods[i].level-.1;
  for(const [i,m] of tokens.entries()){m.rotation.y=t.clock*3;m.visible=!t.relics[i].found;}
  for(const c of [0xff2e1b,0x278eff])paints.get(c)?.emissive.setHex((Math.sin(t.clock*14)>0)===(c===0xff2e1b)?c:0);
 }
 return {root,update};
}
