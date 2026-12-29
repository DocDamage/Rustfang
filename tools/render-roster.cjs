// Produce the selection grid from each actual pose, paint job and alternate. Run from the game root.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {local}=require('./test-realism-browser.cjs');

async function prepare(page){
  await local(page);
  await page.goto('http://127.0.0.1:8783/?hook&smallArenaTest&arena=Empty%20yard');
  await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
  return page.evaluate(async()=>{
    const g=window.__omGame.game;
    g.play();g.loop.stop();
    Object.assign(g.input.options,{quality:'high',resolution:1,blur:false,exposure:.81});
    g.stage.configure();
    const T=await import('three');
    const room=new T.Scene(),{renderer,page}=g.stage;
    const target=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,
      type:page.hdr?T.HalfFloatType:T.UnsignedByteType});
    const lens=new T.CubeCamera(.1,90,target);
    room.background=new T.Color(.023,.031,.048);
    // Flags, strip lights and reflectors only appear reflected in paint, glazing and metal.
    function card(x,y,z,w,h,power,r=1,g=1,b=1){
      const color=new T.Color().setRGB(r*power,g*power,b*power);
      const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color,side:T.DoubleSide}));
      m.position.set(x,y,z);
      m.lookAt(0,0,0);
      room.add(m);
    }
    card(0,-6,0,85,85,.095,1,.86,.73);
    card(-5,7,3,10,1.8,1.64,.89,.94,1);
    card(7,3,-4,10,.93,2.39);
    card(-8,1,-5,1.55,9,3.2,1,.92,.78);
    card(-4,2,-8,4,7,.51,.73,.85,1);
    card(-6,.3,8,12,.57,2.9);
    card(4,0,9,5,7,.48,.9,.93,1);
    card(4,2.7,8,6,.28,2.8);
    lens.update(renderer,room);
    window.rosterProbe=target;
    for(const mesh of room.children){mesh.geometry.dispose();mesh.material.dispose();}
    const {ALL_IDS}=await import('/src/config/fighters.js');
    const {appearances}=await import('/src/modes/appearance.js');
    return appearances(ALL_IDS);
  });
}

async function capture(entry){
  const g=window.__omGame.game,m=g.match,w=m.world;
  const {renderer,page,camera}=g.stage;
  const {forceForm}=await import('/src/modes/state.js');
  const {SHARED,inked}=await import('/src/render/ink/shared.js');
  const T=await import('three');
  await m.choose(entry.id,false);
  if(entry.alt)m.wear(entry.id,{badges:{...m.player.badges,altOwned:true}},true);
  forceForm(w.hero,'car');
  Object.assign(w.air,{minutes:831,water:0,rain:0});
  w.hero.yaw=0;
  w.hero.car.steer=entry.close==='steering'?1:0;
  m.draw(1,.3,.3,false);
  const view=page.machines[0],model=view.group,body=view.road.body,parent=model.parent;
  view.setDetail(0);
  const studio=new T.Scene(),light=new T.DirectionalLight(0xffead9,4.52);
  studio.background=new T.Color(0x1b242b);
  light.castShadow=true;
  body.castShadow=body.receiveShadow=true;
  light.shadow.bias=-.00016;
  renderer.shadowMap.needsUpdate=true;
  light.shadow.normalBias=.008;
  light.shadow.mapSize.set(1024,1024);
  const floor=new T.MeshLambertMaterial({color:0x343d47});
  const bounds=new T.Vector4();
  floor.onBeforeCompile=shader=>{
    shader.uniforms.footprint={value:bounds};
    shader.fragmentShader='uniform vec4 footprint;\n'+shader.fragmentShader.replace('// RF_FINISH',`
      vec2 dist=abs((P.xz-footprint.xy)/footprint.zw);
      float ambient=1.-smoothstep(.26,1.52,length(dist));
      float occlusion=1.-smoothstep(.67,1.13,max(dist.x,dist.y));
      base*=1.-.43*ambient-.48*occlusion;
      ao*=1.-.59*ambient-.32*occlusion;
      base*=1.-.73*smoothstep(2.,13.,length(dist));
      base*=.9+.17*fleck.r;
    `);
  };
  const ground=new T.Mesh(new T.PlaneGeometry(500,500),inked(floor));
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
  studio.add(ground,light,light.target,new T.HemisphereLight(0xc3dfff,0x756053,1.97),model);
  studio.updateMatrixWorld(true);
  body.skeleton.update();
  body.computeBoundingBox();
  const box=body.boundingBox.clone().applyMatrix4(body.matrixWorld),center=box.getCenter(new T.Vector3());
  if(!box.min.toArray().concat(box.max.toArray()).every(Number.isFinite))throw Error('Invalid pose '+entry.id);
  const eye=new T.Vector3(.77,.417,.853).normalize().applyAxisAngle(new T.Vector3(0,1,0),view.motion.yaw);
  const span=box.getSize(new T.Vector3());
  bounds.set(center.x,center.z,span.x*.52,span.z*.51);
  ground.position.copy(center);ground.position.y=box.min.y-.018;
  light.position.set(4,9,6).add(center);
  light.target.position.copy(center);
  light.shadow.camera.updateProjectionMatrix();
  camera.fov=28;
  camera.aspect=renderer.domElement.width/renderer.domElement.height;
  camera.updateProjectionMatrix();
  camera.position.copy(center).addScaledVector(eye,1.67*Math.max(span.x,span.z,span.y*1.64));
  camera.lookAt(center);
  camera.updateMatrixWorld();
  const point=new T.Vector3();
  // Perspective makes a projecting plow or front tyre much larger than its bounding box suggests.
  for(let pass=0;pass<2;pass++){
    let left=1,right=-1,top=-1,bottom=1;
    for(let i=0;i<body.geometry.attributes.position.count;i+=3){
      body.getVertexPosition(i,point).applyMatrix4(body.matrixWorld).project(camera);
      left=Math.min(left,point.x);right=Math.max(right,point.x);
      top=Math.max(top,point.y);bottom=Math.min(bottom,point.y);
    }
    const d=camera.position.distanceTo(center),h=d*Math.tan(camera.fov*Math.PI/360);
    const offset=new T.Vector3((left+right)*.5*h*camera.aspect,(top+bottom)*.5*h,0);
    center.add(offset.applyQuaternion(camera.quaternion));
    const fit=Math.max((right-left)*.56,(top-bottom)*.59);
    camera.position.copy(center).addScaledVector(eye,d*fit);
    camera.updateMatrixWorld();
  }
  if(['cockpit','profile','steering','driver'].includes(entry.close)){
    const pivot=body.skeleton.bones[view.parts.findIndex(p=>p.name==='cockpit'||p.name==='seat')];
    const at=new T.Vector3(.19,.35,.26).applyMatrix4(pivot.matrixWorld);
    const offset=entry.close==='profile'?new T.Vector3(2.28,.48,-.36):new T.Vector3(.89,1.62,1.07);
    if(entry.close==='driver'||entry.close==='steering'){
      const wheel=body.skeleton.bones[view.parts.findIndex(p=>p.handwheel)];
      at.setFromMatrixPosition(wheel.matrixWorld);
      offset.set(-.18,.246,-.415);
    }
    camera.position.copy(at).add(offset.applyAxisAngle(new T.Vector3(0,1,0),view.motion.yaw));
    camera.lookAt(at);
    camera.fov=offset.length()<1?58:31;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  if(entry.close==='engine'||entry.close==='boost'){
    const pivot=body.skeleton.bones[view.parts.findIndex(p=>p.name==='intake')];
    const at=new T.Vector3().setFromMatrixPosition(pivot.matrixWorld);
    at.y-=.125;
    const offset=new T.Vector3(.57,.28,1.37).applyAxisAngle(new T.Vector3(0,1,0),view.motion.yaw);
    camera.position.copy(at).add(offset);
    camera.lookAt(at);
    camera.fov=33;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    body.material.userData.induction.value=entry.close==='boost'?1:0;
  }
  if(entry.close==='wheel'){
    const i=view.parts.findIndex(p=>p.axle&&p.side>=0);
    const pivot=body.skeleton.bones[i];
    if(!pivot)throw Error('No wheel');
    const axle=new T.Vector3().setFromMatrixPosition(pivot.matrixWorld),radius=view.parts[i].radius;
    const offset=new T.Vector3(3.12,.49,1.44).multiplyScalar(radius);
    camera.position.copy(axle).add(offset.applyAxisAngle(new T.Vector3(0,1,0),view.motion.yaw));
    camera.lookAt(axle);
    camera.fov=38;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  SHARED.lampCount.value=0;
  SHARED.climate.value.set(0,0,0,0);
  SHARED.bladeSweep.value=entry.close==='wiper'?1:0;
  SHARED.probeMap.value=window.rosterProbe.texture;
  SHARED.probeStrength.value=1;
  page.draw(studio,camera);
  SHARED.probeMap.value=null;
  SHARED.probeStrength.value=0;
  const data=renderer.domElement.toDataURL('image/webp',.94).split(',')[1];
  parent.add(model);
  ground.geometry.dispose();ground.material.dispose();light.shadow.dispose();
  return {data,id:w.hero.def.id,alt:!!w.hero.variant,span:span.toArray(),error:renderer.getContext().getError()};
}

async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog']});
  const close=process.env.ROSTER_VIEW;
  if(close&&!process.env.ROSTER_CAPTURE)throw Error('Choose a separate ROSTER_CAPTURE for inspections');
  const dest=process.env.ROSTER_CAPTURE??'assets/roster';
  fs.mkdirSync(dest,{recursive:true});
  try{
    const errors=[];
    let entries;
    for(let start=0;!entries||start<entries.length;start+=10){
      const page=await browser.newPage({viewport:close?{width:1080,height:675}:{width:432,height:270}});
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(/GL_INVALID|Shader Error|NaN/.test(m.text()))errors.push(m.text().slice(0,512));});
      const roster=await prepare(page);
      entries??=roster.filter(e=>!process.env.ONLY||process.env.ONLY.split(',').includes(e.id));
      for(const e of entries.slice(start,start+10)){
        if(process.env.STOCK_ONLY&&e.alt)continue;
        const shot=await page.evaluate(capture,{...e,close});
        assert.equal(shot.id,e.id);
        assert.equal(shot.alt,e.alt);
        assert.equal(shot.error,0);
        assert.deepEqual(errors,[]);
        const bytes=Buffer.from(shot.data,'base64');
        console.log(e.key,bytes.length,shot.span.map(n=>n.toFixed(2)));
        assert(bytes.length>1600);
        fs.writeFileSync(path.join(dest,e.key+'.webp'),bytes);
      }
      await page.close();
    }
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
