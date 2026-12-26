// A fixed academy patrol and an unlimited dispatch shift share the same objective system.
import { distance, record } from './state.js';
import { MISSIONS, planContract } from './patrol-plan.js';
export { MISSIONS };
const combat = kind => kind==='intercept'||kind==='secure';
function activate(world,p) {
  const stage=p.stages[p.index];
  p.kind=stage.kind;p.target=stage.target;p.hold=0;p.kills=0;
  if(combat(p.kind)) for(const f of world.fighters.slice(1)) {
    if(!f.alive) {f.lives=1;f.backAt=world.time;}
    else f.lives=1;
  }
}
export function initPatrol(world,m) {
  const p=m.patrol={index:0,hold:0,kills:0,contract:0,completed:0,failed:0,
    endless:m.rules.id==='patrol-endless',template:-1,label:'Academy patrol'};
  if(p.endless) planContract(world,m,p);
  else p.stages=MISSIONS.slice(0,5).map((s,i)=>({...s,target:m.points[(i?i+1:0)%m.points.length]}));
  activate(world,p);
}
function dispatch(world,m,success) {
  const p=m.patrol,h=world.hero;
  if(success) {
    p.completed++;
    world.events.emit('patrolContract',{endless:p.endless,completed:p.completed});
    h.armor=Math.min(h.def.armor,h.armor+h.def.armor*.35);
    h.lives=Math.min(m.rules.lives,h.lives+1);
  } else p.failed++;
  record(world,h).score=p.completed;
  if(!(m.notice?.until>world.time&&m.notice.message.startsWith('Boss alternate')))
    m.notice={message:success?'Contract complete — new dispatch received'
      :'Contract expired — new dispatch received',
    until:world.time+6};
  p.index=0;planContract(world,m,p);activate(world,p);
}
function advance(world,m,finish) {
  const p=m.patrol;p.index++;
  if(!p.endless) record(world,world.hero).score=p.index;
  if(p.index>=p.stages.length) {
    if(p.endless)return dispatch(world,m,true);
    world.events.emit('patrolContract',{endless:false,completed:1});
    return finish(world.hero,'Patrol complete');
  }
  activate(world,p);
}
export function patrolKill(world,m,target,by,finish) {
  if(target===world.hero) {
    if(target.lives<=0) finish(by??world.fighters[1],'Patrol failed');
    return;
  }
  if(m.patrol.kind==='intercept') {
    m.patrol.kills++;
    if(world.fighters.slice(1).every(f=>!f.alive))advance(world,m,finish);
  } else if(m.patrol.kind==='secure')target.lives=1;
}
export function tickPatrol(world,m,dt,finish) {
  const p=m.patrol,h=world.hero;
  if(p.endless&&m.elapsed>=p.deadline)return dispatch(world,m,false);
  if(!h.alive||p.index>=p.stages.length||p.kind==='intercept')return;
  const close=distance(h.body,p.target)<10&&Math.abs(h.body.y-p.target.y)<7;
  const stage=p.stages[p.index];
  if(stage.hold) {
    const enemies=p.kind==='secure'&&world.fighters.slice(1).some(f=>f.alive&&distance(f.body,p.target)<12);
    p.hold=close&&!enemies?p.hold+dt:Math.max(0,p.hold-dt*.5);
    if(p.hold>=stage.hold)advance(world,m,finish);
  } else if(close)advance(world,m,finish);
}
