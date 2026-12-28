// Keep one album cut. A local blob makes the backing track seekable even
// on static hosts without byte ranges. Only the active venue owns a player.
const folder=new URL('../../assets/music/',import.meta.url);
export function riverLive(mixer){
 let player,gain,path='',source,failed=false,pending=false,request,url;
 function stop(){
  if(!player)return;
  request.abort();player.pause();player.removeAttribute('src');player.load();
  if(url)URL.revokeObjectURL(url);
  source.disconnect();gain.disconnect();player=null;path='';url=null;pending=false;
 }
 async function load(audio,file,signal){
  try{
   const response=await fetch(new URL(file,folder),{signal});
   if(!response.ok)throw Error('Missing stage track');
   const bytes=await response.arrayBuffer();
   if(signal.aborted)return;
   url=URL.createObjectURL(new Blob([bytes],{type:'audio/ogg'}));
   audio.src=url;
  }catch{if(!signal.aborted)failed=true;}
 }
 function update(s,enabled){
  if(!s?.room||s.room.ruin?.down){stop();return false;}
  const level=s.show?1:!s.menu?Math.max(0,1-s.distance/46)*.57:0;
  if(!enabled||!level){player?.pause();return false;}
  if(s.bill.path!==path){
   stop();path=s.bill.path;failed=false;
   const audio=player=new Audio();
   audio.loop=true;audio.preload='auto';
   audio.onerror=()=>{if(player===audio)failed=true;};
   gain=mixer.ctx.createGain();gain.gain.value=0;
   source=mixer.ctx.createMediaElementSource(audio);
   source.connect(gain).connect(mixer.bus.music);
   request=new AbortController();load(audio,path,request.signal);
  }
  if(failed||!url)return false;
  if(player.paused&&!pending){
   const current=player;
   pending=true;
   current.play().catch(()=>{}).finally(()=>{if(current===player)pending=false;});
  }
  if(player.readyState<2||player.paused)return false;
  if(s.show&&Number.isFinite(player.duration)&&player.duration>0){
   const goal=s.show.seconds%player.duration;
   if(!player.seeking&&Math.abs(player.currentTime-goal)>.4)player.currentTime=goal;
  }
  gain.gain.setTargetAtTime(level,mixer.ctx.currentTime,.09);
  return true;
 }
 return {update,get player(){return player;},get track(){return path;}};
}

// Consume state changes once even if the renderer draws between physics ticks.
export function riverCues(cues){
 let prev='',spin=-1,hits=0;
 return s=>{
  if(!s?.menu){prev='';spin=-1;hits=0;return;}
  const g=s.game,q=s.show;
  const state=[s.menu,s.selected,g?.phase,g?.stake,g?.bet,g?.pick,g?.player.length,g?.held.size,q?.view].join('/');
  if(prev!==state){
   if(g?.phase==='result')cues.menu(g.result>0?'pickup':'stamp',.58);
   else if(g?.phase==='hand')cues.menu('page',.48);
   else cues.menu('tick',.52);
   prev=state;
  }
  const index=g?.phase==='spin'?Math.floor(g.elapsed*(g.type==='slots'?12:17)*(1-g.elapsed*.18)):-1;
  if(index!==spin&&index>=0)cues.menu('tick',.27,1.17);
  spin=index;
  if(q?.hits>hits)cues.menu('pickup',.42);
  hits=q?.hits??0;
 };
}
