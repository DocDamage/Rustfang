// Exercise every selectable RF25 mesh with both looks. Rendering is checked by
// test-team-browser.cjs, here the rig matrices and physics are deterministic.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {DRIVERS} from '../src/drivers/roster.js';
import {releaseSculpt} from '../src/drivers/sculpts.js';
import {loadTeam} from '../src/render/sports/lineup.js';
import {animate} from '../src/render/sports/motion.js';
import {launch,fly,bounce,pose} from '../src/stages/sports/matches/engine.js';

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

let count=0;
for(const id of Object.keys(DRIVERS))for(const alt of [false,true]){
 const key=id+(alt?'-alt':'');
 const bytes=await readFile(new URL('../assets/drivers/'+key+'.rfm',import.meta.url));
 globalThis.RUSTFANG_SCULPTS={[key]:bytes.toString('base64')};
 const player={t:0,i:0,face:-1,stride:1,running:true};
 const match={time:0,kind:'basketball',players:[player],owner:player,ball:{z:.8}};
 const [r]=await loadTeam(match,id,alt);
 assert.equal(r.root.userData.sculpt,key);
 assert(r.expression.isSkinnedMesh);
 const poses=new Set();
 for(const action of ['shoot','kick','throw','reach','fall','catch','swing']){
  pose(player,action,.5);
  match.batter=action==='swing'?player:null;
  for(let i=0;i<30;i++){
   match.time+=1/60;player.anim-=1/60;
   r.setDetail(i<15);animate(r,player,match,1/60);
   r.root.updateMatrixWorld(true);
   assert(r.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)),key+' '+action);
   if(i===5)poses.add(r.grip.matrixWorld.elements.map(x=>x.toFixed(2)).join('/'));
  }
 }
 assert(poses.size>=5,key);
 r.release();releaseSculpt(player.driver);count++;
}
console.log(count,'driver appearances • full and reduced skinning, movement, action poses and wrist attachment OK');
