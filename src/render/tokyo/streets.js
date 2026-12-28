import {CanvasTexture,Mesh,MeshLambertMaterial,PlaneGeometry,SRGBColorSpace} from 'three';
import {inked} from '../ink/shared.js';

// Paint continuous streets onto the height grid. Include ways from adjacent cells at seams.
function asphalt(ctx,roads,marks,near,island){
  ctx.lineCap='round';
  const line=(r,w,color,offset=0,dash=[])=>{
    const {a,b}=r,dx=b[0]-a[0],dz=b[1]-a[1],k=offset/(Math.hypot(dx,dz)||1);
    ctx.beginPath();ctx.moveTo(a[0]+k*dz,a[1]-k*dx);ctx.lineTo(b[0]+k*dz,b[1]-k*dx);
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.stroke();
  };
  for(const r of roads)if(r.type!==2)line(r,r.width+1.4,'#96929a');
  for(const r of roads)if(r.type===3)line(r,r.width,'#b5a291');
  for(const r of roads)if(r.type<2)line(r,r.width,'#424556');
  for(const r of roads){
    if(r.type===2){
      line(r,r.width,'#5b5151');
      if(near)line(r,r.width-.5,'#29293a',0,[.22,.6]);
      for(const s of [-1,1])line(r,.15,'#dfbd97',s*.62);
    }else if(r.type<2&&r.width>=5.5){
      const n=r.lanes||Math.round(r.width/3.4);
      for(const s of [-1,1])line(r,.14,'#e2d9bc',s*(r.width/2-.36));
      for(let i=1;i<n;i++)line(r,.18,i*2===n?'#ffb341':'#e9e5d2',r.width*(i/n-.5),i*2===n?[]:[3.5,3]);
    }
  }
  if(!near)return;
  function zebra(x,z,angle,w,l){
    ctx.save();ctx.translate(x,z);ctx.rotate(angle);ctx.fillStyle='#f8eee1';
    for(let d=-l/2+.35;d<l/2;d+=.95)ctx.fillRect(d,-w/2,.47,w);
    ctx.restore();
  }
  for(const m of marks){
    let best=Infinity,angle=0,w=0;
    for(const {a,b,type,width} of roads){
      if(type>1)continue;
      const dx=b[0]-a[0],dz=b[1]-a[1];
      const t=Math.min(1,Math.max(0,((m.x-a[0])*dx+(m.z-a[1])*dz)/(dx*dx+dz*dz)));
      const d=(a[0]+t*dx-m.x)**2+(a[1]+t*dz-m.z)**2;
      if(d<best){best=d;angle=Math.atan2(-dx,dz);w=width;}
    }
    if(best<4&&Math.hypot(m.x+4024,m.z-1720)>28)zebra(m.x,m.z,angle,3.5,w);
  }
  if(island)return;
  // Shibuya scramble, including the diagonal from the station plaza.
  ctx.save();ctx.translate(-4024,1720);ctx.rotate(-.56);
  for(const s of [-1,1]){
    zebra(0,s*15,0,5,26);zebra(s*15,0,Math.PI/2,5,26);
  }
  zebra(0,0,Math.PI/4,7,37);ctx.restore();
}
export function streetMesh(plan,c,near){
  const land=plan.colliders.land,canvas=document.createElement('canvas'),size=near?768:192;
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'),pixel=size/250;
  ctx.scale(pixel,pixel);ctx.translate(-c.x,-c.z);
  const roads=[],marks=[];
  for(const cell of plan.tokyo.cells.values()){
    if(Math.abs(cell.x-c.x)>500||Math.abs(cell.z-c.z)>500)continue;
    for(const r of cell.roads){
      if(Math.max(r.a[0],r.b[0])<c.x-24||Math.min(r.a[0],r.b[0])>c.x+274||
        Math.max(r.a[1],r.b[1])<c.z-24||Math.min(r.a[1],r.b[1])>c.z+274)continue;
      roads.push(r);
    }
    if(near)for(const m of cell.marks)if(m.x>c.x-20&&m.x<c.x+270&&m.z>c.z-20&&m.z<c.z+270)marks.push(m);
  }
  const small=document.createElement('canvas');small.width=small.height=125;
  const pen=small.getContext('2d'),pixels=pen.createImageData(125,125),ink=pixels.data;
  for(let i=0;i<15625;i++){
    const x=c.x+i%125*2,z=c.z+Math.floor(i/125)*2;
    const type=land.cover(x,z),d=(x*7+z*13)%9;
    let [r,g,b]=type===2?[37,91,120]:type===1?[72,110,85]:[141,134,136];
    if(type===2){
      const glint=Math.pow(Math.max(0,Math.sin(z*1.8+Math.cos(x*.21)+Math.sin(z*.088))),12);
      const ripple=Math.sin(z*.27+Math.cos(x*.18))*4+glint*16;
      r+=ripple;g+=ripple+(plan.island?18:0);b+=ripple;
      if(plan.island&&(land.cover(x+8,z)!==2||land.cover(x-8,z)!==2||
        land.cover(x,z+8)!==2||land.cover(x,z-8)!==2)){r+=16;g+=43;b+=21;}
    }
    ink[4*i]=r+d;ink[4*i+1]=g+d;ink[4*i+2]=b+d;ink[4*i+3]=255;
  }
  pen.putImageData(pixels,0,0);ctx.drawImage(small,c.x,c.z,250,250);
  asphalt(ctx,roads,marks,near,plan.island);
  const portal=[...plan.tokyo.cells.values()].some(a=>Math.abs(a.x-c.x)<=250&&Math.abs(a.z-c.z)<=250&&
    a.objects.some(o=>o.bore&&!o.covered));
  const resolution=portal&&near?160:near?(c.dented?100:50):25;
  const geo=new PlaneGeometry(250,250,resolution,resolution);
  geo.rotateX(-Math.PI/2);geo.translate(c.x+125,0,c.z+125);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),depth=land.depth(x,z);
    pos.setY(i,land.street(x,z));
    if(depth>.03){
      ctx.fillStyle=depth>.22?'#322835':'#6c5047';
      ctx.fillRect(x-1.25,z-1.25,2.55,2.55);
    }
  }
  geo.computeVertexNormals();
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=4;
  const mesh=new Mesh(geo,inked(new MeshLambertMaterial({map}),{line:.2,lift:.12}));
  mesh.receiveShadow=true;
  return mesh;
}
