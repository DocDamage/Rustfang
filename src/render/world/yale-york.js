import { openHalls } from './yale-portals.js';
// York Street campus. Bands of blue and lightly tinted glass run continuously across the
// corners of South Pavilion. The later North Pavilion has a projecting multi-floor lantern.
import { facade } from './facades.js';
import { elevation } from './stonework.js';
import { porteCochere } from './yale-arrivals.js';
export { yaleYorkSigns } from './yale-arrivals.js';

const ivory=0xe0d8c5,cement=0xb39981,slate=0x455063,chrome=0xadbfc2;
const panels=[0x34586f,0x476273,0x354e64,0x608195,0x497187,0x33586e,0x65899a];

function strip(face,y,h,detail,style){
  const {rect,l,box}=face,r=l/2;
  const child=style==='kids',tower=style==='north',glass=style==='atrium',south=style==='south';
  const color=child?0xb08d70:tower?0xbf8559:glass?0x2b4758:south?0xcdab88:0xc5a285;
  rect(-r,r,y,h,0,color);
  if(l<1.31)return;
  box(0,r,h-.29,h,.18,ivory);
  if(style==='roof'){
    if(l>6){
      rect(-r+.86,r-.86,y+.6,h-.62,.031,slate);
      if(detail)for(let j=y+.9;j<h-.6;j+=.29)rect(-r+.86,r-.86,j,j+.09,.046,chrome);
    }
    return;
  }
  const floors=Math.max(1,Math.round((h-y)/(tower?4.54:3.98))),dy=(h-y)/floors;
  const count=Math.max(1,Math.round(l/(tower?3.4:2.02))),w=l/count;
  const screen=tower&&l>44;
  if(detail){
    const pitch=child?1.28:tower?2.42:south?2.52:2.84;
    for(let u=-r+pitch;u<r-.1;u+=pitch)rect(u-.018,u+.018,y,h-.33,.022,0x846956);
    if(child)for(let v=y+.94;v<h-.3;v+=1.07)rect(-r,r,v,v+.028,.018,0x916e54);
  }
  for(let j=0;j<floors;j++){
    const a=y+j*dy,b=a+dy,base=a+(glass?.2:1.09),top=b-(glass?.22:tower?.94:.91);
    const gap=tower?.63:child?.41:.14;
    if(l<=2*gap+.3)continue;
    rect(-r+gap,r-gap,base-.14,top+.08,.057,0x263644);
    if(!detail){
      rect(-r+gap,r-gap,base,top,.086,panels[(j+1)%7]);
      continue;
    }
    if(tower)rect(-r,r,b-.56,b-.49,.061,0x805948);
    if(child&&l>12&&j===floors-1)continue;
    for(let i=0;i<count;i++){
      const u=-r+i*w,p=u+(tower?gap:i===0?gap:.042),v=u+w-(tower?gap:i===count-1?gap:.042);
      if(v-p<.1)continue;
      const k=(i*9+j*4+Math.floor(i/6))%19;
      if(tower)rect(p-.066,v+.066,base-.06,top+.16,.078,0x354048);
      rect(p,v,base,top,.095,k===6?0xc6ba94:panels[k%7]);
      rect(p,v,top-(k%6===1?1.21:.42),top,.129,k%5?0x99bac5:0xe1d6b9);
      if(k%3===0)rect(p,v,base+.31,base+.383,.127,0x273b51);
      if(tower)rect((p+v)*.5-.044,(p+v)*.5+.044,base,top,.139,chrome);
    }
    if(tower){
      for(let u=-r;u<r-.2;u+=w){
        rect(u,u+w*.365,base-.21,top+.18,.105,color);
      }
    }
    if(!tower||screen)box(0,r-.08,base-.197,base-.093,.167,glass?chrome:cement);
    if(screen&&j<4){
      const x=1.22,R=r-3.86;
      box(x,R,a,b,.96,0x314959);
      for(let k=0;k<30;k++){
        const v=x-R+k*R/15;
        rect(v+.047,v+R/15-.05,a+.32,b-.21,.991,panels[(k%5)+1]);
        rect(v+.047,v+R/15-.05,b-.96,b-.22,1.016,0x90b7be);
        box(v,.043,a,b,1.14,chrome,.96);
      }
      box(x,R,a,a+.33,1.22,slate,.94);
    }
  }
  if(screen)for(let i=0;i<4;i++){
    const u=-r+(i+.5)*w;
    box(u,w*.5,y+dy*6,y+dy*10,1.05,0x566978);
    for(let j=6;j<10;j++){
      const a=y+j*dy;
      rect(u-w*.48,u+w*.48,a+.83,a+2.35,1.1,0x213343);
      box(u,w*.5,a,a+.12,1.16,chrome,1);
    }
  }
}

function base(face,y,h,detail){
  const {l,rect,box}=face,r=l/2;
  rect(-r,r,y,h,0,0xa5775d);
  if(l<2.7)return;
  box(0,r,h-.79,h,.13,cement);
  box(0,r,h-.94,h-.79,.132,slate);
  const n=Math.round(l/5),width=l/n;
  rect(-r+.2,r-.2,y+.49,h-1.12,.047,0x374b5b);
  for(let i=0;i<n;i++){
    const a=i*width-r,b=a+width;
    box(a+.17,.17,y,h-.95,.212,0xb5967a);
    if(detail)for(let k=0;k<3;k++){
      const p=a+.41+(b-a-.47)*k/3,v=p+(b-a-.47)/3-.047;
      rect(p,v,y+1.81,h-1.19,.071,panels[(k+i)%7]);
      rect(p,v,h-2.19,h-1.24,.092,0x82adbb);
    }
  }
}

// The prominent white H and safety edge occupy the mapped heliport atop West Pavilion.
function heliport(q){
  const f=elevation(q,[-1823,458.98],[-1810.23,465.96]);
  function plane(x,z,w,d,y,c){
    const p=(i,j)=>f.at(x+w*i,y,z+d*j);
    q.quad([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],c);
  }
  plane(0,0,9.86,9.85,66.39,0xbcb5a1);
  plane(0,0,9.44,9.45,66.43,0x859293);
  plane(0,0,2.43,.63,66.49,0xf8efe1);
  for(const side of [-1,1]){
    plane(2.31*side,0,.67,3.55,66.51,0xf8efe1);
    for(let i=-4;i<=4;i++){
      plane(i*2,9.01*side,.6,.09,66.48,0xffdc6f);
      plane(9.04*side,i*2,.09,.6,66.48,0xffdc6f);
    }
  }
}

function cedar(q,f,y,top,outer,detail){
  const {rect,box,l}=f,r=l/2;
  rect(-r,r,y,top,0,0x8b6959);
  if(outer){
    for(let i=0;i<3;i++){
      const a=y+1.16+i*3.7;
      rect(-r,r,a,a+2.15,.047,0x253444);
      const bays=Math.ceil(l/1.47);
      for(let k=0;k<bays;k++){
        const u=k*l/bays-r;
        rect(u+.056,u+l/bays-.05,a+.11,a+2.04,.082,panels[k%7]);
      }
      box(0,r,a-.18,a,.26,ivory);
    }
    box(0,r,y,y+.49,.27,cement);
  }else{
    box(0,r,y,y+1.38,.126,0x86837a);
    const n=Math.ceil(l/3.72);
    for(let k=0;k<n;k++){
      const u=(k+.5)*l/n-r;
      box(u,.21,y,top,.24,ivory);
      if(detail)for(const dy of [.81,1.15])rect(u-.212,u+.212,y+dy,y+dy+.17,.27,0xc48738);
    }
  }
}

export function yaleYork(q,s,detail,triangles){
  if(!s.yaleYork)return false;
  q=openHalls(q,s.hospital);
  const {wings,doors,deck,tunnel}=s.yaleYork;
  function roof(rings,h,color=0x787879){
    for(const v of triangles(rings,h))q.quad([...v,v[2]],color);
  }
  roof(s.polygons[0],deck);
  const [ring]=s.polygons[0];
  for(let i=1;i<ring.length;i++)base(elevation(q,ring[i],ring[i-1],-1),s.base-2.23,deck,detail);
  for(const {style,ring,lo,hi} of wings){
    roof([ring],hi,style==='roof'?0x9a9288:0x5b6771);
    for(let j=1;j<ring.length;j++)strip(elevation(q,ring[j],ring[j-1],-1),lo,hi,detail,style);
  }
  heliport(q);
  for(const door of doors)porteCochere(q,door,detail);
  const {a,b,c,d,y}=tunnel;
  for(let j=1;j<=2;j++){
    const rings=s.polygons[j];
    roof(rings,s.roof);
    for(const ring of rings){
      for(let k=1;k<ring.length;k++){
        const A=ring[k-1],B=ring[k];
        if(A===a&&B===d||A===c&&B===b)cedar(q,elevation(q,B,A,-1),s.base-1.4,y,false,detail);
        const visual=A[0]< -1706&&A[1]>610?{id:s.id,arch:{family:'federal'}}:s;
        facade(q,A,B,s.base-1.4,s.roof,visual,detail);
      }
    }
  }
  const [walk]=s.polygons[3];
  roof([walk],29.6);
  roof([walk],y,0xbdb8ae);
  for(let k=1;k<walk.length;k++)cedar(q,elevation(q,walk[k],walk[k-1],-1),y,29.6,true,detail);
  const f=elevation(q,a,b);
  for(let i=1;i<=5;i++){
    for(const u of [-3.04,3.04])f.box(u,1.26,y-.137,y-.015,-i*3.65,0xffefb8,-i*3.65-.25);
  }
  return true;
}
