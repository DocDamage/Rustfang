// Cut the same portal through brick, trim, glazing and sign backing. Preserve quads outside the portal.
export function cutDoor(q,r){
  if(!r)return q;
  const {y,door,throat,clear,local}=r;
  function quad(points,color,options){
    const p=points.map(a=>{
      const [u,v]=local(a[0],a[2]);
      return [...a,u-door,v];
    });
    const planes=[a=>a[3]+throat,a=>throat-a[3],a=>clear+y-a[1],a=>.48-a[4],a=>a[1]-y+.018];
    if(planes.some(fn=>p.every(a=>fn(a)<=0)))return q.quad(points,color,options);
    let rest=p;
    for(const fn of planes){
      const outer=[],inner=[];
      for(let i=0;i<rest.length;i++){
        const a=rest[i],b=rest[(i+1)%rest.length],h=fn(a),k=fn(b);
        (h>=0?inner:outer).push(a);
        if((h>=0)!==(k>=0)){
          const v=a.map((n,j)=>n+(b[j]-n)*h/(h-k));
          inner.push(v);outer.push(v);
        }
      }
      for(let i=2;i<outer.length;i++)q.quad([outer[0],outer[i-1],outer[i],outer[i]],color,options);
      rest=inner;
    }
  }
  return {quad};
}
