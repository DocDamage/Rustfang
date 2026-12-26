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
  const onBridge=(x,z)=>bridges.some(b=>Math.abs(x-b.x)<=10.6&&Math.abs(z-b.z)<=48);
  const ease=t=>{const v=Math.min(1,Math.max(0,t));return v*v*(3-2*v);};
  const harbor=x=>882+40*Math.sin(x/145)+21*Math.cos(x/89);
  const stream=(x,z)=>roadDistance(x,z,riverRoad)-23-2.2*Math.sin(x*.049)-1.3*Math.cos(x*.073);
  const visualHeightAt=(x,z)=>{
    const shore=harbor(x)-z;
    if(shore<0)return Math.max(-14,shore*.22);
    const r=stream(x,z);
    if(r<=0)return Math.max(-4,r*.47);
    const road=roadDistance(x,z,roads);
    const district=Math.min(...districts.map(d=>Math.hypot(x-d.x,z-d.z)));
    const keep=ease((district-148)/168)*ease((road-23)/130);
    const hills=148*Math.exp(-((x+335)**2+(z+560)**2)/149000)+
      184*Math.exp(-((x-345)**2+(z+530)**2)/116000)+
      79*Math.exp(-((x-555)**2+(z-133)**2)/105000)+
      134*Math.exp(-((x+835)**2+(z-60)**2)/113000);
    const spine=Math.abs(Math.sin(x*.018+Math.cos(z*.013))*.49+Math.sin(z*.023-x*.009)*.51);
    const crag=2.7*Math.sin(x*.056+z*.12)*Math.cos(x*.096-z*.071);
    const bed=3+keep*((hills+14)*(.57+.73*spine)+crag)*ease((r-22)/64)*ease((shore-26)/95);
    return bed*Math.min(ease(r/9),ease(shore/24));
  };
  return {heightAt:(x,z)=>onBridge(x,z)?3:visualHeightAt(x,z),visualHeightAt,
    waterAt:(x,z)=>z>harbor(x)||stream(x,z)<0?0:-Infinity,river,harbor,bridges,stream};
}
export function gildedLand() {
  const lakes=[{x:250,z:-210,rx:140,rz:110},{x:510,z:320,rx:150,rz:100}];
  const wet=(x,z)=>lakes.some(l=>((x-l.x)/l.rx)**2+((z-l.z)/l.rz)**2<1);
  return {heightAt:(x,z)=>wet(x,z)?-3:1.5+.35*Math.sin(x/180)*Math.cos(z/190),
    waterAt:(x,z)=>wet(x,z)?0:-Infinity,lakes};
}
