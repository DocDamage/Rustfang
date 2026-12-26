// The public walking tour identifies the Allingtown memorials. The 764 Campbell Ave leasing
// and investment photographs show the red metal pediments and stacked tenant directory.
// Relief, openings, sign lettering and fixture sizes are estimates.
import { ShapeUtils,Vector2 } from 'three';
import { elevation,column } from './stonework.js';
import { station } from './chapel-park.js';
import { lettering } from './york-type.js';

const cream=0xf2e4cb,white=0xfff7e4,iron=0x293337,blue=0x21538a,red=0xc83139,maroon=0x7c282a;
const bronze=0x9f7542,gold=0xe0b975,glass=0x3b5365,slate=0x626679,sand=0xaaa18d;

function directory(q,s,detail){
  const {box,at}=station(q,s);
  for(const x of [-1.076,1.076])box(x,0,.112,.215,-.19,5.48,maroon);
  box(0,0,2.146,.16,.876,5.478,white);
  for(const z of [.84,1.423,2.451,3.264,3.779,4.238,4.804,5.28])box(0,0,2.18,.196,z,z+.071,maroon);
  for(const side of [-1,1]){
    const f={at:(x,y,d)=>at(x*side,y,d*side)},pt=(u,y)=>f.at(u,y,.112);
    const say=(str,y,w,h,c)=>lettering(q,f,0,y,.124,w,h,str,c);
    for(let i=-7;i<7;i++){
      const t=i=>pt(i*.151,5.781-i*i*.0051);
      q.quad([pt(i*.151,5.304),pt((i+1)*.151,5.304),t(i+1),t(i)],blue);
    }
    lettering(q,f,-.116,5.521,.124,.39,.23,'76',cream);
    const digit=(u,y)=>f.at(u,y,.124);
    for(const [a,b,l,h] of [[.25,.286,5.399,5.639],[.113,.313,5.456,5.491],[.113,.149,5.46,5.639]]){
      q.quad([digit(a,l),digit(b,l),digit(b,h),digit(a,h)],cream);
    }
    say('WEST HAVEN',2.229,1.256,.139,blue);
    say('PHARMACY',1.874,1.81,.326,red);
    if(!detail)continue;
    say('PHYSICAL THERAPY',5.073,1.766,.131,maroon);
    say('WEST HAVEN FOOT',4.629,1.783,.145,blue);
    say('AND ANKLE CENTER',4.425,1.758,.136,blue);
    say('LIVWELL',4.059,1.087,.173,0x397962);
    say('QUEST DIAGNOSTICS',3.542,1.866,.123,0x2c8254);
    say('INTERNAL MEDICINE',2.993,1.895,.149,blue);
    say('OF WEST HAVEN',2.748,1.418,.128,blue);
    say('SURGICAL ASSOCIATES',1.164,1.818,.119,maroon);
  }
}

function pediment(q,f,y,detail){
  const {box,rect,at,l}=f,r=l/2;
  const edge=u=>y+4.487-Math.abs(u)/r*1.115;
  for(const k of [-1,1]){
    const p=u=>at(u,edge(u),1.96),m=k*r;
    q.quad([p(m),p(0),at(0,y+4.75,.009),at(m,y+4.622,.009)],red);
  }
  const triangle=(r,y0,y1,d,c)=>{
    const a=at(0,y+y1,d);
    q.quad([at(-r,y+y0,d),at(r,y+y0,d),a,a],c);
  };
  triangle(r,3.37,4.51,1.963,cream);
  triangle(r*.887,3.392,4.394,1.977,0x958659);
  triangle(r*.588,3.39,4.257,1.991,white);
  box(0,r,y+2.727,y+3.383,1.964,cream,.12);
  rect(-r,r,y+3.314,y+3.398,1.982,maroon);
  if(!detail)return;
  for(const c of [-1,1]){
    const a=c*r,b=a-c*.071;
    q.quad([at(a,edge(a),1.99),at(b,edge(b)-.105,1.99),
      at(0,edge(0)-.104,1.99),at(0,edge(0),1.99)],red);
  }
}

function entry(q,f,y,label,detail){
  const {l,rect,box,at}=f,r=l*.5;
  pediment(q,f,y,detail);
  const pharmacy=label==='WEST HAVEN';
  if(pharmacy){
    lettering(q,f,-1.243,y+3.068,2.016,2.933,.29,'WEST HAVEN',blue);
    lettering(q,f,1.488,y+3.067,2.016,2.183,.278,'PHARMACY',red);
  }else lettering(q,f,0,y+3.048,2.012,Math.min(l-.57,4.612),.239,label,blue);
  box(0,1.83,y-.44,y+2.591,.089,iron);
  for(const k of [-1,1]){
    const u=.498*k;
    box(u,.478,y-.092,y+2.356,.119,slate);
    rect(u-.413,u+.413,y+.193,y+2.199,.135,glass);
    rect(u-.419,u+.419,y+.866,y+.966,.148,iron);
    box(k*.108,.023,y+.797,y+1.334,.228,cream,.146);
    box(k*1.433,.361,y+.079,y+2.359,.121,glass);
    if(detail){
      rect(u-.397,u+.393,y+1.953,y+2.142,.163,0x758d9a);
      rect(u-.232,u+.235,y+1.1,y+1.56,.167,cream);
      rect(u-.179,u+.174,y+1.43,y+1.475,.18,blue);
      for(const v of [.269,.514,.743])rect(u-.227,u+.201,y+.956+v*.486,y+.965+v*.486,.179,slate);
      const [x,,z]=at(k*1.42,y,1.36);
      column(q,x,z,.119,.122,y+2.639,y+2.721,0xffdb8c,10);
    }
  }
}

// The two marked rows diverge at the east driveway. Short sections follow the grade.
function bays(q,land){
  const pt=(u,v)=>{
    const x=-3440+.877*u+.48*v,z=3277-.48*u+.877*v;
    return [x,land(x,z)+.065,z];
  };
  for(const [first,count,length,drift] of [[3.2,16,-8.33,-.02],[1.44,21,-30.82,.15]]){
    for(let i=0;i<=count;i++){
      const u=first+i*2.594,v=length+i*drift;
      const l=length< -20?.927:-.912;
      for(let j=0;j<6;j++){
        const a=v+j*l,b=a+l;
        q.quad([pt(u-.054,a),pt(u-.054,b),pt(u+.054,b),pt(u+.054,a)],0xede9d8);
      }
    }
  }
}

function pharmacy(q,s,detail){
  if(detail)bays(q,s.allingtown.land);
  const ring=s.polygons[0][0],y=s.base,h=s.roof;
  const names={0:'FOOT AND ANKLE',2:'LIVWELL',5:'QUEST DIAGNOSTICS',9:'THERAPY',13:'WEST HAVEN'};
  for(let j=0;j<ring.length-1;j++){
    const f=elevation(q,ring[j+1],ring[j],-1),{l,box,rect}=f,r=l*.5;
    rect(-r,r,y-1.21,h,0,0xb49f71);
    box(0,r,y-.461,y+.269,.047,0x877359);
    box(0,r,h-.217,h,.092,0xb77653);
    if(detail)for(let u=-r+1.863;u<r;u+=2.438)rect(u-.013,u+.013,y+.273,h-.221,.017,0x8c784e);
    if(names[j])entry(q,f,y,names[j],detail);
    if(j===16){
      box(-.312,4.664,y+2.376,y+3.493,.148,white);
      lettering(q,f,-1.94,y+2.963,.179,4.461,.463,'WEST HAVEN',blue);
      lettering(q,f,2.299,y+2.957,.179,3.689,.496,'PHARMACY',red);
    }
  }
  for(const p of s.allingtown.sites){
    if(p.kind==='directory'){directory(q,p,detail);continue;}
    const {box}=station(q,p);
    box(0,0,.251,.25,-.19,y-p.y+2.8,cream);
    box(0,0,.334,.331,-.08,.211,sand);
    box(0,0,.374,.373,y-p.y+2.48,y-p.y+2.713,white);
  }
}

function clock(q,s,detail){
  const {box,at,bar}=station(q,s),{x,z,y}=s;
  const ring=(r,R,a,b,c)=>column(q,x,z,r,R,y+a,y+b,c,16);
  box(0,0,1.133,1.132,-.247,.181,sand);
  ring(.518,.461,.18,.32,iron);
  ring(.41,.293,.319,.88,iron);
  ring(.311,.209,.875,1.088,iron);
  ring(.203,.147,1.085,3.033,iron);
  ring(.16,.415,3.028,3.194,iron);
  for(const h of [.403,.847,1.096,2.716,3.08])ring(h<1?.369:.212,h<1?.373:.21,h,h+.055,bronze);
  box(0,0,1.096,1.096,3.19,4.31,iron);
  box(0,0,1.179,1.18,4.294,4.362,bronze);
  ring(.766,.16,4.363,4.609,iron);
  ring(.141,.044,4.608,4.736,gold);
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2,u=Math.cos(a),v=Math.sin(a);
    const pt=(t,r,d)=>at(d*v+r*Math.sin(t)*u,3.747+r*Math.cos(t),d*u-r*Math.sin(t)*v);
    for(let i=0;i<36;i++){
      const b=i*Math.PI/18,c=(i+1)*Math.PI/18;
      q.quad([pt(b,.533,.55),pt(c,.533,.55),pt(c,.482,.572),pt(b,.482,.572)],gold);
      const p=pt(b,0,.57);
      q.quad([pt(b,.482,.571),pt(c,.482,.571),p,p],white);
    }
    for(let i=0;i<60;i++){
      if(i%5&&!detail)continue;
      const b=i*Math.PI/30,r=i%5?.438:.344,w=i%5?.012:.043;
      q.quad([pt(b-w,r,.578),pt(b+w,r,.578),pt(b+w,.458,.578),pt(b-w,.458,.578)],iron);
    }
    for(const [t,r] of [[1.076,.387],[-.97,.251]]){
      q.quad([pt(t,.023,.583),pt(t+.195,.123,.583),pt(t,r,.584),pt(t-.195,.123,.583)],iron);
    }
    if(detail)bar([.154*u,1.22,-.154*v],[.12*u,2.663,-.12*v],.026,bronze);
  }
}

function plaza(q,s,detail){
  const {land,sites}=s.allingtown;
  const X=-3680.22,Z=1468.47,n=detail?96:48;
  const pt=(i,r)=>{
    const a=i*Math.PI*2/n,x=X+r*Math.cos(a),z=Z+r*Math.sin(a);
    return [x,land(x,z)+.095,z];
  };
  const rows=detail?22:10;
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
    const a=10.271*j/rows,b=10.271*(j+1)/rows;
    const c=b>7.51?((i+j)%2?0xcebfaa:0xd1c7b3):[0xaf5f48,0xa65a43,0xb4644f,0xb56a52][(i*5+j*13)%4];
    q.quad([pt(i+1,b),pt(i,b),pt(i,a),pt(i+1,a)],c);
  }
  for(const p of sites){
    const {kind,x,z,y}=p,{at,box,bar}=station(q,p),f={at},fire=kind==='fire';
    if(kind==='clock'){clock(q,p,detail);continue;}
    if(kind==='flag'){
      column(q,x,z,.132,.058,y-.26,y+12.792,slate,10);
      column(q,x,z,.182,.033,y+12.792,y+13.074,gold);
      const wave=t=>.318*Math.sin(t*.93)-.123*t;
      const point=(t,v,side=0)=>{
        const j=Math.floor(t);
        return at(t*.337,12.63-.119*v-.023*t,wave(j)+(wave(j+1)-wave(j))*(t-j)+side*.005);
      };
      for(let j=0;j<13;j++)for(let i=0;i<9;i++){
        const c=i<4&&j<7?blue:j%2?white:red;
        q.quad([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],c);
      }
      if(detail)for(const side of [-1,1])for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
        const u=(i+.5+.5*(j%2))*2/3,v=.69+j*.7;
        const star=k=>{
          const a=k*Math.PI/5,r=k%2?.012:.031;
          return point(u+r*Math.sin(a)/.337,v-r*Math.cos(a)/.119,side);
        };
        for(let k=0;k<10;k+=2)q.quad([point(u,v,side),star(k-1),star(k),star(k+1)],white);
      }
      continue;
    }
    if(kind==='bench'){
      for(let i=0;i<5;i++)box(0,.114*i-.224,2.067,.097,.433,.491,0x864831);
      for(let i=0;i<3;i++)box(0,-.225-i*.022,2.068,.062,.526+.12*i,.631+.12*i,0x9b6643);
      for(const u of [-.851,.851]){
        bar([u,-.28,.224],[u,.435,.207],.071,iron);
        bar([u,.43,.284],[u,.43,-.235],.07,iron);
        bar([u,-.16,-.199],[u,.878,-.328],.073,iron);
      }
      continue;
    }
    const w=fire?1.486:2.229,h=fire?1.584:1.881;
    box(0,0,w,.831,-.284,.206,slate);
    box(0,0,w-.19,.571,.206,.44,sand);
    box(0,0,w-.38,.352,.44,h,0x939492);
    box(0,.19,w-.557,.052,.505,h-.099,0x474e48);
    box(0,.238,w-.596,.049,.541,h-.137,0x776543);
    lettering(q,f,0,h-.328,.282,.744,.11,fire?'FIRE':'VETERANS',cream);
    if(!fire)lettering(q,f,0,.743,.282,1.164,.118,'ALLINGTOWN',cream);
    for(const t of [-1,1])bar([t*.157,.929,.284],[0,1.097,.284],.038,gold);
  }
}

function parkView(q,s,detail){
  const r=s.polygons[0][0],top=s.roof;
  for(let j=1;j<r.length;j++){
    const f=elevation(q,r[j],r[j-1],-1),{l,rect,box}=f,m=l/2;
    const base=s.base-1.63;
    rect(-m,m,base,top,0,0x9c5141);
    box(0,m,top-.389,top,.214,cream);
    box(0,m,top-.523,top-.385,.134,white);
    if(l<2.82)continue;
    const n=Math.max(1,Math.round(l/4.43)),step=l/n;
    for(let i=0;i<n;i++){
      const a=-m+step*i,b=a+step,u=(a+b)/2;
      const [x,,z]=f.at(u,0,.1),y=s.allingtown.land(x,z);
      const cornice=Math.min(y+3.875,top-7.153);
      box(u,step/2,cornice-.22,cornice+.17,.231,cream);
      box(u,step/2,cornice-1.021,cornice-.947,.19,cream);
      rect(a+.26,b-.26,y-.431,cornice-.95,.041,glass);
      for(let k=1;k<=3;k++)box(a+k*step/4,.041,y-.25,cornice-.95,.128,iron);
      box(a,.169,y-.46,cornice-.191,.161,cream);
      if(j===3&&i===3)lettering(q,f,u,cornice-.614,step-.52,.308,'PARK VIEW',iron);
      const floors=Math.max(2,Math.round((top-cornice-.56)/3.071));
      for(let k=0;k<floors;k++){
        const dz=(top-cornice-.56)/floors,v=cornice+k*dz+.481;
        box(u,step*.303,v,v+dz*.67,.085,cream);
        for(const t of [-1,1])rect(u+t*.143*step-step*.129,u+t*.143*step+step*.129,v+.114,v+dz*.627,.112,glass);
        if(detail)box(u,step*.294,v+dz*.447,v+dz*.471,.13,iron);
      }
    }
  }
  plaza(q,s,detail);
}

export function allingtownFront(q,s,detail){
  if(!s.allingtown)return false;
  const points=s.polygons[0][0].slice(0,-1).map(([x,z])=>new Vector2(x,z));
  for(const tri of ShapeUtils.triangulateShape(points,[])){
    const v=tri.reverse().map(i=>[points[i].x,s.roof,points[i].y]);
    q.quad([...v,v[2]],slate);
  }
  if(s.allingtown.park)parkView(q,s,detail);
  else pharmacy(q,s,detail);
  return true;
}
