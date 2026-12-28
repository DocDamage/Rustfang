// Use one continuous grade for the render mesh and vehicle tyres at a bridge approach.
export function abutments(land,sections,query){
 const ground=land.heightAt;
 for(const s of sections)s.difference=s.h-ground(s.x,s.z);
 const cache=new Map();
 function bank(i,j){
  const key=i*65536+j;
  if(cache.has(key))return cache.get(key);
  const x=i*2,z=j*2,parts=query(x,z);
  if(!parts)return 0;
  const h=ground(x,z);
  let fill=h,ceiling=Infinity;
  for(const s of parts){
   const dx=x-s.x,dz=z-s.z;
   const along=dx*s.u+dz*s.v,across=Math.abs(dx*s.v-dz*s.u);
   const d=Math.hypot(Math.max(0,across-s.width-3),Math.max(0,Math.abs(along)-s.len*.5-3));
   if(d>=17)continue;
   const y=s.h+Math.max(-.5,Math.min(.5,along/s.len))*(s.b[2]-s.a[2]);
   if(s.difference>3.25){
    if(!s.approach)ceiling=Math.min(ceiling,y-3.35+d*.22);
   }else fill=Math.max(fill,Math.min(y-.07,h+3.4)-d*.215);
  }
  const rise=Math.max(0,Math.min(ceiling,fill)-h);
  cache.set(key,rise);return rise;
 }
 for(const type of ['heightAt','visualHeightAt']){
  const base=land[type];
  land[type]=(x,z)=>{
   const h=base(x,z);
   if(!query(x,z))return h;
   const i=Math.floor(x/2),j=Math.floor(z/2),a=x/2-i,b=z/2-j;
   return h+(1-a)*((1-b)*bank(i,j)+b*bank(i,j+1))+a*((1-b)*bank(i+1,j)+b*bank(i+1,j+1));
  };
 }
}
