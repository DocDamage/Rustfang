// Smooth cross-sections, tapered sweeps and ink planes, baked once per animated joint.
import {BufferGeometry,Color,Float32BufferAttribute,Mesh,MeshLambertMaterial,Vector3} from 'three';
import {inked} from '../../render/ink/shared.js';
const material=inked(new MeshLambertMaterial({vertexColors:true}),{lift:.37,line:.76});
export const black=0x191225,white=0xfff1dc,gold=0xf8b34c;
const V=(x,y,z)=>new Vector3(x,y,z);
export function form(parent,build,scale=[1,1,1]){
  const pos=[],col=[],indices=[],rgb=new Color();
  function push(p,tint){
    pos.push(p.x*scale[0],p.y*scale[1],p.z*scale[2]);
    rgb.setHex(tint);col.push(rgb.r,rgb.g,rgb.b);
    return pos.length/3-1;
  }
  function ring(n,first,point,tint){
    const start=pos.length/3;
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n;
      push(point(Math.sin(a),Math.cos(a)),tint);
      if(first)continue;
      const j=start+i,k=start+(i+1)%n;
      indices.push(j-n,k-n,j,j,k-n,k);
    }
  }
  // Rings from hem to neck, [height, half breadth, half depth, forward, sideways].
  function loft(tint,rows,n=20){
    const list=[...rows];
    if(list[0][1])list.unshift([list[0][0],0,0,...list[0].slice(3)]);
    const last=list.at(-1);
    if(last[1])list.push([last[0],0,0,...last.slice(3)]);
    list.forEach(([y,w,d,z=0,x=0],i)=>ring(n,!i,(u,v)=>V(x+w*u,y,z+d*v),tint));
  }
  function oval(tint,x,y,z,w,h,d,n=12){
    loft(tint,Array.from({length:9},(_,i)=>{
      const a=Math.PI*i/8;
      return [y-h*Math.cos(a),w*Math.sin(a),d*Math.sin(a),z,x];
    }),n);
  }
  // Each knot has its own width. Transport the cross-section along the path without abrupt twists.
  function line(tint,knots,depth=1,n=8){
    const units=V(...scale),path=knots.map(p=>V(...p).multiply(units));
    let axis;
    path.forEach((p,i)=>{
      const tangent=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      if(!axis)axis=(Math.abs(tangent.z)>.94?V(0,1,0):V(0,0,1)).cross(tangent).normalize();
      const v=tangent.clone().cross(axis).normalize();
      axis=v.clone().cross(tangent).normalize();
      const w=knots[i][3]*scale[0];
      const knot=(u,r)=>p.clone().addScaledVector(axis,u*w).addScaledVector(v,-r*w*depth).divide(units);
      if(!i)ring(n,true,()=>p.clone().divide(units),tint);
      ring(n,false,knot,tint);
      if(i===path.length-1)ring(n,false,()=>p.clone().divide(units),tint);
    });
  }
  function patch(tint,points){
    const ids=points.map(p=>push(V(...p),tint));
    for(let i=2;i<ids.length;i++){
      const a=points[0],b=points[i-1],c=points[i];
      if((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0]))indices.push(ids[0],ids[i-1],ids[i]);
      else indices.push(ids[0],ids[i],ids[i-1]);
    }
  }
  build({loft,oval,line,patch});
  if(!indices.length)return;
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new Float32BufferAttribute(col,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new Mesh(geo.toNonIndexed(),material);
  geo.dispose();mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
  return mesh;
}
