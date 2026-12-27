// Playback is the clock, including when the mixer is muted or the audio context
// is suspended. No timers, and an interrupted line cannot move the next face.
const players=new WeakMap();
export function bindLine(panel,item,seconds){
 if(!item)return;
 players.set(panel,{item,seconds});
}
export function readLine(panel,face){
 face.open=face.round=face.teeth=0;
 const line=players.get(panel);
 if(!line)return;
 const {item,seconds}=line,{src,now,offset}=item;
 if(item.done)return;
 const elapsed=src.context.currentTime-now;
 if(elapsed<0||elapsed>=seconds)return;
 const {sampleRate:hz}=src.buffer,pcm=src.buffer.getChannelData(0);
 const first=Math.max(0,Math.floor((offset+elapsed-.019)*hz));
 const end=Math.min(pcm.length,Math.floor((offset+elapsed+.036)*hz));
 // Three overlapping speech bands distinguish rounded vowels from open
 // vowels and narrow, bright fricatives. Silence closes the mouth.
 let bass=0,body=0,air=0,lo=0,mid=0;
 const a=1-Math.exp(-2600/hz),b=1-Math.exp(-14500/hz);
 for(let i=first;i<end;i++){
  const v=pcm[i];
  lo+=a*(v-lo);mid+=b*(v-mid);
  bass+=lo*lo;body+=(mid-lo)**2;air+=(v-mid)**2;
 }
 const power=bass+body+air+1e-8;
 const loud=Math.max(0,Math.sqrt(power/(end-first))-.005);
 face.teeth=Math.min(1,air/power*1.6);
 face.round=Math.min(1,Math.max(0,bass/power-.26)*1.7);
 face.open=Math.min(1,Math.pow(loud*5.5,.68))*(1-.66*face.teeth);
}
