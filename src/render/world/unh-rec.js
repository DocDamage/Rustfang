// Beckerman's glazed corner and white column screen, from the architect's exterior photos.
// Pitch striping follows the overhead UNH Athletics view of Zolad. The midfield crest is
// original geometry with school colours. Stand, technical-area and lamp sizes are estimates.
import { ShapeUtils,Vector2 } from 'three';
import { column,elevation } from './stonework.js';
import { station } from './chapel-park.js';
import { lettering } from './york-type.js';

const white=0xf6f4ed,slate=0x394353,frame=0xcac8be,iron=0x272e37,gold=0xfccc35,blue=0x154082;
const brick=0x8d4336;

function field(q,{land,point},detail){
  const turf=(u,v,d=.109)=>{
    const [x,z]=point(u,v);
    return [x,land(x,z)+d,z];
  };
  const rect=(l,r,a,b,d,color)=>{
    q.quad([turf(l,a,d),turf(l,b,d),turf(r,b,d),turf(r,a,d)],color);
  };
  for(let i=-18;i<18;i++)for(let j=-10;j<10;j++){
    const u=i*3.142,v=j*3.294;
    rect(u,u+3.142,v,v+3.294,.084,Math.floor(i/2)%2?0x4f803e:0x4a783c);
  }
  const stroke=(u,v,a,b,ink=white,w=.185)=>{
    const length=Math.hypot(a-u,b-v),n=Math.ceil(length/3);
    const p=(i,k)=>turf(u+(a-u)*i/n+(v-b)*k*w/length,v+(b-v)*i/n+(a-u)*k*w/length,.122);
    for(let i=0;i<n;i++)q.quad([p(i,-.5),p(i,.5),p(i+1,.5),p(i+1,-.5)],ink);
  };
  const arc=(x,r,start,end,color=white)=>{
    for(let j=0;j<68;j++){
      const t=start+(end-start)*j/68,k=start+(end-start)*(j+1)/68;
      stroke(x+r*Math.cos(t),r*Math.sin(t),x+r*Math.cos(k),r*Math.sin(k),color);
    }
  };
  stroke(0,-27.54,0,27.54);
  arc(0,9.15,0,Math.PI*2);
  for(const i of [-1,1]){
    const t=i*50.43;
    stroke(t,-27.54,t,27.54);
    stroke(-50.43,i*27.54,50.43,i*27.54);
    for(const [d,w] of [[5.5,9.16],[16.5,20.16]]){
      const u=t-i*d;
      stroke(u,w,u,-w);
      for(const j of [-w,w])stroke(t,j,u,j);
    }
    const dir=i>0?Math.PI:0;
    arc(t-11*i,9.15,dir-.923,dir+.923);
    // Women's lacrosse crease, goal line, fan and restraining lines.
    const x=t-i*7.32;
    arc(x,2.591,0,Math.PI*2,gold);
    arc(x,12.92,dir-1.571,dir+1.571,gold);
    arc(x,8.914,dir-.817,dir+.817,gold);
    stroke(23.63*i,-27.44,23.63*i,27.44,gold);
    stroke(x,-12.92,x,12.92,gold);
    for(const j of [-1,1])stroke(x,j*2.58,x-i*6.19,j*6.501,gold);
    if(detail)for(const v of [-19,19])stroke(i*14.32,v,i*17.52,v);
  }
  const f={at:(u,h,d)=>turf(-u,h,.168+d)};
  rect(-6.71,6.71,-2.89,1.143,.157,gold);
  rect(-6.55,6.55,-2.74,.994,.174,blue);
  lettering(q,f,0,-.035,.077,11.566,1.486,'NEW HAVEN',white);
  lettering(q,f,0,-1.91,.077,9.917,.997,'CHARGERS',gold);
  const fill=(c,...pts)=>{
    const a=pts.map(([x,z])=>f.at(x,z,c===white?.098:c===gold?.07:.056));
    q.quad([...a,a.at(-1)].slice(0,4),c);
  };
  fill(blue,[-5,1.01],[-1.7,4.897],[2.861,5.283],[1.063,1.01]);
  fill(gold,[-4.875,1.42],[-1.679,4.673],[.569,5.313],[-1.671,3.235]);
  fill(white,[-2.119,1.46],[.424,4.92],[2.915,5.73],[1.822,4.161]);
  fill(white,[1.366,4.413],[2.098,5.001],[4.847,2.559],[3.498,2.188]);
  fill(blue,[3.135,3.669],[4.831,2.251],[4.185,1.338],[1.875,2.481]);
  fill(white,[1.282,4.718],[2.81,4.976],[4.927,2.075],[4.161,1.556]);
  fill(white,[1.667,4.701],[1.881,6.416],[2.763,5.12]);
  fill(white,[-1.881,1.267],[-.078,3.331],[2.425,4.034],[.912,2.586]);
  fill(white,[4.876,2.085],[4.247,1.355],[3.291,2.014],[4.038,2.472]);
  stroke(-2.522,4.436,-2.919,4.208,gold,.216);
}

function fixtures(q,b,detail){
  const {box,at,bar}=station(q,b),{x,y,z,w,h,d,kind}=b;
  if(kind==='lamps'){
    column(q,x,z,.169,.112,y-.144,y+h,frame,10);
    for(let j=0;j<3;j++){
      box(0,0,3.536,.145,h-2+j*.674,h-1.88+j*.674,iron);
      for(let k=-2;k<=2;k++){
        const a=h-2.214+j*.674,u=k*.724;
        box(u,0,.575,.537,a,a+.566,slate);
        box(u,Math.sign(-b.v)*.285,.51,.063,a+.065,a+.51,white);
      }
    }
  }else if(kind==='net'){
    const a=Math.sign(b.u);
    for(const v of [-3.66,3.66]){
      box(-a,v,.118,.118,-.09,2.446,white);
      bar([-a,2.431,v],[a,.124,v],.057,white);
      bar([-a,.034,v],[a,.034,v],.077,white);
    }
    box(-a,0,.118,7.45,2.38,2.499,white);
    box(a,0,.111,7.44,.013,.109,frame);
    if(!detail)return;
    for(let j=-12;j<=12;j++)bar([-a,2.416,j*.29],[a,.076,j*.29],.018,white);
    for(let j=1;j<10;j++){
      const t=j/10;
      box((2*t-1)*a,0,.018,7.29,2.414-2.339*t,2.43-2.339*t,white);
    }
  }else if(kind==='dugout'){
    box(0,0,w,d,2.101,2.177,slate);
    box(0,-.763,w,.08,.085,2.166,blue);
    box(0,-.455,w,.533,.418,.507,white);
    for(let j=-3;j<=3;j++)box(j*1.81,-.704,.059,.122,-.1,2.163,frame);
    for(const a of [-1,1])box(a*5.446,.861,.079,.108,-.1,2.134,white);
    lettering(q,{at},0,1.416,-.666,6.55,.47,'NEW HAVEN',white);
  }else if(kind==='stand'){
    for(let i=0;i<9;i++){
      const t=i*.349,v=1.818-i*.497;
      box(0,v,w,.528,t-.86,t+.137,slate);
      box(0,v,w,.532,t+.14,t+.231,frame);
      box(0,v,w,.251,t+.234,t+.29,white);
    }
    for(let i=-4;i<=4;i++)box(i*1.75,-2.04,.068,.073,2.957,4.04,iron);
    if(detail)for(const v of [-1,1]){
      bar([v*7.136,3.988,-2.049],[v*7.136,1.2,1.923],.065,frame);
      for(let i=0;i<=4;i++)box(v*7.136,-2.026+i*.985,.071,.075,2.776-i*.692,3.989-i*.692,frame);
    }
    box(0,-2.04,w,.071,3.981,4.051,iron);
  }else{
    box(0,0,w,d,-.801,h,blue);
    const side=kind==='screen',n=side?16:18;
    for(let j=0;j<=n;j++){
      const k=j/n-.5;
      box(side?0:k*w,side?k*d:0,.137,.137,-.63,h+.195,iron);
    }
    if(!side){
      const f={at:(u,h,d)=>at(-u,h,-d)};
      lettering(q,f,0,1.252,.114,35.3,1.21,b.u>0?'NEW HAVEN':'CHARGERS',gold);
    }
  }
}

function gym(q,s,detail){
  const r=s.polygons[0][0],y=s.base,h=s.roof,glass=0x4a687e;
  for(let i=0;i<r.length-1;i++){
    const f=elevation(q,r[i+1],r[i],-1),{l,box,rect,at}=f,m=l/2;
    const front=i>=5&&i<=17;
    rect(-m,m,y-3,h,0,front?frame:brick);
    box(0,m,h-.389,h,.124,white);
    if(l<2)continue;
    const n=Math.max(1,Math.round(l/1.855));
    for(let j=0;j<n;j++){
      const a=-m+l*j/n,b=-m+l*(j+1)/n;
      if(!front&&j%3)continue;
      const eye=front?y+5.006:h-3.71;
      rect(a+.049,b-.049,eye,h-.609,.045,j%4===1?0x819697:glass);
      if(detail){
        rect(a,b,eye+.813,eye+.886,.088,frame);
        rect(a,b,h-2.112,h-2.023,.083,frame);
      }
      if(front&&(i<10||j%2===1)){
        rect(a+.036,b-.036,y-.23,y+3.936,.047,0x334c59);
        for(let k=1;k<=3;k++)rect(a,b,y+k*1.129,y+k*1.129+.055,.099,white);
      }
    }
    if(i===7||i===8||i===9){
      const d=i===8?3.32:4.222;
      box(0,m+.073,h-.607,h,d,white);
      box(0,m+.079,h-.21,h+.064,d+.066,slate);
      for(let j=0;j<l/5;j++){
        const [x,,z]=at(-m+.67+j*5.026,y,d-.638);
        column(q,x,z,.158,.122,y-.532,h-.578,white,10);
      }
    }
    if(i===7){
      box(0,m,y+3.965,y+5.217,.18,white);
      lettering(q,f,0,y+4.817,.225,6.803,.39,'DAVID A BECKERMAN',iron);
      lettering(q,f,0,y+4.314,.224,4.341,.281,'RECREATION CENTER',iron);
      for(let j=-2;j<=2;j++){
        const u=j*1.195;
        box(u,.592,y-.18,y+2.688,.154,frame);
        rect(u-.53,u+.53,y+.114,y+2.547,.172,glass);
        box(u-.299,.039,y+.832,y+1.357,.227,white);
      }
    }
  }
}
export function recExterior(q,s,detail){
  const r=s.unhRec;
  if(!r)return false;
  const pts=s.polygons[0][0].slice(0,-1).map(([x,z])=>new Vector2(x,z));
  for(const tri of ShapeUtils.triangulateShape(pts,[])){
    const a=tri.reverse().map(i=>[pts[i].x,s.roof,pts[i].y]);
    q.quad([...a,a[2]],r.gym?white:blue);
  }
  if(r.gym)gym(q,s,detail);
  else{
    const p=s.polygons[0][0];
    for(let i=1;i<p.length;i++){
      const {l,rect}=elevation(q,p[i],p[i-1],-1);
      rect(-l/2,l/2,s.base-2,s.roof,0,blue);
      rect(-l*.44,l*.44,s.base+1.122,s.roof-.49,.082,0x677883);
      rect(-l/2,l/2,s.roof-.267,s.roof,.113,white);
    }
    field(q,r,detail);
    for(const b of r.blocks)fixtures(q,b,detail);
  }
  return true;
}
