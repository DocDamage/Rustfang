import { landscape,pavilion } from './yale-art.js';
// The original court spans two levels. The two skew runs return to the West and North pavilions.
const chalk=0xece5d9,bronze=0x875940,teal=0x436574,ink=0x212f40;
function directory(frame,u,v,a,text,w,H){
  const {box,label}=frame(u,v,a),y=H-.88;
  for(const x of [-.4,.4])box(w*x,0,.034,.034,y,H,ink);
  box(0,0,w,.13,y-.30,y+.3,ink);
  box(0,0,w,.14,y-.32,y-.29,0x69c0cd);
  label(0,-.067,y,w-.21,.54,text,ink);
  frame(u,v,a+Math.PI).label(0,-.067,y,w-.23,.48,'Yale New Haven Hospital',ink);
}
function track(frame,lights,X,Z,U,V,middle=0){
  const angle=Math.atan2(V-Z,U-X)-Math.PI/2,len=Math.hypot(U-X,V-Z);
  const {box,post}=frame(X,Z,angle);
  for(const a of [-1,1]){
    box(a*2.11,len/2,.16,len,.004,.011,teal);
    box(a*1.9,len/2,.045,len,.005,.012,bronze);
  }
  for(let k=1.8;k<len-1;k+=4.4){
    for(const u of [-1.4,1.4]){
      post(u,k,.27,.27,4.53,4.62,0x7b796c);
      post(u,k,.215,.215,4.51,4.53,0xffffd9);
    }
    lights.push([X+(U-X)*k/len,Z+(V-Z)*k/len]);
  }
  if(middle)directory(frame,(X+U)/2,(Z+V)/2,angle,middle,5.2,4.2);
}
export function courtView(r,frame,lights){
  const m=r.court,{box}=frame();
  box(0,m,2*m,2*m,m-.03,m+.04,0x92c6dc);
  for(let n=-5;n<=5;n++){
    box(n*2.72,m,.14,2*m,m-.46,m-.06,chalk);
    box(0,m+n*2.72,2*m,.14,m-.63,m-.13,chalk);
    if(n%2===0)box(n*2.72,m,.63,2*m,m-.73,m-.62,0xfff8db);
  }
  for(let j=0;j<4;j++){
    const {box}=frame(0,m,j*Math.PI/2);
    box(0,m-.06,m*2,.18,r.H-.07,m,0xb08c71);
    for(const h of [4.96,9.2]){
      box(0,m-.32,m*2,.86,h-.36,h,chalk);
      box(0,m-.42,m*2,.9,h,h+.12,bronze);
      for(let i=-6;i<=6;i++){
        box(i*2.06,m-.28,1.87,.17,h+.29,h+3.47,i%2?0x536472:0x738d96);
        box(i*2.06,m-.43,2,.13,h+2.24,h+2.34,chalk);
        box(i*2.06+.98,m-.41,.19,.28,h+.06,h+3.87,chalk);
        box(i*2.06,m-.79,.06,.06,h+.11,h+1.05,teal);
      }
      for(const b of [.31,.63,.96])box(0,m-.79,2*m,.08,h+b,h+b+.052,teal);
    }
  }
  for(const u of [-8,0,8])for(const v of [3,10,16,23])lights.push([u,v]);
  for(const edge of [8,10]){
    const [x,z]=r.path[edge],[u,v]=r.path[edge+1],dx=u-x,dz=v-z,angle=Math.atan2(dz,dx);
    for(let i=1;i<=5;i++){
      const a=x+dx*i/6-.113*Math.sin(angle),b=z+dz*i/6+.113*Math.cos(angle);
      landscape(frame(a,b,angle+Math.PI),i);
    }
  }
  for(const u of [-13.57,13.57])for(let j=0;j<5;j++){
    landscape(frame(u,3+j*4.75,-Math.sign(u)*Math.PI/2),j);
  }
  pavilion(frame(.5,27.25),'York Street Campus');
  for(const x of [-4.1,5.1])landscape(frame(x,27.28),Math.round(Math.abs(x)));
  track(frame,lights,-9,27.46,-40.9,62,'Children’s Hospital   •   West Pavilion');
  track(frame,lights,10,27.46,12.12,31.87);
  directory(frame,-9,27.48,.31,'←   Children’s Hospital',5,4.5);
  directory(frame,10,27.5,-.27,'Smilow Cancer Hospital   →',5,4.5);
  directory(frame,0,.17,Math.PI,'20 York Street   •   Main entrance',5,4.5);
}
const titles={
  'yale-raphael':'←   Verdi      •      Main Building   →',
  'yale-atrium':'ATRIUM     /     East Pavilion   →',
  'yale-childrens':'Children’s Hospital    •    West Pavilion',
  'yale-smilow':'North Pavilion    /    Smilow Cancer Hospital',
};
export function hallDetails(r,frame,lights){
  const {H,L,R,D,id}=r;
  if(r.court)return;
  const {box,post}=frame(),verdi=id==='yale-verdi',kid=id==='yale-childrens';
  const smilow=id==='yale-smilow',chapel=id==='yale-raphael';
  const lamp=(x,z)=>{
    post(x,z,.22,.24,H-.09,H-.01,0x776b5f);
    post(x,z,.171,.171,H-.11,H-.09,0xfff8ce);
  };
  if(verdi){
    for(let u=L+2;u<R;u+=3.1){
      for(const v of [2.6,5.2])lamp(u,v);
      lights.push([u,3.8]);
    }
    for(const v of [2.18,5.72]){
      box((L+R)/2,v,R-L,.27,.002,.015,0x8c7d6a);
      box((L+R)/2,v+.22,R-L,.05,.004,.013,teal);
    }
    for(const side of [-1,1]){
      landscape(frame(side===1?R-.12:L+.12,3.8,-side*Math.PI/2),side+1);
    }
    directory(frame,-17.5,3.8,Math.PI/2,'Verdi    /    Coffee bar    •    Cafeteria',4.1,H);
    directory(frame,9,3.8,-Math.PI/2,'Main Building    •    Chapel',3.7,H);
    pavilion(frame(0,D-.2),'Saint Raphael Campus');
    for(const x of [-42,-36,-20,-7,-5,5,20,23,28])landscape(frame(x,D-.15),x);
    for(const x of [-30,-23,9,13,25,28])landscape(frame(x,.16,Math.PI),x);

    return;
  }
  for(const sign of [-1,1]){
    const face=frame(sign*((R+2)/2),2.22,Math.PI);
    const span=R-2.32,count=Math.floor(span/1.29),width=span/count;
    for(let j=0;j<count;j++){
      const x=(j-(count-1)/2)*width;
      face.box(x,0,width-.055,.11,.29,3.05,0x45616e);
      face.box(x,-.062,width-.057,.018,2.22,3.03,j%2?0x81a4a6:0x93bac3);
      face.box(x,-.066,width,.06,.17,.31,0x969d98);
      face.box(x,-.066,width,.06,1.24,1.33,0x286099);
      face.box(x-width/2,-.04,.05,.15,.18,3.12,0x938c7e);
    }
    if(kid||smilow&&sign<0){
      landscape(frame(sign*(R-.16),kid?18:6,-sign*Math.PI/2),sign+1);
    }
    if(!chapel){
      landscape(frame(sign*(R+3.6)/2,D-.16),sign+1);
    }
    box(sign*2.5,(D+2)/2,.22,D-2,.003,.01,kid?0x5b98ad:teal);
    box(sign*2.76,(D+2)/2,.066,D-2,.003,.012,kid?0xda8542:bronze);
    box(sign*(R-1.3),(D+2)/2,2.49,D-2,H-.27,H-.03,chalk);
    box(sign*(R-2.55),(D+2)/2,.14,D-2,H-.24,H-.09,0xffecb2);
    for(let v=3.2;v<D;v+=2.42){
      lamp(sign*1.86,v);lamp(sign*4.46,v);
      if(smilow||kid)box(sign*(R-1.3),v,2.08,.22,H-.309,H-.28,0xffedbc);
      if(Math.trunc(v*10)%3)lights.push([sign*4.46,v]);
    }
  }
  for(let z=4;z<D;z+=4.2)lights.push([0,z]);
  if(smilow){
    for(let v=3;v<D-.2;v+=.47)box(0,v,6.82,.423,H-.24,H-.14,0xb0875f);
    for(const u of [-2.85,2.85])box(u,(D+2.4)/2,.08,D-2.4,H-.29,H-.25,0xffedc1);
  }
  if(kid||smilow){
    for(let i=0;i<5;i++){
      const x=Math.cos(i*2.19)*1.34,z=6.1+Math.sin(i*2.19)*1.23,h=3.35+(i%3)*.25;
      const color=kid?[0xb63e35,0xf9ad3c,0x379aab,0x4d724c,0x4b76a1][i]:0xd29f61;
      post(x,z,.023,.023,h,H,ink,6);post(x,z,.44,.19,h-.2,h+.23,color,18);
      post(x,z,.39,.4,h-.27,h-.19,0xfff1b8);
    }
  }
  directory(frame,0,chapel?12.11:kid?15:14.45,0,titles[id],5.38,H);
  directory(frame,0,D-2,Math.PI,chapel?'Chapel Street':smilow?'35 Park Street':kid?'Park Street':'20 York Street',3,H);
}
