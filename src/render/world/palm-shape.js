// The trunk and all foliage in a chunk use one batch. Palette, scar UVs and crown flex travel with the mesh.
import {BufferGeometry,Color,Float32BufferAttribute} from 'three';
import {createRng} from '../../core/rng.js';
import {bladeUV} from './palm-atlas.js';

const TAU=2*Math.PI,STEP=2.399963229728653;
const FRONDS=[10,13];
const RINGS=[[-.04,.11,.66,1.017],[-.04,.04,.23,.6,.87,1.017],[-.04,.02,.08,.31,.63,.85,.92,.98,1.017]];
const GREEN=[0x526633,0x526e3b,0x6a7f48,0x617347,0x78834e],BROWN=[0x81715c,0x8e765b,0x797461,0x847969];
const DRY=[0x917449,0xa28554,0x776044];

function builder(){
  const pos=[],uv=[],normal=[],color=[],motion=[],index=[],paint=new Color();
  return {
    quad(points,tint,flex,normals){
      const first=pos.length/3,[a,b,,d]=points;
      const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const len=Math.hypot(...n)||1;
      paint.setHex(tint);
      points.forEach(([x,y,z,U,V,f],i)=>{
        pos.push(x,y,z);uv.push(U,V);color.push(paint.r,paint.g,paint.b);
        motion.push(...flex,f);
        normal.push(...(normals?.[i]??n.map(k=>k/len)));
      });
      index.push(first,first+1,first+2,first,first+2,first+3);
    },
    finish(){
      const g=new BufferGeometry();
      for(const [name,data,size] of [['position',pos,3],['color',color,3],['normal',normal,3],['uv',uv,2],
        ['palmFlex',motion,3]])g.setAttribute(name,new Float32BufferAttribute(data,size));
      g.setIndex(index);
      g.computeBoundingSphere();g.boundingSphere.radius+=.8;
      return g;
    },
  };
}

export const palmSeed=(x,z)=>
  (Math.imul(Math.round(x*29),73856093)^Math.imul(Math.round(z*29),19349663))>>>0;

function info(tree){
  const {x,y,z,w,h,shape,garden,resort}=tree;
  const rng=createRng(palmSeed(x,z)),spin=rng.range(0,TAU),tilt=Math.min(resort?.19:.61,h*rng.range(.013,.064));
  const c=Math.cos(spin),s=Math.sin(spin),r=(shape?.hx??.3)*rng.range(.88,1.14);
  const shade=rng.pick(BROWN),gain=rng.range(.87,1.12),scale=w*rng.range(.79,1.17);
  const root=[x,y,z],leafCount=garden!==undefined?17:Math.floor(rng.range(14,18));
  return {rng,spin,c,s,r,tilt,h,root,shade,gain,scale,leafCount,phase:rng.range(0,TAU)};
}

function atStem(model,f){
  const {root:[x,y,z],c,s,tilt,h}=model,k=tilt*f*f;
  return [x+c*k,y+f*h,z+s*k];
}

function stem(q,m,level){
  const rings=RINGS[level],sides=[5,7,9][level];
  const radius=f=>{
    const flare=.23*Math.exp(-Math.max(0,f)*36);
    const crown=f>.85?Math.sin(Math.PI*(f-.85)/.175)*.36:0;
    return m.r*(.99-.28*f+flare+crown);
  };
  const at=(i,f)=>{
    const a=m.spin+TAU*i/sides,[x,y,z]=atStem(m,f);
    const cuff=f>.85?.12*Math.cos(TAU*i*.5):.015;
    const r=radius(f)*(1+.054*Math.sin(a*3.1+f*9)+cuff);
    return [x+Math.cos(a)*r,y,z+Math.sin(a)*r,-2+i/sides,y-m.root[1],0];
  };
  const radial=i=>{
    const a=m.spin+TAU*i/sides;
    return [Math.cos(a),.035,Math.sin(a)];
  };
  for(let j=1;j<rings.length;j++)for(let i=0;i<sides;i++){
    const lo=rings[j-1],hi=rings[j];
    const tint=lo<.79?m.shade:lo<.93?0x78664d:0x786f4d;
    q.quad([at(i,lo),at(i,hi),at(i+1,hi),at(i+1,lo)],tint,[0,0],
      [radial(i),radial(i),radial(i+1),radial(i+1)]);
  }
  // Scored, tightly overlapped bases stay under the lowest tier of flexible fronds.
  const base=atStem(m,1.008),top=[base[0],base[1]+m.r*.2,base[2],-1.5,m.h,0];
  for(let i=0;i<sides;i++)q.quad([at(i,1.01),top,top,at(i+1,1.01)],0x747044,[0,0]);
}

function crown(q,m,level){
  const {rng,h,r,scale,spin,gain,phase,leafCount}=m;
  // Every tier derives from the same seeded plant. Drop evenly spaced leaves when far away.
  const count=level===2?leafCount:FRONDS[level];
  const chosen=new Set(Array.from({length:count},(_,i)=>Math.floor(i*leafCount/count)));
  const sections=level===2?4:level===1?3:2,flat=level===0;
  for(let i=0;i<leafCount;i++){
    const old=i<Math.round(leafCount*.27),t=i/(leafCount-1),upright=t>.83;
    const dry=old&&rng.next()<.57,texture=dry?3:Math.floor(rng.range(0,3));
    const tint=rng.pick(dry?DRY:GREEN),yaw=spin+i*STEP+rng.range(-.34,.34);
    const bend=scale*(upright?rng.range(.32,.55):t*.18);
    const sag=h*rng.range(.30,.44)*(1-t*.72)*(dry?1.19:1);
    const rise=h*rng.range(.08,.166)*(.6+t*.75);
    const length=scale*(1.32-.44*t)*rng.range(.81,1.17);
    const width=scale*rng.range(.148,.259)*(dry?.87:upright?.67:1);
    const drift=rng.range(-.22,.22)*scale,twist=rng.range(-.38,.38),leafPhase=phase+rng.range(-.65,.65);
    if(!chosen.has(i))continue;
    const axis=atStem(m,.941+.078*t),c=Math.cos(yaw),s=Math.sin(yaw);
    const reach=(f,side)=>{
      const axisF=f**(upright?1.27:1);
      const lengthwise=r*.2+length*axisF;
      const w=width*(.19+.81*Math.sin(Math.PI*f)**.73)*side;
      const cross=drift*f*f+w;
      const tipY=rise*Math.sin(2.65*f)-sag*f*f+bend*f;
      const fold=(twist*f*side-.24*Math.abs(side))*Math.abs(w)+.045*Math.sin(f*5);
      const [u,v]=bladeUV(texture,f,(side+1)*.5);
      return [axis[0]+lengthwise*c-cross*s,axis[1]+tipY+fold,axis[2]+lengthwise*s+cross*c,u,v,f];
    };
    // Solid petiole has real thickness where the thin rachis leaves the crown.
    if(level===2){
      const petiole=(f,side,vertical)=>{
        const [x,y,z]=reach(f,0),width=(1-f*2.7)*r*.18*side;
        return [x-width*s,y+vertical*r*.11,z+width*c,1.5,0,f];
      };
      const tip=level===2?.23:.18,col=dry?0x827044:0x7c8a53,flex=[leafPhase,gain];
      q.quad([petiole(0,-1,0),petiole(0,0,1),petiole(tip,0,1),petiole(tip,-1,0)],col,flex);
      q.quad([petiole(0,0,1),petiole(0,1,0),petiole(tip,1,0),petiole(tip,0,1)],col,flex);
      q.quad([petiole(0,1,0),petiole(0,0,-1),petiole(tip,0,-1),petiole(tip,1,0)],col,flex);
    }
    for(let j=0;j<sections;j++){
      const lo=j/sections,hi=(j+1)/sections;
      if(flat)q.quad([reach(lo,-1),reach(lo,1),reach(hi,1),reach(hi,-1)],tint,[leafPhase,gain]);
      else{
        q.quad([reach(lo,-1),reach(lo,0),reach(hi,0),reach(hi,-1)],tint,[leafPhase,gain]);
        q.quad([reach(lo,0),reach(lo,1),reach(hi,1),reach(hi,0)],tint,[leafPhase,gain]);
      }
    }
  }
}

export function palmGeometry(trees,level){
  const q=builder();
  for(const t of trees){const m=info(t);stem(q,m,level);crown(q,m,level);}
  return q.finish();
}
