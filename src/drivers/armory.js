import {SOLIDS} from '../render/solids.js';
import {signatures} from '../config/workshops.js';
import {sidearm} from './sidearm.js';
import {bellowsGear} from './bellows-gear.js';
import {gnashGear} from './gnash-gear.js';
import {wakeGear} from './wake-gear.js';
import {hitchGear} from './hitch-gear.js';
import {mulliganGear} from './mulligan-gear.js';
import {gristleGear} from './gristle-gear.js';
import {edge} from './edges.js';
import {switchGear} from './switch-gear.js';
import {cryptGear} from './crypt-gear.js';
import {kiteGear} from './kite-gear.js';
import {lacquerGear} from './lacquer-gear.js';
import {idaGear} from './ida-gear.js';
import {jetGear} from './jet-gear.js';
import {delayGear} from './delay-gear.js';
import {gradeGear} from './grade-gear.js';

// Plates repeat across slots and across both costumes. Cache only the immutable source arrays.
const plates=new Map();
const signatureForge={hellblock:bellowsGear,sawtooth:gnashGear,pallbearer:wakeGear,gallows:hitchGear,
  guttermaw:mulliganGear,greasetrap:gristleGear};
export function workshop(d,o,c,stamp){
  const [style,paint,length]=signatures[d.id];
  const ink=0x23252b,metal=0x646b70,ivory=0xb6b6ae,a=d.alt?0x46484b:paint,b=d.alt?paint:0xb08a52,hot=0x6e5143;
  function p(color,outline,w=.08){
    const key=JSON.stringify([w,outline]);
    let attrs=plates.get(key);
    if(!attrs){
      const geo=SOLIDS.plate({outline,size:[w,Math.min(.0015,w*.065),'x']});
      attrs=geo.attributes;
      if(plates.size>=1024)plates.delete(plates.keys().next().value);
      plates.set(key,attrs);
      geo.dispose();
    }
    stamp(color,attrs.position,attrs.normal);
  }
  const disc=(col,z,y,r,w)=>c(col,0,y,z,2*r,w,2*r,Math.PI/2);
  const sphere=(col,z,y,r)=>o(col,0,y,z,r,r,r);
  function wire(col,points,r){
    for(let i=1;i<points.length;i++){
      const [z,y]=points[i-1],[u,v]=points[i];
      c(col,0,(y+v)/2,(z+u)/2,r*2,Math.hypot(u-z,v-y)+r*.52,r*2,0,Math.atan2(u-z,v-y));
    }
  }
  function loop(col,z,y,r,t){
    wire(col,Array.from({length:13},(_,i)=>[z+r*Math.cos(i*.524),y+r*Math.sin(i*.524)]),t);
  }
  const shaft=(col,start,end,r,y=0,x=0,r2=r)=>c(col,x,y,(start+end)/2,r*2,end-start,r2*2,0,Math.PI/2);
  return {id:d.id,style,length,ink,metal,ivory,a,b,hot,p,disc,sphere,wire,loop,shaft};
}

export function forge(d,i,gun,o,c,stamp){
  const k=workshop(d,o,c,stamp);
  const signature=i<3&&signatureForge[d.id];
  if(signature)return {...signature(d,i,gun,k,stamp),marked:true};
  if(d.id==='skidrift'&&i<3)return switchGear(d,i,gun,k);
  if(d.id==='tombhaul'&&i<3)return cryptGear(d,i,gun,k,stamp);
  if(d.id==='skyreaver'&&i<3)return kiteGear(d,i,gun,k,stamp);
  if(d.id==='blacktop'&&i<3)return lacquerGear(d,i,gun,k,stamp);
  if(d.id==='warbringer'&&i<3)return idaGear(d,i,gun,k,stamp);
  if(d.id==='machwraith'&&i<3)return jetGear(d,i,gun,k,stamp);
  if(d.id==='railreaper'&&i<3)return delayGear(d,i,gun,k,stamp);
  if(d.id==='earthmover'&&i<3)return gradeGear(d,i,gun,k,stamp);
  if(gun)return sidearm(d,i,k);
  const {shaft,ink,b}=k;
  shaft(ink,-.136,.147,.024);
  for(let j=0;j<18;j++)shaft(j===0?b:0x472e22,j*.014-.13,j*.014-.117,.026);
  guard(k);
  if(d.alt)k.loop(b,-.141,0,.028,.005);
  edge(i>=3?['Pipe','Street Sign','Crowbar'][i-3]:d.items[i+3],k,i%3);
}
export function guard(k){
  const {style,wire,loop,shaft,metal,ink,b}=k;
  shaft(metal,.111,.138,.03);
  shaft(ink,.113,.121,.031);
  if(style==='winch'||style==='tank'){
    wire(ink,[[-.117,0],[-.099,.072],[-.059,.094],[.068,.094],[.121,.054],[.127,0]],.009);
    for(let j=0;j<6;j++)shaft(b,j*.019-.06,j*.019-.053,.011,.094);
  }else if(style==='gothic')loop(metal,-.137,0,.026,.005);
}
