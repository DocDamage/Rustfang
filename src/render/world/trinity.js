// Trinity on the Green. Current square belfry and west rose window, CT footprint and lidar roof.
import { column,elevation,lead,masonry,shade,trim } from './stonework.js';
const sandstone=0x997463,ledge=0xbd997f;
export function trinityWall(q,A,B,s,hi,normal,detail){
  const face=elevation(q,A,B,normal),{l,at,rect,box,tracer}=face,lo=s.base;
  const [x,,z]=at(0,0),u=(x+1030)*Math.cos(.491)+(z-186)*Math.sin(.491);
  const front=u>0&&l>5,tower=u>3,west=u< -37;
  rect(-l/2,l/2,lo,hi,0,tower?sandstone:0x76523c);
  if(l<3)return;
  if(detail&&!tower)masonry(q,face,lo,hi,A[0]);
  box(0,l/2,lo,lo+.74,.122,shade);
  box(0,l/2,hi-.56,hi-.34,.24,shade);box(0,l/2,hi-.34,hi,.34,ledge);
  if(front){
    const r=tower?2.24:1.82;
    tracer(0,r,lo+4.36,hi-(tower?.45:1.82),.124,tower?3:2);
    box(0,r*.84,lo+1.03,lo+4.39,.22,trim);
    rect(-1.32,1.32,lo+1.04,lo+4,.28,lead);
    for(const dir of [-1,1]){
      const mid=dir*.63;
      box(mid,.61,lo+1.02,lo+3.91,.32,tower?0x9e5529:0xa73e35);
      for(let j=0;j<3;j++)for(let k=0;k<2;k++){
        const a=mid-.51+k*.54,b=lo+1.19+j*.87;
        rect(a,a+.45,b,b+.74,.35,0x773827);
        rect(a+.04,a+.41,b+.045,b+.68,.37,tower?0xb46c35:0x97362c);
      }
      box(dir*.18,.052,lo+2.02,lo+2.38,.43,0xcaa857);
      if(tower){
        box(dir*2.71,.38,lo,hi,.28,ledge);
        box(dir*2.71,.53,lo+.92,lo+3.76,.42,shade);
        rect(dir*2.71-.45,dir*2.71+.45,lo+1.17,lo+3.53,.45,0xd2bf9f);
      }
    }
    for(let j=0;j<6;j++)box(0,r*1.28-j*.045,lo+j*.177,lo+(j+1)*.177,.47+(6-j)*.34,ledge);
    return;
  }
  if(west){
    tracer(0,4.63,lo+3,hi+2.9,.08,5);
    for(let i=0;i<9;i++){
      const angle=i*Math.PI/4,d=i===8?0:.91;
      const cx=Math.sin(angle)*d,cy=hi+.15+Math.cos(angle)*d,r=i===8?.68:.37;
      for(let j=0;j<16;j++){
        const p=k=>at(cx+Math.cos(k*Math.PI/8)*r,cy+Math.sin(k*Math.PI/8)*r,.31);
        q.quad([at(cx,cy,.31),p(j),p(j+1),p(j+1)],0x89abc4);
      }
    }
    for(const sign of [-1,1])box(sign*6,.55,lo,hi,.74,sandstone);
    return;
  }
  const count=Math.max(1,Math.round(l/5.6)),w=l/count;
  for(let j=0;j<count;j++){
    const u=-l*.5+j*w;
    box(u,.31,lo,hi-.65,.47,sandstone);box(u,.43,lo,lo+2,.59,ledge);
    tracer(u+w*.5,w*.285,lo+2.46,hi-1.17,.1,2);
  }
}
export function trinityTower(q,s){
  const {kind,bottom}=s.crown,lo=s.base,hi=s.roof;
  for(let i=0;i<4;i++){
    const {box,rect,arch,at,l}=elevation(q,bottom[i],bottom[i+1]);
    const r=l/2;
    if(kind==='finials'){
      const [x,,z]=at(-r+.48,lo,-.45);
      column(q,x,z,.54,.44,lo,lo+.72,ledge,4,Math.PI*.25+.491);
      column(q,x,z,.55,.065,lo+.72,hi,trim,4,Math.PI*.25+.491);
      box(0,.12,lo,hi,.05,shade,-.14);box(0,.67,hi-.99,hi-.77,.08,shade,-.14);
      continue;
    }
    rect(-r,r,lo,hi,0,sandstone);
    for(const k of [-1,1])box(k*(r-.49),.49,lo,hi,.22,ledge);
    if(kind==='louver'){
      for(const u of [-1.67,0,1.67]){
        arch(u,.92,lo+.21,hi-.33,.04,trim);arch(u,.74,lo+.33,hi-.58,.08,0x2c2530);
        for(let y=lo+.57;y<hi-1.34;y+=.73){
          rect(u-.7,u+.7,y,y+.21,.13,shade);
          rect(u-.7,u+.7,y+.16,y+.21,.15,ledge);
        }
      }
    }else if(kind==='arcade'){
      for(let j=-3;j<=3;j++)arch(j*.85,.32,lo+.32,hi-.41,.06,lead);
      box(0,.32,lo,hi,.15,ledge);
    }else{
      for(let j=-1;j<=1;j++)box(j*1.74,.64,lo+.23,hi-.24,.08,ledge);
      arch(0,.21,hi-4.95,hi-.94,.115,lead);
    }
    box(0,r+.21,hi-.31,hi,.39,trim);
    box(0,r+.08,hi-.49,hi-.31,.23,shade);
    const a=at(-r,hi),b=at(r,hi),c=at(0,hi,-r);
    q.quad([a,b,c,c],shade);
  }
}
