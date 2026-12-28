import {BufferGeometry,Float32BufferAttribute,Mesh,ShaderMaterial,DoubleSide,
 InstancedMesh,SphereGeometry,MeshBasicMaterial,Matrix4} from 'three';
import {tau,current,slide} from '../../stages/coco/park.js';
import {finish} from './finishes.js';

export const pools=[[26,-10,13,29],[39,-19,12,15],[36,11,12,16],[0,15,20,9]];
function deck(k){
 finish(k,97,65,1536,1024,({rect,grid,c,shadow,stamp})=>{
  rect(0,0,97,65,'#e9c8a1');
  grid(.75,.75,'#b69679',.042);
  for(let j=0;j<84;j++)for(let i=0;i<129;i++){
   const x=i*.75-48.125,z=j*.75-32.125;
   rect(x,z,.7,.7,'rgba(255,253,231,'+k.rng()*.34+')');
  }
  for(const x of [-46,46,-29,30]){
   rect(x,0,.8,65,'#318e9b');rect(x,0,.4,65,'#40d2bf');
  }
  for(let i=0;i<3;i++){
   for(let j=0;j<32;j++){
    const [x,z]=slide(i,j/31);shadow(x+1,z,6,8,.12);
   }
  }
  for(const [x,z,w,d] of pools){
   rect(x,z,w+1.6,d+1.6,'#386d78');
   rect(x,z,w+1.4,d+1.4,'#ffffdf');
   rect(x,z,w+1.12,d+1.12,'#228ca2');
  }
  for(const [r,color] of [[7,'#277886'],[6.6,'#f6fae3'],[6.2,'#1699af']]){
   c.beginPath();c.ellipse(0,15,29,7.7,0,0,tau);c.lineWidth=r;c.strokeStyle=color;c.stroke();
  }
  for(const t of [-1,1])for(let i=0;i<5;i++)shadow(t*(8+3.7*i),27.9,5.5,8);
  for(const x of [-35,-20])shadow(x,28,17,10,.72);
  for(const x of [-47,47])shadow(x,0,8,105);
  stamp(0,0,.103);
 });
}
// Generate one continuous water skin from the same plan used for lap and dock physics.
function skin(k){
 const vertices=[];
 function patch(a,b,c,d,h){
  for(const [x,z] of [a,b,c,c,d,a])vertices.push(x,h,z);
 }
 for(const [x,z,w,d] of [...pools,[55,0,10.4,10.4]]){
  const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2;
  patch([a,u],[a,v],[b,v],[b,u],.624);
 }
 function bank(i,s){
  const a=i*tau/180,[x,z]=current(a),b=Math.atan2(7.7*Math.sin(a),29*Math.cos(a));
  return [x+2.51*s*Math.sin(b),z+2.51*s*Math.cos(b)];
 }
 for(let j=0;j<180;j++)patch(bank(j,1),bank(j,-1),bank(j+1,-1),bank(j+1,1),.635);
 // Replace the three opaque rods in each flume with a flowing wetted section.
 for(let lane=0;lane<3;lane++){
  for(let i=0;i<110;i++){
   const [x,z,h]=slide(lane,i/110),[X,Z,H]=slide(lane,(i+1)/110);
   const a=1+.064*Math.sin(i*.8),b=1+.064*Math.sin((i+1)*.8);
   vertices.push(x,h+.222,z-a,x,h+.222,z+a,X,H+.222,Z+b,
    X,H+.222,Z+b,X,H+.222,Z-b,x,h+.222,z-a);
  }
 }
 const geo=new BufferGeometry();
 geo.setAttribute('position',new Float32BufferAttribute(vertices,3));
 const clock={value:0};
 const mat=new ShaderMaterial({uniforms:{clock},side:DoubleSide,
  vertexShader:`varying vec2 p; varying float stream;
  void main(){
    p=position.xz;stream=step(.82,position.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`layout(location=1) out highp vec4 waterInk;
  varying vec2 p; varying float stream;
  uniform float clock;
  void main(){
   float t=clock*.82;
   vec2 uv=p;
   uv.x=mix(p.x,p.x*.32-clock*2.4,stream);
   vec2 q=uv*2.65+sin(uv.yx*3.+t)*.32+cos(uv.xy*5.-t)*.14;
   vec2 v=sin(q+vec2(t,-t))+cos(q.yx*1.5+t*.65);
   float light=1.-smoothstep(.01,.22,abs(v.x*v.y-.15));
   float shimmer=sin(q.y*6.+v.x*3.-t*4.);
   float depth=sin(p.x*.37+p.y*.4+t)*.06+v.x*.075+v.y*.048;
   vec3 water=mix(vec3(.005,.21,.38),vec3(.018,.9,.8),.45+depth);
   water+=vec3(.35,.68,.72)*light*(.18+.12*shimmer);
   water+=vec3(.64)*smoothstep(1.88,2.,shimmer+sin(q.x+v.y+t));
   gl_FragColor=vec4(water,1.);
   waterInk=vec4(0.0);
   #include <colorspace_fragment>
  }`});
 k.root.add(new Mesh(geo,mat));
 return clock;
}
export function lagoon(k){
 deck(k);
 const clock=skin(k),matrix=new Matrix4();
 // Arc fountains, spa jets and the bucket cascade share one dynamic draw call.
 const spray=new InstancedMesh(new SphereGeometry(1,5,4),new MeshBasicMaterial({color:0xcaffff}),544);
 spray.frustumCulled=false;k.root.add(spray);
 return (t,spill)=>{
  clock.value=t;
  let n=0;
  function drop(x,z,h,r,l){
   matrix.makeScale(r,l,r);matrix.setPosition(x,h,z);spray.setMatrixAt(n++,matrix);
  }
  for(const s of [-1,1]){
   for(let j=0;j<8;j++)for(let i=0;i<11;i++){
    const a=j*tau/8,f=(i/11+t*.69+j*.137)%1,r=1.5+.6*f;
    drop(s*12+Math.cos(a)*r,11.85+Math.sin(a)*r,3.7+.6*f-3.7*f*f,.068,.075+.2*f);
   }
   for(let i=0;i<24;i++){
    const f=(t*.7+i/24)%1;
    drop(s*(5.9-4*f),17.8+f,.7+6.82*(1-f)+4*f*(1-f),.074,.21);
   }
   for(let i=0;i<35;i++){
    const a=i*2.4,r=2+1.4*Math.sin(i);
    drop((s<0?39:55)+r*Math.cos(a),(s<0?-19:0)+r*Math.sin(a),.66+.12*Math.sin(i+t*5),.09,.12);
   }
  }
  for(let j=0;j<3;j++)for(let i=0;i<20;i++){
   const f=(i*.17+t*1.65)%1;
   drop(21+f*(1.9+.69*Math.sin(i*4)),j*10-20+Math.sin(i*2)*(1+f),1.17+.53*f-1.08*f*f,.081,.104);
  }
  if(spill)for(let i=0;i<155;i++){
   const f=(t*1.3+i*.173)%1;
   drop((1.7+f)*Math.sin(i*15.4),15.85+f*2+.43*Math.sin(i),10.4-9.7*f*f,.13,.23+.56*f);
  }
  spray.count=n;spray.instanceMatrix.needsUpdate=true;
 };
}
