import {local} from './grounds.js';
import {ACT} from '../../core/input/actions.js';
import {recall,remember} from '../../core/storage.js';

// Booth offsets are stored in the park frame so the stitched NYC map uses the same windows.
export function boxOffice(plan){
 const gates=plan.sports.filter(a=>a.windows);
 const price=10,key='rustfang.grandstand.v1';
 const saved=recall(key),tickets=new Set(Array.isArray(saved?.tickets)?saved.tickets:[]);
 let balance=Number.isFinite(saved?.balance)?saved.balance:40;
 const desk={price,near:null,confirm:false,message:'',visit,buy,has:a=>tickets.has(a.title),
  get balance(){return plan.life?.cash??balance;}};
 function visit(player,roam){
  const body=player?.body;
  let next=null;
  if(roam&&body&&player.alive&&!player.passenger&&!player.riding)for(const a of gates){
   if(Math.abs(a.x-body.x)>140||Math.abs(a.z-body.z)>140)continue;
   const [u,v]=local(a,body.x,body.z);
   const x=a.side?-a.side*v:u,z=a.side?a.side*u:v;
   for(const w of a.windows){
    const depth=z-w.z;
    if(!w.host.ruin?.down&&Math.abs(x-w.x)<3.65&&depth>1.24&&depth<6.25&&Math.abs(body.y-w.y)<4)next=w;
   }
   if(next){desk.site=a;break;}
  }
  if(next!==desk.near){desk.confirm=false;desk.message='';desk.near=next;}
  return next?desk.site:null;
 }
 function buy(cmd){
  if(!desk.near||desk.near.entry||desk.has(desk.site))return false;
  if(cmd.pressed&ACT.jump){desk.confirm=false;desk.message='';return true;}
  if(!(cmd.pressed&ACT.horn))return false;
  if(desk.balance<price){desk.message='Insufficient funds • Playing on the field is free';return true;}
  if(!desk.confirm){desk.confirm=true;return true;}
  if(plan.life){plan.life.cash-=price;plan.life.save();}
  else balance-=price;
  tickets.add(desk.site.title);
  remember(key,{balance,tickets:[...tickets]});
  desk.confirm=false;desk.message='Pass issued';
  return true;
 }
 return desk;
}
