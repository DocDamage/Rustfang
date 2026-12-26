// Mill buildings follow the same floor and roof planes as collision. Flat decks and ramps stay rideable.
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawPiece } from '../arena/draw-piece.js';
import { TILE } from '../arena/arena-atlas.js';
import { rod,slab } from './timber-kit.js';

const sheets=[0x9e4435,0x466a64,0xb36e44,0x7b4338,0x578187];
const wood=[0x995e42,0x916144,0x745246,0x795749,0xa4623d];
const roofs=[0x44565a,0x47565b,0x586361,0x674942,0x3c5658];
const trim=0xe4c395,steel=0x3d4547,cream=0xe9dfb8;
export function timberPiece(part,detail=true){
  const b=part.blocks[0],gable=part.gable;
  if(part.lookout)return lookout(b,detail);
  if(!gable)return drawPiece(part);
  const q=createMeshBuilder(),{x,z,y0,y1,hx,hz}=b;
  const lodge=part.style==='timber';
  const seed=Math.abs(Math.round(x*23+z*37)),skin=lodge?wood[seed%wood.length]:sheets[seed%sheets.length];
  const roof=roofs[Math.floor(seed/3)%roofs.length],along=gable.across;
  const w=along?hx:hz,l=along?hz:hx,ridge=y1+gable.rise;
  const point=(u,y,v)=>along?[x+u,y,z+v]:[x+v,y,z-u];
  const rail=(u,y,v,U,Y,V,r,c)=>rod(q,point(u,y,v),point(U,Y,V),r,c,4,r,null);
  for(const side of [-1,1]){
    const a=point(0,ridge,-l-.53),d=point(0,ridge,l+.53);
    const e=point(side*(w+.62),y1-.62*gable.rise/w,-l-.53);
    const f=point(side*(w+.62),y1-.62*gable.rise/w,l+.53);
    q.quad([a,d,f,e],roof);
    rail(side*(w+.6),y1-.15,-l-.51,side*(w+.6),y1-.15,l+.51,.14,steel);
    if(detail)for(let j=-l;j<=l;j+=1.55)
      rail(0,ridge+.04,j,side*(w+.6),y1-.6*gable.rise/w+.04,j,.045,0x82928a);
    const A=point(-w,y1,l*side),B=point(w,y1,l*side),C=point(0,ridge,l*side);
    q.quad([A,B,C,C],skin,{uv:TILE.planks});
    rail(-w-.48,y1-.12,side*(l+.53),0,ridge,side*(l+.53),.14,cream);
    rail(w+.48,y1-.12,side*(l+.53),0,ridge,side*(l+.53),.14,cream);
    rail(-w,y1,side*(l+.12),w,y1,side*(l+.12),.15,cream);
    if(detail)for(let i=-2;i<=2;i++){
      const u=i*w*.24;
      rail(u,y1,side*(l+.08),u,ridge-.24*Math.abs(i)*gable.rise,side*(l+.08),.09,trim);
    }
    for(const end of [true,false]){
      const length=end?w:l;
      const at=(t,y,d)=>end?point(t,y,side*(l+d)):point(side*(w+d),y,t);
      const panel=(a,b,lo,hi,d,color,uv=TILE.plain)=>
        q.quad([at(a,lo,d),at(b,lo,d),at(b,hi,d),at(a,hi,d)],color,{uv});
      const bays=Math.max(3,Math.round(length/2.9)*2+1),pitch=length*2/bays;
      const rows=Math.max(1,Math.round((y1-y0)/4.7)),floor=(y1-y0)/rows;
      for(let i=0;i<bays;i++){
        const u=-length+i*pitch,v=u+pitch,m=(u+v)*.5;
        panel(u,v,y0-.28,y1,0,skin,lodge?TILE.planks:TILE.plain);
        panel(u,u+.15,y0,y1,.05,lodge?steel:trim);
        for(let j=0;j<rows;j++){
          const low=y0+j*floor,high=low+floor;
          if(j===0&&end&&i===(bays-1)/2){
            const r=lodge?pitch*.29:pitch*.44;
            panel(m-r,m+r,y0,high-.41,.12,steel);
            panel(m-r+.13,m+r-.13,y0,high-.6,.15,lodge?0x633c29:0x746e62,TILE.planks);
            panel(m-r-.15,m+r+.15,high-.52,high-.16,.27,lodge?trim:0xffbf4f);
            if(detail)for(const d of [-1,1])panel(m+d*r-.08,m+d*r+.08,y0,high-.35,.21,steel);
            continue;
          }
          const a=u+pitch*.18,b=v-pitch*.18,sill=low+floor*.28,lintel=high-floor*.18;
          panel(a-.13,b+.13,sill-.13,lintel+.13,.08,lodge?cream:steel);
          panel(a,b,sill,lintel,.115,(i*3+j+seed)%6===0?0xf4c370:0x416070);
          if(detail){
            panel(a,b,sill,(sill+lintel)/2,.127,0x293f46);
            panel(m-.055,m+.055,sill,lintel,.14,steel);
            panel(a-.19,b+.19,sill-.18,sill+.03,.17,trim);
          }
        }
      }
      panel(-length,length,y0-.28,y0+.54,.2,0x747372);
      panel(-length,length,y1-.24,y1,.18,trim);
    }
  }
  rail(0,ridge,-l-.63,0,ridge,l+.63,.12,0x9daba9);
  if(lodge){
    const [u,v,t]=point(w*.45,ridge-gable.rise*.49,-l*.48);
    slab(q,u,v,t,1.15,gable.rise*.55+1.25,1,0x704839);
    slab(q,u,v+gable.rise*.55+1.25,t,1.4,.22,1.2,steel);
  }else{
    // Glazed ridge monitor with folded metal cap.
    const a=l*.68;
    for(const s of [-1,1]){
      const P=(v,y)=>point(s*1.35,y,v);
      q.quad([P(-a,ridge-.6),P(a,ridge-.6),P(a,ridge+.86),P(-a,ridge+.86)],0x809592);
      if(detail)for(let v=-a;v<a;v+=1.5)rail(s*1.37,ridge-.56,v,s*1.37,ridge+.86,v,.055,steel);
      q.quad([point(-1.35,ridge-.65,s*a),point(1.35,ridge-.65,s*a),point(1.35,ridge+.86,s*a),
        point(-1.35,ridge+.86,s*a)],steel);
    }
    q.quad([point(-1.6,ridge+.9,-a),point(-1.6,ridge+.9,a),point(1.6,ridge+.9,a),point(1.6,ridge+.9,-a)],steel);
  }
  if(part.shop)shopfront(q,b,part.shop,seed,detail);
  return q.build();
}

// Rainshadow’s high street has rain hoods and boardwalks facing the junction.
function shopfront(q,b,side,seed,detail){
  const {x,z,y0:y,hx,hz}=b,v=z+side*hz,w=2*hx;
  const hue=[0xa24034,0xc88838,0x26746f,0x426783,0x914331][seed%5];
  slab(q,x,y-.18,z,w+3.4,.25,2*hz+3.4,0x6f7470,0x938b79);
  slab(q,x,y+.07,v+side*1.32,w+.8,.11,2.45,0x775346,0xab8b64,TILE.planks);
  const near=v+.21*side,far=v+1.94*side,h=y+3.09;
  for(const k of [-1,0,1]){
    const mid=x+k*w*.316,width=w*.144;
    const count=detail?7:1;
    for(let j=0;j<count;j++){
      const a=mid-width+2*width*j/count,b=a+2*width/count;
      const col=j%2&&seed%3!==0?cream:hue;
      q.quad([[a,h+.78,near],[a,h,far],[b,h,far],[b,h+.78,near]],col);
      q.quad([[a,h,far],[a,h-.31,far],[b,h-.31,far],[b,h,far]],col,{shade:.76});
    }
    if(detail)for(const s of [-1,1]){
      const u=mid+width*s;
      rod(q,[u,y+2.18,near],[u,h-.11,far],.055,steel);
      rod(q,[u,h,far],[u,h+.78,near],.045,cream);
    }
  }
  if(detail){
    for(let i=-hx;i<=hx;i+=.62)slab(q,x+i,y+.179,v+side*1.32,.022,.012,2.4,0x614736);
    for(const s of [-1,1]){
      const a=x+s*(hx-.3);
      slab(q,a,y+1.5,near,.44,.67,.42,0xeab464);
      slab(q,a,y+2.17,near,.52,.15,.54,steel);
      slab(q,a,y+1.38,near,.52,.12,.54,steel);
    }
  }
}

function lookout(b,detail){
  const q=createMeshBuilder(),{x,z,y0,y1,hx}=b;
  const h=y1-6;
  slab(q,x,y0,z,2*hx,h-y0,hx*2,0x73503b,steel,TILE.planks);
  slab(q,x,h-.64,z,hx*2+1,.64,hx*2+1,steel);
  slab(q,x,h,z,hx*2,4.77,hx*2,0x496a73);
  slab(q,x,h+4.6,z,hx*2+1.5,.53,hx*2+1.5,cream);
  slab(q,x,h+5.13,z,hx*2+1.5,.87,hx*2+1.5,0x91402f);
  const tiers=4;
  for(const side of [-1,1])for(const axis of [0,1]){
    const pt=(u,y,f=.15)=>axis?[x+side*(hx+f),y,z+u]:[x+u,y,z+side*(hx+f)];
    for(let i=0;i<tiers;i++){
      const low=y0+(h-y0)*i/tiers,high=low+(h-y0)/tiers;
      rod(q,pt(-hx,low),pt(hx,low),.21,steel);
      rod(q,pt(-hx,low),pt(hx,high),.14,trim);
      rod(q,pt(hx,low),pt(-hx,high),.13,trim);
    }
    rod(q,pt(-hx,y0),pt(-hx,h),.27,steel);
    rod(q,pt(hx,y0),pt(hx,h),.27,steel);
    for(let i=-3;i<=3;i++)rod(q,pt(hx*i/3,h),pt(hx*i/3,h+4.6),.12,trim);
    if(detail)for(const m of [h+1,h+3.6])rod(q,pt(-hx,m),pt(hx,m),.12,steel);
  }
  return q.build();
}
