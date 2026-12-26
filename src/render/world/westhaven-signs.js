import { BoxGeometry,CanvasTexture,DoubleSide,Group,Mesh,MeshLambertMaterial,PlaneGeometry,
  SRGBColorSpace } from 'three';
import { inked } from '../ink/shared.js';
// Stream small shared tenant directories and roadside plaques only in near-detail chunks.
export function westHavenSigns(items){
  const root=new Group();
  for(const s of items){
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=Math.min(512,Math.max(96,s.names.length*70));
    const c=canvas.getContext('2d'),h=canvas.height,line=h/s.names.length;
    c.fillStyle=s.outdoor?'#304b43':['restaurant','cafe','bar','fast_food','ice_cream'].includes(s.kind)?
      '#703b36':'#354851';
    c.fillRect(0,0,512,h);c.lineWidth=6;c.strokeStyle='#d6c9a8';c.strokeRect(4,4,504,h-8);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f5ead1';
    for(let i=0;i<s.names.length;i++){
      if(i){c.fillRect(14,i*line,484,2);}
      c.font='bold '+Math.min(40,line*.64)+'px sans-serif';c.fillText(s.names[i],256,(i+.5)*line,484);
    }
    const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;
    const m=new Mesh(new PlaneGeometry(s.width,s.height),inked(new MeshLambertMaterial({map:texture,side:DoubleSide})));
    m.position.set(s.x,s.y,s.z);m.rotation.y=s.yaw;root.add(m);
    if(s.outdoor){
      const support=inked(new MeshLambertMaterial({color:0x6b6b62}));
      for(const k of [-1,1]){
        const post=new Mesh(new BoxGeometry(.075,1.9,.075),support);
        post.position.set(s.x+k*s.width*.34*Math.cos(s.yaw),s.y-.85,s.z-k*s.width*.34*Math.sin(s.yaw));root.add(post);
      }
    }
  }
  return root;
}
