// Cache the projected street paint per streamed tile, never a full-city texture.
import { CanvasTexture, SRGBColorSpace } from 'three';
const tones={
  park:'#658165',garden:'#44876e',grass:'#578463',golf_course:'#619361',pitch:'#519076',parking:'#5e5660',
  meadow:'#769466',track:'#b87865',recreation_ground:'#697658',playground:'#b68063',wood:'#385846',
  scrub:'#908260',forest:'#3f6657',sand:'#d9a776',water:'#246488',swimming_pool:'#21a9c1',
};
export function vegasGround(plan,{x,z,w,l}){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
  canvas.width=canvas.height=512;
  c.setTransform(512/w,0,0,512/l,-x*512/w,-z*512/l);
  c.fillStyle='#947664';c.fillRect(x,z,w,l);
  for(const a of plan.vegas.areas.get(x,z)){
    c.fillStyle=tones[a.kind]??'#568466';
    c.beginPath();
    for(const ring of a.rings){
      c.moveTo(...ring[0]);for(const p of ring)c.lineTo(...p);
      c.closePath();
    }
    c.fill('evenodd');
    if(a.kind==='pitch'||a.kind==='swimming_pool'){c.strokeStyle='#e9d2a1';c.lineWidth=.32;c.stroke();}
  }
  for(const r of plan.night?.rooms??[]){
    const {x:u,z:v}=r.camera;
    if(u<x-58||u>x+w+58||v<z-58||v>z+l+58)continue;
    const {W}=r.club;
    c.save();c.translate(u,v);c.rotate(-r.angle);
    c.fillStyle='#342939';c.fillRect(-W,-3,W*2,33);
    c.fillStyle='#705568';c.fillRect(-W,-2,W*2,7);
    c.fillStyle='#9e143b';c.fillRect(-3,-1,6,9);
    c.fillStyle='#ddb67a';
    for(const k of [-1,1]){
      c.fillRect(k*2.8,-1,.19,9);
      for(let i=4;i<W;i+=3.3)c.fillRect(k*i,5,.21,5.6);
    }
    c.restore();
  }
  const ways=plan.vegas.streets.get(x,z);
  c.lineCap='round';c.lineJoin='round';
  function trace({path},width,color,shift=0){
    const a=path[0];
    c.beginPath();
    let prev;
    for(let i=0;i<path.length;i++){
      const u=path[i-1]??a,v=path[i+1]??path[i],dx=v[0]-u[0],dz=v[1]-u[1];
      const s=shift/(Math.hypot(dx,dz)||1);
      const X=path[i][0]-s*dz,Z=path[i][1]+s*dx;
      if(prev)c.lineTo(X,Z);else c.moveTo(X,Z);
      prev=true;
    }
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  for(const r of ways)trace(r,r.width+(r.walk?.5:4.2),r.walk?'#97817b':'#b0998e');
  for(const r of ways)if(r.walk)trace(r,r.width,'#c4ada1');
  for(const r of ways)if(!r.walk)trace(r,r.width+.65,'#272230');
  for(const r of ways)if(!r.walk)trace(r,r.width,r.kind==='service'?'#554f59':'#3b3948');
  c.lineCap='butt';
  for(const r of ways)if(!r.walk&&r.width>4.5){
    for(const side of [-1,1])trace(r,.18,'#c7bfbb',side*(r.width/2-.38));
    if(!r.oneway)for(const s of [-.16,.16])trace(r,.14,'#ffb449',s);
    c.setLineDash([3,7]);
    for(let i=1;i<r.lanes;i++)if(r.oneway||i*2!==r.lanes)trace(r,.2,'#faf5ee',(i/r.lanes-.5)*r.width);
    c.setLineDash([]);
  }
  for(const s of plan.colliders.land.scars.get(x,z)){
    const g=c.createRadialGradient(s.x,s.z,0,s.x,s.z,s.r);
    g.addColorStop(0,'#1b1420');g.addColorStop(.67,'#473339');g.addColorStop(.86,'#846454');
    g.addColorStop(1,'#2d1e1800');c.fillStyle=g;
    c.fillRect(s.x-s.r,s.z-s.r,2*s.r,2*s.r);
  }
  const map=new CanvasTexture(canvas);
  map.flipY=false;map.colorSpace=SRGBColorSpace;map.anisotropy=4;
  return map;
}
