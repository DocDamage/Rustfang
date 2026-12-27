import {Vector3} from 'three';

// Keep the previous and current hand centres in body-relative coordinates.
// A placement, transformation or owner change starts a new sweep.
export function sampleHands(world,view){
  const actor=view.fighter,rig=view.driverRig;
  const poses=world.strikePoses??=new WeakMap();
  if(!actor.alive||(actor.driver?!rig:actor.form!=='robot'||actor.flip.p<.99)){
    poses.delete(actor);
    return;
  }
  let state=poses.get(actor);
  const fresh=!state||state.rig!==rig||state.view!==view||state.placement!==actor.placement||
    world.time-state.time>.25||world.time<state.time;
  if(fresh){
    const hand=name=>({name,from:new Vector3(),to:new Vector3()});
    state={view,rig,placement:actor.placement,hands:[hand('handL'),hand('handR')]};
    poses.set(actor,state);
  }
  for(const hand of state.hands){
    hand.from.copy(hand.to);
    if(rig){
      const i=hand.name==='handL'?0:1;
      const wrist=rig.bones?.['wrist'+i];
      if(wrist)wrist.localToWorld(hand.to.set(0,-.055,0));
      else rig.limbs[i].hand.localToWorld(hand.to.set(0,-.316,0));
    }else view.handAt(hand.name,hand.to);
    hand.to.sub(actor.body);
    if(fresh)hand.from.copy(hand.to);
  }
  state.time=world.time;
}
