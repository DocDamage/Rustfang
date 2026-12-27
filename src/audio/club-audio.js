import {bindLine} from './club-speech.js';
// Show time belongs to the simulation. Sources follow it across pauses,
// slow frames and asynchronous fetches. Voices are one indexed reel per venue.
const folder=new URL('../../assets/club-audio/',import.meta.url);
const tracks=['beat','lounge','neon','rock','silk','brass'];
const crowd=['claps','whoop','ovation'];
const reels=seed=>'house-'+String(seed).padStart(2,'0');
const chart=[
 [3,0,5],[2,5,3],[0,4,3],[2,3,0],[1,4,5],[4,2,0],
 [0,3,2],[5,4,0],[1,0,3],[1,4,5],[4,3,2],[3,1,0],[0,5,2],
 [2,0,3],[5,0,2],[3,2,5],[1,5,0],[2,3,0],[4,1,5],
 [3,5,0],[3,0,2],[1,4,5],[4,2,0],[1,0,4],[2,5,3],
 [3,0,2],[5,2,0],[4,1,5],[2,0,3],[0,3,5]
];
export function musicFor(seed,i){
 const name=tracks[chart[seed-1][i]];
 // The two slower arrangements repeat a 16 beat section.
 const slow=name==='silk'||name==='lounge';
 return {name,period:slow?.65:.5,beats:slow?16:32};
}

export function createClubAudio(mixer){
 const cache=new Map(),pending=new Map(),failed=new Map(),active=new Set();
 let serial=0,room=0,last=null,show=null,score=-1,welcomed=false,bed=null,muted=false;
 function load(key){
  if(cache.has(key))return Promise.resolve(cache.get(key));
  if(pending.has(key))return pending.get(key);
  if((failed.get(key)??0)>performance.now())return Promise.resolve(null);
  const meta=key==='speech';
  const url=new URL(key+(meta?'.json':'.ogg'),folder);
  const result=fetch(url).then(r=>{
   if(!r.ok)throw Error(r.status);
   return meta?r.json():r.arrayBuffer().then(data=>mixer.ctx.decodeAudioData(data));
  }).then(value=>{
   if(!key.startsWith('house-')||key===reels(room))cache.set(key,value);
   failed.delete(key);
   return value;
  }).catch(()=>{failed.set(key,performance.now()+5000);return null;})
    .finally(()=>pending.delete(key));
  pending.set(key,result);
  return result;
 }
 function prepare(seed){
  if(!mixer.ctx)return;
  if(room!==seed){clear();cache.delete(reels(room));}
  room=seed;
  return Promise.all(['speech',reels(room),...crowd,...chart[seed-1].map(i=>tracks[i])].map(load));
 }
 function stop(node){
  if(!node||!active.delete(node))return;
  node.done=true;const now=mixer.ctx.currentTime;
  node.vol.gain.setTargetAtTime(0,now,.006);
  node.src.stop(now+.03);
 }
 function clear(){
  for(const item of active)stop(item);
  last=show=bed=null;score=-1;
 }
 function start(name,out,volume,rate=1,offset=0,length,loopEnd=0){
  const buf=cache.get(name);
  if(!buf){load(name);return null;}
  if(offset>=buf.duration)return null;
  const ctx=mixer.ctx,src=ctx.createBufferSource(),vol=ctx.createGain();
  src.buffer=buf;src.playbackRate.value=rate;
  if(loopEnd){src.loop=true;src.loopEnd=Math.min(buf.duration,loopEnd);}
  src.connect(vol).connect(mixer.bus[out]);
  const now=ctx.currentTime;
  vol.gain.setValueAtTime(0,now);
  vol.gain.linearRampToValueAtTime(volume,now+.009);
  const item={src,vol,now,offset,rate,name};
  active.add(item);
  src.onended=()=>{item.done=true;active.delete(item);src.disconnect();vol.disconnect();};
  if(length)src.start(now,offset,length);
  else src.start(now,offset);
  return item;
 }
 function sync(q){
  const {name,period,beats}=musicFor(room,q.i);
  const speed=q.bpm*period/60,span=beats*period,offset=(q.beat%beats)*period;
  if(bed){
   const elapsed=mixer.ctx.currentTime-bed.now;
   const drift=(elapsed*bed.rate+bed.offset-offset)%span;
   if(active.has(bed)&&Math.min(Math.abs(drift),span-Math.abs(drift))<.16)return;
   stop(bed);
  }
  bed=start(name,'music',1.05,speed,offset,undefined,span);
 }
 function update(s,phase,quiet=false){
  const seed=s?.here?.story.seed;
  if(phase!=='playing'||quiet||!seed){
   if(last||active.size)clear();
   muted=phase!=='playing'||quiet;
   return false;
  }
  if(room!==seed)prepare(seed);
  const p=s.panel,q=s.show;
  if(!p){if(last)clear();muted=false;return false;}
  if(p!==last){
   for(const item of active)if(item!==bed)stop(item);
   if(show&&q!==show){stop(bed);bed=null;}
   last=p;show=q;score=q?.last??-1;welcomed=!!q&&q.beat>3;
   if(p.voice){
    const {actor,cue}=p.voice;
    const generation=++serial;
    const trigger=()=>{
     if(generation!==serial||last!==p||s.panel!==p||room!==seed||muted)return;
     const line=cache.get('speech')?.[seed-1]?.[actor]?.[cue];
     if(line)bindLine(p,start(reels(seed),'speech',1.15,1,...line),line[1]);
    };
    if(cache.has('speech')&&cache.has(reels(seed))){muted=false;trigger();}
    else Promise.all([load('speech'),load(reels(seed))]).then(trigger);
   }
   if(p.applause!=null&&!muted){
    const hits=p.applause;
    start(hits>=3?'ovation':'claps','ambience',.67+.16*hits,hits===4?1.02:.95);
   }
  }
  muted=false;
  if(q){
   sync(q);
   if(!welcomed&&q.beat<3)welcomed=!!start('claps','ambience',1,1,0,1.3);
   if(q.last!==score){
    score=q.last;
    if(score>=0)start(q.good?'whoop':'claps','ambience',q.good?1.42:.57,1+(score-1.5)*.04,0,q.good?1.68:.84);
   }
  }
  return true;
 }
 return {prepare,update,clear};
}
