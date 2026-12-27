import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,DoubleSide} from 'three';

export function remains(q,o){
  const {pieces,point,deck,depth}=o.cut,lo=deck?-depth:-depth/2,hi=deck?.04:depth/2;
  for(const [a,b,c,d] of pieces){
    const ring=[[a,c],[a,d],[b,d],[b,c]];
    for(const h of [lo,hi])q.face(ring.map(([u,v])=>point(u,v,h)),deck?0x464353:0x817576);
    for(let i=0;i<4;i++){
      const p=ring[i],r=ring[(i+1)%4];
      q.face([point(...p,lo),point(...p,hi),point(...r,hi),point(...r,lo)],0x423744);
    }
  }
}

// Triangulate the actual missing strips, extrude them to the thickness of
// the member and spin each shard independently. Only live cuts allocate.
export function fragments(c,mesh,time){
  const xyz=[],chunks=[];
  for(const o of c.objects){
    const cut=o.cut;
    if(!cut||time-cut.at>2.25||chunks.length>=216)continue;
    const {holes,point,depth,deck}=cut;
    const tri=(a,b,c)=>xyz.push(...a,...b,...c);
    for(const [a,b,u,v] of holes){
      const ring=[[a,u],[b,u],[b,v],[a,v]];
      for(const indices of [[0,1,2],[2,3,0]]){
        const side=h=>indices.map(i=>point(...ring[i],h));
        const A=side(deck?0:depth*.5),B=side(deck?-depth:-depth*.5),start=xyz.length;
        tri(...A);tri(...B);
        for(let i=0;i<3;i++){
          const j=(i+1)%3;
          tri(A[i],A[j],B[i]);tri(B[i],B[j],A[j]);
        }
        const center=A[0].map((_,i)=>(A[0][i]+A[1][i]+A[2][i])/3);
        chunks.push({start,center,at:cut.at});
      }
    }
  }
  if(!chunks.length)return;
  const geo=new BufferGeometry(),pos=new Float32BufferAttribute(xyz,3);
  geo.setAttribute('position',pos);
  const shards=new Mesh(geo,new MeshBasicMaterial({color:0xb6a392,side:DoubleSide}));
  shards.frustumCulled=false;mesh.add(shards);
  return now=>{
    let alive=false;
    for(const [i,{start,center:[x,y,z],at}] of chunks.entries()){
      const t=Math.min(2.25,Math.max(0,now-at)),w=(i%9-4)*t*1.8;
      const sin=Math.sin(w),cos=Math.cos(w),k=Math.min(1,(2.25-t)*5);
      const X=x+Math.cos(i*2.4)*t*4,Y=y+(i%6+1)*t-6*t*t,Z=z+Math.sin(i*2.4)*t*4;
      if(k>0)alive=true;
      for(let j=start;j<start+72;j+=3){
        const u=xyz[j]-x,v=xyz[j+1]-y,b=xyz[j+2]-z;
        pos.setXYZ(j/3,X+(cos*u+sin*v)*k,Y+(cos*v-sin*u)*k,Z+b*k);
      }
    }
    shards.visible=alive;
    if(alive){pos.needsUpdate=true;geo.computeVertexNormals();}
    return alive;
  };
}
