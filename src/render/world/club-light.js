import {stories} from './club-stories.js';
import {patina} from './club-patina.js';
import {BoxGeometry,CylinderGeometry,Group,InstancedMesh,Matrix4,Color,Object3D,
 MeshBasicMaterial,Mesh,PlaneGeometry,CanvasTexture,SRGBColorSpace,ShaderMaterial,
 AdditiveBlending,DoubleSide} from 'three';

// Local coordinates keep light pools and parquet stable at state-plane distances.
function lighting(o,layout){
 const z=layout.stageZ,story=stories.get(o.title);
 const end=layout.island?8.1:Math.max(2,...(layout.stages??[]).map(([,v,,d])=>v+d/2+.3));

 return new ShaderMaterial({uniforms:{rose:{value:new Color(o.red)},accent:{value:new Color(o.gold)},
  vintage:{value:story?.seed??0},rugEnd:{value:layout.patio?99:end},
  stage:{value:z},extent:{value:[o.W,o.D]}},vertexShader:`
 varying vec3 p,n,ink,eye;
 void main(){
  #ifdef USE_INSTANCING
  p=(instanceMatrix*vec4(position,1.)).xyz;
  n=normalize(mat3(instanceMatrix)*normal);
  ink=instanceColor;
  #else
  // Fractured instances become meshes with baked vertex colors.
  p=position;
  n=normal;
  ink=color;
  #endif
  eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)-p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:`
 layout(location=1) out highp vec4 venueInk;
 varying vec3 p,n,ink,eye;
 uniform vec3 rose,accent;
 uniform float stage;
 uniform vec2 extent;
 ${patina}
 vec3 lamp(vec3 q,vec3 col,float power){
  vec3 d=q-p;
  float s=max(0.,dot(normalize(d),n));
  float shine=pow(max(0.,dot(normalize(normalize(d)+normalize(eye)),n)),26.);
  return col*((.12+s)*ink+shine*.25)*power/(3.+dot(d,d));
 }
 void main(){
  vec3 base=ink*(.32+.13*n.y);
  base+=lamp(vec3(-3.,5.,stage),rose+vec3(.14),63.);
  base+=lamp(vec3(3.,4.,stage+1.),accent+vec3(.16),52.);
  base+=lamp(vec3(0.,4.,9.),rose+vec3(.3,.19,.14),42.);
  for(int i=-1;i<=1;i+=2){
   float side=float(i);
   base+=lamp(vec3(side*(extent.x-3.),3.8,2.),accent+vec3(.32,.21,.14),36.);
   base+=lamp(vec3(side*6.,4.,-extent.y+2.8),rose+vec3(.26),40.);
  }
  if(p.y<.06&&n.y>.5){
   vec2 a=fract(vec2(p.x*.92,p.z*.48));
   base*=.72+.28*smoothstep(.0,.026,min(a.x,a.y));
   vec3 r=reflect(-normalize(eye),n);
   vec2 m=p.xz+r.xz*4./max(.05,r.y);
   float line=abs(length(m-vec2(0.,stage))-4.);
   base+=accent*.14*exp(-line*2.)+rose*.08*exp(-.4*abs(abs(m.x)-extent.x));
  }
  if(p.y>8.1||abs(p.x)>extent.x+.1||abs(p.z)>extent.y+.1)base+=ink*.75;
  gl_FragColor=vec4(wear(base),1.);
  venueInk=vec4(1./255.,0.,.55,0.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
}
export function clubLights(a){
 const o=a.club,root=new Group(),items=new Map(),tmp=new Object3D();
 root.position.set(a.x,a.y,a.z);root.rotation.y=a.angle;
 function put(k,x,y,z,w,h,d,color,yaw=0,tilt=0,roll=0){
  tmp.rotation.set(tilt,yaw,roll,'YXZ');tmp.scale.set(w,h,d);tmp.position.set(x,y,z);tmp.updateMatrix();
  if(!items.has(k))items.set(k,[]);
  items.get(k).push([new Matrix4().copy(tmp.matrix),new Color(color)]);
 }
 const box=(x,y,z,w,h,d,col,yaw=0,lit=false)=>put(lit?'led':'box',x,y,z,w,h,d,col,yaw);
 const post=(x,y,z,r,h,col,lit=false)=>put(lit?'lens':'post',x,y,z,r,h,r,col);
 function fixture(x,y,z,r,h,col){
  put('beam',x,y-h/2,z,r,h,r,col);
  post(x,y+.12,z,.3,.32,0x2f2137);post(x,y-.06,z,.24,.075,col,true);
 }
 function label(word,x,y,z,w,h,col,yaw=0,subtitle=''){
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const g=c.getContext('2d'),light='#'+col.toString(16).padStart(6,'0');
  g.fillStyle='#100d19';g.fillRect(0,0,1024,256);
  g.textAlign='center';g.textBaseline='middle';g.strokeStyle=g.shadowColor=light;
  g.lineWidth=5;g.shadowBlur=20;g.strokeRect(12,12,1000,232);
  g.font='italic bold '+(subtitle?133:156)+'px Georgia,serif';g.fillStyle=light;
  for(let i=0;i<3;i++)g.fillText(word,512,subtitle?107:139,920);
  g.fillStyle='#fff7de';g.shadowBlur=6;g.fillText(word,512,subtitle?107:139,920);
  if(subtitle){g.font='bold 38px sans-serif';g.fillText(subtitle,512,203,900);}
  const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace;
  const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map}));
  m.position.set(x,y,z);m.rotation.y=yaw;root.add(m);
 }
 function finish(){
  const lit=lighting(o,a.layout);
  for(const [key,group] of items){
   const beam=key==='beam';
   const geometry=beam?new CylinderGeometry(.1,1,1,24,1,true):
    ['post','lens'].includes(key)?new CylinderGeometry(1,1,1,18):new BoxGeometry();
   const material=beam?new MeshBasicMaterial({side:DoubleSide,transparent:true,opacity:.038,
     depthWrite:false,blending:AdditiveBlending}):
    ['led','lens'].includes(key)?new MeshBasicMaterial():lit;
   const mesh=new InstancedMesh(geometry,material,group.length);
   group.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
   root.add(mesh);
  }
  return root;
 }
 const slat=(x,y,z,w,h,d,col,roll,lit=false,yaw=0)=>put(lit?"led":"box",x,y,z,w,h,d,col,yaw,0,roll);
 return {box,post,label,fixture,finish,slat};
}
