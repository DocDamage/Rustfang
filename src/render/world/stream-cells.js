// Streaming is a broad phase. The renderer still checks exact rectangle
// distances, including the union of both cameras in split-screen play.
export function terrainCells(areas,span=800){
 const cells=new Map();
 function visit(x,z,right,back,add){
  for(let i=Math.floor(x/span);i<=Math.floor(right/span);i++)
   for(let j=Math.floor(z/span);j<=Math.floor(back/span);j++)add(i+','+j);
 }
 for(const a of areas)visit(a.x,a.z,a.x+a.w,a.z+a.l,key=>{
  if(!cells.has(key))cells.set(key,[]);
  cells.get(key).push(a);
 });
 const visible=new Set();
 function add(key){
  const items=cells.get(key);
  if(items)for(const a of items)visible.add(a);
 }
 return (eye,second,reach)=>{
  if(areas.length<48)return areas;
  visible.clear();
  visit(eye.x-reach,eye.z-reach,eye.x+reach,eye.z+reach,add);
  if(second)visit(second.x-reach,second.z-reach,second.x+reach,second.z+reach,add);
  return visible;
 };
}
