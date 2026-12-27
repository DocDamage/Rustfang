import {CanvasTexture,Group,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three';
import {stationBatch} from './rail-damage.js';

const black=0x151924,white=0xf9efde,steel=0x929ba1,navy=0x113f79;
const bullets={1:'#da2627',2:'#da2627',3:'#da2627',7:'#a32a98',A:'#1757c1',C:'#1757c1',E:'#1757c1',
  S:'#697280',N:'#edb721',Q:'#edb721',W:'#edb721',R:'#edb721'};
function sign(g,x,y,z,yaw,width,height,title,lines=[],bg='#12161c'){
  if(g.userData.lost(x,y,z))return;
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=bg;ctx.fillRect(0,0,768,128);
  ctx.fillStyle='white';ctx.fillRect(0,5,768,3);
  ctx.font='bold 62px sans-serif';ctx.textBaseline='middle';
  ctx.fillText(title,18,70,720-90*lines.length);
  ctx.textAlign='center';
  lines.forEach((line,i)=>{
    const u=812-90*(lines.length-i);
    ctx.beginPath();ctx.arc(u,68,41,0,Math.PI*2);ctx.fillStyle=bullets[line]??'#357e59';ctx.fill();
    ctx.fillStyle='white';ctx.fillText(line,u,71,72);
  });
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
  const o=new Mesh(new PlaneGeometry(width,height),new MeshBasicMaterial({map}));
  o.position.set(x,y,z);o.rotation.y=yaw;g.add(o);
}

export function stationHall(h){
  if(h.platform){
    const r=h.platform,g=platform(r,r.options[0].line);
    g.userData.hall=h;g.position.set(r.origin[0],-36,r.origin[1]);g.rotation.y=h.yaw;
    return g;
  }
  const g=new Group(),q=stationBatch(g,h,h),{width,height:H,length:L,penn}=h,R=width/2;
  g.position.set(h.x,-16,h.z);g.rotation.y=h.yaw;g.userData.hall=h;
  const {box}=q;
  box(0,-.16,L/2,width,.32,L+26,penn?0xb6b4ae:0x897f76);
  box(0,H+.13,L/2,width,.26,L+26,penn?0xdfdcd6:0x383c46);
  const light=penn?0xfff6dd:0xc8f5ff;
  for(const s of [-1,1]){
    box(s*R,H/2,L/2,.26,H,L+26,penn?0x445b71:0xddd4bd);
    box(s*(R-.2),.29,L/2,.21,.58,L+24,0x323848);
    box(s*(R-.26),H-.51,L/2,.32,.92,L+24,penn?navy:0xbe4b22);
    box(s*(R-.55),.016,L/2,.22,.03,L+24,0xf5b52a);
    box(s*(R-1.55),H-.18,L/2,.24,.14,L+24,light,1);
    box(s*1.75,.011,L/2,.09,.02,L+24,0x544f4c);
    box(0,H/2,s<0?-11:L+11,width,H,.32,black);
  }
  for(let i=-1;i<=L/4+1;i++){
    const d=i*4;
    box(0,.006,d,width,.012,.045,0x726f68);
    if(penn){
      for(let j=-3;j<=3;j++)
        box(j*.94,H-.068,d,.89,.11,3.92,Math.abs(j)===3?0x88d4f5:light,1);
    }else{
      box(0,H-.11,d,width,.22,.28,0x232c39);
      box(0,H-.29,d,3.7,.14,.4,light,1);
    }
    for(const s of [-1,1]){
      const a=s*(R-.34);
      if(penn){
        box(a,2.05,d,.12,3.66,3.94,i%4===1?0x365661:0x20303e);
        for(const j of [-1,0,1]){
          box(a-s*.08,2.05,d+j*1.33,.09,3.7,.063,steel);
          box(a-s*.1,.9,d+j*1.33,.12,.08,1.14,0xf8c466,1);
        }
        if(i%3===1)sign(g,a-s*.16,3.47,d,-s*Math.PI/2,3.8,.69,
          ['COFFEE','NEW YORK','DELI','PIZZA'][(i+3*s+8)%4],[],'#18355e');
      }else{
        box(a,2.56,d,.13,.34,4.01,0xc1471c);
        box(a,2.13,d,.12,.22,4.01,0x1b6e87);
        for(let j=0;j<9;j++)box(a,1.95,d+j*.44,.032,3.1,.025,0xb8ad97);
        if(i%3===0)sign(g,a-s*.14,2.4,d,-s*Math.PI/2,3.2,.68,'41 ST  •  NYC',[],'#164f78');
      }
      if(i%2)continue;
      const u=s*(R-1.08);
      box(u,H/2,d,.58,H,.74,penn?0xe6dfd3:0x235572);
      box(u,.31,d,.77,.62,.88,steel);
      box(u,H-.6,d,1.03,1.2,1.29,penn?white:0x313946);
      box(u-s*.31,1.93,d,.09,.91,.7,penn?navy:0xfbdb90);
      if(i%6===2){
        box(u,.47,d+2.4,.84,.25,3.2,0x965838);
        box(u+s*.31,.95,d+2.4,.13,1,3.2,0xcb8756);
        for(const j of [1.3,3.5])box(u,.23,d+j,.56,.46,.13,black);
      }
    }
  }
  for(let i=0;i<=6;i++){
    const d=6+i*(L-12)/6,y=H-.75;
    box(0,y,d,6.46,1.04,.19,black);
    for(const s of [-1,1])box(s*2.65,H-.27,d,.062,.56,.1,steel);
    sign(g,0,y,d-.102,Math.PI,6.36,1,'↑  8 Av   Subway',['A','C','E']);
    sign(g,0,y,d+.102,0,6.36,1,'↑  7 Av   Subway',penn?['1','2','3']:['1','2','3','7','S']);
    if(penn){
      for(const s of [-1,1]){
        const x=s*(R-1.03);
        box(x,1.18,d+5,1.3,2.36,.87,navy);
        for(const k of [-1,1]){
          box(x,1.56,d+5+.45*k,.93,.66,.07,0x79ccf6,1);
          box(x,.94,d+5+.46*k,.63,.14,.08,black);
        }
      }
    }
  }
  for(const s of [-1,1]){
    const d=s<0?-5:L+5;
    sign(g,0,2.22,d,s<0?0:Math.PI,7,1.1,s<0?'Seventh Avenue':'Eighth Avenue',s<0?['1','2','3']:['A','C','E']);
    for(let j=-3;j<=3;j++){
      box(j*1.23,.61,d,.38,1.22,1.65,steel);
      box(j*1.23,1.25,d,.36,.06,1.61,0x272a2a);
      box(j*1.23,1.3,d-s*.58,.25,.08,.3,0x3ae4c7,1);
    }
  }
  g.add(q.mesh());return g;
}

// Local platform sections are visible during boarding and the final approach.
export function platform(station,line){
  const name=station.name;
  const g=new Group(),q=stationBatch(g,station);
  q.box(0,-3.08,0,8.22,.56,117,0x42444c);
  q.box(0,6.58,0,14.6,.26,117,0x26252b);
  for(let j=-14;j<=14;j++){
    q.box(0,6.32,j*4,7.84,.26,.4,0x343740);
    q.box(0,6.12,j*4,4.8,.16,.32,0xffedc8,1);
    q.box(0,-2.78,j*4,3.15,.06,.36,0x262221);
  }
  for(const k of [-1,1]){
    q.box(k*.74,-2.72,0,.14,.15,117,steel);
    q.box(k*3.89,-2.745,0,.27,.12,117,0xffb31d);
    q.box(k*6.05,-2.95,0,4.08,.27,117,0x656974);
  }
  for(const s of [-1,1]){
    for(let i=-6;i<=6;i++){
      const z=i*9;
      q.box(s*5.78,-2.92,z,3.49,.2,8.98,0x495867);
      q.box(s*5.85,2,z,.44,9, .44,0x1a6478);
      q.box(s*5.85,5.86,z,.89,.71,.89,steel);
      q.box(s*7.21,1,z,.22,9,8.98,0xe1d7c4);
      q.box(s*7.04,1,z,.18,.74,8.98,navy);
      q.box(s*4.88,5.46,z,.23,.16,8.97,white,1);
      if(i%2===0)sign(g,s*6.83,1,z+3,-s*Math.PI/2,5.33,.92,station.service?station.service+'  •  '+name:name,station.service?[]:[line]);
    }
  }
  g.add(q.mesh());return g;
}
