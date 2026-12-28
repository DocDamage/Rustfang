import { nightFixture,nightFacade } from './vegas-night.js';
import { fremont,sphere } from './vegas-media.js';
import { drawCanopy } from './vegas-canopy.js';
import { pinball } from './vegas-lettering.js';
import { style,facade,masonry,cutEdges,tapered,roofCap } from './vegas-fronts.js';
import { roofTriangles } from './architecture.js';
import { neonBatch } from './vegas-batch.js';
import { icons } from './vegas-icons.js';
import { marquee } from './vegas-view.js';
const hues=[0xf14272,0x4bdeff,0xffb64c,0x1dddd1,0xb785ff];
const glass=[0x365768,0x664563,0x995838,0x354254,0x634a56];
const stucco=[0xe6bf98,0xcba490,0xb18279,0xefd8ad,0xd6af82];
const cream=0xffe8aa,asphalt=0x433f50,steel=0x42384b;

function feature(g,type,x,y,z,angle,scale,detail){
  const q=neonBatch();
  icons[type](q,0,0,type==='jets'?false:detail);
  const mesh=q.mesh();
  mesh.scale.set(...scale);mesh.rotation.y=angle;
  mesh.position.set(x,y,z);
  g.add(mesh);
}
function building(q,g,s,detail){
  const {base:y,roof:Y,arch,icon,house}=s,a=s.outline,x=a.cx,z=a.cz;
  const h=Y-y,i=Math.abs(s.id)%5,tall=h>23,tint=hues[i];
  if(icon==='sphere'){
    const shell=neonBatch(sphere);
    tapered(shell,s);
    const mesh=shell.mesh();
    if(mesh)g.add(mesh);
    return;
  }
  if(s.curved)return tapered(q,s);
  if(icon==='paris'){
    feature(g,icon,x,y,z,0,[1,h/166,1],detail);return;
  }
  const walls=house?stucco[i]:tall?glass[i]:[0xc49583,0x857798,0xc29660,0x689398,0xb86467][i];
  const rings=s.polygons[0],outer=rings[0];
  const eave=s.eave,pitch=Y-eave;
  const design=style(s,walls,tint);
  let edge=0;
  let front=0,longest=0;
  for(let j=1;j<outer.length;j++){
    const [u,v]=outer[j-1],l=Math.hypot(outer[j][0]-u,outer[j][1]-v);
    if(l>longest){front=j;longest=l;}
  }
  for(const [index,ring] of rings.entries()){
    const area=ring.reduce((sum,[u,v],k)=>k?sum+ring[k-1][0]*v-u*ring[k-1][1]:0,0);
    const side=(area<0?-1:1)*(index?-1:1);
    for(let j=1;j<ring.length;j++){
      const [u,v]=ring[j-1],[U,V]=ring[j],dx=U-u,dz=V-v,l=Math.hypot(dx,dz);
      const wall=s.walls?.[edge++];
      if(l<.001)continue;
      const at=(t,b,d=0)=>[u+t*dx+side*d*dz/l,b,v+t*dz-side*d*dx/l];
      const panel=facade(q,s,wall,at,l,design);
      if(s.night){
        const {red,gold}=s.night.rooms[0].club;
        panel(0,1,y,eave,0,0x25142a);
        panel(0,1,eave-.59,eave-.36,.19,red,1);
        panel(0,1,eave-.24,eave-.15,.21,gold,15);
        panel(0,1,y,y+.65,.1,0x6b3346);
        for(let n=0;n<l-.28;n+=3.2)panel(n/l,(n+.21)/l,y,eave-.6,.09,0x59263b);
        if(wall.cut)cutEdges(q,wall,at,l);
        continue;
      }
      if(s.id===1038023891){
        pinball(panel,(u+U)/2<x-24,y,eave);
        if(wall?.cut)cutEdges(q,wall,at,l);
        continue;
      }
      panel(0,1,y,eave,0,design.paint,design.mode);
      if(wall?.cut)cutEdges(q,wall,at,l);

      if(!house&&(tall||arch.name||design.mode===10))masonry(panel,design,l,y,eave,detail);
      if(!detail||l<3||h<3||design.mode===10)continue;
      const facing=j===front&&ring===outer;
      if(house){
        const slots=Math.max(1,Math.floor(l/3));
        for(let k=0;k<slots;k++){
          const door=facing&&k===Math.floor(slots/2),t=(k+.5)/slots,w=.63/l;
          const bottom=door?y:eave-1.95;
          panel(t-w-.03/l,t+w+.03/l,bottom-.1,eave-.55,.075,0x583d43);
          panel(t-w,t+w,bottom,eave-.68,.12,door?0x613e3c:cream,!door&&(k+i+j)%3===1?1:0);
          if(!door)panel(t-.04/l,t+.04/l,bottom,eave-.68,.15,steel);
          if(door&&l>9){
            const end=t>.5?.03:.97;
            const start=end<.5?end:end-2.85/l;
            panel(start,start+2.85/l,y,y+2.7,.2,0xc6af96);
            for(let f=1;f<6;f++)panel(start,start+2.85/l,y+f*.44,y+f*.44+.045,.22,0x6b5246);
          }
          if(door&&!wall?.cut)q.beam(at(t-1/l,eave-.4,.5),at(t+1/l,eave-.4,.5),.25,0x914d43);
        }
        panel(0,1,eave-.21,eave,.12,0x674335);
      }else if(l>5){
        panel(.02,.98,y+.3,y+2.7,.13,0x203751);
        for(let k=1;k<l-1;k+=4)panel(k/l,(k+.16)/l,y,y+2.85,.16,0xceaa92);
        panel(0,1,y+2.8,y+3.2,.23,tint,1);
        if(!wall?.cut&&facing&&arch.name&&l>7){
          const w=Math.min(l*.85,28),b=at(.5,Math.min(Y-1.5,y+5.6),.4);
          marquee(g,...b,w,Math.min(w*.22,4),Math.atan2(side*dz,-side*dx),arch.name.toUpperCase(),i);
        }
      }
    }
  }
  if(s.night)for(const room of s.night.rooms)nightFacade(q,g,room,detail);
  if(pitch)roofCap(q,s,outer,i);
  else for(const tri of roofTriangles(rings,Y))q.face(tri,house?0xaa684b:0x81747a);
  if(icon==='gate'){
    for(const side of [-1,1])q.drum(x+side*9.5,z,y-8.8,y,.58,.49,10,0xce2433);
    for(let k=0;k<3;k++){
      const v=Y+k*.56;
      q.box(x,v,z,25-4*k,.55,8-1.4*k,0x197865);
      q.box(x,v-.29,z,25.2-4*k,.14,8.1-1.4*k,cream,1);
    }
    marquee(g,x,y-.48,z-4,12,2.2,Math.PI,'CHINATOWN PLAZA',2);
  }
  for(const post of s.posts)q.box(post.x,(post.y0+post.y1)/2,post.z,
    .42,post.y1-post.y0,.42,steel);
}
function deck(q,p,detail){
  const {a,b,angle,width,road}=p,w=width/2;
  const at=(v,d,h)=>[v[0]+Math.cos(angle)*d,v[1]+h,v[2]-Math.sin(angle)*d];
  const stripe=(m,n,h,color)=>q.face([at(a,m,h),at(b,m,h),at(b,n,h),at(a,n,h)],color);
  stripe(-w,w,0,road.walk?0xbca68d:asphalt);stripe(-w,w,-.65,0x65586a);
  for(const side of [-w,w]){
    q.face([at(a,side,0),at(b,side,0),at(b,side,-.65),at(a,side,-.65)],0xafa19b);
    stripe(side-.09,side+.09,.025,cream);
  }
  if(p.pier){
    const {ground,top}=p.pier,{x,z}=p.piece;
    q.box(x,(ground+top)/2,z,2.1,top-ground,2.1,0x968d84);
    q.box(x,top-.28,z,3.35,.56,3.35,0xb7b0a9);
    q.box(x,ground+.3,z,2.95,.62,2.95,0x716b67);
  }
  if(p.parapet)for(const k of [-1,1]){
    const side=k*w;
    stripe(side-k*.65,side-k*.5,.034,cream);
    q.face([at(a,side,0),at(b,side,0),at(b,side,.64),at(a,side,.64)],0xa8a39b);
    stripe(side-k*.18,side,.64,0xd8d1c7);
    if(detail)q.face([at(a,side,.72),at(b,side,.72),at(b,side,.86),at(a,side,.86)],steel);
  }
  if(detail&&!road.walk)for(let i=1;i<road.lanes;i++){
    const d=i*width/road.lanes-w;stripe(d-.075,d+.075,.03,road.oneway?cream:0xffb442);
  }
}
function street(q,g,p,detail,compact){
  const {kind,y,w,h,d,piece:{x,z}}=p;
  if(kind==='nightPalm'||kind==='nightArch'||kind==='nightValet')return nightFixture(q,g,p,detail&&!compact);
  if(kind==='deck')return deck(q,p,detail);
  if(kind==='canopy'){
    const vault=neonBatch(fremont);
    drawCanopy(vault,p,detail);
    g.add(vault.mesh());
    return;
  }
  if(kind==='wheel')return feature(g,kind,x,y,z,p.angle,[1,1,1],detail);
  if(kind==='jets')return feature(g,kind,x,y,z,0,[.86,1,.83],detail);
  if(kind==='welcome'){
    for(const a of [-3,3])q.box(x+a,y+3.7,z,.28,7.4,.32,0x2594ac);
    q.box(x,y+7.3,z,6.2,.32,.34,0x2ab7bb);
    for(let j=0;j<4;j++){
      const u=Math.cos(j*.785)*1.6,v=Math.sin(j*.785)*1.6;
      q.beam([x-u,y+7.5-v,z],[x+u,y+7.5+v,z],.14,0xff4829,1);
    }
    for(const s of [-1,1])marquee(g,x,y+5,z+s*.4,7.6,3.8,s===1?0:Math.PI,'',0,true);
  }else if(kind==='traffic_signals'){
    if(p.arm){
      const [u,b,v]=p.arm;
      q.beam([u,b,v],[u,y+1.5,v],.17,steel);
      q.beam([u,y+1.5,v],[x,y+1.5,z],.12,steel);
    }
    q.box(x,y+.7,z,w,h,d,steel);
    for(let i=0;i<3;i++)q.box(x,y+1.1-i*.4,z,.28,.29,d+.08,[0xff3333,0x9e7034,0x21edab][i],i===2?1:0);
  }else if(kind==='bench'){
    q.box(x,y+.5,z,w,.16,d,0xb06f49);q.box(x,y+.8,z-.23,w,.54,.12,0x945331);
    for(const s of [-1,1])q.box(x+s*.68,y+.24,z,.12,.48,d,steel);
  }else if(kind==='waste_basket'||kind==='fountain'){
    q.drum(x,z,y,y+h,w/2,w/2,10,steel);
    q.box(x,y+h,z,w*.68,.1,d*.68,kind==='fountain'?0x3ec6ff:steel,kind==='fountain'?1:0);
  }else{
    q.box(x,y+h/2,z,.18,h,.18,steel);
    if(kind==='bus_stop'){
      q.box(x,y+h-.4,z,.64,.93,.16,0x248fd2);
      q.box(x,y+h-.2,z,.52,.16,.19,cream,1);
    }else{
      q.box(x+.62,y+h,z,1.42,.19,.32,steel);
      q.box(x+1,y+h-.13,z,.86,.14,.32,cream,1);
    }
  }
}
export function drawVegas(g,group,detail,compact=false){
  const q=neonBatch();
  for(const s of group.structures)building(q,g,s,detail&&!(s.night&&compact));
  for(const p of group.parts)street(q,g,p,detail,compact);
  const mesh=q.mesh();if(mesh)g.add(mesh);
}
