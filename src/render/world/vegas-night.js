// The street stays in the Vegas batch. Detailed furniture has its own short streaming radius.
import { CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace } from 'three';
import { clubLights } from './club-light.js';
import { clubView } from './club-view.js';
import { shopDetails } from '../../stages/vegas/night-shops.js';

const rose=0xff1247,cream=0xffefc0,gold=0xffab4d,black=0x180e22;
const css=n=>'#'+n.toString(16).padStart(6,'0');
const captions={
  twin:'TWO STAGES     •     BILLIARDS     •     VIP',island:'COCKTAILS     •     BOTTLE SERVICE',
  cabaret:'LATE SHOW     •     CABARET     •     21+',lounge:'AFTER HOURS     •     21+',
  glass:'LIGHT SHOW     •     VIP SUITES',factory:'LIVE REVUE     •     BACKSTAGE',
  runway:'BURLESQUE     •     MIDNIGHT SHOW',diner:'DINER     •     24 HOURS',
  pool:'BILLIARDS     •     OPEN LATE',cards:'POKER ROOM     •     21+',ink:'TATTOO     •     PIERCING',
  costume:'COSTUMES     •     STAGEWEAR',gallery:'EXHIBITIONS     •     NEON ARCHIVE',
    records:'VINYL     •     RECORD STORE',
};
// Both faces of the entry arch use the same backing texture.
function sign(g,at,angle,x,y,z,w,h,title,line,tint,both=false){
  if(typeof document==='undefined')return;
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const b=c.getContext('2d'),accent=css(tint),color=b.createLinearGradient(0,0,0,256);
  color.addColorStop(0,'#210e2b');color.addColorStop(1,'#090612');
  b.fillStyle=color;b.fillRect(0,0,1024,256);
  b.strokeStyle=accent;b.lineWidth=4;b.shadowBlur=12;b.shadowColor=accent;
  b.strokeRect(9,8,1006,240);
  b.fillStyle='#ffe9bf';
  for(let i=24;i<1024;i+=24)for(const v of [21,235]){
    b.beginPath();b.arc(i,v,3,0,Math.PI*2);b.fill();
  }
  b.textAlign='center';b.textBaseline='middle';
  b.font=both?'900 112px sans-serif':'italic bold 132px Georgia, serif';
  b.lineWidth=7;b.strokeText(title,512,107,938);b.fillStyle='#fff3cc';b.fillText(title,512,107,938);
  b.shadowBlur=5;b.font='bold 39px sans-serif';b.fillStyle=accent;
  b.fillText(line,512,195,934);
  const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace;map.anisotropy=4;
  const mat=new MeshBasicMaterial({map});
  for(const k of both?[-1,1]:[1]){
    const m=new Mesh(new PlaneGeometry(w,h),mat);
    m.position.set(...at(x,y,k*z));m.rotation.y=angle+(k<0?Math.PI:0);
    g.add(m);
  }
}
function motif(q,at,x,y,z,scale,color,shape){
  const point=t=>{
    const a=Math.sin(t),b=Math.cos(t);
    if(shape===0)return at(x+scale*a**3,y+scale*(13*b-5*Math.cos(t*2)-2*Math.cos(t*3)-Math.cos(t*4))/16,z);
    const r=scale*(shape===1?1/(Math.abs(a)+Math.abs(b)):.69+.27*Math.cos(5*t));
    return at(x+r*a,y+r*b,z);
  };
  let last=point(0);
  for(let i=1;i<=40;i++){
    const p=point(i*Math.PI/20);
    q.beam(last,p,.065*scale,color,1);last=p;
  }
}
export function nightFixture(q,g,a,detail){
  const {piece:{x,z},angle,y}=a,c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v];
  const line=(u,h,v,U,H,V,r,color,m=1)=>q.beam(at(u,h,v),at(U,H,V),r,color,m);
  if(a.kind==='nightValet'){
    const slab=(w,d,lo,hi,color)=>{
      const h=[[-w,-d],[w,-d],[w,d],[-w,d]];
      for(const y of [lo,hi])q.face(h.map(([u,v])=>at(u,y,v)),color);
      for(let j=0;j<4;j++){
        const [u,v]=h[j],[U,V]=h[(j+1)%4];
        q.face([at(u,lo,v),at(u,hi,v),at(U,hi,V),at(U,lo,V)],color);
      }
    };
    slab(1.7,.8,-.25,1.12,0x512033);
    slab(1.78,.87,1.12,1.2,0xb28852);
    slab(2.1,1.27,3,4.15,black);
    for(const k of [-1,1]){
      line(k*1.52,1.16,0,k*1.52,3.05,0,.12,gold,0);
      line(-1.7,.29,k*.83,1.7,.29,k*.83,.058,a.color);
      for(const h of [3.04,4.12]){
        line(-2.1,h,k*1.28,2.1,h,k*1.28,.062,a.color,15);
        line(k*2.1,h,-1.28,k*2.1,h,1.28,.062,cream,15);
      }
    }
    if(detail){
      sign(g,at,angle,0,3.58,1.31,3.85,.93,'VALET','TICKET    •    PICKUP',a.color,true);
      for(let j=-7;j<=7;j++)line(j*.21,.32,.82,j*.21,1.1,.82,.028,gold,0);
      line(.8,1.22,0,.8,1.53,0,.15,black,0);
      line(.49,1.58,.05,1.11,1.58,.05,.13,cream);
    }
    return;
  }
  if(a.kind==='nightArch'){
    for(const k of [-1,1]){
      const i=k*12;
      line(i,-1,0,i,12.6,0,.84,black,0);
      for(const v of [-.55,.55]){
        line(i,0,v,i,12.5,v,.17,rose);
        for(const j of [-1,1])line(i+j*.52,0,v,i+j*.52,12.5,v,.064,gold);
        for(let h=1;h<8;h+=1.25){
          for(const j of [-1,1])line(i,h,v,i+j*.6,h+.56,v,.09,cream,15);
        }
      }
      line(-12,8.23,k*.47,12,8.23,k*.47,.16,rose);
      line(-12,11.77,k*.47,12,11.77,k*.47,.13,gold,15);
      for(const u of [-9.3,9.3]){
        motif(q,at,u,10.2,k*.63,1.51,rose,0);
        motif(q,at,u,10.2,k*.63,.96,gold,0);
      }
    }
    line(-12,10,0,12,10,0,.54,black,0);
    sign(g,at,angle,0,10,.59,14.5,3.55,'RED LIGHT DISTRICT','H I G H L A N D     •     L A S   V E G A S',rose,true);
    return;
  }
  const h=6.6+1.55*Math.abs(Math.sin(x+z));
  q.drum(x,z,y-.28,y+h,.34,.22,7,0x54313b);
  q.drum(x,z,y-.15,y+.53,.61,.48,8,black);
  for(let k=0;k<(detail?11:4);k++){
    const t=k*2.4,u=Math.sin(t),v=Math.cos(t),r=2.35+.53*Math.sin(k*1.5);
    const top=at(0,h,0),end=at(u*r,h-.67+.73*Math.cos(k*4),v*r);
    const a=at(u*1.3+v*.48,h+.52,v*1.3-u*.48),b=at(u*1.3-v*.48,h+.52,v*1.3+u*.48);
    const mid=at(u*1.39,h+.74,v*1.39);
    q.face([top,a,mid],0x17504d);q.face([top,mid,b],0x0b3738);
    q.face([mid,a,end],0x357053);q.face([b,mid,end],0x204e45);
  }
  if(detail){
    for(let i=0;i<28;i++){
      const p=k=>at(.34*Math.sin(k*1.5),.6+k*.18,.34*Math.cos(k*1.5));
      q.beam(p(i),p(i+1),.054,i%4?rose:cream,15);
    }
    line(0,h-.45,0,-a.side*1.6,h-.45,0,.093,black,0);
    line(-a.side*.6,h-.55,0,-a.side*1.65,h-.55,0,.12,cream);
    for(const d of [-.1,.1])motif(q,at,a.side*1.09,4.28,d,.72,rose,0);
    line(0,4.9,0,a.side*1.92,4.9,0,.058,gold);
  }
}
export function nightFacade(q,g,r,detail){
  const {club:{W,D,red,gold,title,style},angle,y}=r;
  const at=(u,h,v)=>{const [x,z]=r.at(u,D+v);return [x,y+h,z];};
  const bar=(u,h,v,U,H,V,t,col,mode=1)=>q.beam(at(u,h,v),at(U,H,V),t,col,mode);
  const w=Math.min(W*1.5,18);
  // The marquee sits above a clear six-metre portal.
  sign(g,at,angle,0,7.97,.96,w,3.52,title,captions[style],red);
  for(const k of [-1,1]){
    bar(k*W,.15,.34,k*W,9.5,.34,.2,red);
    bar(k*3.2,.06,.44,k*3.2,5.65,.44,.12,gold);
    bar(k*3.56,.06,.44,k*3.56,5.65,.44,.14,red);
    if(!detail)continue;
    // Twin neon emblems in fluted pilasters, a scalloped soffit and rope lanes.
    const x=(W+4)*.5*k,shape=style==='cards'||style==='glass'?1:r.shop?2:0;
    for(let i=-4;i<=4;i++){
      const u=x+i*.57;
      bar(u,.24,.32,u,5.02-.1*i*i,.32,.21,0x47213f,0);
    }
    motif(q,at,x,3.03,.69,1.94,red,shape);
    motif(q,at,x,3.03,.7,1.45,gold,shape);
    for(const u of [W-.5,W-1.06,W-1.62])bar(k*u,.25,.51,k*u,8.55,.51,.093,gold,15);
    for(let j=0;j<4;j++){
      const v=1+j*1.51;
      const [X,Y,Z]=at(k*3.58,0,v);
      q.drum(X,Z,Y-.32,Y+1,.072,.061,7,0xb08354);
      q.drum(X,Z,Y+.95,Y+1.09,.11,.085,7,cream,1);
      if(j===3)continue;
      bar(k*3.58,.94,v,k*3.58,.71,v+.75,.054,red);
      bar(k*3.58,.71,v+.75,k*3.58,.94,v+1.51,.054,red);
    }
  }
  bar(-W,5.81,.61,W,5.81,.61,.13,red);
  bar(-W,6.08,.61,W,6.08,.61,.068,gold,15);
  bar(-W,9.61,.5,W,9.61,.5,.084,red);
  if(!detail)return;
  for(let i=-10;i<=10;i++){
    const x=i*.49;
    bar(x,5.7,.51,x,5.7,2.9,.34,i%2?0x931339:0x40162b,0);
    bar(x,5.7,2.85,x,5.7,3.12,.127,cream,15);
  }
}
export function nightInterior(r){
  const lights=clubLights(r);
  for(const {a,b,w,d,base,height,color,yaw} of r.boxes)lights.box(a,base+height/2,b,w,height,d,color,yaw);
  if(r.shop){shopDetails(r,lights);return lights.finish();}
  return clubView(r,lights);
}
