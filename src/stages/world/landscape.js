// Authored original world terrain. No world-scale enlargement of the old district.
export const distanceTo=(x,z,a,b)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],f=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-a[0]-dx*f,z-a[1]-dz*f);
};
export function roadDistance(x,z,roads){
  let d=Infinity;
  for(const road of roads)for(let i=1;i<road.path.length;i++)
    d=Math.min(d,distanceTo(x,z,road.path[i-1],road.path[i]));
  return d;
}
export function timberLand(districts,roads) {
  const river=[[-1250,185],[-850,250],[-510,225],[-170,330],[250,390],[660,340],[1250,520]];
  const riverRoad=[{path:river}];
  const bridges=[{x:20,z:355},{x:-680,z:235},{x:750,z:380}];
  const onBridge=(x,z)=>bridges.some(b=>Math.abs(x-b.x)<11&&Math.abs(z-b.z)<52);
  const harbor=x=>820+75*Math.sin(x/240)+55*Math.cos(x/430);
  const heightAt=(x,z)=>{
    if(z>harbor(x))return -3-Math.min(9,(z-harbor(x))*.03);
    const hills=42*Math.exp(-((x+700)**2+(z+870)**2)/270000)+
      62*Math.exp(-((x-820)**2+(z+740)**2)/310000);
    let y=2+hills+5*Math.sin(x/190)*Math.cos(z/240);
    const road=roadDistance(x,z,roads);
    const district=Math.min(...districts.map(d=>Math.hypot(x-d.x,z-d.z)));
    const keep=Math.max(0,Math.min(1,(district-170)/200));
    y=3+(y-3)*keep;
    if(road<35)y=3+(y-3)*Math.min(1,road/35);
    const r=roadDistance(x,z,riverRoad);
    if(onBridge(x,z))return 3;
    if(r<32)y=-3+(y+3)*Math.max(0,(r-15)/17);
    return y;
  };
  return {heightAt,waterAt:(x,z)=>z>harbor(x)||roadDistance(x,z,riverRoad)<17?0:-Infinity,
    river,harbor,bridges};
}
export function gildedLand() {
  const lakes=[{x:250,z:-210,rx:140,rz:110},{x:510,z:320,rx:150,rz:100}];
  const wet=(x,z)=>lakes.some(l=>((x-l.x)/l.rx)**2+((z-l.z)/l.rz)**2<1);
  return {heightAt:(x,z)=>wet(x,z)?-3:1.5+.35*Math.sin(x/180)*Math.cos(z/190),
    waterAt:(x,z)=>wet(x,z)?0:-Infinity,lakes};
}
