import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,DoubleSide,Color} from 'three';
import {X as summitX,Z as summitZ} from '../../stages/rio/redeemer.js';

// Distant relief is sampled in the same coordinates as the collision grid. Reserve
// the last slice of depth for the panorama without changing the gameplay camera.
export function summitView(plan,X=summitX,Z=summitZ,compact=false){
  const {land}=plan.colliders,{xs,zs,refs,survey}=plan.nyc??plan.rio;
  const level=plan.nyc?land.surfaceHeightAt:land.heightAt;
  const vertices=[],colors=[],indices=[],color=new Color(),haze=new Color(0xbebdb4);
  function point(x,y,z,col,gain=1){
    const d=Math.hypot(x-X,z-Z);
    color.setHex(col).multiplyScalar(gain).lerp(haze,Math.min(.96,.06+d/15500));
    vertices.push(x,y,z);colors.push(color.r,color.g,color.b);
    return vertices.length/3-1;
  }
  const n=compact?96:384,rows=compact?52:104;
  for(let j=0;j<=rows;j++){
    const r=135*1.05**(104*j/rows);
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n,x=X+r*Math.cos(a),z=Z+r*Math.sin(a);
      const y=level(x,z),water=land.waterAt(x,z)>y;
      const bright=Math.max(.56,Math.min(1.5,1+(level(x+30,z-30)-y)*.017));
      const ink=water?0x438da2:plan.nyc?(land.cover(x,z)&8?0x578650:0x92867b):y>650?
        0x52604f:y>90?0x346044:y>40?0x577856:0x9e9b84;
      const k=point(x,Math.max(0,y)-Math.max(0,(430-r)*.18),z,ink,water?.95:bright);
      if(j){
        const l=i===n-1?k+1-n:k+1;
        indices.push(k-n,k,l,l,l-n,k-n);
      }
    }
  }
  // Aggregate occupied cells into a distant skyline. Exclude the local playable meshes.
  const occupied=new Set(),city=plan.nyc;
  // The skyline uses one representative per occupied cell and preserves tall towers.
  if(city&&!city.skyline){
    const cells=new Map();
    for(let i=0;i<xs.length;i++){
      const key=Math.floor(xs[i]/180)*10000+Math.floor(zs[i]/180);
      const h=city.view.getUint16(refs[i]+9,true);
      if(!cells.has(key)||cells.get(key).height<h)cells.set(key,{id:i,height:h});
    }
    city.skyline=Int32Array.from(cells.values(),a=>a.id);
  }
  for(let index=0;index<(city?city.skyline.length:xs.length);index++){
    const i=city?city.skyline[index]:index;
    if(refs[i]===0xffffffff)continue;
    const x=xs[i]/4,z=zs[i]/4,d=(x-X)**2+(z-Z)**2;
    if(d<(city?(plan.viewDistance??440)-30:480)**2||d>10500**2)continue;
    const step=compact?(d<1400**2?75:d<3800**2?180:420):city?(d<2500**2?40:d<4900**2?
      88:185):d<3300**2?38:85,key=Math.floor(x/step)*10000+Math.floor(z/step);
    if(occupied.has(key))continue;
    occupied.add(key);
    const h=level(x,z);
    if(h<0||h>300)continue;
    const top=h+(city?(city.view.getUint16(refs[i]+9,true)/10||11):survey[i]??(h<45?
      12+i%33:6+i%9)),w=Math.min(compact?54:Infinity,step*.34);
    const col=[0xe9d4b0,0xb2b9b9,0xdcba98,0xc8c6b8][i%4];
    const k=vertices.length/3;
    for(const y of [h-22,top])for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])point(x+a*w,y,z+b*w,col,y===top?1:.45);
    for(let j=0;j<4;j++){
      const a=k+j,b=k+(j+1)%4;indices.push(a,b,b+4,b+4,a+4,a);
    }
    indices.push(k+4,k+5,k+6,k+4,k+6,k+7);
  }
  // Mask the generic arena skyline behind the actual ridge at the summit.
  for(let i=0;i<n;i++){
    const k=vertices.length/3;
    for(const [rise,ink] of [[-2000,0xc5c2b6],[250,0xc5c2b6],[4500,0x9bbac7],[19000,0x659aba],[300000,0x4376a3]]){
      for(const a of [i*Math.PI*2/n,(i+1)*Math.PI*2/n]){
        vertices.push(X+24000*Math.cos(a),rise,Z+24000*Math.sin(a));
        color.setHex(ink);colors.push(color.r,color.g,color.b);
      }
    }
    for(let j=k;j<k+8;j+=2)indices.push(j,j+1,j+2,j+2,j+1,j+3);
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new Float32BufferAttribute(colors,3));geo.setIndex(indices);
  const m=new MeshBasicMaterial({vertexColors:true,side:DoubleSide,fog:false});
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n gl_Position.z = (0.99997 - 0.32/max(1.,gl_Position.w))*gl_Position.w;');
  };
  const mesh=new Mesh(geo,m);
  mesh.userData={x:X,z:Z};
  mesh.frustumCulled=false;
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{

    const {x,z}=camera.position;
    geo.setDrawRange(0,city||Math.hypot(x-X,z-Z)<270?Infinity:0);
  };
  return mesh;
}
