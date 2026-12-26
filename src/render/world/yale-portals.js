// Subtract rectangular volumes from all layers, including glazing, piers, soffits and canopy fascias.
// Interior walls and the court skylight close the cuts. Reject whole faces before clipping.
export function openHalls(q,hospital){
  if(!hospital)return q;
  const volumes=[];
  for(const r of hospital.rooms){
    if(r.exit)volumes.push([r,-r.throat,r.throat,-2.25,2.15,r.y-.21,r.y+r.clear]);
    if(r.court)volumes.push([r,-r.court,r.court,0,r.court*2,r.y+4.1,r.y+r.court]);
  }
  const quad=(points,color,options)=>{
    for(const [r,l,h,d,e,b,t] of volumes){
      if(points.every(a=>a[1]>=t)||points.every(a=>a[1]<=b))continue;
      const p=points.map(a=>[...a,...r.local(a[0],a[2])]);
      const planes=[a=>a[3]-l,a=>h-a[3],a=>a[4]-d,a=>e-a[4],a=>a[1]-b,a=>t-a[1]];
      if(planes.some(fn=>p.every(a=>fn(a)<=0)))continue;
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
      return;
    }
    q.quad(points,color,options);
  };
  return {quad};
}
