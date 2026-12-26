// Local frames are shared with collision. The pump faces look out along the canopy's long axis.
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam,framed } from '../arena/boxes.js';
import { column } from './stonework.js';
import { white,coal,amber,label,fascia,palette,pylon } from './fuel-signs.js';

const steel=0x999fa2,rubber=0x191c22,red=0xd52932;
const sides=[-1,1];

function kit(q,f){
  const at=framed(f);
  function box(u,v,w,d,y0,y1,color){
    const [x,z]=f.at(u,v);
    drawBeam(q,{x,z,y0,y1,yaw:f.yaw,hx:w/2,hz:d/2},color,'plain',200);
  }
  function post(u,v,r,y,h,color){
    const [x,z]=f.at(u,v);
    column(q,x,z,r,r,y,h,color,8);
  }
  return {box,post,at};
}

function roof(q,k,f,detail){
  const {at,box}=k,{w,d,top:h,name,truck}=f,[main,trim]=palette(name);
  const shell=name==='SHELL',paint=name==='CITGO'?white:shell?trim:main;
  box(0,0,w,d,h-.86,h,white);
  box(0,0,w+.042,d+.042,h-.682,h-.051,paint);
  box(0,0,w+.076,d+.076,h-.044,h+.011,steel);
  if(name!=='Mobil'&&name!=='CITGO')box(0,0,w+.053,d+.053,h-.786,h-.691,shell?main:trim);
  for(const s of sides){
    fascia(q,(u,y)=>at(u*s,h-.367+y,(d*.5+.047)*s),name,w,truck);
    fascia(q,(u,y)=>at((w*.5+.047)*s,h-.367+y,-u*s),name,d,truck);
    if(!detail)continue;
    box(0,s*d*.479,w,.082,h+.012,h+.09,0x75787d);
    box(0,s*d*.32,w-.35,.14,h-.961,h-.856,0xacb2ae);
    const n=Math.round(w/3.78);
    for(let i=0;i<n;i++){
      const x=(i-.5*n+.5)*w/n,v=s*d*.256;
      box(x,v,.72,.59,h-.902,h-.859,steel);
      box(x,v,.62,.49,h-.94,h-.9,0xfffbd0);
      if(truck&&i%2){
        box(x,s*(d*.5-.25),.095,.09,h,h+.41,coal);
        box(x,s*(d*.5-.25),.54,.26,h+.39,h+.514,coal);
      }
    }
  }
  if(detail){
    for(let i=-w*.5+1;i<w*.5;i+=1.18){
      box(i,0,.028,d-.19,h-.888,h-.858,steel);
      box(i,0,.046,d-.24,h,h+.035,0xc4caca);
    }
  }
}

// Sagging rubber loops and docked nozzles. Lay two perpendicular ribbons through each centreline.
function hose(q,at,u,y,v,s){
  const path=[[.22,1.98,.54],[.33,1.79,.69],[.4,1.01,.78],[.42,.49,.91],[.44,.38,.79],
    [.44,.47,.6],[.43,.78,.515],[.41,1.21,.53],[.36,1.36,.43]];
  const p=([x,h,z],a,b)=>at(u+s*(x+a),y+h,v+s*(z+b));
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    for(const [dx,dz] of [[.023,0],[0,.023]]){
      q.quad([p(a,dx,dz),p(a,-dx,-dz),p(b,-dx,-dz),p(b,dx,dz)],rubber);
    }
  }
}

function dispenser(q,k,f,island,v,detail){
  const {box,at}=k,{u,y}=island,[main,trim]=palette(f.name);
  const citgo=f.name==='CITGO',ink=citgo?red:main;
  box(u,v,.68,1.18,y+.15,y+1.79,0xc6ccca);
  box(u,v,.751,1.28,y+.16,y+.269,coal);
  box(u,v,.74,1.15,y+.28,y+.74,ink);
  box(u,v,.714,1.03,y+.75,y+1.74,coal);
  for(const s of sides)box(u,v+s*.538,.58,.093,y+1.71,y+2.11,steel);
  box(u,v,.689,1.51,y+2.03,y+2.293,f.name==='Mobil'||citgo?white:main);
  if(!detail)return;
  for(const s of sides){
    const face=(x,h)=>at(u+s*.39,y+h,v-s*x);
    label(q,face,f.name==='Mobil'?'Mobil':f.name,0,2.154,1.05,.113,citgo||f.name==='Mobil'?main:white);
    box(u+s*.361,v,.048,.55,y+1.252,y+1.59,0x829a9a);
    box(u+s*.391,v,.016,.48,y+1.306,y+1.531,0x203348);
    for(let i=0;i<3;i++){
      box(u+s*.405,v-.065,.021,.297-i*.034,y+1.34+i*.064,y+1.367+i*.064,0xa9efd1);
      box(u+s*.378,v+(i-1)*.201,.04,.149,y+.824,y+1.001,[amber,white,trim][i]);
    }
    box(u+s*.362,v,.05,.417,y+1.074,y+1.13,steel);
    box(u+s*.375,v+s*.438,.1,.108,y+1.069,y+1.371,s===1?0x207c56:amber);
    box(u+s*.378,v,.028,.682,y+.641,y+.677,white);
    hose(q,at,u,y,v,s);
  }
}

function islands(q,k,f,detail){
  const {box,post,at}=k,[main]=palette(f.name);
  for(const [index,island] of f.islands.entries()){
    const {u,y,len,pumps}=island;
    box(u,0,1.17,len,y-.47,y+.147,0xb2b1a8);
    box(u,0,1.19,len+.025,y+.105,y+.166,f.name==='Mobil'?steel:amber);
    box(u,0,1.122,len-.09,y+.163,y+.174,0x908f88);
    box(u,0,.395,.395,y+.15,f.top-.84,0xc7c8c2);
    box(u,0,.64,.64,f.top-1.116,f.top-.853,0xd7dcd8);
    box(u,0,.48,.48,y+.155,y+.659,steel);
    box(u,0,.444,.437,y+2.51,y+2.96,main);
    for(const s of sides){
      const v=s*(len*.5-.27),color=f.name==='Mobil'?white:amber;
      for(const a of sides)post(u+a*.476,v,.059,y+.16,y+.93,color);
      box(u,v,1.04,.099,y+.847,y+.947,color);
      if(detail){
        const face=(x,h)=>at(u+s*x,y+h,s*.248);
        label(q,face,String(2*index+(s>0?1:2)),0,2.746,.243,.277,white);
        post(u+s*.25,0,.078,y+3.052,y+3.509,red);
        post(u+s*.25,0,.079,y+3.32,y+3.406,white);
      }
    }
    if(detail&&f.pairs){
      post(u,.78,.271,y+.17,y+1.056,coal);
      post(u,.78,.284,y+.814,y+.874,steel);
    }
    for(const v of pumps)dispenser(q,k,f,island,v,detail);
  }
}

// Timber gable, cupola, slatted lantern and pointed finial over Sam's white shopfront.
function lantern(q,k,f){
  const {box,at}=k,{shop}=f,{w,d,base,h}=shop,H=base+h;
  for(const s of sides){
    const side=(u,a,t)=>at(u*s,H+a,t*s);
    q.quad([side(-w/2,0,d/2+.34),side(w/2,0,d/2+.34),side(w/2,1.83,0),side(-w/2,1.83,0)],0x505159);
    q.quad([side(w/2,0,d/2),side(w/2,0,-d/2),side(w/2,1.83,0),side(w/2,1.83,0)],white);
  }
  const u=-w*.249;
  box(u,0,1.31,1.31,H+1.22,H+2.99,0x393e45);
  for(let i=0;i<6;i++)box(u,0,1.436,1.436,H+2+i*.156,H+2.069+i*.156,steel);
  box(u,0,1.81,1.81,H+2.95,H+3.1,white);
  column(q,...shop.at(u,0),1.17,.034,H+3.1,H+4.89,0x393b40,4,.785);
}

function storefront(q,f,detail){
  const {shop:s,store,name,spire}=f,k=kit(q,s),{w,d,h,base:y}=s;
  const [main,trim,wall]=palette(name),{box,at}=k,v=d*.5,H=y+h;
  box(0,0,w,d,y-.55,H,wall);
  box(0,0,w+.047,d+.047,y-.27,y+.708,spire?red:0x716962);
  box(0,0,w+.635,d+.57,H-.742,H-.45,white);
  box(0,0,w+.623,d+.56,H-.453,H-.052,spire?white:main);
  box(0,0,w+.67,d+.608,H-.049,H+.014,steel);
  if(spire)lantern(q,k,f);
  const panes=w<6?3:w<9?5:7,step=Math.min(w*.82/panes,1.74);
  for(let j=0;j<panes;j++){
    const i=j-(panes-1)/2,u=step*i,b=y+(i?.77:.067);
    box(u,v+.049,step,.098,b,H-.77,coal);
    box(u,v+.112,step-.113,.041,b+.091,H-.854,i%2?0x284256:0x334754);
    if(!detail)continue;
    box(u,v+.143,step-.102,.044,H-1.145,H-1.107,steel);
    if(!i){
      box(0,v+.164,.071,.069,b+.056,H-.796,steel);
      for(const side of sides)box(side*.11,v+.211,.043,.063,b+.79,b+1.32,white);
    }else{
      box(u,v+.183,step+.025,.35,b-.079,b+.065,wall);
      box(u,v+.168,step*.58,.049,b+.29,b+.739,Math.abs(i)%2?white:trim);
      box(u,v+.198,step*.47,.024,b+.32,b+.418,main);
      for(let p=-1;p<2;p++)box(u+p*step*.121,v+.193,.079,.046,b+.45,b+.656,p?red:coal);
    }
  }
  if(name!=='Mobil'){
    const sw=Math.min(w*.79,store.length*.5+1.37),t=spire?H+.51:H-.32;
    box(0,v+.34,sw,.195,t-.441,t+.44,spire?red:main);
    label(q,(x,a)=>at(x,a,v+.454),store,0,t,sw*.882,Math.min(.433,sw/store.length),white);
  }
  if(detail){
    if(!spire)for(const side of sides){
      box(side*w*.26,-.6,1.14,1.33,H,H+.56,steel);
      box(side*w*.26,-.6,.896,.984,H+.56,H+.581,coal);
    }
    for(let i=0;i<=w;i+=.73)box(i-w*.5,-v-.01,.029,.021,y+.73,H-.74,0x908377);
  }
}

// Match the 4 m triangular ground mesh rather than projecting the overhead canopy onto the apron.
function concrete(q,f,detail){
  const {w,d,ground}=f,cache=new Map();
  const sample=(x,z)=>{
    const key=x*16000+z;
    if(!cache.has(key))cache.set(key,ground(x,z));
    return cache.get(key);
  };
  function at(u,v,h){
    const [a,b]=f.at(u,v),x=Math.floor(a/4)*4,z=Math.floor(b/4)*4,t=(a-x)/4,s=(b-z)/4;
    const left=sample(x,z+4),right=sample(x+4,z);
    const y=t+s<=1?left*s+right*t+sample(x,z)*(1-t-s):left*(1-t)+right*(1-s)+sample(x+4,z+4)*(t+s-1);
    return [a,y+h,b];
  }
  function pad(u,v,X,Z,h,ink){
    q.quad([at(u,Z,h),at(X,Z,h),at(X,v,h),at(u,v,h)],ink);
  }
  const r=w*.5+1.25,b=d*.5+1.63,n=Math.ceil(r*.51),m=Math.ceil(b*.51);
  const shades=[0xaaa99f,0xa7a69e,0xb5b2a7,0xb2afa2,0xaba9a4];
  const divisions=detail?4:2;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const dx=2*r/n/divisions,dz=2*b/m/divisions;
    const color=shades[(i*17+j*3)%shades.length],u=-r+i*dx*divisions,v=-b+j*dz*divisions;
    for(let k=0;k<divisions;k++)for(let l=0;l<divisions;l++){
      const a=u+k*dx,c=v+l*dz;
      pad(a,c,a+dx,c+dz,.046,color);
      if(!detail)continue;
      if(l===0)pad(a,c,a+dx,c+.026,.053,0x656663);
      if(k===0)pad(a,c,a+.026,c+dz,.053,0x656663);
    }
  }
  if(!detail)return;
  for(const {u,len} of f.islands)for(const s of sides){
    const a=u+s*1.06,L=1+len*.5;
    pad(u-1.12,s*L,u+1.12,s*L+.093,.061,amber);
    for(let j=0;j<8;j++)pad(a,-L+L*j/4,a+.08,-L+L*(j+1)/4,.063,amber);
    for(let i=1;i<5;i++){
      const z=s*(L-.19*i),x=u-.94+.38*i;
      q.quad([at(x,z,.058),at(x+.12,z,.058),at(x+.49,z-.21*s,.058),at(x+.37,z-.21*s,.058)],amber);
    }
  }
}

export function fuelMesh(f,detail){
  const q=createMeshBuilder(),k=kit(q,f);
  concrete(q,f,detail);
  roof(q,k,f,detail);
  islands(q,k,f,detail);
  storefront(q,f,detail);
  if(f.sign)pylon(q,kit(q,f.sign),f);
  return q.build();
}
