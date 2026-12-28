// Run inside the current Street Free Roam match. No pose injection or synthetic joint rotations.
module.exports=async function exercise({id,alt,record,clip}){
  const g=__omGame.game,m=g.match,w=m.world;
  const {ACT,createCommand}=await import('/src/core/input/actions.js');
  const {stepWorld}=await import('/src/core/sim.js');
  const label=id+(alt?'-alt':'');
  const actor=g.stage.scene.children.find(o=>o.visible&&o.userData.sculpt===label);
  const retained=g.stage.scene.children.filter(o=>o.userData.sculpt).length;
  if(retained>9)throw Error('Unbounded driver cache '+retained);
  const parts=[];
  actor.traverse(o=>{if(o.isSkinnedMesh)parts.push(o);});
  const mesh=parts.find(o=>o.morphTargetDictionary?.Blink!==undefined);
  const skeleton=mesh.skeleton,bone=name=>skeleton.getBoneByName(name);
  if(parts.length!==11||skeleton.bones.length!==32||parts.some(p=>p.skeleton!==skeleton))throw Error('Bad rig');
  const cmd=createCommand(),frames={};
  let hit=0,blink=0,air=false,skin=0,cloth=0,hair=0;
  const first=bone('hand1').quaternion.clone();
  const garment=bone('hem0').quaternion.clone(),locks=bone('lock1').quaternion.clone();
  const draw=(key,close=false)=>{
    const eye=g.stage.camera.clone(),target=bone('face').getWorldPosition(actor.position.clone());
    target.y+=close?.097:-.58;
    eye.fov=34;eye.near=.032;eye.updateProjectionMatrix();
    eye.position.set(-.28,.08,1).applyQuaternion(actor.quaternion);
    eye.position.multiplyScalar(close?1.36:4.41).add(target);eye.lookAt(target);
    g.stage.draw(null,eye);
    if(record)frames[key]=g.stage.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1];
  };
  if(clip)g.stage.renderer.setPixelRatio(1);
  cmd.aimYaw=w.hero.yaw;
  for(let j=0;j<274;j++){
    cmd.pressed=j===0?ACT.light:j===64?ACT.jump:0;
    cmd.held=j>=64&&j<77?ACT.jump:0;cmd.released=j===77?ACT.jump:0;
    cmd.moveY=j>=36&&j<96?.9:0;
    stepWorld(w,[cmd]);
    m.draw(1,1/60,1/60,false);
    actor.updateMatrixWorld(true);
    const shout=mesh.morphTargetInfluences[mesh.morphTargetDictionary.Shout];
    const lid=mesh.morphTargetInfluences[mesh.morphTargetDictionary.Blink];
    blink=Math.max(blink,lid);hit=Math.max(hit,shout);
    cloth=Math.max(cloth,garment.angleTo(bone('hem0').quaternion));
    hair=Math.max(hair,locks.angleTo(bone('lock1').quaternion));
    skin=Math.max(skin,first.angleTo(bone('hand1').quaternion));
    if(clip&&j%3===0){
      draw('current',j<36||j>=171);
      await window.saveMotionFrame(j/3,frames.current);
      delete frames.current;
    }
    if(j<33&&shout>.5&&!frames.strike) {draw('strike');frames.strike||='drawn';}
    if(!air&&!w.hero.body.grounded&&j>76){
      air=true;
      if(record)draw('jump');
    }
    if(record&&lid>.88&&!frames.blink)draw('blink',true);
    if(record&&j===13)draw('face',true);
  }
  if(!frames.strike||hit<.5||blink<.78||!air||!(skin>.08&&cloth>.018&&hair>.018))
    throw Error(JSON.stringify({label,hit,blink,air,skin,cloth,hair}));
  const gl=g.stage.renderer.getContext();gl.finish();
  if(gl.isContextLost()||gl.getError())throw Error('WebGL error '+label);
  return record?frames:{};
};
