import { openHalls } from './yale-portals.js';
// Façades from the assessor's 1450 Chapel and Orchard Street cards, with the newer
// curtain walls and garden facing the George entrance based on YNHH's 2025–26 views.
import { Vector2,ShapeUtils } from 'three';
import { elevation } from './stonework.js';
import { campusGates } from './raphael-gates.js';

const brick=0x9b5240,stone=0xd3c3ae,shadow=0x402d2d,white=0xe6e3dc,dark=0x242e38;
const pane=[0x537385,0x364453,0x2c4658,0xb79372,0x4c6171,0x375262,0x4b5661,0x313d48];
function windows(f,lo,hi,n,style,detail,ground){
  const {rect,box,l}=f,r=l/2,old=style==='selina',slab=style==='verdi',arcade=style==='arcade';
  const tint=old?0x7c4137:style==='stone'?0x906e62:slab?0xa49787:brick;
  rect(-r,r,lo-(ground?1.6:0),hi,0,tint);
  if(l<.56)return;
  const row=(hi-lo)/n;
  const cols=Math.max(1,Math.round(l/(old?2.75:slab?4.1:arcade?5.7:4.9))),pitch=l/cols;
  if(ground){
    box(0,r,lo+.42,lo+.66,.09,stone);
    if(!old)box(0,r,lo+row-.21,lo+row,.12,stone);
  }
  if(!ground||arcade||old||slab){
    box(0,r,hi-.24,hi,.16,stone);
    if(old){
      box(0,r,hi-.89,hi-.73,.16,stone);
      for(let i=-r+.13;i<r;i+=.6)rect(i-.1,i+.1,hi-.67,hi-.29,.12,white);
    }
  }
  if(l<1.7)return;
  for(let j=0;j<n;j++){
    const a=lo+row*j,b=a+row;
    if(slab){
      box(0,r,a+.3,b-.4,.038,0x625751);
      rect(-r,r,a+.5,b-.53,.048,dark);
    }
    for(let i=0;i<cols;i++){
      const m=pitch*(i+.5)-r,k=i*3+j*7+Math.round(l);
      const port=!j&&ground&&arcade;
      const w=Math.min(pitch*(port?.425:old?.224:slab?.45:.274),port?3.1:old?.68:slab?2:1.54);
      const y=a+(port?.17:row*.24),h=b-(port?.87:row*.222);
      rect(m-w,m+w,y-.08,h+.08,.066,port?0x2b2222:shadow);
      const count=port?4:old||w<.88?1:2;
      const dx=(2*w-.13)/count;
      for(let k1=0;k1<count;k1++){
        const x=m-w+.066+dx*k1;
        rect(x,x+dx-.083,y,h,.084,pane[(k+k1)%8]);
        if(detail){
          rect(x,x+dx-.083,h-.33,h,.101,(k+k1)%3?0x738790:0xa2a1a0);
          if(old||!port)rect(x,x+dx-.08,h-.52,h-.466,.135,dark);
        }
      }
      if(port){
        box(m-pitch*.5+.24,.26,a-.64,b-.5,.65,brick);
        box(m-pitch*.5+.24,.277,a+.42,a+.66,.68,stone);
        box(m,pitch*.5,b-.85,b-.62,.69,stone);
        box(m,pitch*.5,b-.62,b-.33,.66,brick);
      }else if(detail){
        box(m,w+.095,y-.15,y-.032,.215,stone);
        if(arcade)rect(m-.166,m+.166,h+.45,h+.85,.06,stone);
        if(old){
          for(const x of [m-w,m+w])rect(x-.082,x+.082,y,h,.119,stone);
          if(j===n-1){
            f.arch(m,w+.079,h-.43,h+.44,.103,stone);
            f.arch(m,w-.066,h-.42,h+.29,.122,dark);
          }else box(m,w+.13,h,h+.123,.211,stone);
        }
      }
    }
  }
}
function garage(f,lo,hi,n,detail,ground){
  const {box,rect,l}=f,r=l/2;
  rect(-r,r,lo-(ground?1.5:0),hi,0,0x201f25);
  const spans=Math.max(1,Math.round(l/13)),pitch=l/spans;
  const step=(hi-lo)/n;
  for(let j=0;j<n;j++){
    const a=lo+j*step;
    box(0,r,a,a+1.17,.29,0xbab1a2);
    rect(-r,r,a+1.15,a+1.22,.3,0xe1dbcc);
    rect(-r,r,a+step-.21,a+step,.085,0x63594e);
    if(detail)for(let i=0;i<spans;i++){
      const m=(i+.5)*pitch-r;
      rect(m-.45,m+.45,a+step-.56,a+step-.48,.028,(i+j)%4?0xf6c082:0xaca392);
      rect(m-pitch*.49,m+pitch*.49,a+1.36,a+1.41,.15,0x776e62);
    }
  }
  for(let i=0;i<=spans;i++)box(i*pitch-r,.255,lo-.18,hi+.63,.516,0xc8bcab);
  box(0,r,hi-.39,hi+.42,.25,0xd2c8bb);
}
function glass(f,lo,hi,n,style,detail){
  const {rect,box,l}=f,r=l/2,step=(hi-lo)/n;
  const lift=style==='lift',lobby=style==='lobby';
  rect(-r,r,lo-.1,hi,0,dark);
  const num=Math.max(1,Math.round(l/1.7)),unit=l/num;
  for(let j=0;j<n;j++){
    const y=lo+step*j,h=y+step;
    for(let i=0;i<num;i++){
      const a=-r+i*unit,b=a+unit;
      const shade=((67*i+j*17)%37===5)?0xd3b282:[0x42607b,0x486883,0x41637e,0x375572][i%4];
      rect(a+.033,b-.033,y+.04,h-.04,.04,shade);
      if(detail){
        rect(a+.033,b-.033,h-step*.27,h-.08,.06,0x7394a6);
        rect(a-.03,a+.03,y,h,.104,0x8ba0a7);
      }
    }
    if(!lobby&&!lift){
      box(0,r,y-.05,y+1.52,.15,0xc8d1d2);
      if(detail)for(let i=1;i<num;i++)rect(i*unit-r-.02,i*unit-r+.02,y,y+1.52,.17,0x828f95);
    }
  }
  if(lobby){box(0,r,hi-1.46,hi,.35,0xcbd1d1);return;}
  if(lift&&detail)for(let y=lo;y<hi;y+=.36)box(-r*.51,2.36,y,y+.094,.45,0xb9aa92);
  for(const sign of [-1,1])box(sign*(r-.53),.56,lo,hi,.53,0xae8461);
  box(0,r,hi-1.4,hi,.62,0xbd926b);
  box(0,r+.16,hi-.12,hi+.18,.97,white);
}
function plant(f,lo,hi){
  const w=f.l*.5;
  f.rect(-w,w,lo,hi,0,0x6f7275);
  for(let m=-w+.7;m<w;m+=1.4)f.rect(m-.56,m+.56,lo+.28,hi-.36,.084,0x484e54);
  for(let h=lo+.63;h<hi;h+=.32)f.rect(-w,w,h,h+.063,.156,0xa5a298);
}
function top(q,rings,y,style){
  const loops=rings.map(r=>r.slice(0,-1).map(([x,z])=>new Vector2(x,z))),pts=loops.flat();
  const color=style==='glass'?0xc8c4b6:style==='garage'?0x706d69:0x8b837c;
  for(const ids of ShapeUtils.triangulateShape(loops[0],loops.slice(1))){
    const tri=ids.map(i=>[pts[i].x,y,pts[i].y]);
    q.quad([tri[2],tri[1],tri[0],tri[0]],color);
  }
}
export function raphaelFront(q,s,detail){
  const site=s.raphael;
  if(!site)return false;
  q=openHalls(q,s.hospital);
  for(const {rings,y0,y1,style,floors} of site.parts){
    top(q,rings,y1,style);
    const ground=y0<15;
    for(const ring of rings){
      const area=ring.slice(1).reduce((sum,p,i)=>sum+p[1]*ring[i][0]-p[0]*ring[i][1],0);
      const sign=(area>0?1:-1)*(ring===rings[0]?1:-1);
      for(let i=1;i<ring.length;i++){
        const a=ring[i-1],b=ring[i];
        const f=elevation(q,a,b,sign);
        if(f.l<.04)continue;
        let kind=style;
        if(style==='main'){
          const [u,v]=site.local((a[0]+b[0])/2,(a[1]+b[1])/2);
          if(v>124&&u>=-138)kind='garage';
          else if(v<45&&u>-201)kind='arcade';
          else if(u<-157&&u>-212&&v>56)kind='lobby';
        }
        if(kind==='garage'||kind==='orchard')garage(f,y0,y1,kind==='garage'&&style==='main'?3:floors,detail,ground);
        else if(['glass','lobby','lift'].includes(kind))glass(f,y0,y1,floors,kind,detail);
        else if(kind==='plant')plant(f,y0,y1);
        else windows(f,y0,y1,floors,kind,detail,ground);
      }
    }
  }
  campusGates(q,site,detail);
  return true;
}
