import {frontage,crown} from './frontage.js';
import {remains} from './fracture.js';
import {storey} from './storeys.js';
import {metro} from './metro.js';
import {suspension,brokenSpan} from './bridge.js';
import {tube} from './tunnels.js';
import {shop as drawShop} from './interiors.js';
import {neonBatch} from '../world/vegas-batch.js';
import {roofTriangles} from '../world/architecture.js';
import {drawTower} from './towers.js';
import {signs} from './signs.js';
const walls=[0x998b8d,0xb1acaa,0x788397,0x827688,0xb09986,0x637687,0xc0bac3,0x807d7f];
const accents=[0xff4a69,0x32e1da,0xffab37,0x7e9cff,0xffecd1,0xff421f];
function house(q,o,detail,labels){
  const {base,roof,rings,style,ruin}=o,shape=o.shapes[0];
  const seed=Math.floor(Math.abs(shape.cx*3+shape.cz*13)),damaged=ruin?.stage>0;
  const glass=o.h>21||style===1,color=damaged?0x49414a:o.colour??(glass?[0x54749a,0x888698,
    0x55607b][seed%3]:walls[seed%8]);
  const trim=accents[seed%6],shop=style===1||o.h>=13&&style!==2;
  if(o.room)drawShop(q,o,detail,trim);
  if(o.cut)remains(q,o);
  else for(const tri of roofTriangles(rings,roof))q.face(tri,style===4?0x2f5259:0x76737c);
  if(detail&&!o.cut)crown(q,o);
  if(o.storeys)return;
  for(const ring of rings){
    let area=0;
    for(let i=1;i<ring.length;i++)area+=ring[i-1][0]*ring[i][1]-ring[i][0]*ring[i-1][1];
    const side=area>0?1:-1;
    for(let i=1;i<ring.length;i++){
      const [x,z]=ring[i-1],[X,Z]=ring[i],l=Math.hypot(X-x,Z-z);
      if(l<.01)continue;
      const dx=(X-x)/l,dz=(Z-z)/l;
      const pt=(s,h,r)=>[x+s*dx+side*dz*r,h,z+s*dz-side*dx*r];
      function rect(a,b,h,H,r){
        const u=side>0?b:a,v=side>0?a:b;
        return [pt(u,h,r),pt(v,h,r),pt(v,H,r),pt(u,H,r)];
      }
      q.face(rect(0,l,o.room?.y??base,roof,0),color,style===3||style===4?0:glass?2:3);
      if(detail)frontage(q,o,rect,l,o.room?.y??base,roof,seed+i);
      if(!detail||l<3||roof-base<3.5)continue;
      q.face(rect(0,l,roof-.38,roof,.08),0x464251);
      if(o.room){
        if(roof-o.room.y>6)labels.board(rect(.36,2.36,o.room.y+.6,o.room.y+5.5,.16),seed+i);
      }else if(shop&&l>5){
        q.face(rect(.1,l-.1,base+.25,base+3.5,.09),0x273047);
        q.face(rect(.1,l-.1,base+3.4,base+3.94,.15),trim,1);
        for(let s=.33;s+2<l;s+=2.9){
          q.face(rect(s,s+2,base+.95,base+2.98,.125),s>3?0xefa76c:0x6baabb,1);
          q.face(rect(s,s+2,base+1.5,base+1.85,.144),0x4d374e);
        }
        const w=Math.min(3.7,l*.32);
        if(roof-base>9)labels.board(rect(.24,w+.24,base+4.25,Math.min(roof-.2,base+4.25+w*2.5),.26),
          seed+i,o.name&&o.name.length<6?o.name:'');
        if(l>11&&roof-base>13)q.face(rect(w+1,l-1,base+5,Math.min(roof-.6,base+10),.16),trim,5);
      }else if(style===2||!style){
        q.face(rect(.4,1.65,base+.1,base+2.7,.095),0x3f3841);
        if(l>5)for(let y=base+3.2;y<Math.min(base+27,roof-.3);y+=3.2){
          q.face(rect(.18,l-.18,y-.45,y,.18),0xb4ab9f);
        }
      }else if(style===4){
        q.face(rect(0,l,roof-1,roof,.3),0xc03720);
        q.beam(pt(-.6,roof,.34),pt(l+.6,roof,.34),.52,0x33444b);
      }
    }
  }
  if(detail&&shape.hx>4&&shape.hz>4&&rings.length===1&&rings[0].length===5){
    q.box(shape.cx,roof+.74,shape.cz,2.8,1.48,2.2,0x9d9fa3);
    if(o.h>42)q.box(shape.cx,roof+1.8,shape.cz,.32,.6,.32,0xff3826,1);
  }
}
function deck(q,o,detail){
  const {a,b,width,y0,y1,type}=o,dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),r=width/2;
  const pt=(end,u,y)=>[(end?b:a)[0]+dz*u/len,(end?y1:y0)+y,(end?b:a)[1]-dx*u/len];
  const band=(u,v,h,color)=>q.face([pt(0,u,h),pt(1,u,h),pt(1,v,h),pt(0,v,h)],color);
  if(o.cut)remains(q,o);
  else band(-r,r,.04,type===2?0x51424b:0x454557);
  if(!o.cut)band(-r,r,-.6,0x60596a);
  for(const s of [-1,1]){
    q.face([pt(0,r*s,-.6),pt(1,r*s,-.6),pt(1,r*s,.05),pt(0,r*s,.05)],0xaaa2a3);
    const u=s*(type===2?.59:r-.4);
    band(u-.09,u+.09,.09,0xffeed3);
    if(detail&&width>5)q.beam(pt(0,r*s,.26),pt(1,r*s,.26),.26,0xbcb6ae);
  }
  if(o.cable)suspension(q,o);
  if(type<2){
    if(!o.cut)for(let j=1;j<o.lanes;j++){
      const u=width*(j/o.lanes-.5);
      const dash=(t,r)=>{const p=pt(0,r,.078),b=pt(1,r,.078);return p.map((x,i)=>x+(b[i]-x)*t);};
      const n=Math.ceil(len/7);
      for(let k=0;k<n;k++)q.face([dash(k/n,u-.09),dash((k+.49)/n,u-.09),
        dash((k+.49)/n,u+.09),dash(k/n,u+.09)],0xf2ead5);
    }
    if(detail&&width>=6)for(const s of [-1,1]){
      const a=s*r;
      q.beam(pt(0,a,.87),pt(1,a,.87),.13,0xd0c6c0);
      q.beam(pt(0,a,0),pt(0,a,.93),.115,0x908991);
      q.beam(pt(0,a,.63),pt(0,a,.84),.15,0xffaf44,1);
    }
  }
  if(o.pier){
    const p=o.pier;q.box(p.cx,(p.maxY+p.minY)/2,p.cz,1.24,p.maxY-p.minY,1.24,0x91888a);
  }
}
function fixture(q,{x,y,z,h,mark,stop,wild},near){
  if(mark==='v'){
    q.box(x,y+1,z,1.18,2,.85,0xe54338);
    for(const s of [-1,1])q.box(x,y+1.4,z+s*.432,1,.61,.04,0xffecbc,1);
    return;
  }
  q.box(x,y+h/2,z,mark==='t'?.38:.16,h,mark==='t'?.38:.16,mark==='t'?0x59392d:0x393445);
  if(mark==='t'){
    const green=wild?[0x214639,0x356047,0x385837,0x41704e][Math.floor(Math.abs(x))%4]:Math.abs(x%2)>1?0x486741:0x69804b;
    if(wild){
      q.drum(x,z,y+h*.2,y+h*.56,.46,h*.34,6,green);
      q.drum(x,z,y+h*.56,y+h,h*.34,.1,6,green);return;
    }
    q.drum(x,z,y+h*.46,y+h*.72,.45,2.15,near?7:4,green);
    q.drum(x,z,y+h*.72,y+h+.5,2.15,.05,near?7:4,green);
  }else if(mark==='s'){
    if(stop){
      q.beam([x,y+h,z],[stop[0],y+h,stop[1]],.09,0x393445);
      [x,z]=stop;
    }
    q.box(x,y+h,z,1.7,.59,.37,0x24243a);
    q.box(x-.5,y+h,z,.34,.34,.39,0x20ffbc,1);
    q.box(x+.5,y+h,z,.34,.34,.39,0x882f28);
  }else q.box(x,y+h,z,1.3,.23,.38,0xffdfa2,1);
}
export function buildings(group,c,detail,heights){
  const q=neonBatch(),windows=neonBatch(),labels=signs(),wayfinding=signs();
  for(const o of c.objects){
    if(o.line&&!o.ruin?.down){metro(q,o,detail,wayfinding);continue;}
    if(o.bore){tube(q,o,detail);continue;}
    if(o.cable&&o.ruin?.down)brokenSpan(q,o);
    if((o.interior==='slab'||o.interior==='item'||o.tubeFace)&&o.cut&&!o.ruin?.down){remains(q,o);continue;}
    if(o.interior&&!o.ruin?.down){
      const near=detail&&heights.some(y=>Math.abs(y-o.level.y)<8);
      storey(q,o,near,wayfinding,windows);
    }
    if(o.fitting||o.ruin?.down)continue;
    if(o.tower)drawTower(q,o);
    else if(o.rings)house(q,o,detail,labels);
    else if(o.a)deck(q,o,detail);
    else if(detail||o.mark==='t')fixture(q,o,detail);
  }
  const glass=windows.mesh();
  if(glass){
    glass.material.transparent=true;glass.material.opacity=.26;
    glass.material.depthWrite=false;group.add(glass);
  }
  const mesh=q.mesh(),ads=labels.mesh();
  if(mesh){mesh.castShadow=detail;mesh.receiveShadow=true;group.add(mesh);}
  if(ads)group.add(ads);
  const boards=wayfinding.mesh();
  if(boards)group.add(boards);
}
