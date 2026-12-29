async function survey({id,alt,slot,quality}){
  const g=window.__omGame.game,m=g.match,w=m.world,stage=g.stage,gl=stage.renderer.getContext();
  const {Vector3,Matrix4}=await import('three');
  const {rulesFor}=await import('/src/modes/catalog.js');
  const {createCommand}=await import('/src/core/input/actions.js');
  const {placeFighter}=await import('/src/core/sim.js');
  const {loadout}=await import('/src/drivers/kit.js');
  const {tickGuns}=await import('/src/weapons/guns.js');
  const {EFFECTS}=await import('/src/config/effects.js');
  const {SHARED}=await import('/src/render/ink/shared.js');
  const {activeBore,resetGunAim}=await import('/src/drivers/muzzle-pose.js');
  const {sampleHands}=await import('/src/render/strike-pose.js');
  const fail=(pass,message)=>{if(!pass)throw Error(id+' '+slot+' '+message);};
  const yard=g.arenas.plan('Empty yard'),opts=g.input.options;
  Object.assign(opts,{quality,resolution:1,flash:true,flashes:true,motion:'full',blur:false});
  stage.configure();stage.page.samples=0;
  g.loop.stop();m.skipWarmUp=true;m.go(yard);await m.choose(id,false);
  m.wear(id,{badges:{...m.player.badges,altOwned:true}},alt);
  await m.fight(yard,1,0,null,'hybrid',rulesFor('foot-roam'));
  g.play();g.loop.stop();
  for(let i=0;i<210;i++)m.tick();
  const f=w.hero;
  placeFighter(w,f,0,0,0,0);
  f.driver=loadout(id,slot,alt);f.arms.heat=0;f.arms.hot=false;f.arms.next=0;
  f.arms.firedAt=-1;f.body.grounded=true;
  const dt=1/60;
  const update=()=>m.draw(1,0,dt,false);
  for(let i=0;i<18;i++)m.draw(1,dt,dt,false);
  const view=stage.page.machines.find(v=>v.fighter===f),packet=[];
  const rig=view?.driverRig;
  fail(rig?.root.visible&&rig.root.userData.sculpt===id+(alt?'-alt':''),'did not render that RF25');
  w.events.on('bullet',s=>{if(s.by===f)packet.push(s);});
  const matrix=new Matrix4(),pivot=new Vector3(),dir=new Vector3(),p=new Vector3(),q=new Vector3();
  const findPool=n=>{
    let found;
    stage.scene.traverse(o=>{
      if(o.isInstancedMesh&&o.instanceMatrix.count===n&&((n===120&&o.material.fog===false)||n!==120))found=o;
    });
    return found;
  };
  const streak=findPool(120),flame=findPool(EFFECTS.tongues);
  fail(streak&&flame,'missing tracer/flame batches');
  function warm(camera){
    stage.follow(0,1.3,0,camera);stage.draw(null,camera);
    fail(gl.getError()===gl.NO_ERROR,'WebGL frame failed');
  }
  const eye=stage.camera.clone();
  eye.position.set(-2.62,1.78,2.24);eye.lookAt(-.24,1.34,.75);eye.fov=37;eye.updateProjectionMatrix();
  const cmd=createCommand();cmd.aimYaw=.11;cmd.aimPitch=-.09;
  w.time+=.04;
  tickGuns(f,cmd,true,dt,w);
  const s=packet.find(p=>p.first);
  fail(s,'ordinary tick did not emit bullets');
  m.draw(1,dt,dt,false);warm(eye);
  const mesh=rig.limbs[0].items[slot].children[0];
  const bore=activeBore(rig,{slot,side:f.arms.side,cycle:0});
  const muzzle=bore.mesh.localToWorld(new Vector3(...bore.at));
  const tip=bore.mesh.localToWorld(new Vector3(...bore.at).add(q.set(...bore.axis)));
  dir.subVectors(tip,muzzle).normalize();
  const lights=SHARED.lightPos.value;
  let lampError=Infinity;
  for(let i=0;i<SHARED.lampCount.value;i++){
    const pos=lights[i];
    lampError=Math.min(lampError,p.set(pos.x,pos.y,pos.z).distanceTo(muzzle));
  }
  fail(lampError<.0001,'muzzle light is off by '+lampError);
  const aim=q.set(s.x,s.y,s.z).sub(muzzle).normalize();
  const boreError=Math.acos(Math.max(-1,Math.min(1,aim.dot(dir))))*180/Math.PI;
  const options={start:null,flame:null,flash:null};
  const burst=stage.scene.getObjectByName('Driver muzzle bursts');
  const contactSamples=()=>{
    const data=w.strikePoses.get(f);
    return [...data.hands,...data.feet].flatMap(limb=>[...limb.from.toArray(),...limb.to.toArray()]);
  };
  fail(contactSamples().every(Number.isFinite),'missing finite armor contact samples');
  if(s.gun!=='flamer'){
    const program=stage.renderer.info.programs.find(p=>p.getAttributes().driverStreak);
    fail(!!program,'driver taper attribute inactive');
    fail(gl.getShaderSource(program.vertexShader)?.includes('transformed.xy*=mix'),'taper shader missing');
    streak.getMatrixAt(0,matrix);
    pivot.setFromMatrixPosition(matrix);
    const e=matrix.elements;
    const origin=pivot.clone().addScaledVector(p.set(e[8],e[9],e[10]),-.5);
    options.start=origin.distanceTo(muzzle);
    fail(options.start<.0002,'first presented tracer does not begin at the bore '+options.start);
  }
  let flameDistance=Infinity;
  for(let i=0;i<flame.count;i++){
    flame.getMatrixAt(i,matrix);
    p.setFromMatrixPosition(matrix);
    flameDistance=Math.min(flameDistance,p.distanceTo(muzzle));
  }
  if(s.gun==='flamer')options.flame=flameDistance;
  const isFlamer=s.gun==='flamer',burn=burst?.geometry.attributes.burn;
  fail(burst?.count===(isFlamer?2:1),'no visible directional effect');
  burst.getMatrixAt(0,matrix);
  options.flash=p.setFromMatrixPosition(matrix).distanceTo(muzzle);
  fail(options.flash<.0002,'muzzle effect is off the origin');
  const e=matrix.elements;
  const length=p.set(e[8],e[9],e[10]).length();
  fail(p.normalize().dot(dir)>.99999,'muzzle effect does not project along the bore');
  if(isFlamer){
    fail(burn.getZ(0)===1&&length>.9&&length<1.2,'no visible hot core within one metre');
    burst.getMatrixAt(1,matrix);
    const axial=p.setFromMatrixColumn(matrix,2).length(),range=p.set(s.x,s.y,s.z).distanceTo(muzzle);
    fail(burn.getZ(1)===2&&axial>range*.75&&axial<range,'no bounded layered stream toward the endpoint');
    fail(flameDistance>.35&&flameDistance<1.1,'no billow overlapping the downstream end of the core');
    const cells=flame.geometry.attributes.cell.array;
    fail(cells.slice(0,flame.count).filter(cell=>cell<0).length===3,'driver billows miss directional projection');
  }
  // A split panel uses the same physical bore, and does not re-emit a pending shot.
  const second=eye.clone();
  second.position.set(2.46,1.8,2.45);second.lookAt(0,1.24,.25);
  stage.drawHalf(eye,0);stage.drawHalf(second,1);
  fail(gl.getError()===gl.NO_ERROR,'split draw failed');
  const splitLights=SHARED.lightPos.value;
  fail(splitLights.slice(0,SHARED.lampCount.value).some(pos=>p.set(pos.x,pos.y,pos.z).distanceTo(muzzle)<.0001),
    'split lights disagree');
  opts.flashes=false;update();warm(eye);
  if(isFlamer)fail(burst.count===2&&burn.getX(0)<.58,'reduced flash must dim the jet and preserve its flame');
  else fail(burst.count===0,'driver flash still visible with flashes disabled');
  fail(!lights.slice(0,SHARED.lampCount.value).some(pos=>p.set(pos.x,pos.y,pos.z).distanceTo(muzzle)<.0001),
    'flash setting failed');
  for(let i=0;i<7;i++){
    w.time+=dt;update();
  }
  // Reconstruct the contact pose on the same engine rig before presentation offsets.
  resetGunAim(rig);
  const raw={time:w.time};
  sampleHands(raw,view);
  const live=w.strikePoses.get(f),stock=raw.strikePoses.get(f);
  const sweep=data=>[...data.hands,...data.feet].map(limb=>limb.to);
  fail(sweep(live).every((p,i)=>p.distanceTo(sweep(stock)[i])<1e-10),'visual aim altered armor contact');
  return {mesh:mesh.geometry.attributes.position.count,gun:s.gun,end:[s.x,s.y,s.z],
    stageOrigin:muzzle.toArray(),originalOrigin:[s.x0,s.y0,s.z0],boreError,lampError,...options};
}

const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {local}=require('./test-realism-browser.cjs');
const base=process.env.GAME_URL??'http://127.0.0.1:8783';
const cases=[
  {id:'bramble',alt:true,slot:1,quality:'medium'},
  {id:'skyreaver',alt:true,slot:1,quality:'medium'},
  {id:'skyreaver',alt:true,slot:2,quality:'medium'},
  {id:'hellblock',alt:false,slot:3,quality:'low'},
];

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-watchdog']});
  try{
    for(const spec of cases){
      const page=await browser.newPage({viewport:{width:960,height:540}}),errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{
        const message=m.text();
        if(/Shader Error|GL_INVALID|GL_FRAMEBUFFER|VALIDATE_STATUS/.test(message))errors.push(message);
      });
      try{
        await page.route('**/*',r=>r.abort());
        await local(page);
        await page.goto(base+'/?hook&smallArenaTest&arena=Empty%20yard',{timeout:120000});
        await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
        const stats=await page.evaluate(survey,spec);
        assert.deepEqual(errors,[]);
        console.log('PASS live driver muzzle',spec,stats);
      }finally{await page.close();}
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
