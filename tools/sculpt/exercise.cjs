// Run inside the current Street Free Roam match. No pose injection or synthetic joint rotations.
module.exports=async function exercise({id,alt,record,clip,blinkOnly}){
  const g=__omGame.game,m=g.match,w=m.world;
  const {ACT,createCommand}=await import('/src/core/input/actions.js');
  const {stepWorld}=await import('/src/core/sim.js');
  const {Vector3,Quaternion}=await import('three');
  const label=id+(alt?'-alt':'');
  const actor=g.stage.scene.children.find(o=>o.visible&&o.userData.sculpt===label);
  const retained=g.stage.scene.children.filter(o=>o.userData.sculpt).length;
  if(retained>9)throw Error('Unbounded driver cache '+retained);
  const parts=[];
  actor.traverse(o=>{if(o.isSkinnedMesh)parts.push(o);});
  const mesh=parts.find(o=>o.morphTargetDictionary?.Blink!==undefined);
  const skeleton=mesh.skeleton,bone=name=>skeleton.getBoneByName(name);
  const {sculptOf}=await import('/src/drivers/sculpts.js');
  const figure=sculptOf({id,alt})?.figure;
  const count=figure?.parts.length??11,joints=figure?.bones.length??32;
  if(parts.length!==count||skeleton.bones.length!==joints||parts.some(p=>p.skeleton!==skeleton))throw Error('Bad rig');
  if(figure&&figure.parts.some(x=>!parts.some(p=>p.name===x.name)))throw Error('Missing RF25 surface');
  const cmd=createCommand(),frames={},face=bone('face');
  const location=new Vector3(),faceAhead=new Vector3(),actorAhead=new Vector3(),attitude=new Quaternion();
  const faceHeight=()=>face.getWorldPosition(location).y-actor.position.y;
  const standing=faceHeight();
  const clearFace=()=>{
    faceAhead.set(0,0,1).applyQuaternion(face.getWorldQuaternion(attitude));
    actorAhead.set(0,0,1).applyQuaternion(actor.quaternion);
    return w.hero.state!=='down'&&faceHeight()>.76*standing&&actorAhead.dot(faceAhead)>.60;
  };
  let hit=0,blink=0,visibleBlink=0,air=false,skin=0,jaw=0;
  const first=bone('hand1').quaternion.clone();
  const pendants=figure?(figure.chains??[]).map(c=>c.bones.at(-1)):['hem0','lock1'];
  const swings=pendants.map(name=>({name,start:bone(name).quaternion.clone(),angle:0}));
  const draw=(key,close=false)=>{
    if(record&&g.stage.renderer.getPixelRatio()!==1)g.stage.renderer.setPixelRatio(1);
    const eye=g.stage.camera.clone(),target=face.getWorldPosition(actor.position.clone());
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
    if(!blinkOnly){
      cmd.pressed=j===0?ACT.light:j===64?ACT.jump:0;
      cmd.held=j>=64&&j<77?ACT.jump:0;cmd.released=j===77?ACT.jump:0;
      cmd.moveY=j>=36&&j<96?.9:0;
    }
    stepWorld(w,[cmd]);
    m.draw(1,1/60,1/60,false);
    actor.updateMatrixWorld(true);
    const shout=mesh.morphTargetInfluences[mesh.morphTargetDictionary.Shout];
    const lid=mesh.morphTargetInfluences[mesh.morphTargetDictionary.Blink];
    if(record&&lid>.78&&lid>visibleBlink&&clearFace()){
      visibleBlink=lid;
      draw('blink',true);
      if(blinkOnly)break;
    }
    if(blinkOnly)continue;
    blink=Math.max(blink,lid);hit=Math.max(hit,shout);
    if(figure)jaw=Math.max(jaw,Math.abs(bone('jaw').rotation.x));
    for(const p of swings)p.angle=Math.max(p.angle,p.start.angleTo(bone(p.name).quaternion));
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
    if(record&&j===13)draw('face',true);
  }
  if(blinkOnly){
    if(!frames.blink)throw Error('No standing blink recorded for '+label);
  }else if(!frames.strike||hit<.5||blink<.78||!air||skin<=.08||(figure&&jaw<.04)||swings.some(p=>p.angle<=.018))
    throw Error(JSON.stringify({label,hit,blink,air,skin,jaw,swings}));
  const gl=g.stage.renderer.getContext();gl.finish();
  if(gl.isContextLost()||gl.getError())throw Error('WebGL error '+label);
  return record?frames:{};
};
