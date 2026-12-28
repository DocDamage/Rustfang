// Sparse local deformation. Keep both the road bed and render surface in sync.
// A blast high above the ground only damages the elevated deck.
export function soundDamage(p){
 const land=p.colliders.land,base=land.heightAt,visual=land.visualHeightAt;
 const prior=land.crater,grid=new Map();
 const key=(x,z)=>Math.floor(x/32)*4096+Math.floor(z/32);
 function cut(x,z){
  const list=grid.get(key(x,z));if(!list)return 0;
  let depth=0;
  for(const c of list){
   const u=1-((x-c.x)**2+(z-c.z)**2)/c.r2;
   if(u>0)depth=Math.max(depth,u*u*c.depth);
  }
  return depth;
 }
 land.heightAt=(x,z)=>base(x,z)-(grid.size?cut(x,z):0);
 land.visualHeightAt=(x,z)=>visual(x,z)-(grid.size?cut(x,z):0);
 land.crater=(x,y,z,radius,power)=>{
  if(x> -7500||!land.newYork?.(x,z)&&!p.sound.land.has(Math.floor(x/5000)*100+Math.floor(z/5000)))
   return prior?.(x,y,z,radius,power);
  if(radius<2||power<45||Math.abs(y-base(x,z))>radius+1)return;
  const r=Math.max(5,Math.min(16,radius*1.5)),depth=Math.min(3.5,power*.014,r*.32);
  if(cut(x,z)>=depth)return;
  const pit={x,z,r2:r*r,depth};
  for(let i=Math.floor((x-r)/32);i<=Math.floor((x+r)/32);i++)
   for(let j=Math.floor((z-r)/32);j<=Math.floor((z+r)/32);j++){
    const k=i*4096+j;
    if(!grid.has(k))grid.set(k,[]);
    grid.get(k).push(pit);
   }
  return {x0:x-r,x1:x+r,z0:z-r,z1:z+r};
 };
}
