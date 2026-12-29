// CT 2023 orthophotography: north-up, one tile texture shared by terrain and clipped roof geometry.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshLambertMaterial, SRGBColorSpace,
  TextureLoader, LinearMipmapLinearFilter } from 'three';
import { inked } from '../ink/shared.js';
import { roofTriangles } from './architecture.js';

const base=new URL('../../../assets/stages/elm-city/',import.meta.url);
function clip(poly,axis,edge,sign){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=(a[axis]-edge)*sign,v=(b[axis]-edge)*sign;
    if(u>=0)out.push(a);
    if((u>=0)!==(v>=0))out.push(a.map((n,j)=>n+(b[j]-n)*u/(u-v)));
  }
  return out;
}
export function indexPhotoRoofs(areas,structures){
  const column=x=>x>=3400?9+Math.floor((x-3400)/800):Math.floor((x+3400)/800);
  const row=z=>z>=2700?7+Math.floor((z-2700)/800):Math.floor((z+2700)/800);
  const lookup=new Map(areas.map(a=>[a.key,a]));
  for(const a of areas)a.roofs=[];
  for(const s of structures){
    if(s.raphael||s.yaleSatellite||s.yaleYork)continue;
    if(s.coogan||s.fuelRoof||s.unhCore||s.unhRec||s.unhSport)continue;
    if(s.poplar&&s.shapes[0].roofProfile)continue;
    if(s.crown||s.carillon||s.taft||s.hall||s.church||s.id===1191443||s.id===1160186)continue;
    for(const [i,rings] of s.polygons.entries()){
      const outer=rings[0],xs=outer.map(p=>p[0]),zs=outer.map(p=>p[1]);
      const x0=column(Math.min(...xs)),x1=column(Math.max(...xs));
      const z0=row(Math.min(...zs)),z1=row(Math.max(...zs));
      for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
        const a=lookup.get('t'+x+','+z);
        if(a?.photo)a.roofs.push({host:s,rings,y:s.roof,profile:s.shapes[i]?.roofProfile});
      }
    }
  }
}
export function photoRoofGeometry(area){
  const {x,z,w,l}=area,positions=[],uv=[];
  for(const roof of area.roofs??[]){
    if(roof.host?.ruin?.down||roof.host?.coastOwner?.ruin?.down)continue;
    for(const tri of roofTriangles(roof.rings,roof.y,roof.profile)){
    let p=clip(tri,0,x,1);p=clip(p,0,x+w,-1);p=clip(p,2,z,1);p=clip(p,2,z+l,-1);
    for(let i=1;i<p.length-1;i++)for(const [px,py,pz] of [p[0],p[i],p[i+1]]){
      positions.push(px,py+.025,pz);uv.push((px-x)/w,(pz-z)/l);
    }
  }
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();return geometry;
}
// Limit simultaneous decodes when crossing a tile boundary on low memory devices.
const pending=[];
let decoding=0;
function pump(){
  while(decoding<2&&pending.length){
    const job=pending.shift();
    if(job.terrain.userData.released)continue;
    decoding++;
    const done=()=>{decoding--;pump();};
    new TextureLoader().load(job.url,texture=>{
      try{job.apply(texture);}finally{done();}
    },undefined,()=>{console.error('Failed to load CT orthophoto',job.url);done();});
  }
}
export function attachOrthophoto(terrain,area,compact=false){
  const url=new URL(area.photo.file,base).href;
  if(compact){pending.push({terrain,url,apply});pump();}
  else new TextureLoader().load(url,apply,undefined,()=>console.error('Failed to load CT orthophoto',area.photo.file));
  function apply(texture){
    if(terrain.userData.released){texture.dispose();return;}
    if(area.photo.uv||compact){
      const [u,v,w,h]=area.photo.uv??[0,0,1,1],img=texture.image;
      const crop=document.createElement('canvas');
      const ratio=compact?Math.min(1,768/Math.max(img.width*w,img.height*h)):1;
      crop.width=Math.round(img.width*w*ratio);crop.height=Math.round(img.height*h*ratio);
      crop.getContext('2d').drawImage(img,u*img.width,v*img.height,crop.width,crop.height,0,0,crop.width,crop.height);
      texture.image=crop;texture.userData.parkSurface=true;
    }
    texture.flipY=false;texture.colorSpace=SRGBColorSpace;
    texture.minFilter=LinearMipmapLinearFilter;texture.anisotropy=4;texture.needsUpdate=true;
    // Photograph contains the actual water colour, so remove the semantic water tint.
    if(terrain.material.map!==terrain.material.userData.semanticMap)terrain.material.map?.dispose();
    terrain.material.map=texture;terrain.material.vertexColors=false;terrain.material.needsUpdate=true;
    let roof;
    terrain.userData.refreshPhotoRoof=()=>{
      if(terrain.userData.released)return;
      const geo=photoRoofGeometry(area),visible=geo.getAttribute('position').count>0;
      if(roof){
        roof.geometry.dispose();roof.geometry=geo;roof.visible=visible;
        return;
      }
      if(!visible){geo.dispose();return;}
      const material=inked(new MeshLambertMaterial({map:texture,polygonOffset:true,
        polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
      roof=new Mesh(geo,material);roof.receiveShadow=true;terrain.add(roof);
    };
    terrain.userData.refreshPhotoRoof();
  }
}
