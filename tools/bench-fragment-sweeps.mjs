import {World,Body} from '../src/vendor/cannon-es/cannon-es.js';
import {advanceDebris as current} from '../src/physics/continuous.js';
import {surfaceShape,installSurfaceContacts} from '../src/physics/fragment-surface.js';
import {BoxGeometry,TorusGeometry} from 'three';
const mesh=g=>surfaceShape(g.toNonIndexed().attributes.position.array);
const torus=mesh(new TorusGeometry(2,.35,18,48)),fragment=mesh(new BoxGeometry(.12,.12,.12,2,2,2));
function bench(solver){
  const sim=new World();
  installSurfaceContacts(sim);
  const target=new Body({mass:0,shape:torus});
  const shot=new Body({mass:1,shape:fragment});
  sim.addBody(target);sim.addBody(shot);
  let hits=0;
  const begin=performance.now();
  for(let i=0;i<120;i++){
    shot.position.set(i%2?2:0,0,4);shot.velocity.set(0,0,-600);
    shot.angularVelocity.set(0,0,0);shot.quaternion.set(0,0,0,1);shot.aabbNeedsUpdate=true;
    solver(sim,1/60);
    if(shot.position.z>0)hits++;
  }
  const elapsed=performance.now()-begin;
  if(hits!==60)throw Error(hits);
  return elapsed;
}
// Optional comparison module is a previous continuous.js alongside the
// current source so that its Cannon import resolves to the same instance.
const previous=process.argv[2]?(await import(process.argv[2])).advanceDebris:null;
const times=[],baseline=[];
for(let i=0;i<6;i++){
  if(previous&&i%2===0)baseline.push(bench(previous));
  times.push(bench(current));
  if(previous&&i%2===1)baseline.push(bench(previous));
}
const median=a=>a.slice(1).sort((a,b)=>a-b)[2];
console.log({sweeps:120,hits:60,medianMs:median(times),beforeMs:median(baseline)});
