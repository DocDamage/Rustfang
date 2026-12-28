// Transient sound design for the match. All voices stop on their own and use the effects bus.
export function teamSportsAudio(mixer){
 let current,noise,output,lastCue,lastFlight,lastNote,lastBounce,lastPhase;
 function burst(hz,end,volume,seconds,hiss=false,attack=.004,delay=0){
  const ctx=mixer.ctx,t=ctx.currentTime+delay,g=ctx.createGain();
  const source=hiss?ctx.createBufferSource():ctx.createOscillator();
  if(hiss){
   source.buffer=noise;
   const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.72;
   filter.frequency.value=hz;source.connect(filter);filter.connect(g);
  }else{
   source.frequency.setValueAtTime(hz,t);source.frequency.exponentialRampToValueAtTime(end,t+seconds);
   source.connect(g);
  }
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+attack);
  g.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  g.connect(output);source.start(t);source.stop(t+seconds);
 }
 function update(m){
  if(!mixer.ctx)return;
  if(!m){if(output)output.gain.value=0;current=null;return;}
  if(!output){
   const ctx=mixer.ctx;output=ctx.createGain();output.connect(mixer.bus.effects);
   noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2),ctx.sampleRate);
   const data=noise.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1;
  }
  if(current!==m){
   output.gain.value=1;current=m;lastCue=null;lastNote=lastFlight=lastPhase=null;
   burst(1850,2300,.068,.32);burst(1930,2400,.049,.29);
  }
  const f=m.flight;
  if(f&&f!==lastFlight){
   const hit=f.kind==='hit',racket=f.kind==='rally',ball=f.kind==='bounce';
   burst(hit?2700:racket?1700:630,0,hit?.47:.18,.14,true);
   burst(hit?890:racket?510:ball?270:170,ball?124:68,hit?.23:.16,hit?.22:.13);
  }
  const bounce=Math.floor(m.time*7/Math.PI);
  if(m.kind==='basketball'&&m.owner&&!m.final&&!m.wait&&lastBounce!==bounce)burst(179,63,.21,.145);
  if(m.phase==='relay'&&lastPhase!==m.phase)burst(510,83,.24,.15);
  if(m.note!==lastNote&&m.flash>0){
   if(/Tackle|Sacked|Steal/.test(m.note))burst(415,0,.42,.31,true);
   if(/out|whistle|half|final/i.test(m.note)||m.final)burst(1820,2200,.054,.34);
  }
  if(m.crowdCue&&lastCue!==m.crowdCue){
   lastCue=m.crowdCue;
   const audience=m.audience?.children.reduce((n,o)=>n+(o.isInstancedMesh?o.count:0),0)??0;
   const size=Math.min(1,Math.log2(1+audience)/9);
   const energy=(lastCue.side?.75:1)*lastCue.force;
   // Small sidelines sound like individual hands. Broad stands get a longer swell.
   const count=3+Math.ceil(7*energy);
   for(let i=0;i<count;i++){
    const at=.1+i*.102+.036*Math.random();
    burst(970+Math.random()*1250,0,.12*energy,.09,true,.004,at);
   }
   burst(820,0,.36*energy*size,1.75,true,.26);
   burst(1820,0,.17*energy*size,1.3,true,.14);
  }
  lastFlight=f;lastNote=m.note;lastPhase=m.phase;lastBounce=bounce;
 }
 return {update,get output(){return output;}};
}
