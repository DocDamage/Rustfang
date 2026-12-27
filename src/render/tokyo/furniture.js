// Furniture uses the same rotated coordinate frame as the collision footprint.
export function localBox(q,s){
  const {cx,cz,minY,cos,sin}=s;
  return (u,h,v,w,H,d,c,m=0)=>{
    const ring=y=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
      const x=u+a*w/2,z=v+b*d/2;
      return [cx+x*cos+z*sin,minY+y,cz+z*cos-x*sin];
    });
    const A=ring(h-H*.5),B=ring(h+H*.5);
    q.face(A,c,m);q.face([...B].reverse(),c,m);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;q.face([A[i],B[i],B[j],A[j]],c,m);
    }
  };
}
