// Optional roadside interactions outside competitive rounds. The economy is fictional.
import { ACT } from '../../core/input/actions.js';
import { drivers, recall, remember } from '../../core/storage.js';
import { TURBO } from '../../config/turbo.js';
import { openGround } from '../world/plan.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const activities=['delivery','food','repair','home','night'];
function curb(p,x,z){
  const roads=p.vegas.streets.get(x,z);
  let best=95,result;
  for(const r of roads){
    if(r.walk||r.kind.startsWith('motorway'))continue;
    for(let i=1;i<r.path.length;i++){
      const [a,b]=r.path[i-1],u=r.path[i][0]-a,v=r.path[i][1]-b;
      const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
      const X=a+u*t,Z=b+v*t,d=Math.hypot(X-x,Z-z);
      if(d<best&&openGround(p,X,Z,2)){best=d;result={x:X,z:Z,street:r.name};}
    }
  }
  return result;
}
export function neighborhood(p){
  const key='rustfang.vegas.v1.'+(drivers()?.active()?.id??'original');
  const saved=recall(key)??{};
  const districts=p.districts.map(d=>({...d,name:d.name.slice(8),type:'delivery'}));
  const stops=[...districts];
  for(const [id,x,z,kind,name] of p.vegas.points){
    if(!name||!['restaurant','cafe','fast_food','car_repair'].includes(kind))continue;
    const place=curb(p,x,z);
    if(place)stops.push({...place,name,id,type:kind==='car_repair'?'repair':'food'});
  }
  const nightStart=p.name==='Vegas • Red Light District';
  const visited=new Set();
  const tour=p.night.rooms.map(room=>{
    const [x,z]=room.at(0,room.club.D-3.5);
    return {x,z,name:room.club.title,room,type:'night'};
  });
  const diner=tour.find(t=>t.room.club.style==='diner');
  if(diner)stops.push({...diner,type:'food'});
  const open=t=>!t.room||!p.night.sites.get(t.room.id).host?.ruin?.down;
  const home=districts.find(d=>d.name==='Paradise Palms');
  home.type='home';
  const nonnegative=(n,fallback)=>Number.isSafeInteger(n)&&n>=0?n:fallback;
  const life={
    stops,districts,home,cash:nonnegative(saved.cash,45),done:nonnegative(saved.done,0),
    minutes:nonnegative(saved.minutes,(nightStart?22:18)*60+15)%1440,job:districts.find(d=>d.name===saved.job),
    visited,mode:nightStart?activities.indexOf('night'):0,notice:'',ttl:0,timer:0,
    save(){remember(key,{cash:life.cash,done:life.done,minutes:Math.floor(life.minutes),job:life.job?.name});},
    tick(w,cmd,dt){
      p.fleet.tick(w,dt);
      const f=w.hero,body=f.body;
      life.minutes=(life.minutes+dt)%1440;
      life.ttl-=dt;life.timer-=dt;
      if(life.timer>0&&!(cmd.pressed&(ACT.taunt|ACT.horn)))return;
      life.timer=.2;
      if(cmd.pressed&ACT.taunt)life.mode=(life.mode+1)%activities.length;
      const type=activities[life.mode];
      const nearest=list=>list.reduce((a,b)=>!a||distance(b,body)<distance(a,body)?b:a,null);
      life.district=nearest(districts);
      if(type==='night'){
        const next=nearest(tour.filter(t=>!visited.has(t.name)&&open(t)));
        life.target=next??life.district;
        life.arrived=false;
        const score=visited.size+'/'+tour.length;
        if(!next){
          life.action=visited.size===tour.length?'Night tour complete · '+score:'No venues left open · '+score;
          return;
        }
        const [u,v]=next.room.camera.local(body.x,body.z);
        life.arrived=Math.abs(u)<3&&v>.25&&v<7&&Math.abs(body.y-next.room.y)<5;
        life.action=(life.arrived?'Check in':'Night tour')+' · '+score;
        if(life.arrived&&f.alive&&(cmd.pressed&ACT.horn)){
          visited.add(next.name);life.ttl=1.6;life.timer=0;
          life.notice=next.name+' · '+visited.size+'/'+tour.length;
        }
        return;
      }
      const target=life.target=type==='delivery'&&life.job?life.job:nearest(stops.filter(s=>s.type===type&&open(s)));
      if(!target)return;
      const drop=target===life.job;
      const cost=drop?0:type==='food'?9:type==='repair'?25:0;
      life.action=drop?'Deliver parcel':type==='home'?'Rest 8 hours':type==='food'?'Eat · $9':
        type==='repair'?'Repair · $25':'Take courier job';
      const near=distance(target,body)<18&&Math.abs(body.y-p.colliders.land.heightAt(target.x,target.z))<5;
      life.arrived=near;
      if(!near||!f.alive||!(cmd.pressed&ACT.horn))return;
      life.ttl=3;
      if(life.cash<cost){life.notice='Short on cash · Take a courier job';return;}
      life.cash-=cost;
      if(drop){
        life.cash+=60;life.done++;life.job=null;life.notice='Parcel delivered · +$60';
      }else if(type==='delivery'){
        const next=districts.filter(d=>d!==target&&d!==home).sort((a,b)=>distance(a,target)-distance(b,target));
        life.job=next[life.done%next.length];
        life.notice='On board · '+life.job.name;
      }else if(type==='home'){
        life.minutes=(life.minutes+480)%1440;life.notice='Rested in Paradise Palms';
        f.armor=f.def.armor;f.turbo.value=TURBO.max;
      }else if(type==='food'){
        f.turbo.value=TURBO.max;life.notice='Turbo refilled';
      }else{
        f.armor=f.def.armor;life.notice='Back to full armor';
      }
      life.save();
    },
  };
  return life;
}
