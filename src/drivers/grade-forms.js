// Stamped castings and shaved steel edges used by the quarry props.
import {BufferGeometry,Float32BufferAttribute} from 'three';

export const tar=0x202121,coal=0x302c2a,steel=0x625b53,edge=0x918477,deep=0x111416;
export const brass=0x92764e,leather=0x4d3d32,amber=0xf0b14d,ochre=0xb68136,gold=0xd39b43;
export const coat=alt=>alt?gold:ochre;

export function mesh(stamp,col,faces){
  const points=[];
  for(const [a,b,c,d] of faces){
    points.push(...a,...b,...c);
    if(d)points.push(...a,...c,...d);
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(points,3));
  g.computeVertexNormals();
  stamp(col,g.attributes.position,g.attributes.normal);
  g.dispose();
}
export function profile(k,col,z,y,l,h,width){
  k.p(col,[[z-l,y-h*.63],[z-l*.73,y-h],[z+l*.75,y-h],[z+l,y-h*.67],
    [z+l,y+h*.57],[z+l*.74,y+h],[z-l*.74,y+h],[z-l,y+h*.56]],width);
}
export function fastener(k,z,y,r,w){
  k.disc(tar,z,y,r*1.22,w);
  k.disc(steel,z,y,r,w+.0021);
  k.p(deep,[[z-r*.73,y-.001],[z+r*.69,y+.0015],[z+r*.64,y+.0033],[z-r*.69,y+.0008]],w+.0049);
}
export function rolled(k,alt,z,y,l,h,w){
  profile(k,tar,z,y,l,h,w);
  profile(k,coat(alt),z-.002,y+.002,l*.96,h*.91,w+.004);
  profile(k,steel,z+.004,y+.001,l*.81,h*.75,w+.0066);
  for(const i of [-1,1])fastener(k,z+i*l*.69,y,Math.min(.010,.053*w),w+.0083);
}
export function tooth(stamp,x,y,z,w,h,l){
  const base=[[x-w,y+h,z],[x+w,y+h,z],[x+w,y-h,z],[x-w,y-h,z]];
  const tip=[[x-w*.72,y+h*.41,z+l],[x+w*.67,y+h*.41,z+l],[x+w*.55,y-h*.59,z+l],
    [x-w*.55,y-h*.61,z+l]];
  const sides=[];
  for(let i=0;i<4;i++)sides.push([base[i],tip[i],tip[(i+1)%4],base[(i+1)%4]]);
  mesh(stamp,steel,[...sides,base]);mesh(stamp,edge,[[...tip].reverse()]);
}
export function sideBand(stamp,col,outline,near,far,w){
  for(const side of [-1,1]){
    const pts=outline.map(([z,y])=>[side*w*(.65+.35*(z-near)/(far-near)),y,z]);
    const back=pts.map(([x,y,z])=>[x-side*.0175,y,z]);
    const faces=[];
    for(let i=1;i<pts.length-1;i++)faces.push([pts[0],pts[i],pts[i+1]]);
    for(let i=0;i<pts.length;i++){
      const j=(i+1)%pts.length;
      faces.push([pts[i],back[i],back[j],pts[j]]);
    }
    mesh(stamp,col,side===1?faces:faces.map(face=>face.reverse()));
  }
}

export function bucket(k,stamp,z,alt,hand=false){
  const w=alt?.116:.096,h=hand?.048:.052,lo=(hand?0:.061)-h,hi=lo+h*2.8;
  const near=z-.094,far=z+.041;
  const a=[[-w*.66,lo+.024,near],[w*.66,lo+.024,near],[w*.66,hi-.018,near],[-w*.66,hi-.018,near]];
  const b=[[-w,lo,far],[w,lo,far],[w,hi,far-.037],[-w,hi,far-.037]];
  const innerA=a.map(([x,y,z],i)=>[x*.95,y+(i<2?.003:-.003),z+.003]);
  const innerB=b.map(([x,y,z],i)=>[x*.94,y+(i<2?.006:-.006),z-.002]);
  const outer=[],inner=[],lip=[];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    outer.push([a[i],a[j],b[j],b[i]]);
    inner.push([innerA[i],innerB[i],innerB[j],innerA[j]]);
    lip.push([b[i],b[j],innerB[j],innerB[i]]);
  }
  mesh(stamp,coat(alt),[[...a].reverse(),...outer]);
  mesh(stamp,coal,[innerA,...inner]);
  mesh(stamp,edge,lip);
  for(let i=0;i<4;i++){
    const x=w*(.24+.51*(i%2))*(i<2?-1:1);
    tooth(stamp,x,lo+.005,far-.012,.021,.011,alt?.077+i*.003:.062);
  }
  sideBand(stamp,steel,[[near-.027,lo+.024],[far-.012,lo+.006],[far-.022,lo+.067],
    [far-.088,lo+.107],[near-.048,lo+.091]],near,far,w*1.072);
  sideBand(stamp,coat(alt),[[near-.023,lo+.029],[far-.047,lo+.014],[far-.032,lo+.021],[far-.052,lo+.072],
    [far-.081,lo+.090],[far-.101,lo+.093],[near-.032,lo+.082],[near-.044,lo+.062]],near,far,w*1.093);
  sideBand(stamp,edge,[[far-.109,lo+.078],[far-.086,lo+.085],[far-.058,lo+.068],
    [far-.064,lo+.058],[far-.092,lo+.076]],near,far,w*1.108);
  const hinge=near+.018;
  sideBand(stamp,coal,[[hinge-.031,lo+.041],[hinge+.026,lo+.033],[hinge+.038,lo+.076],
    [hinge-.011,lo+.088]],near,far,w*1.121);
  sideBand(stamp,steel,[[far-.046,lo+.020],[far-.029,lo+.017],[far-.044,lo+.043],
    [far-.061,lo+.050]],near,far,w*1.124);
  for(let i=0;i<4;i++){
    const t=far-.062-i*.009;
    sideBand(stamp,edge,[[t,lo+.019],[t+.003,lo+.019],[t-.005,lo+.028],
      [t-.008,lo+.028]],near,far,w*1.107);
  }
  if(alt){
    sideBand(stamp,edge,[[near-.032,hi-.051],[near+.045,hi-.045],[near+.027,hi-.026],
      [near-.058,hi-.036]],near,far,w*1.118);
    const start=near-.037,end=near+.053,axis=lo+.078;
    for(const side of [-1,1]){
      const x=side*w*.78;
      k.shaft(steel,start,end,.0074,axis,x);
      k.shaft(coal,start-.011,start+.014,.0141,axis,x);
      k.shaft(steel,end-.013,end+.013,.0123,axis,x);
    }
    for(const at of [start,end])fastener(k,at,axis,.0109,w*1.79);
  }
  for(const v of [near+.014,far-.065])fastener(k,v,lo+.044,.0102,w*1.80);
}
