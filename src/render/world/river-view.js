import {riverDetail} from './river-detail.js';
const tau=Math.PI*2;
function frame(a){
 const c=Math.cos(a.angle),s=Math.sin(a.angle);
 return (u,y,v)=>[a.x+u*c+v*s,a.y+y,a.z+v*c-u*s];
}
function hull(q,a,detail){
 const {length,r}=a.hull,at=frame(a),n=detail?32:16;
 const stations=[[-.5,.025],[-.487,.52],[-.455,.81],[-.38,.96],[-.24,1],[.17,1],[.31,.91],[.4,.69],[.47,.32],[.5,.065]];
 const point=([d,w],i)=>at(w*r*Math.cos(i*tau/n),-.72+r*w*Math.sin(i*tau/n),d*length);
 for(const [j,row] of stations.entries()){
  for(let i=0;i<n;i++){
   if(j){
    const last=stations[j-1];
    const paint=i>=n/2?0x40262b:i>=n*.18&&i<n*.33?0x394653:0x18232f;
    q.quad([point(last,i),point(last,i+1),point(row,i+1),point(row,i)],paint);
   }
   if(j===0||j===stations.length-1){
    const mid=at(0,-.72,row[0]*length);
    q.quad([point(row,i),point(row,i+1),mid,mid],0x223344);
   }
  }
 }
}
function hoops(q,a){
 const at=frame(a);
 for(const [r,y,col] of [[6.08,6.1,0x182a3a],[1.65,1.67,0x886837]]){
  const pt=(i,j)=>{
   const t=tau*i/48,v=j%4<2?r:r-.32;
   return at(Math.cos(t)*v,y+Math.sin(t)*v,j%4===1||j%4===2?.32:-.32);
  };
  for(let i=0;i<48;i++)for(let j=0;j<4;j++)
   q.quad([pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)],j===1?0xc4b88c:col);
 }
}
function canopy(q,a,detail){
 const at=frame(a),{W,D,tent}=a.canopy,n=tent?12:8,sub=detail?8:4;
 const point=(i,j,y)=>{
  const t=tau*i/(sub*n),f=j/6;
  const lift=tent?31-7*Math.abs(Math.sin(i*Math.PI/sub)):21-4*Math.cos(t);
  const h=tent?25+(lift-25)*f-3*Math.sin(f*Math.PI):23+(lift-23)*f;
  return at(W*.91*f*Math.sin(t),h+y,D*.88*f*Math.cos(t));
 };
 for(let i=0;i<n*sub;i++)for(let j=0;j<6;j++){
  const col=tent?(i%sub===0?0xaebbc2:0xf8f5e5):(i%sub===0?0xbcbfc4:0x445466);
  for(const y of [0,-.36]){
   const corners=[point(i,j+1,y),point(i+1,j+1,y),point(i+1,j,y),point(i,j,y)];
   q.quad(y?corners.reverse():corners,col,{shade:y?.69:1});
  }
  if(j===5)q.quad([point(i,6,0),point(i,6,-.36),point(i+1,6,-.36),point(i+1,6,0)],0x9aa4aa);
 }
}
function parked(q,a,detail){
 const {style,paint,height}=a.parked,at=frame(a),glass=0x29465b,trim=0x1f2a34;
 // Hood, windshield, roof and rear window for a sedan, utility or coupe.
 const loft=[[-2.34,.93,.94],[-1.76,1.04,.99],[style===1?-1.59:-1.01,height,.84],
  [style===2?.18:.42,height,.84],[1.12,1.02,.98],[2.34,.94,.93]];
 const point=([v,y,w],k,h=y)=>at(w*k,h,v);
 for(let j=1;j<loft.length;j++){
  const l=loft[j-1],r=loft[j];
  q.quad([point(l,-1),point(r,-1),point(r,1),point(l,1)],j===2||j===4?glass:paint);
  for(const k of [-1,1]){
   const band=(bottom,top,c)=>q.quad([point(l,k,bottom),point(r,k,bottom),point(r,k,top),point(l,k,top)],c);
   band(.28,.91,paint);band(.91,undefined,j>1&&j<5?glass:paint);
  }
  q.quad([point(l,1,.28),point(r,1,.28),point(r,-1,.28),point(l,-1,.28)],trim);
 }
 for(const k of [-1,1]){
  const f=loft[k===1?5:0];
  q.quad([point(f,-1,.28),point(f,1,.28),point(f,1),point(f,-1)],paint);
  for(const z of [-1.49,1.48]){
   const pt=(i,r,u)=>at(u*k,.38+Math.cos(i*tau/10)*r,z+Math.sin(i*tau/10)*r);
   for(let i=0;i<10;i++){
    q.quad([pt(i,.38,.77),pt(i+1,.38,.77),pt(i+1,.38,1.06),pt(i,.38,1.06)],trim);
    q.quad([pt(i,.38,1.06),pt(i+1,.38,1.06),pt(i+1,.18,1.06),pt(i,.18,1.06)],trim);
    if(!(i%2))q.quad([pt(0,0,1.06),pt(i,.18,1.06),pt(i+1,.18,1.06),pt(i+2,.18,1.06)],0xb2bec6);
   }
  }
  if(detail)q.quad([at(k,.91,-.36),at(k,.91,-.23),at(k*.85,height,-.23),at(k*.85,height,-.36)],trim);
 }
}
export function riverMesh(q,a,detail){
 if(a.parked)parked(q,a,detail);
 if(detail&&(a.destination||a.hull||a.gantry||a.pier||a.scaleModel))riverDetail(q,a,frame(a));
 if(a.hull)hull(q,a,detail);
 if(a.hoops)hoops(q,a);
 if(a.canopy)canopy(q,a,detail);
 if(a.rink){
  const at=frame(a);
  for(const [u,v,r] of [[0,0,4.5],[7,20,4.2],[-7,20,4.2],[7,-20,4.2],[-7,-20,4.2]]){
   const p=(i,t)=>at(u+t*Math.cos(i*tau/32),.15,v+t*Math.sin(i*tau/32));
   for(let i=0;i<32;i++)q.quad([p(i,r),p(i,r-.17),p(i+1,r-.17),p(i+1,r)],u?0xc33342:0x256589);
  }
 }
}
