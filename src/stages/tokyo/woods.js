// In the mountains and on the islands the source often maps vegetation
// as a single area. Seed individual trees only on green sloping ground.
export function groves(c,land){
  let state=(Math.imul(c.x,754877)^Math.imul(c.z,569841))>>>0;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  function onRoad(x,z){
    for(const {a,b,width} of c.roads){
      const dx=b[0]-a[0],dz=b[1]-a[1];
      const t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
      if((x-a[0]-t*dx)**2+(z-a[1]-t*dz)**2<(width/2+3)**2)return true;
    }
    return false;
  }
  for(let i=0;i<150;i++){
    const x=c.x+9+232*random(),z=c.z+9+232*random();
    if(land.cover(x,z)!==1)continue;
    const grade=Math.hypot(land.level(x-5,z)-land.level(x+5,z),land.level(x,z-5)-land.level(x,z+5));
    if(grade<1.1||onRoad(x,z))continue;
    c.objects.push({x,z,id:c.key+':grove:'+i,kind:'tree',mark:'t',wild:true});
  }
}
