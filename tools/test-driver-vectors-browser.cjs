const assert=require('node:assert/strict');
const {capture}=require('./capture-scenes.cjs');

async function exercise(){
  const g=window.__omGame.game,m=g.match,{renderer,page}=g.stage;
  const options=g.input.options,gl=renderer.getContext();
  const {rulesFor}=await import('/src/modes/catalog.js');
  const {buildDriver}=await import('/src/drivers/rig.js');
  const {MARK}=await import('/src/config/ink.js');
  const {Color,HemisphereLight,PerspectiveCamera,Scene}=await import('three');
  const place=g.arenas.plan('Empty yard');
  m.go(place);await m.choose('hellblock',false);
  m.skipWarmUp=true;
  await m.fight(place,1,0,null,'hybrid',rulesFor('foot-roam'));
  g.play();g.loop.stop();
  for(let i=0;i<210;i++)m.tick();
  m.draw(1,1/60,1/60,false);
  const view=page.machines.find(v=>v.fighter===m.world.hero);
  const rig=view.driverRig;
  if(rig?.root.userData.sculpt!=='hellblock'||!rig.expression.isSkinnedMesh)throw Error('Missing RF25 arena rig');
  Object.assign(options,{quality:'medium',resolution:1,blur:true,motion:'full',reducedMotion:false});
  g.stage.configure();page.samples=0;

  const scene=new Scene(),camera=new PerspectiveCamera(33,4/3,.1,30);
  const twin=buildDriver('hellblock',false),fighter={alive:true,placement:1};
  if(twin.expression.material!==rig.expression.material)throw Error('Expected shared atlas material');
  const base=rig.expression.material;
  scene.background=new Color(0x343d43);
  scene.add(rig.root,twin.root,new HemisphereLight(0xf5eee6,0xa7aeba,2));
  page.machines=[view,{fighter,driverRig:twin}];
  rig.root.position.set(-.87,0,0);rig.root.rotation.set(0,0,0);
  twin.root.position.set(.87,0,0);
  for(const driver of [rig,twin]){
    driver.expression.morphTargetInfluences.fill(0);
    driver.bones.arm0.rotation.set(0,0,-.35);
    driver.bones.arm1.rotation.set(0,0,.35);
    for(const limb of driver.limbs)for(const item of limb.items)item.visible=false;
  }
  camera.position.set(0,1.02,4.9);camera.lookAt(0,1.02,0);
  const target=page.target,width=target.width,height=target.height;
  const data=new Uint8Array(width*height*4),withBlur=new Uint8Array(data.length);
  const sharp=new Uint8Array(data.length);
  const photos={},stats={};
  function surface(which){
    const pass=MARK.driver+which*MARK.step;
    let pixels=0,moving=0,escaped=0;
    for(let i=0;i<data.length;i+=4){
      const active=Math.abs(data[i+2]-128)>2||Math.abs(data[i+3]-128)>2;
      if(data[i]===pass){pixels++;if(active)moving++;}
      if(data[i]===MARK.scenery&&active)escaped++;
    }
    return {pixels,moving,escaped};
  }
  function draw(name,eye=camera,panel){
    page.draw(scene,eye,panel);
    if(rig.expression.material!==base||twin.expression.material!==base)throw Error('Material leaked out of draw');
    renderer.setRenderTarget(page.target);
    gl.readBuffer(gl.COLOR_ATTACHMENT1);
    gl.readPixels(0,0,panel?width/2:width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    renderer.setRenderTarget(null);
    stats[name]=[surface(0),surface(1)];
  }
  draw('first');draw('still');
  rig.bones.elbow0.rotation.x+=.31;
  rig.bones.hand0.rotation.x+=.19;
  draw('limb');
  photos.limb=renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
  gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,withBlur);
  options.blur=false;page.draw(scene,camera);
  gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,sharp);
  let blurred=0,blurOutside=0;
  for(let i=0;i<data.length;i+=4){
    const change=Math.max(Math.abs(withBlur[i]-sharp[i]),Math.abs(withBlur[i+1]-sharp[i+1]),
      Math.abs(withBlur[i+2]-sharp[i+2]));
    if(change<=1)continue;
    if(data[i]===MARK.driver&&(Math.abs(data[i+2]-128)>2||Math.abs(data[i+3]-128)>2))blurred++;
    else blurOutside++;
  }
  options.blur=true;draw('blurReturn');
  const close=camera.clone();
  close.position.set(-.87,1.85,1.3);close.lookAt(-.87,1.85,0);
  draw('morphFirst',close);
  rig.expression.morphTargetInfluences[rig.expression.morphTargetDictionary.Shout]=1;
  draw('morph',close);
  draw('wideReturn');
  camera.position.x+=.13;draw('pan');
  camera.position.z*=-1;camera.lookAt(0,1.02,0);draw('cut');
  camera.position.z*=-1;camera.lookAt(0,1.02,0);draw('cutReturn');
  rig.root.position.x+=.2;view.fighter.placement=(view.fighter.placement??0)+1;draw('placement');
  rig.root.position.y+=2.1;draw('jump');
  rig.root.position.y-=2.1;draw('jumpReturn');
  rig.root.visible=false;draw('hidden');
  rig.root.visible=true;rig.bones.arm0.rotation.z-=.24;draw('reappear');
  page.machines[0]={driverRig:rig,fighter:{alive:true,placement:view.fighter.placement}};
  rig.bones.arm0.rotation.z+=.24;draw('recycled');
  options.motion='reduced';camera.position.x+=.18;draw('reduced');
  const reduced=page.uniforms.uBlur.value;
  options.motion='full';draw('enabledFirst');
  page.compact=true;camera.position.x-=.18;draw('low');
  const low=page.uniforms.uBlur.value;
  page.compact=false;draw('lowReturn');

  const left=camera.clone(),right=camera.clone();
  left.aspect*=.5;right.aspect*=.5;
  left.updateProjectionMatrix();right.updateProjectionMatrix();
  right.position.x+=.3;right.lookAt(0,1.02,0);
  const panel=x=>({x,y:0,w:.5,h:1,split:true});
  const side=(key,eye,x)=>{data.fill(128);draw(key,eye,panel(x));};
  side('leftFirst',left,0);side('rightFirst',right,.5);
  left.position.x-=.15;side('leftPan',left,0);side('rightStill',right,.5);
  side('leftStill',left,0);side('leftAgain',left,0);side('leftSkipped',left,0);
  right.position.x+=.15;side('rightReturn',right,.5);
  draw('mainReturn');
  const clip=camera.clone();
  clip.near=4.1;clip.updateProjectionMatrix();
  rig.root.position.z=1.65;draw('clipped',clip);
  rig.root.position.z=.1;draw('clipReturn',clip);
  return {photos,stats,blurred,blurOutside,reduced,low,error:gl.getError()};
}

capture(exercise,'MOTION_CAPTURE',({stats,blurred,blurOutside,reduced,low,error})=>{
  const moving=Object.fromEntries(Object.entries(stats).map(([key,pair])=>[key,pair[0].moving]));
  console.log('Moving driver pixels',moving);
  for(const key of ['first','still','blurReturn','cut','cutReturn','placement','jump','jumpReturn','reappear',
    'recycled','enabledFirst','lowReturn','leftFirst','rightFirst','rightStill','rightReturn','mainReturn',
    'clipReturn']){
    assert(stats[key][0].pixels>100,key+' must show the rig');
    assert.equal(stats[key][0].moving,0,key+' must reset history');
  }
  for(const key of ['limb','morph','pan','leftPan'])assert(stats[key][0].moving>8,key+' must produce vectors');
  assert(stats.limb[0].moving<stats.limb[0].pixels*.33,'limb motion must stay local');
  assert.equal(stats.clipped[0].pixels,0,'near plane must hide the preceding pose');
  assert.equal(stats.limb[1].moving,0,'shared atlas rigs must retain independent history');
  for(const pair of Object.values(stats))for(const surface of pair)assert.equal(surface.escaped,0);
  assert(blurred>0,'driver velocity must reach the final blur pass');
  assert.equal(blurOutside,0,'post effect must stay on the moving limb');
  assert.equal(reduced,0);
  assert.equal(low,0);
  assert.equal(error,0);
  console.log('PASS localized RF25 limb and morph motion, camera cuts, actor recycling, and split history');
}, {width:672,height:504}).catch(error=>{console.error(error);process.exitCode=1;});
