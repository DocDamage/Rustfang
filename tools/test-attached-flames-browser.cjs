const assert=require('node:assert/strict');
const {capture}=require('./capture-scenes.cjs');

async function survey({alt}){
  const g=window.__omGame.game,m=g.match,w=m.world,stage=g.stage;
  const {rulesFor}=await import('/src/modes/catalog.js');
  const {stepWorld}=await import('/src/core/sim.js');
  const {ACT,createCommand}=await import('/src/core/input/actions.js');
  const {forceForm}=await import('/src/modes/state.js');
  const {EFFECTS}=await import('/src/config/effects.js');
  const {Vector3}=await import('three');
  const id='greasetrap',label=id+(alt?'-alt':''),dt=1/60,photos={};
  const place=g.arenas.plan('Empty yard');
  g.loop.stop();m.skipWarmUp=true;w.rng.next=()=>.999;
  m.go(place);await m.choose(id,false);
  m.wear(id,{badges:{...m.player.badges,altOwned:true}},alt);
  await m.fight(place,1,0,null,'hybrid',rulesFor('foot-roam'));g.play();g.loop.stop();
  for(let i=0;i<210;i++)m.tick();
  const f=w.hero,driver=f.driver;
  const draw=(n=1)=>{for(let i=0;i<n;i++)m.draw(1,dt,dt,false);};
  draw(12);
  stage.page.samples=0;
  const rig=stage.page.machines.find(v=>v.fighter===f);
  const model=rig.driverRig?.root;
  if(!driver||model?.userData.sculpt!==label||rig.jets.length!==2)throw Error('Missing Gino and burner pair');
  const meshes=[];
  stage.scene.traverse(o=>{
    if(o.isMesh&&o.renderOrder===2&&o.material?.isMeshBasicMaterial
      &&[EFFECTS.flame,EFFECTS.flameCore].includes(o.material.color.getHex()))meshes.push(o);
  });
  if(meshes.length!==4)throw Error('Expected two shell/core pairs');
  function state(){
    return {machine:rig.group.visible,driver:model.visible,
      shell:meshes.filter(o=>o.visible&&o.material.color.getHex()===EFFECTS.flame).length,
      core:meshes.filter(o=>o.visible&&o.material.color.getHex()===EFFECTS.flameCore).length};
  }
  function photo(name,target,direction,range){
    const eye=stage.camera.clone();
    eye.position.copy(target).add(new Vector3(...direction).multiplyScalar(range));
    eye.fov=34;eye.near=.032;eye.updateProjectionMatrix();
    eye.lookAt(target);stage.draw(null,eye);
    photos[name]=stage.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
  }
  const target=(height)=>new Vector3(f.body.x,f.body.y+height,f.body.z);
  const expose=(form,boost)=>{
    f.driver=null;forceForm(f,form);
    f.car.boosting=boost;
  };
  expose('car',true);draw(5);
  const car=state();
  photo('greasetrap-car-boost',target(.93),[.7,.32,-1],10);
  f.driver=driver;forceForm(f,'robot');draw();
  const hidden=state();
  // Re-enter on one tick without thrust. Cooling by elapsed time alone is too slow.
  expose('car',false);draw();
  const cold=state();
  f.car.boosting=true;draw(5);
  const restarted=state();

  expose('robot',false);
  f.body.grounded=false;f.body.vy=4;draw(9);
  const robot=state();
  photo('greasetrap-robot-thrust',target(2),[.7,.22,-1],10);

  f.driver=driver;
  f.body.grounded=true;f.body.vy=0;draw();
  const cmd=createCommand(),sculpt=rig.driverRig;
  cmd.aimYaw=f.yaw;
  const motion={};
  const pivot=sculpt.bones.face;
  const glance=(name,close)=>{
    const aim=pivot.getWorldPosition(new Vector3());
    aim.y+=close?.097:-.58;
    const offset=new Vector3(-.28,.08,1).applyQuaternion(model.quaternion);
    photo(label+'-'+name,aim,offset.toArray(),close?1.36:4.41);
    motion[name]={...state(),power:Math.min(...rig.jets.map(j=>j.power))};
  };
  for(let j=0;j<274;j++){
    cmd.pressed=j===0?ACT.light:j===64?ACT.jump:0;
    cmd.held=j>=64&&j<77?ACT.jump:0;cmd.released=j===77?ACT.jump:0;
    cmd.moveY=j>=36&&j<96?.9:0;
    stepWorld(w,[cmd]);draw();model.updateMatrixWorld(true);
    const lids=sculpt.expression.morphTargetInfluences[sculpt.expression.morphTargetDictionary.Blink];
    if(!motion.jump&&!f.body.grounded&&j>76)glance('jump',false);
    if(!motion.blink&&lids>.88)glance('blink',true);
    if(motion.jump&&motion.blink)break;
  }
  const gl=stage.renderer.getContext();
  gl.finish();
  return {photos,car,hidden,cold,restarted,robot,motion,error:gl.getError()};
}

capture(survey,'FLAME_CAPTURE',({car,hidden,cold,restarted,robot,motion,error})=>{
  const lit={machine:true,driver:false,shell:2,core:2};
  const gone={machine:false,driver:true,shell:0,core:0};
  assert.deepEqual(car,lit);
  assert.deepEqual(hidden,gone);
  assert.deepEqual(cold,{machine:true,driver:false,shell:0,core:0});
  assert.deepEqual(restarted,lit);
  assert.deepEqual(robot,lit);
  for(const name of ['jump','blink']){
    const {power,...state}=motion[name];
    assert.deepEqual(state,gone);
    assert(power>.06,'The hidden rig must still request thrust to exercise the regression');
  }
  assert.equal(error,0);
},{width:768,height:768}).catch(e=>{console.error(e);process.exitCode=1;});
