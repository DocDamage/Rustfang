import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,CanvasTexture,
  DoubleSide,SRGBColorSpace} from 'three';

// One canvas per finish. All copies, including opposing walls and upper floors,
// share a single streamable mesh. Draw in metres with the origin at the centre.
export function finish(k,w,d,px,py,draw){
 const canvas=document.createElement('canvas');
 canvas.width=px;canvas.height=py;
 const c=canvas.getContext('2d');
 c.translate(px/2,py/2);c.scale(px/w,py/d);
 const rect=(x,z,a,b,color)=>{c.fillStyle=color;c.fillRect(x-a/2,z-b/2,a,b);};
 const shadow=(x,z,a,b,alpha=.4)=>{
  c.save();c.translate(x,z);c.scale(a,b);
  const g=c.createRadialGradient(0,0,.08,0,0,.5);
  g.addColorStop(0,'rgba(12,24,43,'+alpha+')');g.addColorStop(1,'rgba(12,24,43,0)');
  rect(0,0,1,1,g);c.restore();
 };
 const type=(x,z,size,text,color,width=w)=>{
  c.fillStyle=color;c.textBaseline='middle';c.textAlign='center';
  c.font='900 '+size+'px sans-serif';c.fillText(text,x,z,width);
 };
 const grid=(a,b,color,width=.035)=>{
  for(let x=-w/2;x<w/2;x+=a)rect(x,0,width,d,color);
  for(let y=-d/2;y<d/2;y+=b)rect(0,y,w,width,color);
 };
 const points=[],uv=[];
 function stamp(x,z,y,yaw=0,vertical=false,W=w,D=d,coverage=1){
  for(const i of [0,2,3,3,1,0]){
   const u=i%2*coverage,v=i>>1,a=(u-.5)*W,b=(v-.5)*D,cs=Math.cos(yaw),sn=Math.sin(yaw);
   points.push(x+a*cs+(vertical?0:b*sn),y-(vertical?b:0),z-a*sn+(vertical?0:b*cs));
   uv.push(u,1-v);
  }
 }
 draw({c,rect,shadow,grid,stamp,type});
 const geo=new BufferGeometry();
 geo.setAttribute('position',new Float32BufferAttribute(points,3));
 geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
 const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.userData.parkSurface=true;
 map.anisotropy=4;
 k.root.add(new Mesh(geo,new MeshBasicMaterial({map,side:DoubleSide,toneMapped:false})));
}
