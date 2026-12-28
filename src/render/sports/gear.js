import {inked} from "../ink/shared.js";
import {Group,Mesh,MeshBasicMaterial,MeshLambertMaterial,CylinderGeometry,SphereGeometry,
 TorusGeometry,RingGeometry,CircleGeometry,ConeGeometry,BoxGeometry} from 'three';
const white=0xfff5dc,black=0x161626;
function part(parent,geometry,color,x=0,y=0,z=0,lit=false){
 const material=lit?new MeshLambertMaterial({color}):new MeshBasicMaterial({color});
 const obj=new Mesh(geometry,inked(material,{line:.15,lift:.94}));
 parent.add(obj);obj.position.set(x,y,z);
 return obj;
}
function rod(parent,y,h,r,c,r2=r){
 return part(parent,new CylinderGeometry(r,r2,h,10),c,0,y,0,true);
}
export function implement(k,grip){
 const g=new Group();grip.add(g);
 if(k==='tennis'){
  rod(g,-.1,.33,.024,black);
  const hoop=part(g,new TorusGeometry(.156,.014,6,26),0xff5719,0,-.43);
  hoop.scale.y=1.17;
  for(let i=-4;i<=4;i++){
   const h=.31*Math.sqrt(1-(i/5)**2);
   part(g,new BoxGeometry(h,.004,.004),white,0,-.43+i*.036);
   part(g,new BoxGeometry(.004,h*1.17,.004),white,i*.03,-.43);
  }
 }else if(k==='pickleball'){
  rod(g,-.033,.19,.022,black);
  const edge=part(g,new SphereGeometry(.105,14,10),0xffcc30,0,-.24);
  edge.scale.set(1,1.45,.12);
  const blade=part(g,edge.geometry,0x182b48,0,-.24);
  blade.scale.set(.91,1.34,.15);
 }else{
  rod(g,.085,.025,.031,0x713f28);rod(g,-.04,.23,.019,black);
  rod(g,-.35,.4,.02,0xd49354,.047);rod(g,-.65,.21,.047,0xf3bf7d);
  rod(g,-.57,.037,.048,0x682d21);
 }
 return g;
}
export function ring(parent,r,color){
 const o=part(parent,new RingGeometry(r*.77,r,36),color);o.rotation.x=-Math.PI/2;
 Object.assign(o.material,{polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-6});
 return o;
}
export function shadow(parent,r){
 const o=part(parent,new CircleGeometry(r,18),black);o.rotation.x=-Math.PI/2;
 Object.assign(o.material,{opacity:.44,transparent:true,depthWrite:false});
 return o;
}
export function markers(root,m){
 const pointer=part(root,new ConeGeometry(.135,.21,4),0xffda41);
 pointer.rotation.x=Math.PI;
 const user=ring(root,.71,0xffda41),target=ring(root,.51,white);
 const stripe=color=>part(root,new BoxGeometry(m.w*2,.015,.12),color);
 const first=m.kind==='football'?stripe(0xffce41):null,line=first&&stripe(0x33bfff);
 return ()=>{
  const p=m.user,q=m.target;
  pointer.position.set(p.x,m.ground(p.x,p.y)+2.44+.04*Math.sin(m.time*6),p.y);
  user.position.set(p.x,m.ground(p.x,p.y)+.12,p.y);
  target.visible=!!q&&!m.wait&&!m.final;
  if(q)target.position.set(q.x,m.ground(q.x,q.y)+.12,q.y);
  if(first){
   first.position.set(0,m.ground(0,m.first)+.11,m.first);
   line.position.set(0,m.ground(0,m.line)+.11,m.line);
  }
 };
}
export function equipment(root,m){
 const group=new Group();root.add(group);
 const k=m.kind;
 const [radius,color]=({basketball:[.12,0xff671a],soccer:[.11,0xffffff],football:[.11,0x993827],
  tennis:[.034,0xd5ff0e],pickleball:[.037,0xf0ff12],baseball:[.037,0xffffff],softball:[.048,0xecff27]})[k];
 const spin=new Group();group.add(spin);
 part(spin,new SphereGeometry(1,20,14),color,0,0,0,true);
 function seam(c,r=1,z=0){return part(spin,new TorusGeometry(r,.034,5,28),c,0,0,z);}
 if(k==='basketball'){
  seam(black);seam(black).rotation.y=1.57;
  for(const side of [-1,1])seam(black,.798,side*.61);
 }else if(k==='football'){
  spin.scale.x=1.56;seam(white,.8,.61).rotation.y=0;
  for(let i=-2;i<=2;i++)part(spin,new BoxGeometry(.045,.12,.36),white,i*.126,.974);
 }else if(k==='soccer'){
  for(const y of [-1,0,1])for(let i=0;i<5;i++){
   const a=i*1.257+y*.63;
   part(spin,new SphereGeometry(.28,5,4),black,.83*Math.cos(a)*Math.cos(y),.81*Math.sin(y),.83*Math.sin(a)*Math.cos(y));
  }
 }else for(const s of [-1,1])seam(m.bags?0xcb2821:white,.87,.5*s);
 const shade=shadow(root,.173);
 return (cameraDistance,hand)=>{
  const b=m.ball,base=m.ground(b.x,b.y);
  group.position.set(b.x,base+b.z,b.y);
  if(hand)group.position.copy(hand);
  shade.position.set(group.position.x,base+.1,group.position.z);
  // Keep a distant ball legible without changing collision dimensions.
  group.scale.setScalar(Math.max(radius,Math.min(.21,cameraDistance*.008)));
  spin.rotation.x=b.spin||0;spin.rotation.y=m.time*2;
 };
}
