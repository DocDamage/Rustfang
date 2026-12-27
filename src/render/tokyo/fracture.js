import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,DoubleSide,Color} from 'three';
import {roofTriangles} from '../world/architecture.js';

export function remains(q,o){
  const {pieces,point,deck,depth,mat}=o.cut,lo=deck?-depth:-depth/2,hi=deck?.04:depth/2;
  for(const ring of pieces){
    for(const h of [lo,hi]){
      const pts=ring.map(([u,v])=>point(u,v,h));
      for(let j=2;j<pts.length;j++)q.face([pts[0],pts[j-1],pts[j]],deck?0x464353:mat.color);
    }
    for(let i=0;i<ring.length;i++){
      const p=ring[i],r=ring[(i+1)%ring.length];
      q.face([point(...p,lo),point(...p,hi),point(...r,hi),point(...r,lo)],mat.edge);
    }
  }
}

// Extrude the actual removed convex polygons. Overlapping blows only eject
// new material. Falling floors reuse their real footprint and elevation.
export function fragments(c,mesh,time){
  const xyz=[],chunks=[],colors=[],color=new Color();
  function triangle(a,b,d,hex){
    color.setHex(hex);xyz.push(...a,...b,...d);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
  }
  function shard(A,B,mat,at,drop=0){
    const start=xyz.length;
    triangle(...A,mat.color);triangle(...B,mat.color);
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      triangle(A[i],A[j],B[i],mat.edge);triangle(B[i],B[j],A[j],mat.edge);
    }
    const center=A[0].map((_,i)=>(A[0][i]+A[1][i]+A[2][i])/3);
    chunks.push({start,center,at,drop});
  }
  // Split long plates along their longest edge before they fall. Adjacent
  // triangles start on the same plane but tumble around their own centres.
  function falling(A,B,mat,at,drop,size){
    const lengths=A.map((a,i)=>Math.hypot(...a.map((v,j)=>v-A[(i+1)%3][j])));
    const k=lengths.indexOf(Math.max(...lengths));
    if(lengths[k]<size){
      shard(A,B,mat,at,drop);return;
    }
    const split=(face,side)=>{
      const a=face[k],b=face[(k+1)%3],c=face[(k+2)%3];
      const m=a.map((v,i)=>v*.48+b[i]*.52);
      return side?[a,m,c]:[m,b,c];
    };
    for(const j of [0,1])falling(split(A,j),split(B,j),mat,at,drop,size);
  }
  c.chips=(c.chips??[]).filter(cut=>time-cut.at<2.25);
  for(const {holes,point,depth,deck,mat,at} of c.chips){
    for(const ring of holes){
      const center=ring.reduce(([a,b],[x,z])=>[a+x/ring.length,b+z/ring.length],[0,0]);
      for(let j=0;j<ring.length;j++){
        const side=h=>[center,ring[j],ring[(j+1)%ring.length]].map(p=>point(...p,h));
        shard(side(deck?0:depth*.5),side(deck?-depth:-depth*.5),mat,at);
      }
    }
  }
  for(const host of c.objects){
    const event=host.failure;
    if(!event||time-event.at>6)continue;
    const size=Math.max(3.2,Math.sqrt(host.shell.hx*host.shell.hz*host.storeys.count/180));
    for(const l of host.storeys.levels){
      if(l.y<event.base||l.y>=event.top)continue;
      const drop=l.y-event.base+.28,at=event.at+Math.min(1.1,drop*.018);
      const mat={color:0x988984,edge:0x443838};
      for(const tri of roofTriangles(host.rings,l.y))falling(tri,tri.map(([x,y,z])=>[x,y-.18,z]),mat,at,drop,size);
      for(const wall of l.walls){
        const s=wall.cut?.s??wall.shapes[0];
        const pt=(u,h,t)=>[s.cx+s.sin*u+s.cos*t,h,s.cz+s.cos*u-s.sin*t];
        for(let j=0;j<2;j++){
          const side=t=>[pt(-s.hz,l.y,t),pt(s.hz,l.top,t),j?pt(s.hz,l.y,t):pt(-s.hz,l.top,t)];
          falling(side(.095),side(-.095),{color:[0x889fac,0x97877c,0x687e90][(wall.edge+j)%3],
            edge:0x352e32},at,drop,size);
        }
      }
    }
  }
  if(!chunks.length)return;
  const geo=new BufferGeometry(),pos=new Float32BufferAttribute(xyz,3);
  geo.setAttribute('position',pos);geo.setAttribute('color',new Float32BufferAttribute(colors,3));
  const shards=new Mesh(geo,new MeshBasicMaterial({vertexColors:true,side:DoubleSide}));
  shards.frustumCulled=false;mesh.add(shards);
  return now=>{
    let alive=false;
    for(const [i,{start,center:[x,y,z],at,drop}] of chunks.entries()){
      const t=Math.max(0,now-at),end=drop?Math.min(4.8,Math.sqrt(drop/5)+.52):2.25;
      const w=drop?Math.sin(i*4.3)*t*1.9:(i%9-4)*t*2.45;
      const sin=Math.sin(w),cos=Math.cos(w),k=Math.min(1,Math.max(0,(end-t)*4));
      const spread=drop?2.45:4.4;
      const X=x+Math.cos(i*2.4)*t*spread,Y=y+(drop?-Math.min(drop,5*t*t):(i%6+1)*t-6*t*t),Z=z+Math.sin(i*2.4)*t*spread;
      if(k>0)alive=true;
      for(let j=start;j<start+72;j+=3){
        const u=xyz[j]-x,v=xyz[j+1]-y,b=xyz[j+2]-z;
        pos.setXYZ(j/3,X+(cos*u+sin*v)*k,Y+(cos*v-sin*u)*k,Z+b*k);
      }
    }
    shards.visible=alive;
    if(alive)pos.needsUpdate=true;
    return alive;
  };
}
