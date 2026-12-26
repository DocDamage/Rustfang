// Davis Cochran Miller Baerman Noyes lower floor, fitted to the current shell. The modern
// hardwood, folded goal assemblies, end pads and blue open-web girders follow UNH Athletics.
import { finishes,porcelain,graphite,alloy,gold } from './unh-finishes.js';

const blue=0x103c87,deep=0x0b2d69,truss=0x2166a6,white=0xf8fcff,maple=0xe0af6f;
const mid=28.36,sides=[-1,1],tau=2*Math.PI;

function court({quad,slab,sign}){
  const line=(u,v,w,d,col=deep,h=.013)=>slab(u,mid+v,w,d,h,col);
  const arc=(u,v,r,t,col,a,b,h=.017)=>{
    const n=Math.ceil((b-a)*13);
    const p=(i,d)=>[u+Math.cos(a+(b-a)*i/n)*d,h,v+Math.sin(a+(b-a)*i/n)*d+mid];
    for(let i=0;i<n;i++)quad([p(i,r),p(i+1,r),p(i+1,r-t),p(i,r-t)],col);
  };
  for(const k of sides){
    line(8.08*k,0,.92,31.39,deep,.008);
    line(7.64*k,0,.055,29.2,white);
    line(8.5*k,0,.074,31.35,gold);
    line(0,14.99*k,15.25,1.43,deep,.008);
    line(0,14.31*k,15.25,.05,white);
    line(0,15.67*k,16.96,.075,gold);
    line(0,11.4*k,3.66,5.75,blue,.008);
    line(0,8.54*k,3.7,.064,white);
    for(const j of sides){
      line(j*1.81,11.41*k,.059,5.76,white);
      for(const m of [0,1,2,3])line(j*1.96,(10.06+m*.88)*k,.28,m===3?.23:.066);
      line(j*6.6,13.11*k,.06,2.4);
      line(j*7.49,k*5.915,.37,.056);
    }
    const a=k===1?Math.PI:0;
    arc(0,k*12.7,6.63,.065,deep,a,a+Math.PI);
    arc(0,k*12.7,1.23,.056,white,a,a+Math.PI);
    arc(0,k*8.54,1.84,.061,deep,a,a+Math.PI);
    for(let i=1;i<10;i++){
      const theta=a+Math.PI*(1+i/10);
      arc(0,k*8.54,1.84,.059,white,theta-.083,theta+.083);
    }
  }
  line(0,0,15.24,.059);
  arc(0,0,1.84,.07,deep,0,tau);
  // Original vector treatment of the centre-court lightning mark.
  const bolt=[[-.11,-2.42],[1.41,-2.42],[.32,-.47],[1.73,-.59],[-1.21,2.54],
    [-.35,.31],[-1.47,.48]];
  for(const [scale,h,col] of [[1.14,.02,deep],[1,.023,gold]]){
    const p=i=>[scale*bolt[i][0],h,mid+scale*bolt[i][1]];
    for(const [a,b,c,d] of [[0,1,2,6],[6,2,3,5],[5,3,4,4]])quad([p(a),p(b),p(c),p(d)],col);
  }
  for(const k of sides)sign(0,mid+k*18.475,1.34,6.81,1.14,'CHARGERS',gold,blue,k>0?'back':'front');
}

function basket(r,k){
  const {box,post,quad,sign,H,solid}=r,z=mid+13.106*k;
  const v=d=>z+d*k,face=k>0?'back':'front',ink=0xf77336;
  for(const t of sides){
    box(t*.89,z,.058,.072,2.91,3.99,alloy);
    box(t*.3,v(-.012),.036,.052,3.05,3.52,white);
    quad([[0,4.27,v(.17)],[.064,4.27,v(.17)],[3.1*t+.091,H,v(.17)],[3.1*t,H,v(.17)]],truss);
    quad([[-.043,4.27,v(.17)],[-.043,4.37,v(.17)],[-.043,H,v(2*t+.19)],[-.043,H,v(2*t)]],blue);
  }
  post(0,v(.19),.078,.078,3,H,truss);
  box(0,z,1.83,.079,2.88,2.96,blue);
  box(0,z,1.83,.069,3.94,4,alloy);
  box(0,z,.62,.056,3.5,3.53,white);
  box(0,z,.62,.056,3.04,3.08,white);
  box(0,v(-.076),.16,.21,3,3.05,ink);
  box(0,v(.15),.66,.29,4.27,4.95,graphite);
  sign(0,v(-.003),4.61,.57,.43,'30',0xff4e40,0x161934,face);
  const ring=(i,h,t=0)=>{
    const a=i*tau/18,d=.22-(3.05-h)*.247+t;
    return [d*Math.cos(a),h,v(-.377+d*Math.sin(a))];
  };
  for(let j=0;j<18;j++){
    quad([ring(j,3.07),ring(j+1,3.07),ring(j+1,3.032),ring(j,3.032)],ink);
    quad([ring(j,3.07),ring(j,3.07,.031),ring(j+1,3.07,.031),ring(j+1,3.07)],ink);
    for(const t of sides)quad([ring(j,3.04),ring(j+.129,3.04),ring(j+t+.17,2.68),ring(j+t,2.68)],white);
  }
  solid(0,z,1.83,.102,2.88,4);
}

function gallery({box,sign,solid,quad},k){
  const face=k>0?'right':'left';
  for(let i=0;i<11;i++){
    const h=.32*(i+1),u=k*(10.27+.665*i);
    box(u,mid,.67,27.22,0,h,0x59616b);
    box(u,mid,.674,27.23,h,h+.035,alloy);
    solid(u,mid,.665,27.23,0,h+.035);
    for(const dz of [-10.15,-3.33,3.33,10.15]){
      box(u,mid+dz,.397,5.83,h+.034,h+.151,blue);
      box(u+.179*k,mid+dz,.088,5.83,h+.15,h+.477,deep);
      box(u+.179*k,mid+dz,.097,5.84,h+.474,h+.518,truss);
      for(let n=-4;n<=4;n++)box(u+.116*k,mid+dz+n*.586,.053,.027,h+.12,h+.495,blue);
    }
    for(const dz of [-13.59,13.59])box(u,mid+dz,.067,.067,h,h+1.06,graphite);
  }
  for(const dz of [-13.59,13.59]){
    const p=(i,d)=>[k*(10.27+.665*i),.32*(i+1)+d,mid+dz];
    for(const h of [.52,1.02])quad([p(0,h),p(10,h),p(10,h+.048),p(0,h+.048)],graphite);
  }
  if(k<0)return;
  box(9.63,mid,.66,8.49,0,.92,deep,true);
  box(9.63,mid,.694,8.54,.92,.965,alloy);
  sign(9.292,mid,.51,8.32,.763,'UNIVERSITY OF NEW HAVEN',white,blue,face);
}

function end({box,sign,H},k){
  const z=mid+k*18.82,face=k>0?'back':'front',v=d=>z-k*d;
  for(const u of [-11.8,0,11.8]){
    const w=u===0?10.5:4.31;
    box(u,z,w,.178,0,H,porcelain,true);
  }
  box(0,z,34.98,.202,k<0?4.79:3.41,H,porcelain,true);
  for(const t of sides){
    const u=t*12.41;
    box(t*12.976,z,9.119,.17,0,H,porcelain,true);
    box(u,v(.21),7.83,.31,3.55,H,deep);
    box(u,v(.44),4.66,.214,4.47,7.97,graphite);
    sign(u,v(.56),7.51,4.44,.76,'NEW HAVEN',blue,white,face);
    sign(u,v(.56),6.44,3.16,.83,'12:41',0xff6556,0x0c1429,face);
    sign(u,v(.56),5.77,4.44,.48,'HOME         GUEST',white,deep,face);
    sign(u,v(.56),5.04,4.44,.91,'72      56',0xff6457,0x0c1429,face);
    if(k===1){
      box(6.51*t,z,2.81,.18,0,3.41,alloy,true);
      box(6.51*t,v(.143),2.56,.13,0,2.36,deep);
      box(6.51*t,v(.239),.058,.047,0,2.37,alloy);
    }
  }
  for(let i=-5;i<=5;i++)box(i*.733,v(.195),.715,.21,.05,2.21,blue,true);
  sign(0,v(.116),6.45,8.41,1.41,'CHARGERS',blue,porcelain,face);
}
function rafters({box,H,quad,strip}){
  for(let i=-3;i<=3;i++){
    const v=mid+i*5.11,h=H-1.072;
    for(const y of [h,H-.157])box(0,v,35,.161,y,y+.129,truss);
    for(let j=-13;j<13;j++){
      const p=(n,d)=>[n*1.34+d,n%2?h+.107:H-.123,v];
      quad([p(j,-.07),p(j,.07),p(j+1,.07),p(j+1,-.07)],truss);
    }
    for(const u of [-13,-8,-3,3,8,13]){
      box(u,v,.88,.776,h-.16,h,deep);
      for(const d of [-.165,.165])strip(u,v+d,.71,.224,h-.203);
    }
  }
  for(let j=-7;j<=7;j++)box(j*2.38,mid,.107,37.6,H-.28,H-.15,truss);
}
export function hazell(r){
  const {box,sign,post}=r;
  const f=finishes(r),{floor,portal,strip,wall}=f,m={...r,...f};
  portal();
  floor(-10.25,0,10.25,9.54,0xb7ae9d);
  floor(-17.5,9.54,17.5,47.27,maple,deep);
  box(0,4.69,20.48,9.71,5.04,5.2,porcelain,true);
  for(const k of sides){
    wall(10.25*k,0,10.25*k,9.54);
    wall(10.25*k,.08,r.throat*k,.08,0x628399);
    for(let i=0;i<5;i++)box((3+i*1.43)*k,.20,.065,.161,0,4.83,alloy);
    if(k>0)box(0,.136,2*r.throat,.122,r.clear,5.1,alloy);
    for(let i=0;i<3;i++){
      const u=k*(1.382+2.742*i);
      strip(u,4.73,.177,6.67,4.967);
      if(i===2)continue;
      box(u,8.69,2.641,.88,0,.81,blue,true);
      box(u,8.69,2.681,.9,.81,.889,alloy);
      for(let n=-1;n<=1;n++){
        const x=u+n*.81,h=1.24+.31*(n===0);
        box(x,8.68,.48,.43,.89,.96,graphite);
        post(x,8.68,.07,.047,.96,h,gold);
        post(x,8.68,.058,.203,h,h+.26,gold);
      }
    }
    const u=6.944*k;
    sign(u,9.32,4.822,3.46,.349,'COURT',gold,blue);
    wall(17.5*k,9.54,17.5*k,47.27);
    gallery(m,k);
    end(m,k);
    basket(m,k);
  }
  sign(0,9.43,2.88,9.81,.982,'NEW HAVEN CHARGERS',blue,porcelain);
  court(m);
  rafters(m);
}
