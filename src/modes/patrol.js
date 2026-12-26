// A patrol is a sequence of distinct service objectives rather than a lap counter.
import { distance, record } from './state.js';
export const MISSIONS=[
  {kind:'survey',label:'Survey district',instruction:'Reach the marked observation point.'},
  {kind:'intercept',label:'Intercept raiders',instruction:'Wreck the hostile machines.'},
  {kind:'recover',label:'Recover cargo',instruction:'Collect the lost cargo at the marker.'},
  {kind:'secure',label:'Secure the block',instruction:'Hold the marked zone for 12 seconds.'},
  {kind:'extract',label:'Return to dispatch',instruction:'Bring the recovered cargo back to dispatch.'},
];
export function initPatrol(m) {
  m.patrol={index:0,kind:'survey',hold:0,kills:0,target:m.points[0]};
}
function advance(world,m,finish) {
  const p=m.patrol; p.index++; p.hold=0;p.kills=0;
  record(world,world.hero).score=p.index;
  if (p.index>=MISSIONS.length) return finish(world.hero,'Patrol complete');
  p.kind=MISSIONS[p.index].kind;
  p.target=m.points[(p.index+1)%m.points.length];
  if (p.kind==='intercept'||p.kind==='secure') {
    for(const f of world.fighters.slice(1)) if (!f.alive) {f.lives=1;f.backAt=world.time;}
  }
}
export function patrolKill(world,m,target,by,finish) {
  if (target===world.hero) {
    if(target.lives<=0) finish(by??world.fighters[1],'Patrol failed');
    return;
  }
  if(m.patrol.kind==='intercept') {
    m.patrol.kills++;
    if(world.fighters.slice(1).every(f=>!f.alive)) advance(world,m,finish);
  } else if(m.patrol.kind==='secure') {target.lives=1;}
}
export function tickPatrol(world,m,dt,finish) {
  const p=m.patrol, h=world.hero;
  if(!h.alive||p.index>=MISSIONS.length||p.kind==='intercept') return;
  const close=distance(h.body,p.target)<10&&Math.abs(h.body.y-p.target.y)<7;
  if(p.kind==='secure') {
    const enemies=world.fighters.slice(1).some(f=>f.alive&&distance(f.body,p.target)<12);
    p.hold=close&&!enemies?p.hold+dt:Math.max(0,p.hold-dt*.5);
    if(p.hold>=12) advance(world,m,finish);
  } else if(close) advance(world,m,finish);
}
