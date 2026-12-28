// node tools/i95/test-club-faces.mjs (requires ffmpeg)
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {faces} from '../../src/render/world/club-faces.js';
import {expression} from '../../src/render/world/club-cast.js';
import {bindLine,readLine} from '../../src/audio/club-speech.js';
import {createPose} from '../../src/render/crowd/pose.js';
import {FOLK} from '../../src/config/folk.js';

const dir=new URL('../../assets/club-audio/',import.meta.url);
const index=JSON.parse(readFileSync(new URL('speech.json',dir)));
assert.equal(new Set(faces.map(f=>f[0])).size,90);
assert.equal(index.length,30);
const takes=JSON.parse(readFileSync(new URL('club-takes.json',import.meta.url)));
assert.equal(takes.length,90);
assert.equal(new Set(takes.map(t=>t.session)).size,90);
const source=new Set(),output=new Set(),ranges=takes.map(()=>[]);
const pose=createPose();pose.face={};
const hz=24000;
let count=0;
for(const [house,cast] of index.entries()){
 const path=new URL('house-'+String(house+1).padStart(2,'0')+'.ogg',dir);
 const bytes=execFileSync('ffmpeg',['-v','error','-i',path.pathname,'-ar','24000','-ac','1','-f','f32le','-'],
   {maxBuffer:16*1024*1024});
 const pcm=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
 const src={context:{currentTime:0},buffer:{sampleRate:hz,getChannelData:()=>pcm}};
 let end=0;
 for(const [actor,lines] of cast.entries()){
  const role=house*3+actor,[name,mouth,eye]=faces[role];
  assert.ok(FOLK.includes(name)&&mouth<83&&mouth>eye);
  const person={role,phase:0,yaw:0,...(actor?{guest:actor-1}:{bar:0})};
  const s={target:{type:actor?'guest':'bar',index:actor?actor-1:0},here:{room:{angle:0}}};
  assert.equal(Object.keys(lines).length,actor?5:8);
  for(const [cue,[offset,d]] of Object.entries(lines)){
   assert.ok(offset>=end-.002&&offset+d<=pcm.length/hz+.004);
   end=offset+d;
   const [session,start,stop,hash]=takes[role].cuts[cue];
   assert.match(hash,/^[a-f0-9]{64}$/);
   if(['hello','story','tip'].includes(cue))assert.equal(session,role,name+' '+cue);
   assert.ok(start>=0&&start<stop&&ranges[session].every(([a,b])=>stop<=a||start>=b),name+' reused cut');
   ranges[session].push([start,stop]);
   source.add(hash);
   output.add(createHash('sha256').update(pcm.subarray(Math.round(offset*hz),Math.round(end*hz))).digest('hex'));
   const item={src,offset,now:0};
   s.panel={voice:{actor,cue}};
   bindLine(s.panel,item,d);
   let peak=0,quiet=1;
   for(let t=0;t<d;t+=1/60){
    src.context.currentTime=t;
    expression(pose,s,person,t);
    peak=Math.max(peak,pose.face.open);quiet=Math.min(quiet,pose.face.open);
    for(const key of ['open','round','teeth','blink'])assert.ok(pose.face[key]>=0&&pose.face[key]<=1);
    assert.equal(pose.face.mouth,mouth);
   }
   assert.ok(peak>.3&&peak-quiet>.2,name+' '+cue);
   src.context.currentTime=d+.01;readLine(s.panel,pose.face);assert.equal(pose.face.open,0);
   item.done=true;src.context.currentTime=.3;readLine(s.panel,pose.face);assert.equal(pose.face.open,0);
   readLine({},pose.face);assert.equal(pose.face.open,0);
   count++;
  }
 }
}
assert.equal(count,540);
assert.equal(source.size,540);assert.equal(output.size,540);
console.log('PASS 90 faces, 540 exclusive takes, jaw motion, clean stops and interruption');
