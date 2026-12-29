// Free-roam hospitality. The state belongs to the match, never to a streamed mesh.
import {drivers,recall,remember} from '../../core/storage.js';
import {ACT,createCommand} from '../../core/input/actions.js';
import {TURBO} from '../../config/turbo.js';
import {stories} from '../../render/world/club-stories.js';
import {H} from '../crossroads/ny-rooms.js';
import {programs} from './program.js';
import {actAt} from '../../config/musicians.js';

const int=(v,fallback=0)=>Number.isSafeInteger(v)&&v>=0?v:fallback;
export function houseRooms(place){
 return place.clubs??place.night?.rooms.filter(r=>!r.shop)??[];
}
export function closed(p,r){
 const damage=r.camera?p.night.sites.get(r.id).host?.ruin:r.ruin;
 return !!(damage&&(damage.down||damage.health<damage.strength||damage.detailCuts?.length));
}
export function point(r,u,v,y=0){
 const c=Math.cos(r.angle),s=Math.sin(r.angle);
 return [r.x+u*c+v*s,r.y+y,r.z+v*c-u*s];
}
function locate(p,rooms,body){
 for(const room of rooms){
  const x=body.x-room.x,z=body.z-room.z;
  if(Math.abs(x)>32||Math.abs(z)>32)continue;
  const {W,D,title}=room.club,c=Math.cos(room.angle),s=Math.sin(room.angle);
  const u=x*c-z*s,v=x*s+z*c,level=Math.round((body.y-room.y)/H);
  const floor=room.layout.floors?.[level]??(!level?room.layout:null);
  if(!floor||Math.abs(v)>D-.15||Math.abs(u)>W||Math.abs(body.y-room.y-level*H)>2.4||closed(p,room))continue;
  return {room,level,floor,u,v,script:programs.get(title),story:stories.get(title)};
 }
}

function nearest(a){
 const {u,v,room,level,floor:f,script}=a,D=room.club.D;
 let best=null;
 function offer(type,dist,max,label,index=0){
  if(dist<=max&&(!best||dist<best.dist))best={type,dist,label,index};
 }
 const bars=f.bars??[[f.bar[0],f.bar[1],f.bar[3]]];
 for(const [i,[x,z,d]]of bars.entries()){
  const dx=Math.max(0,Math.abs(u-x)-(f.island?5:.77)),dz=Math.max(0,Math.abs(v-z)-d/2);
  offer('bar',Math.hypot(dx,dz),3.55,'Talk to '+script.host,i);
 }
 if(!f.patio)for(let i=0;i<2;i++){
  const dist=Math.hypot(u+(i?5.43:4.19),v-D+(i?3.39:3.76));
  offer('guest',dist,3.19,'Talk to '+script.guests[i],i);
 }
 for(const [i,[x,z,w,d]] of f.stages.entries()){
  const gap=Math.hypot(Math.max(0,Math.abs(x-u)-w*.5),Math.max(0,Math.abs(z-v)-d*.5));
  offer('stage',gap+.15,3.6,'Choose a show',i);
 }
 // Leave the tour checkpoint to the Vegas activity system.
 if(room.camera&&!level&&Math.abs(u)<3&&v>D-5.4)return null;
 return best;
}
function readMemory(key){
 const saved=recall(key)??{};
 const guest=r=>({visits:int(r?.visits),choice:r?.choice===1?1:0,last:r?.last});
 return {orders:int(saved.orders),usual:Math.min(3,int(saved.usual)),heard:saved.heard===true,
  guests:[guest(saved.guests?.[0]),guest(saved.guests?.[1])],
  shows:int(saved.shows),best:Math.min(4,int(saved.best)),bill:Math.min(2,int(saved.bill))};
}
const money=n=>n?'$'+n:'Free';
export function createClubSession(p){
 const rooms=houseRooms(p);
 if(!rooms.length)return null;
 const blank=createCommand();
 let a=null,key='',wallet='',mem,person,seen,arrived,credit=0;
 const s={rooms,here:null,target:null,panel:null,show:null,order:null,served:null,selected:0,
  get cash(){return p.life?.cash??credit;},get memory(){return mem;},tick};
 function pay(delta){
  if(p.life){p.life.cash+=delta;p.life.save();}
  else {credit+=delta;remember(wallet,credit);}
 }
 function save(){remember(key,mem);}
 function close(){
  s.panel=s.show=s.order=null;s.selected=0;
 }
 function leave(){
  close();a=s.here=s.target=s.served=null;mem=null;
 }
 function page(name,text,choices=[],tag='Conversation',cue=null,actor=0){
  s.panel={name,text,choices,tag,voice:cue?{actor,cue}:null};s.selected=0;
 }
 const option=(label,run,price)=>({label,run,price});
 const bye=option('Leave',close);
 function list(){
  return [[a.story.drink,12,a.script.recipe,36],['Ginger Fizz',7,'Ginger beer and fresh lime',22],
   ['Cherry Cola',4,'Cherry syrup and cola',14],['Ice water',0,'Cold water with lemon',5]];
 }
 function request(i){
  const [name,cost,recipe,boost]=list()[i];
  if(s.cash<cost){
   page(a.script.host,'That’s '+money(cost)+'. Water’s on me, or catch a show and earn a tab credit.',
    [option('Back to drinks',menu),bye],'Short on cash','short');return;
  }
  s.order={i,name,cost,boost,recipe,time:0,bar:s.target.index};
  page(a.script.host,recipe+'. Give me a second.',[],'Mixing • '+name,'mix');
 }
 function menu(){
  page(a.script.host,'What are you having? Everything here is zero proof.',
   [...list().map(([name,cost],i)=>option(name,()=>request(i),money(cost))),option('Back',bar)],'Drinks','menu');
 }
 function serve(f){
  const {i,name,cost,bar:counterIndex,boost}=s.order;
  s.order=null;
  if(s.cash<cost)return request(i);
  pay(-cost);mem.orders++;mem.usual=i;save();
  s.served={bar:counterIndex,level:a.level,i,time:0};
  const before=f.turbo.value;
  f.turbo.value=Math.min(TURBO.max,before+boost);
  const gain=Math.round(f.turbo.value-before);
  page(a.script.host,name+' for you. '+(cost?'That’s '+money(cost)+'.':'No charge.')+
   (gain?'  +'+gain+' turbo.':'  Your turbo is full.'),[option('Stay and talk',bar),bye],'Served','served');
 }
 function history(){
  mem.heard=true;save();
  page(a.script.host,a.script.lore,[option('Who else was there?',()=>{
   page(a.script.host,a.script.guests[0]+' knows the other half of it. Look by the front door.',
    [option('Back to the bar',bar),bye],'Local tip','tip');
  }),...(a.floor.stages.length?[option('Show me the playbills',bills)]:[]),bye],'House history','story');
 }
 function bar(){
  const usual=mem.orders?list()[mem.usual]:null;
  const choices=[option('Order a drink',menu),option('Tell me about this place',history)];
  if(usual)choices.splice(1,0,option('The usual',()=>request(mem.usual),money(usual[1])));
  if(a.floor.stages.length)choices.push(option('Request a show',bills));
  choices.push(bye);
  page(a.script.host,usual?'Good to see you, '+person+'. Another '+usual[0]+'?':
   'Welcome to '+a.story.title+'. Try the '+a.story.drink+' or ask me about the old days.',
     choices,'Bartender',usual?'back':'hello');
 }
 function guest(){
  const j=s.target.index,r=mem.guests[j],who=a.script.guests[j],past=r.visits;
  const prior=r.choice===1?'You picked the late set.':'You went for the old stories.';
  const encore=mem.shows&&r.choice===1?' I saw you at '+a.story.shows[mem.bill]+'. '+(mem.best===4?
   'Four for four!':'Your best is '+mem.best+'/4.') : '';
  const last=Number.isInteger(r.last)?list()[r.last]?.[0]:null;
  const first=j?'I saved the ticket from '+a.story.shows[1]+'. Do you stay for the late set?':
   mem.heard?a.script.reply:'I’m '+who+'. I was here for '+a.story.shows[0]+'. What brings you in?';
  const greeting=past&&!seen[j]?'Welcome back, '+person+'. '+prior+(last?' Still drinking '+last+'?':'')+encore:
   past?'Hey, '+person+'. '+prior:first;
  function answer(choice){
   if(!seen[j])r.visits++;
   seen[j]=true;r.choice=choice;
   if(mem.orders)r.last=mem.usual;
   save();
   const response=choice&&mem.best===4?'You already hit every cue. Ask for '+
     a.story.shows[2]+' next. That’s the fast one.':
    choice?'Listen for the cue in '+a.story.shows[2]+'. Cheer on the last beat of each phrase.':
    j?a.script.aside:a.script.reply;
   page(who,response,[...(a.floor.stages.length?[option('Pick a show',bills)]:[]),bye],
    r.visits>1?'Old friends':'Introduced • '+person,choice?(mem.best===4?'best':'late'):'story',j+1);
  }
  page(who,greeting,[option('Tell me an old story',()=>answer(0)),option('I’m here for the late set',
    ()=>answer(1)),bye],
   past?'Regular • '+past+' prior '+(past===1?'visit':'visits'):'House regular',past?(encore&&
     mem.best===4?'best':'back'):(!j&&mem.heard?'story':'hello'),j+1);
 }
 function bills(){
  page(a.story.title,'Pick a playbill. Cheer near the end of each phrase for a house credit.',
   [...a.story.shows.map((name,i)=>option(name,()=>start(i),String(a.story.year+[0,8,19][i]))),bye],'On stage');
 }
 function start(i){
  const {steps,bpm}=a.script;
  const order=[[0,1,2,3],[2,0,3,1],[1,3,0,2]][i],act=actAt(a.story.seed,i);
  s.show={stage:s.target.type==="stage"?s.target.index:0,i,act:act.id,name:a.story.shows[i],
   level:a.level,bpm:bpm+[-6,0,8][i],steps:order.map(k=>steps[k]),
   beat:0,hits:0,last:-1,flash:0,good:false};
  page(a.story.title,s.show.name+' with '+act.name,[],'Live');
 }
 function play(dt,pressed){
  const q=s.show;
  q.beat+=dt*q.bpm/60;q.flash=Math.max(0,q.flash-dt);
  const n=Math.floor(q.beat/8);
  if(pressed&ACT.horn&&n<4&&n!==q.last){
   q.good=q.beat%8>=6.25;q.last=n;q.flash=.61;
   if(q.good)q.hits++;
  }
  if(q.beat<32)return;
  s.show=null;
  const reward=q.hits*3+(q.hits===4?3:0);
  if(reward)pay(reward);
  mem.shows++;mem.bill=q.i;mem.best=Math.max(q.hits,mem.best);save();
  page(a.story.title,q.name+'  ·  '+q.hits+'/4 cheers. '+(reward?'House credit +$'+reward+'. ':'')+
    'Personal best '+mem.best+'/4.',[option('Another set',bills),bye],'Curtain call');
  s.panel.applause=q.hits;
 }
 function tick(f,cmd,dt,enabled){
  if(!enabled||!f?.alive||!cmd||f.tie?.kind){
   leave();arrived=f?.placement;return cmd;
  }
  if(a&&f.placement!==arrived)leave();
  const near=locate(p,rooms,f.body);
  if(!near){if(a)leave();return cmd;}
  if(!a||a.room!==near.room){
   leave();arrived=f.placement;seen=[false,false];
   const user=drivers()?.active();
   person=user?.name||'friend';wallet='rustfang.tab.v1.'+(user?.id??'original');
   key=wallet+'.'+near.story.seed;
   credit=int(recall(wallet),45);mem=readMemory(key);
  }else if(near.level!==a.level)close();
  a=s.here=near;
  if(s.served&&(s.served.time+=dt)>16)s.served=null;
  if(!s.panel)s.target=nearest(a);
  if(!s.target)return cmd;
  const hit=cmd.pressed;
  if(!s.panel){
   if(!(hit&ACT.horn))return cmd;
   ({bar,guest,stage:bills})[s.target.type]();
  }else if(hit&ACT.jump)close();
  else if(s.order){
   s.order.time+=dt;
   if(s.order.time>=2.7)serve(f);
  }else if(s.show)play(dt,hit);
  else if(hit&ACT.taunt)s.selected=(s.selected+1)%s.panel.choices.length;
  else if(hit&ACT.horn)s.panel.choices[s.selected]?.run();
  blank.aimYaw=cmd.aimYaw;blank.aimPitch=cmd.aimPitch;
  return blank;
 }
 return s;
}
