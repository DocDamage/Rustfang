// Local metres. Anchors on smaller stacks are inside the measured coastline.
const shores=[
 ['Ioto','ioto',2710,1280],['Kita Ioto','kitaioto',-30,260],['Minami Ioto','minamiioto',40,-50],
 ['Nishinoshima','nishino',-20,60],['Torishima','tori',30,20],['Mukojima','muko',-1710,-1695],
 ['Nakodojima','muko',2835,4125],['Yomejima','yome',-30,-290],['Udone','udone',70,90],
 ['Onbase','onbase',100,-90],['Sanbon','sanbon',0,-190],['Inamba','inamba',0,-20],
 ['Sumisu','sumisu',0,50],['Bayonnaise Rocks','bayonnaise',-120,80],['Sofugan','sofu',-10,-10],
 ['Zenisu','zenisu',-40,30],['Minamitorishima','minamitori',70,110],['Okinotorishima','okinotori',-430,110],
 ['Hachijo Kojima','hachijo',-8360,-1650],['Anijima','chichi',1150,-2900],['Ototōjima','chichi',-1100,-8970],
];
export const offshore=shores.map(([name,region,x,z])=>['Tokyo • '+name,x,z,region,'shore']);

export function shoreStarts(p,a){
  const land=p.colliders.land,sites=[],candidates=[];
  for(let i=-165;i<=165;i+=3)for(let j=-165;j<=165;j+=3){
    const x=a.x+i,z=a.z+j;
    if(land.cover(x,z)===2)continue;
    const y=land.heightAt(x,z);
    const slope=Math.hypot(land.heightAt(x+2,z)-y,land.heightAt(x,z+2)-y);
    candidates.push({x,y,z,score:Math.hypot(i,j)+slope*65});
  }
  candidates.sort((a,b)=>a.score-b.score);
  for(const gap of [24,12,6]){
    for(const s of candidates){
      if(sites.some(q=>Math.hypot(q.x-s.x,q.z-s.z)<gap))continue;
      if(!clear(p,s))continue;
      sites.push(s);
      if(sites.length===6)break;
    }
    if(sites.length===6)break;
  }
  if(sites.length<6)throw Error('No clear offshore start at '+a.name);
  const {x,y,z}=sites[0];
  p.spawn={x,y,z,yaw:Math.atan2(sites[1].x-x,sites[1].z-z)};
  p.plan.starts=sites.map((s,i)=>[s.x,s.z,i?Math.atan2(x-s.x,z-s.z):p.spawn.yaw]);
  p.plan.startDistricts=[p.plan.starts];
  p.homes=sites.slice(1,4).map(s=>({...s,yaw:p.spawn.yaw,spar:''}));
  p.colliders.land.startAt=(x,z)=>sites.find(s=>s.x===x&&s.z===z)?.y;
  return p;
}
import {queryArea,covers} from '../../physics/colliders.js';
function clear(p,{x,z,y}){
  const list=[];
  queryArea(p.colliders,x-2,z-2,x+2,z+2,list);
  return !list.some(s=>s.maxY>y+.3&&s.minY<y+3&&covers(s,x,z,1.5));
}
