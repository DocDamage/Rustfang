// Each span belongs to its own damage group, but samples one continuous image.
export function drawCanopy(q,part,detail){
  const {angle,piece:{x,z},screen:{span,i,count,start,end}}=part;
  const c=Math.cos(angle),s=Math.sin(angle),steel=0x484664,alloy=0x9499b2;
  function at(t,h,d){
    const l=(t-.5)*span;
    return [x+c*l+s*d,start+(end-start)*t+h,z-s*l+c*d];
  }
  const n=32,arc=[0];
  const arch=(t,j,lift=0)=>at(t,20+7*Math.sin(j*Math.PI/n)+lift,-14*Math.cos(j*Math.PI/n));
  // Distribute pixels by distance along the ellipse, not by angle.
  for(let j=1;j<=n;j++){
    const a=arch(0,j-1),b=arch(0,j);
    arc.push(arc[j-1]+Math.hypot(...a.map((v,k)=>v-b[k])));
  }
  const uv=(t,j)=>[(i+t)/count,arc[j]/arc[n]];
  for(let j=0;j<n;j++){
    q.face([arch(0,j),arch(1,j),arch(1,j+1),arch(0,j+1)],0x19142a,5,
      [uv(0,j),uv(1,j),uv(1,j+1),uv(0,j+1)]);
    if(detail)for(const t of [.125,.375,.625,.875]){
      q.beam(arch(t,j,.24),arch(t,j+1,.24),.16,steel);
    }
  }
  for(const side of [-1,1]){
    const edge=(t,h,d=14)=>at(t,h,d*side);
    q.beam(edge(.5,-.55),edge(.5,20),.59,alloy);
    q.beam(edge(.5,0),edge(.5,1.1),.77,steel);
    for(const t of [.33,.67])q.beam(edge(.5,13),edge(t,19.8),.25,alloy);
    for(const h of [18.7,20])q.beam(edge(0,h),edge(1,h),.19,steel);
    q.beam(edge(0,18.65,13.8),edge(1,18.65,13.8),.078,0x4ceaff,1);
    if(detail)for(let k=0;k<32;k++){
      q.beam(edge(k/32,k%2?20:18.7),edge((k+1)/32,k%2?18.7:20),.095,alloy);
    }
  }
}
