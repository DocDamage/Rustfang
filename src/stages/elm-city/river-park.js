// Quinnipiac River Park. Connecticut 2023 orthophoto tile 6-3, crop at (1040,480), 0.5 m/px.
// The waterfront has two straight bulkheads, a jog between them and riprap beyond each return.
import { addBlock } from '../../physics/colliders.js';

const locate=([u,v])=>[1920+u*.5,-60+v*.5];
const walks=[
  [[437,199],[433,211],[434,222],[440,240],[441,246],[428,270],[422,280],[411,289],
    [406,292],[400,291],[377,270]],
  [[405,292],[412,305],[414,312],[415,325]],
  [[327,497],[319,504],[281,526],[275,527],[267,524],[236,506]],
  [[275,527],[280,542],[285,552],[292,553],[301,545]],
  [[289,553],[269,575],[249,603],[237,625],[226,650],[219,662],[205,670],[183,662],[165,655]],
  [[205,670],[209,685],[220,659]],[[209,686],[190,729],[168,774],[148,824],[127,874],[108,924]],
].map(line=>line.map(locate));
const bank=[[436,197],[459,208],[426,276],[437,280],[312,549],[301,545]].map(locate);
// Exclude the stone apron and shoreline from the grass finish, even where the OSM way includes both.
const lawn=[[481,0],[523,0],[496,55],[465,114],[439,165],[435,196],[456,208],[423,276],
  [435,281],[310,547],[301,544],[275,581],[252,631],[216,703],[178,782],[137,872],[108,947],
  [81,959],[12,959],[57,889],[91,812],[155,634],[188,551],[226,482],[309,351],[376,242]].map(locate);

function segment([u,v],[r,s],width){
  const dx=r-u,dz=s-v,length=Math.hypot(dx,dz);
  return {x:(u+r)/2,z:(v+s)/2,yaw:Math.atan2(dx,dz),length,width};
}

export function mapRiverPark(plan){
  const bounds=plan.geo.osm.features.find(f=>f.id===43437070&&f.type==='way')?.geometry;
  if(!bounds)return;
  // Ground samples 4–5 m behind the coping avoid the steep roll-off of the 4 m terrain grid.
  const spans=[],fixtures=[];
  const {colliders}=plan,land=colliders.land;
  const main=segment(bank[3],bank[4],4.4);
  const height=land.heightAt(main.x-4,main.z-2)+.18;
  for(let i=1;i<bank.length;i++){
    const span=segment(bank[i-1],bank[i],i===2?3.8:i===4?4.4:0);
    const {x,z,yaw,length,width}=span,cos=Math.cos(yaw),sin=Math.sin(yaw);
    const at=(u,v=0)=>({x:x+cos*u+sin*v,z:z-sin*u+cos*v,yaw});
    spans.push(span);
    const solid=(point,hx,hz,y1)=>addBlock(colliders,{...point,hx,hz,y0:-.5,y1,group:43437070});
    solid(at(-.19),.2,length/2,height+1.24);
    if(!width)continue;
    solid(at(-width/2),width/2,length/2,height);
    // Positions follow the marks and shadows on the aerial. Heights and spacing are photograph estimates.
    if(i===4){
      for(const [kind,offset,stations] of [
        ['lamp',-1.54,[8,28,48,68,88,108,128,146]],
        ['bench',-4.1,[42,63,82,103,124]],
      ]){
        for(const station of stations){
          const p=at(offset,station-length/2);
          fixtures.push({...p,kind});
          if(kind==='lamp')solid(p,.105,.105,height+3.68);
          else solid(p,.27,.92,height+.87);
        }
      }
    }
  }
  plan.riverPark={x:main.x,z:main.z,height,bounds,lawn,walks,spans,fixtures};
}
