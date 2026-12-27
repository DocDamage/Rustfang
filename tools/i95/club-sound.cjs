// Run via club-live.cjs --sound. Record compositor frames and the same post-limiter
// signal sent to the speakers. No soundtrack is added during video encoding.
const assert=require('node:assert/strict');
const fs=require('node:fs');
function tap(){
 window.captureMix=true;
 const connect=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(to,...args){
  if(to===this.context.destination&&this instanceof DynamicsCompressorNode){
   window.tap=this.context.createMediaStreamDestination();
   connect.call(this,window.tap);
  }
  return connect.call(this,to,...args);
 };
}
async function verify(){
 const {g}=window.studio;
 const {clubs,mixer}=g.audio;
 g.input.options.volume=.9; // smallArenaTest boots with its master muted
 mixer.wake();
 await mixer.ctx.resume();
 const {musicFor}=await import('/src/audio/club-audio.js');
 const {programs}=await import('/src/stages/clubs/program.js');
 const {stories}=await import('/src/render/world/club-stories.js');
 let voices=0,lines=0,sets=0;
 const fired=[],start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){
  fired.push([this.buffer,...args]);return start.apply(this,args);
 };
 function check(ok,why){if(!ok)throw Error(why);}
 try{
  for(const [title,story] of stories){
   const seed=story.seed,s={here:{story},show:null};
   const [index,reel,claps,whoop,ovation,...music]=await clubs.prepare(seed);
   check(index&&reel&&claps&&whoop&&ovation&&music.every(Boolean),title);
   const pcm=reel.getChannelData(0),rate=reel.sampleRate;
   for(const [actor,person] of index[seed-1].entries()){
    voices++;
    for(const [cue,[at,d]] of Object.entries(person)){
     check(d>.15&&at+d<=reel.duration+.01,title+' short '+cue);
     let power=0;
     for(let j=Math.floor(at*rate);j<Math.floor((at+d)*rate);j+=8)power+=pcm[j]**2;
     check(power/(d*rate/8)>.0004,title+' silent '+cue);
     s.panel={voice:{actor,cue}};
     fired.length=0;clubs.update(s,'playing');clubs.update(s,'playing');
     check(fired.length===1&&fired[0][0]===reel&&fired[0][2]===at&&fired[0][3]===d,title+' '+actor+' '+cue);
     lines++;
    }
   }
   for(let i=0;i<3;i++){
    const {period,beats}=musicFor(seed,i);
    check(music[i].duration>=period*beats-.02,title+' short track');
    s.panel={};s.show={i,bpm:programs.get(title).bpm+[-6,0,8][i],beat:0,last:-1};
    fired.length=0;clubs.update(s,'playing');
    check(fired[0][0]===music[i]&&fired[1][0]===claps,title+' intro');
    clubs.update(s,'paused');s.show.beat=6.7;
    clubs.update(s,'playing');
    check(Math.abs(fired.at(-1)[2]-6.7*period)<.001,title+' seek');
    s.show.last=0;s.show.good=true;clubs.update(s,'playing');
    check(fired.at(-1)[0]===whoop,title+' cheer');
    s.show=null;s.panel={applause:4};clubs.update(s,'playing');
    check(fired.at(-1)[0]===ovation,title+' finale');
    clubs.update(null,'playing');sets++;
   }
   fired.length=0;
  }
 }finally{AudioBufferSourceNode.prototype.start=start;clubs.clear();}
 return {voices,lines,sets};
}
async function record(page,out,venues,errors){
 const index=venues.findIndex(([seed])=>seed===26);
 const report=await page.evaluate(verify);
 console.log('decoded and triggered',report);
 assert.deepEqual(report,{voices:90,lines:540,sets:90});
 await page.evaluate(async index=>{
  const {g,r,c,s,scene}=window.studio;
  await g.audio.clubs.prepare(26);
  await window.frame({index,target:'bar',keys:'H',ticks:1});
  r.setSize(640,360,false);
  window.studio.draw=dt=>{
   const {m}=window.studio;
   m.draw(1,dt,dt,false);
   g.ui.update(m,false,false,c,dt);
   c.far=19;c.updateProjectionMatrix();
   r.render(scene,c);
   g.audio.update(dt,g,1,c);
  };
  for(let n=0;n<3;n++)window.studio.draw(.016);
 },index);
 await page.screenshot({path:out+'/ready.jpg'});
 const cdp=await page.context().newCDPSession(page),times=[];
 cdp.on('Page.screencastFrame',({data,metadata,sessionId})=>{
  cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
  fs.writeFileSync(out+'/'+times.length+'.jpg',Buffer.from(data,'base64'));
  times.push(metadata.timestamp);
 });
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:89,everyNthFrame:1});
 const {data,...stats}=await page.evaluate(async()=>{
  const {g,m,w,h,s,tick,draw,point,placeFighter,rememberPrevious,c,r}=window.studio;
  const a=s.here.room;
  function visit(){
   placeFighter(w,h,...point(a,-4.19,a.club.D-3.76,.05),a.angle+Math.PI);
   rememberPrevious(h);m.rig.snap(h.body);c.position.set(...point(a,0,1,3));
  }
  if(g.audio.mixer.ctx.state!=='running'||!g.input.options.volume)throw Error('Master muted');
  const rec=new MediaRecorder(window.tap.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000});
  const parts=[],done=new Promise(resolve=>rec.onstop=resolve);
  rec.ondataavailable=e=>parts.push(e.data);
  const events=[[0,'H'],[3,'H'],[4.5,'H'],[9.5,'H'],[12.25,'JJH'],[19.45,'VH'],[22.85,'JH'],[26.45,'H'],[28.45,'JJH']];
  const log=[];
  let count=0,steps=0,last=0,panel;
  g.audio.clubs.clear();tick('R');
  const t0=Date.now()/1000,begin=performance.now();
  rec.start();
  while(last<48.8){
   const sec=(performance.now()-begin)/1000;
   while(steps<=Math.floor(sec*60)){
    if(events.length&&events[0][0]*60<=steps){
     const [,keys]=events.shift();
     for(const key of keys)if(key==='V')visit();else{tick(key);steps++;}
    }else{
     const q=s.show;
     tick(q&&q.beat%8>=6.85&&Math.floor(q.beat/8)!==q.last?'H':'');steps++;
    }
   }
   if(panel!==s.panel){
    panel=s.panel;log.push([sec.toFixed(2),panel?.tag,panel?.voice?.cue]);
   }
   draw(sec-last);last=sec;count++;
   await new Promise(requestAnimationFrame);
  }
  rec.stop();await done;
  const reader=new FileReader();
  const data=await new Promise(resolve=>{
   reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(parts));
  });
  return {data,t0,last,count,log,result:s.panel?.text,gl:r.getContext().getError()};
 });
 await cdp.send('Page.stopScreencast');
 fs.writeFileSync(out+'/audio.webm',Buffer.from(data,'base64'));
 fs.writeFileSync(out+'/capture.json',JSON.stringify({times,...stats}));
 console.log(stats,times.length);
 assert.match(stats.result,/4\/4 cheers/);assert.equal(stats.gl,0);assert.deepEqual(errors,[]);
}
module.exports={tap,record};
