import {BufferGeometry,Float32BufferAttribute,DoubleSide,Mesh,MeshBasicMaterial,CanvasTexture,
  SRGBColorSpace} from 'three';

// One atlas and draw call per hall, including all the classroom door plates.
export function labels(root){
 const entries=[];
 function label(x,z,h,w,d,text,color=0x102b4a,yaw=0,ink=0xfff4d7){
  entries.push({x,z,h,w,d,text,color,yaw,ink});
 }
 function finish(){
  if(!entries.length)return;
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
  const cols=Math.min(entries.length,4),rows=Math.ceil(entries.length/cols);
  canvas.width=cols*384;canvas.height=rows*80;
  const position=[],uv=[],css=n=>'#'+n.toString(16).padStart(6,'0');
  entries.forEach(({x,z,h,w,d,text,color,yaw,ink},i)=>{
   const u=i%cols,v=Math.floor(i/cols);
   c.fillStyle=css(color);c.fillRect(384*u,80*v,384,80);
   c.fillStyle=css(ink);c.textAlign='center';c.textBaseline='middle';
   c.font='bold '+(text.length<4?67:48)+'px sans-serif';
   c.save();c.translate(384*u+192,80*v+42);
   if(text.length<4&&w/d<2)c.scale(4.8*d/w,1);
   c.fillText(text,0,0,text.length<4&&w/d<2?72*w/d:354);
   c.restore();
   for(const p of [0,1,3,3,2,0]){
    const a=p%2,b=p>>1,dx=(a-.5)*w;
    position.push(x+Math.cos(yaw)*dx,h+(b-.5)*d,z-Math.sin(yaw)*dx);
    uv.push((u+.008+.984*a)/cols,1-(v+.03+.94*(1-b))/rows);
   }
  });
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.userData.parkSurface=true;map.anisotropy=4;
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(position,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  root.add(new Mesh(geo,new MeshBasicMaterial({map,side:DoubleSide,toneMapped:false})));
 }
 return {label,finish};
}
