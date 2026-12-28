// The driver taking on a park challenge, and the one guarding the goal. Both are drawn between ticks, at render time.
import {buildDriver} from '../../drivers/rig.js';
import {prepareSculpt,sculptOf} from '../../drivers/sculpts.js';
import {ACTS} from '../../stages/sports/acts.js';
import {at as groundAt} from '../../stages/sports/grounds.js';
import {createActor} from '../../sports/animate.js';
import {clipOf,hitOf} from '../../sports/book.js';
import {AT,BASE,sampleClip,SIZE} from '../../sports/pose.js';
import {clamp01,damp,smooth,wrapAngle} from '../../core/maths.js';

const {PI,sin,cos,hypot}=Math,STEP=1/60,pose=new Float32Array(SIZE),tracks=new WeakMap();
/** How far a clip has carried a driver by `t`: [ahead, left] in metres, without steps between frames. */
function travel(clip,t){
 let track=tracks.get(clip);
 if(!track){
  track=[[0,0]];
  for(let time=0;time<clip.length;time+=STEP){
   sampleClip(clip,time+STEP/2,pose);
   const [ahead,left]=track.at(-1),dt=Math.min(STEP,clip.length-time);
   track.push([ahead+pose[AT.go]*dt,left+pose[AT.slip]*dt]);
  }
  tracks.set(clip,track);
 }
 const laps=clip.loop?Math.floor(t/clip.length):0,end=track.at(-1);
 const x=Math.max(0,Math.min(track.length-1.001,(t-laps*clip.length)/STEP)),i=Math.floor(x),k=x-i;
 return [0,1].map(j=>laps*end[j]+track[i][j]*(1-k)+track[i+1][j]*k);
}

// Places are (u, v) on the ground of the challenge. `turn` is 0 facing the target and grows to the left.
function puppet(root){
 const f={body:{vx:0,vz:0,grounded:true},athlete:{sport:'',stance:'stand',move:'',at:0,rate:1,place:'',
  lefty:false,bat:false,mitt:false,racquet:'',alone:false,shared:true,free:false}};
 const p={f,rig:null,u:0,v:0,vu:0,vv:0,turn:0,fresh:true,held:false};
 let name='',sculpt=null;
 const clear=()=>{
  if(!p.rig)return;
  p.rig.actor.dispose();root.remove(p.rig.root);
  p.rig.root.traverse(o=>o.geometry?.dispose());p.rig.skeleton?.dispose();p.rig=null;
 };
 p.wear=(id,alt=false)=>{
  const key=id+(alt?'-alt':'');
  // The detailed body can arrive later than the driver, or be let go of elsewhere.
  if(p.rig&&key===name&&sculptOf(p.rig.d)===sculpt)return;
  prepareSculpt(id,alt);clear();
  if(key!==name)p.fresh=true;
  name=key;p.id=id;p.alt=alt;
  p.rig=buildDriver(id,alt);p.rig.actor=createActor(p.rig,root);root.add(p.rig.root);
  sculpt=sculptOf(p.rig.d);p.detailed=!!sculpt;
  f.athlete.lefty=p.rig.actor.style.lefty;
 };
 p.clip=move=>clipOf(p.id,move,p.alt);
 /** Moves by so much ahead and to the left. */
 p.shift=(ahead,left,turn=p.turn)=>{
  p.u+=-sin(turn)*ahead-cos(turn)*left;p.v+=-cos(turn)*ahead+sin(turn)*left;
 };
 /** Carries the driver along with a clip that was at `from` and is now at `t`. */
 p.ride=(clip,from,t,turn)=>{
  const a=travel(clip,from),b=travel(clip,t);
  p.shift(b[0]-a[0],(b[1]-a[1])*(f.athlete.lefty?-1:1),turn);
 };
 /** Runs to a place, slowing down for it, and says how far it still is. */
 p.walk=(u,v,dt,pace=5.4)=>{
  const x=u-p.u,z=v-p.v,far=hypot(x,z),speed=Math.min(pace,far*4.4)/(far||1),k=damp(10,dt);
  p.vu+=(x*speed-p.vu)*k;p.vv+=(z*speed-p.vv)*k;
  p.u+=p.vu*dt;p.v+=p.vv*dt;
  return hypot(u-p.u,v-p.v);
 };
 p.stop=()=>{p.vu=p.vv=0;};
 p.face=(turn,rate,dt)=>{p.turn+=wrapAngle(turn-p.turn)*(p.fresh?1:damp(rate,dt));};
 p.draw=(s,now,dt)=>{
  const a=s.here,[x,z]=groundAt(a,p.u,p.v),c=cos(a.yaw),n=sin(a.yaw);
  f.body.vx=c*p.vu+n*p.vv;f.body.vz=c*p.vv-n*p.vu;
  p.rig.actor.update(f,{x,y:s.land.heightAt(x,z),z,yaw:a.yaw+PI+p.turn,moved:0},now,p.fresh?0:dt);
  p.fresh=false;
 };
 /** Where the ball is while this driver has it. */
 p.ball=(at,q)=>{
  const {root:body,actor}=p.rig;
  body.localToWorld(at.copy(actor.ball.at));q.copy(body.quaternion).multiply(actor.ball.q);
 };
 return p;
}

export function player(root){
 const p=puppet(root),spot={u:0,v:0,turn:0,high:0};
 let current=null,was=0,off=[0,0],arrived=0;
 /** Where to stand so that this try's strike meets the ball exactly where it lies. */
 function stand(s,t){
  const move=t.strike[s.tries%t.strike.length],clip=p.clip(move),{lefty}=p.f.athlete,side=lefty?-1:1;
  const at=p.rig.actor.spotOf(clip,lefty,s.here.sport),[go,slip]=travel(clip,hitOf(clip));
  const turn=-(t.slant??0)*PI/180*side,left=at.x+slip*side,ahead=at.z+go;
  spot.u=cos(turn)*left+sin(turn)*ahead;spot.v=s.start-sin(turn)*left+cos(turn)*ahead;
  spot.turn=turn;spot.high=at.y;
 }
 p.spot=spot;
 p.update=(s,now,dt)=>{
  const t=ACTS[s.here.sport],a=p.f.athlete;
  p.wear(s.who.def.id,!!s.who.variant);p.rig.root.userData.player=true;
  let act=s.acts[0];
  for(const next of s.acts)if(next.at<=now)act=next;
  const waiting=s.struck===Infinity||now<s.windAt,striking=!waiting&&act.at===s.windAt;
  if(waiting||p.fresh)stand(s,t);
  if(p.fresh){Object.assign(p,{u:spot.u,v:spot.v,turn:spot.turn});p.stop();}
  if(act!==current){
   current=act;was=0;off=striking?[spot.u-p.u,spot.v-p.v]:[0,0];arrived=0;
   if(!waiting)p.stop();
  }
  const flip=s.acts.find(o=>o.move==='batFlip');
  Object.assign(a,{sport:s.here.sport,move:act.move,at:act.at,stance:waiting||striking&&now<s.struck?t.stance:t.rest,
   place:waiting?t.hand??'':'',bat:t.kit==='bat'&&!(flip&&now>flip.at+.8),racquet:t.kit==='bat'?'':t.kit??''});
  if(!BASE[a.stance])a.stance='stand';
  if(waiting){
   const far=p.walk(spot.u,spot.v,dt),there=far<.1;
   // A few steps back are taken facing the target. For more than that they turn round.
   p.face(far>2.4?Math.atan2(-p.vu,-p.vv):spot.turn,9,dt);
   if(there)arrived||=now;else arrived=0;
   if(!there||!act.move)a.move='';
   else a.at=arrived;
  }else{
   const time=Math.max(0,now-act.at),clip=p.clip(act.move);
   if(striking){
    // Whatever was still missing of the way there is made up during the run-up.
    const hit=hitOf(clip),done=x=>smooth(clamp01(x/(.6*hit))),k=done(time)-done(was);
    p.u+=off[0]*k;p.v+=off[1]*k;
    const before=Math.min(time,hit);
    if(was<before)p.ride(clip,was,before,spot.turn);
    p.face(time<hit?spot.turn:0,time<hit?14:6,dt);
    if(time>hit)p.ride(clip,Math.max(was,hit),time);
   }else{
    const moving=clip.loop&&travel(clip,clip.length)[0]>1;
    if(moving&&time>clip.length*2)a.move='';
    else{
     // Good news is shared with whoever is watching from behind.
     if(s.flight&&act.at>=s.struck+s.flight.over)p.face(!s.flight.good?PI*.42:moving?time*1.75:PI*.84,5,dt);
     else p.face(0,5,dt);
     p.ride(clip,was,time);
    }
   }
   was=time;
  }
  p.draw(s,now,dt);
  p.held=p.rig.actor.seen&&now<s.struck;
 };
 return p;
}

const GUARDS=['tall-order','blacktop'];
/** Nobody shoots at themselves. */
export const guardFor=s=>GUARDS.find(id=>id!==s.who.def.id);
export function goalkeeper(root){
 const p=puppet(root);
 let shot=null,was=0,since=0,reach=null;
 p.update=(s,now,dt)=>{
  p.wear(guardFor(s));
  const a=p.f.athlete,home=s.end-.1;
  Object.assign(a,{sport:'soccer',stance:'guard',place:'',move:'keeperReady',at:0,free:false});
  if(p.fresh){Object.assign(p,{u:0,v:home,turn:PI});since=now;}
  p.held=false;
  if(s.flight!==shot){shot=s.flight;was=0;reach=null;}
  const go=shot&&now>=s.struck,saved=shot?.reason==='Saved';
  if(!go){
   const far=p.walk(0,home,dt,3);
   if(far>.1)a.move='';
   a.lefty=false;p.face(PI,8,dt);
  }else{
   // Straight at them it is caught. A goal goes the other way, and anything else gets a full stretch.
   const {dx,duration}=shot,arrive=s.struck+duration*(saved?.94:1),way=(Math.sign(dx)||1)*(shot.good?-1:1);
   const move=saved?'keeperCatch':'keeperDive',clip=p.clip(move),begin=arrive-(saved?.4:hitOf(clip));
   if(saved)reach??=dx;
   if(now<begin||saved){
    p.walk(saved?reach:way*.12,home,dt,3);a.free=true;
   }else p.stop();
   if(now>=begin){
    a.lefty=!saved&&way<0;
    const time=now-begin;
    if(!saved&&time>clip.length&&shot.good)Object.assign(a,{move:'dejected',at:begin+clip.length,stance:'stand'});
    else{Object.assign(a,{move,at:begin});p.ride(clip,was,time);}
    was=time;
   }
   p.held=saved&&now>=begin+.4;
  }
  p.draw(s,now,dt);
  p.held&&=p.rig.actor.seen;
  // Nobody is shown half made. Without a detailed body at hand the plain one does.
  p.rig.root.visible=p.detailed||typeof document==='undefined'||now-since>2.5;
 };
 return p;
}
