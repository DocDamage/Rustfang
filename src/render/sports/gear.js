import {inked} from "../ink/shared.js";
import {Mesh,MeshBasicMaterial,RingGeometry,CircleGeometry,ConeGeometry,BoxGeometry} from 'three';
const white=0xfff5dc,black=0x161626;
function part(parent,geometry,color){
 const obj=new Mesh(geometry,inked(new MeshBasicMaterial({color}),{line:.15,lift:.94}));
 parent.add(obj);
 return obj;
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
/** `drawn` says where a player is seen, which can be a step from where the rules have them. */
export function markers(root,m,drawn){
 const pointer=part(root,new ConeGeometry(.135,.21,4),0xffda41);
 pointer.rotation.x=Math.PI;
 const user=ring(root,.71,0xffda41),target=ring(root,.51,white);
 const stripe=color=>part(root,new BoxGeometry(m.w*2,.015,.12),color);
 const first=m.kind==='football'?stripe(0xffce41):null,line=first&&stripe(0x33bfff);
 return time=>{
  const p=drawn(m.user),q=m.target;
  pointer.position.set(p.x,m.ground(p.x,p.y)+2.44+.04*Math.sin(time*6),p.y);
  user.position.set(p.x,m.ground(p.x,p.y)+.12,p.y);
  target.visible=!!q&&!m.wait&&!m.final;
  if(q)target.position.set(q.x,m.ground(q.x,q.y)+.12,q.y);
  if(first){
   first.position.set(0,m.ground(0,m.first)+.11,m.first);
   line.position.set(0,m.ground(0,m.line)+.11,m.line);
  }
 };
}
