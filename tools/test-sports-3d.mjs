// Exercise every selectable RF25 mesh with both looks. Rendering is checked by
// test-team-browser.cjs, here the rig matrices and physics are deterministic.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {Object3D} from 'three';
import {DRIVERS} from '../src/drivers/roster.js';
import {releaseSculpt} from '../src/drivers/sculpts.js';
import {loadTeam} from '../src/render/sports/lineup.js';
import {createAthlete} from '../src/render/sports/athlete.js';
import {play} from '../src/sports/play/men.js';
import {launch,fly,bounce} from '../src/stages/sports/matches/engine.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b);
for(const kind of ['basketball','football','soccer','tennis','pickleball','baseball','softball']){
 const m={kind,players:[],ball:{x:0,y:0,z:1},ground:(x,y)=>.04*x+.05*y};
 launch(m,5,3,1,1,.4,'pass');
 const f=m.flight,v=f.vz;
 for(let i=0;i<30;i++)assert.equal(fly(m,1/60),false);
 near(f.vz,v-9.81*.5);
 const b=m.ball;
 near(b.z+m.ground(b.x,b.y),f.from.z+v*.5-9.81/8);
 for(let i=0;i<30;i++)fly(m,1/60);
 assert(!m.flight);near(b.x,5);near(b.y,3);near(b.z,1);
 m.ground=()=>0;
 launch(m,10,6,0,1,1,'rally');
 const impact=m.flight;
 while(m.flight)fly(m,1/60);
 near(b.z,impact.radius);
 bounce(m,impact,.65,.52);
 near(m.flight.vz,-impact.vz*.65);near(m.flight.vx,impact.vx*.52);
}
console.log('7 sports • gravity, elevation, impact radius, rebound and friction OK');

const MOVES={basketball:['pullUp','signature:dunk','crossover','rebound'],football:['signature:pass',
  'snapBall','wrapTackle','tackledBack'],
 soccer:['instepDrive','insidePass','slideTackle','keeperDive'],tennis:['tennisServe','forehand','overheadSmash'],
 pickleball:['pickleServe','dink'],baseball:['signature:swing','signature:pitch',
   'groundBall'],softball:['windmillPitch','slapHit']};
let count=0;
for(const id of Object.keys(DRIVERS))for(const alt of [false,true]){
 const key=id+(alt?'-alt':'');
 const bytes=await readFile(new URL('../assets/drivers/'+key+'.rfm',import.meta.url));
 globalThis.RUSTFANG_SCULPTS={[key]:bytes.toString('base64')};
 const player={t:0,i:0,x:0,y:0,px:0,py:0,face:-1,count:0,visible:true},poses=new Set();
 const match={kind:'basketball',site:{x:0,z:0,yaw:0},players:[player],owner:player,ball:{x:0,y:0,z:.8}};
 const [r]=await loadTeam(match,id,alt),root=new Object3D();
 assert.equal(r.root.userData.sculpt,key);
 assert(r.expression.isSkinnedMesh);
 root.add(r.root);
 let now=0;
 for(const [kind,moves] of Object.entries(MOVES)){
  match.kind=kind;
  const man=createAthlete(r,player,match,0,root);
  for(const name of moves){
   play(man,name,now);
   assert(man.clip,name);
   for(let i=0;i<24;i++){
    now+=1/60;
    r.setDetail(i<12);man.follow(1,now,1/60,false);man.draw(0,now,1/60);
    r.root.updateMatrixWorld(true);
    assert(r.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)),key+' '+name);
    if(i===18)poses.add(r.athlete.sides.map(q=>q.palm.toArray().map(x=>x.toFixed(2))).join('/'));
   }
  }
  man.actor.dispose();
 }
 assert(poses.size>=16,key+' '+poses.size);
 r.release();releaseSculpt(player.driver);count++;
}
console.log(count,'driver appearances � full and reduced skinning, movement and the moves of all seven sports OK');
