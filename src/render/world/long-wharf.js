// Leasing photographs of One Long Wharf and the Yale School of Medicine's 2020 Sargent
// Drive photographs distinguish the white factory grid from the clinic's blue-striped canopy.
import { rod } from './chapel-park.js';
import { lettering } from './york-type.js';
const white=0xfffaed,frame=0xe1d9ca,iron=0x252b34,slate=0x435263,sky=0x667484;
const blue=0x245793,cyan=0x2ca5c4,red=0xa9353d,brick=0xb57152;

function canopy(q,f,detail){
  const {at,rect,box,l}=f;
  for(const k of [-1,1]){
    const u=k*(l/4+2.315),r=l/4-2.315;
    box(u,r,7.596,8.556,4.16,white);
    rect(u-r,u+r,8.209,8.422,4.179,red);
    const outer=[[4.826,8.575],[4.826,9.68],[1.511,13.253],[0,13.253]];
    const inner=[[3.616,7.585],[3.616,9.173],[1.017,11.971],[0,11.971]];
    const stripe=[[4.412,8.301],[4.412,9.435],[1.311,12.849],[0,12.849]];
    const pt=([x,y],d=4.16)=>at(k*x,y,d);
    for(let i=0;i<3;i++){
      const a=outer[i],b=outer[i+1];
      q.quad([pt(a),pt(a,0),pt(b,0),pt(b)],slate);
      q.quad([pt(a),pt(b),pt(inner[i+1]),pt(inner[i])],white);
      rod(q,pt(stripe[i],4.195),pt(stripe[i+1],4.195),.162,red);
    }
    if(detail)for(let j=0;j<3;j++){
      const c=k*(10.532+j*6.133);
      for(const t of [-1,1])rod(q,at(c+2.807*t,12.35,.646),at(c-2.807*t,15.21,.646),.224,frame);
    }
  }
  box(0,4.76,7.375,9.42,.66,frame);
  rect(-.134,.134,7.527,9.322,.696,red);
  lettering(q,f,0,8.525,.766,2.141,.631,'ONE',iron);
  lettering(q,f,0,7.848,.782,3.591,.294,'LONG WHARF',iron);
}

export function wharf(q,f,i,s,detail,doors){
  const {rect,box,l}=f,y=3.863,h=s.roof,m=l/2;
  rect(-m,m,2.773,h,0,frame);
  box(0,m,h-.359,h,.146,white);
  if(l<2.486)return;
  const n=i===0?11:Math.max(1,Math.round(l/6.165));
  for(let k=0;k<n;k++){
    const u=(k-(n-1)*.5)*l/n,r=l/n*.5;
    const projection=i===0&&Math.abs(u)<8.73?.372:0;
    box(u,r,y,h-.196,.039+projection,white);
    for(let j=0;j<7;j++){
      const a=y+.608+j*3.973,d=projection+.071,w=r-.362;
      rect(u-w,u+w,a,a+2.536,d,iron);
      for(let v=0;v<6;v++){
        const z=u-w+v*w/3;
        rect(z+.031,z+w/3-.037,a+.077,a+2.431,d+.027,v%4===2?sky:slate);
      }
      rect(u-w,u+w,a+1.732,a+1.834,d+.042,iron);
      if(j<5)rect(u-w,u+w,a+2.684,a+3.472,d,brick);
      if(detail)box(u,w+.042,a-.086,a+.025,d+.072,frame,d-.048);
    }
    if(i===0){
      box(u-r,.361,y,h-.149,.147+projection,white);
      if(Math.abs(u)<7.3||Math.abs(u)>28){
        box(u,r,h-3.263,h+.15,.714,frame,.393);
        rect(u-r+.61,u+r-.61,h-2.623,h-.928,.738,iron);
        for(let j=-2;j<=2;j++){
          const c=u+j*.916;
          rect(c-.421,c+.421,h-2.53,h-1.008,.766,slate);
        }
        box(u,r,h-3.282,h-3.042,.823,white);
      }
    }
  }
  if(i===0){
    doors(q,f,0,4.266,6.892,.735);
    canopy(q,f,detail);
    if(detail)for(const k of [-1,1])for(let j=0;j<12;j++){
      const a=k*(6.44+2.133*j);
      box(a,.011,7.594,8.555,4.182,frame,4.16);
    }
    for(let i=0;i<3;i++)box(0,3.446,3.678+.156*i,3.934+.156*i,4.116-i*.394,frame);
  }
}

export function sargent(q,f,i,s,detail,doors){
  const {l,box,rect,at}=f,m=l/2,h=s.roof,t=3.072;
  rect(-m,m,2.053,h,0,white);
  rect(-m,m,t-.791,6.535,.014,0xc8b58d);
  rect(-m,m,6.512,7.184,.03,i===35?blue:cyan);
  box(0,m,h-.275,h,.107,frame);
  if(l<4.34)return;
  const n=Math.max(1,Math.round(l/4.58));
  for(let k=0;k<n;k++){
    const u=(k-(n-1)/2)*l/n;
    rect(u-.953,u+.953,4.623,5.576,.052,iron);
    rect(u-.893,u+.893,4.697,5.493,.081,sky);
    if(i!==35)continue;
    rect(u-l/n*.5,u+l/n*.5,7.537,9.186,.076,slate);
    rect(u-.048,u+.048,7.536,9.197,.097,iron);
  }
  if(i===17){
    box(-7,4.745,7.386,10.963,.158,white);
    lettering(q,f,-7,9.968,.201,7.817,.478,'CORNELL SCOTT HILL',blue);
    lettering(q,f,-7,9.259,.201,6.391,.424,'HEALTH CENTER',blue);
    lettering(q,f,-7,8.173,.201,8.459,.351,'FAIR HAVEN COMMUNITY HEALTH CARE',red);
  }
  if(i!==35)return;
  doors(q,f,0,t,5.371,.206);
  lettering(q,f,0,6.074,.199,4.288,.226,'SARGENT DRIVE',iron);
  rect(-2.885,2.886,6.286,6.524,.141,slate);
  for(const u of [-7.649,7.649]){
    box(u,1.457,3.583,3.676,1.109,frame,.591);
    box(u,1.446,3.675,4.252,.689,frame,.596);
    for(const k of [-1,1])box(u+k*1.192,.059,2.906,3.6,.945,iron,.671);
  }
  box(0,16.824,9.894,11.084,6.236,frame);
  rect(-16.812,4.183,10.313,10.721,6.252,blue);
  rect(14.52,16.8,10.313,10.721,6.254,blue);

  for(const u of [-10.67,10.67]){
    for(const v of [-.52,.52])for(const d of [4.95,5.925])box(u+v,.087,t-.334,9.943,d+.086,iron,d-.086);
    for(const k of [-1,1])rod(q,at(u+.51*k,8.658,5.925),at(u-.51*k,9.896,5.925),.084,iron);
  }
  if(detail)for(let j=-5;j<=5;j++)box(j*2.836,.125,9.85,9.89,4.592,white,4.331);
}
