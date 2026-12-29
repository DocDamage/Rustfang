import {drivers,recall,remember} from '../../core/storage.js';
import {ACT,createCommand} from '../../core/input/actions.js';
import {cabinetNames,gameRound,titles} from './games.js';
import {billFor,playbill} from './playbill.js';

export function locate(rooms,body){
 for(const a of rooms){
  const dx=body.x-a.x,dz=body.z-a.z;
  if(a.ruin?.down||Math.abs(dx)>160||Math.abs(dz)>160||Math.abs(body.y-a.y)>12)continue;
  const {W,D,c,s}=a.destination,u=dx*c-dz*s,v=dx*s+dz*c;
  if(Math.abs(u)>W+.3||Math.abs(v)>D+.3)continue;
  const bill=playbill.get(a.destination.title);
  let best,range=5.9;
  if(a.cabinets&&body.y-a.y<4.5){
   for(const slot of a.cabinets){
    const d=Math.hypot(u-slot.u,v-slot.v);
    if(d>=range||Math.abs(v-slot.v)>2.6)continue;
    range=d;best={...slot,type:'slots',label:cabinetNames[slot.i]+' slots',side:Math.sign(u-slot.u)||1};
   }
   for(const table of a.tables){
    const d=Math.hypot(Math.max(0,Math.abs(u-table.u)-3),Math.max(0,Math.abs(v-table.v)-1.5));
    if(d>=range)continue;
    range=d;best={...table,type:'table',label:'Join table • '+titles[table.first]};
   }
  }
  const gap=Math.hypot(Math.max(0,Math.abs(u)-a.concertRig.w*.5),v-a.concertRig.z);
  if(!best&&(!a.cabinets||gap<24))best={type:'concert',label:'Watch '+bill.artist};
  return {a,bill,target:best,distance:gap};
 }
}
const safe=(x,n)=>Number.isSafeInteger(x)&&x>=0?x:n;
export function createRiverSession(place){
 if(!place.riverVenues)return null;
 const rooms=place.riverVenues.map(b=>b.a).filter(a=>a.concertRig);
 const neutral=createCommand();
 const visits=new Map();
 let savedKey='',arrival,anchor;
 const s={rooms,room:null,target:null,bill:null,menu:null,selected:0,game:null,show:null,wallet:null,tick,close};
 function read(){
  const key='rustfang.river.chips.v1.'+(drivers()?.active()?.id??'original');
  if(key===savedKey)return;
  savedKey=key;
  const state=recall(key);
  s.wallet={chips:safe(state?.chips,200),rounds:safe(state?.rounds,0),
   best:Array.from({length:14},(_,i)=>Math.min(4,safe(state?.best?.[i],0)))};
 }
 function save(){remember(savedKey,s.wallet);}
 function close(){
  s.game?.finish();s.game=s.show=s.menu=null;s.selected=0;
 }
 function concert(){
  s.menu='concert';s.selected=0;
  s.show={...s.bill,seconds:0,beat:0,hits:0,last:-1,flash:0,view:0,done:false};
 }
 function play(dt,hit){
  const q=s.show;
  q.seconds+=dt;
  if(hit&ACT.taunt)q.view=(q.view+1)%3;
  q.beat=q.seconds*q.bpm/60%32;q.flash=Math.max(0,q.flash-dt);
  if(q.done){if(hit&ACT.horn)concert();return;}
  const i=Math.floor(q.beat/8);
  if(hit&ACT.horn&&i<4&&q.last!==i){
   q.last=i;q.flash=.58;q.good=q.beat%8>=6.25;
   if(q.good)q.hits++;
  }
  if(q.seconds*q.bpm/60<32)return;
  q.done=true;
  s.wallet.best[q.index]=Math.max(s.wallet.best[q.index],q.hits);save();
 }
 function open(body){
  anchor=[body.x,body.z];s.selected=0;
  if(s.target.type==='concert')return concert();
  if(s.target.type==='table'){s.menu='table';s.selected=s.target.first;return;}
  s.menu='game';s.game=gameRound('slots',s.wallet,save);
 }
 function control(dt,hit){
  if(hit&ACT.jump){
   if(s.game&&s.target.type==='table'){
    s.game.finish();s.selected=titles.indexOf(s.game.type);s.game=null;s.menu='table';
   }else close();
   return;
  }
  if(s.show){play(dt,hit);return;}
  const g=s.game;
  g?.tick(dt);
  const count=g?g.choices().length:titles.length;
  if(!count){s.selected=0;return;}
  if(hit&ACT.taunt)s.selected=(s.selected+1)%count;
  if(!(hit&ACT.horn))return;
  if(!g){
   s.game=gameRound(titles[s.selected],s.wallet,save);s.menu='game';s.selected=0;
  }else{
   const phase=g.phase;g.act(s.selected);
   if(g.phase!==phase||s.selected>=g.choices().length)s.selected=0;
   else if(phase==='hand'&&g.type===titles[2])s.selected++;
  }
 }
 function tick(f,cmd,dt,enabled){
  const active=enabled&&f?.alive&&cmd&&!f.tie?.kind;
  const near=active&&locate(rooms,f.body);
  if(!near||arrival!==f.placement||s.room!==near.a){
   close();s.room=s.bill=s.target=null;arrival=f?.placement;
   if(!near)return cmd;
   read();s.room=near.a;
   const title=near.a.destination.title,visit=visits.get(title)??0;
   s.bill=billFor(title,visit);visits.set(title,visit+1);
  }
  s.distance=near.distance;
  if(near.target?.type==='concert')near.target.label='Watch '+s.bill.artist;
  if(s.menu&&Math.hypot(f.body.x-anchor[0],f.body.z-anchor[1])>4)close();
  if(!s.menu){
   s.target=near.target;
   if(!s.target||!(cmd.pressed&ACT.horn))return cmd;
   f.body.vx=f.body.vz=0;
   open(f.body);
  }else control(dt,cmd.pressed);
  neutral.aimYaw=cmd.aimYaw;neutral.aimPitch=cmd.aimPitch;
  return neutral;
 }
 return s;
}
