// Software WebGL counters for a six-player match. Do not treat these numbers as GPU timings.
const assert=require('node:assert/strict');
const {capture}=require('./capture-scenes.cjs');

async function match({quality}){
  const g=window.__omGame.game,m=g.match,w=m.world,{renderer,camera,scene}=g.stage;
  const {rulesFor}=await import('/src/modes/catalog.js');
  const {Vector3}=await import('three');
  const place=g.arenas.plan('Empty yard');
  g.loop.stop();m.skipWarmUp=true;
  Object.assign(g.input.options,{quality,resolution:1,blur:false});
  g.stage.configure();
  m.go(place);await m.choose('hellblock');await m.fight(place,1,5,null,'hybrid',rulesFor('street-fight'));
  g.play();g.loop.stop();
  for(let i=0;i<180;i++)m.tick();
  m.draw(1,1/60,1/60,false);
  const actors=scene.children.filter(x=>x.visible&&x.userData.sculpt);
  const player=actors.find(x=>x.userData.sculpt==='hellblock');
  const photos={},results={};
  const skins=player.children.filter(o=>o.isSkinnedMesh);
  const counts=skins.map(o=>o.geometry.userData.closeCount);
  const force=()=>{};
  const hooks=skins.map(o=>o.onBeforeRender);
  const gl=renderer.getContext(),eye=camera.clone();
  function take(label,cam){
    renderer.info.reset();
    g.stage.draw(null,cam);
    gl.finish();
    const {triangles,calls}=renderer.info.render;
    photos[label]=renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1];
    results[label]={triangles,calls,error:gl.getError()};
  }
  take('match',camera);
  const target=player.position.clone().add(new Vector3(0,1.41,0));
  eye.fov=42;eye.near=.04;eye.updateProjectionMatrix();
  for(const [label,distance] of [['near',2.1],['far',16]]){
    eye.position.copy(target).add(new Vector3(-.35,.14,1).applyQuaternion(player.quaternion).multiplyScalar(distance));
    eye.lookAt(target);take(label,eye);
    if(label==='far'){
      for(const skin of skins)skin.onBeforeRender=skin.onBeforeShadow=force;
      take('full',eye);
      skins.forEach((o,i)=>{o.onBeforeRender=o.onBeforeShadow=hooks[i];});
      take('return',eye);
    }
  }
  const restored=skins.every((o,i)=>!o.geometry.drawRange.start&&o.geometry.drawRange.count===counts[i]);
  return {results,photos,restored,counts,actors:actors.map(x=>x.userData.sculpt),players:w.fighters.length};
}

capture(match,'ROSTER_CAPTURE',s=>{
  assert.equal(s.players,6);assert.equal(s.actors.length,6);
  assert.equal(s.counts.length,2);
  assert(s.restored);
  const {full,far,return:again}=s.results;
  assert(full.triangles-far.triangles>90000);
  assert.equal(full.calls,far.calls);
  assert.equal(far.triangles,again.triangles);
  for(const frame of Object.values(s.results)){
    assert.equal(frame.error,0);assert(frame.triangles>0);
  }
}).catch(e=>{console.error(e);process.exitCode=1;});
