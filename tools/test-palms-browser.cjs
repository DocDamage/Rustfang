// Run from the project root with NODE_PATH, CHROMIUM_PATH and local THREE_DIR.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {local}=require('./test-realism-browser.cjs');

async function verify(){
  const {PerspectiveCamera,ShaderLib,Vector3}=await import('three');
  const {createWorld,setPlace}=await import('/src/core/sim.js');
  const {createStage}=await import('/src/render/stage.js');
  const {createWorldView}=await import('/src/render/world/world-view.js');
  const {palmGeometry}=await import('/src/render/world/palm-shape.js');
  const {isResortPalm}=await import('/src/render/world/palms.js');
  const {neonCircuit}=await import('/src/stages/world/neon-circuit.js');
  const {griftworld}=await import('/src/stages/world/griftworld.js');
  const say=(pass,label)=>{if(!pass)throw Error(label);};
  let plan=neonCircuit();
  const world=createWorld(349,plan),options={quality:'high',resolution:1,motion:'full',blur:false};
  const stage=createStage(document.querySelector('canvas'),options),view=createWorldView(plan,null,world,stage.quality);
  const {renderer,camera}=stage,gl=renderer.getContext();
  stage.scene.add(view.root);
  const pick=()=>plan.trees.find(t=>t.kind==='palm'&&Math.abs(t.z-300)<24&&t.x>0);
  let tree=pick();
  say(tree?.ruin?.kind==='tree','Palms must retain their original tree collision owner');
  const aim=new Vector3(tree.x,tree.y+tree.h*.57,tree.z);
  camera.position.set(tree.x-13,tree.y+3.4,tree.z+14);camera.lookAt(aim);
  const follow=new PerspectiveCamera(camera.fov,camera.aspect, .3,700);
  follow.position.set(tree.x+9,tree.y+3.4,tree.z-65);follow.lookAt(aim);
  const update=(other=null)=>view.update(camera.position,[],0,8,-1,other?.position,true);
  const batches=()=>{
    const result=[];
    view.root.traverse(m=>{if(m.userData.palmCount)result.push(m);});
    return result;
  };
  const total=()=>batches().reduce((sum,m)=>sum+m.userData.palmCount,0);
  function draw(){
    stage.atmosphere(world);
    stage.follow(aim.x,aim.y,aim.z);
    stage.draw();
    say(gl.getError()===gl.NO_ERROR&&!gl.isContextLost(),'Draw produced a WebGL error');
  }
  function pixels(){
    const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
    draw();
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data);
    return data;
  }
  function difference(a,b){
    let changed=0;
    for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>24)changed++;
    return changed;
  }
  const fixed=performance.now.bind(performance);
  performance.now=()=>8021;
  try{
    view.show(plan);update();
    const initial=batches(),close=initial.find(m=>m.userData.palmLevel===2);
    const far=initial.filter(m=>m.userData.palmLevel===0);
    const shared=far[0]?.geometry;
    say(close?.castShadow&&close.receiveShadow&&far.length>1,'Expected near shadow caster and distant cells');
    say(far.every(m=>m.isInstancedMesh&&m.geometry===shared),'Far cells must share one instanced template');

    const shaders=[ShaderLib.lambert,ShaderLib.depth].map(s=>({
      uniforms:{},vertexShader:s.vertexShader,fragmentShader:s.fragmentShader,
    }));
    [close.material,close.customDepthMaterial].forEach((m,i)=>m.onBeforeCompile(shaders[i],renderer));
    const bend=s=>s.vertexShader.split('palmUv=uv;')[1]?.split('transformed+=palmLeaf*lever*sway;')[0];
    say(bend(shaders[0])===bend(shaders[1])&&bend(shaders[0])?.includes('dot(push,across)'),'Wind must match depth');
    say(shaders[0].uniforms.palmWind===shaders[1].uniforms.palmWind,'One wind value must feed both passes');
    say(shaders[1].fragmentShader.includes('if(blade.a<.29)discard;'),'Leaf holes must cast holes');
    say(close.geometry.boundingSphere.radius>.8&&far.every(m=>m.boundingSphere.radius>.8),'Padded palm bounds');
    const quiet=pixels();
    world.air.wx=-.02;world.air.wz=-.014;update();
    draw();
    world.air.wx=28;world.air.wz=-15;update();
    const windy=pixels(),moved=difference(quiet,windy);
    say(moved>20,'Strong wind must change pixels');
    say(difference(windy,pixels())===0,'Fixed camera and phase must stay repeatable');

    const original=palmGeometry([tree],2),again=palmGeometry([{...tree}],2),compact=palmGeometry([tree],1);
    const vertices=g=>g.getAttribute('position').array;
    say(vertices(original).every((v,i)=>Number.isFinite(v)&&v===vertices(again)[i]),'Deterministic geometry');
    say(original.index.count>compact.index.count&&compact.index.count>shared.index.count,'Distinct detail budgets');
    const perTree=[shared.index.count/3,compact.index.count/3,original.index.count/3];
    for(const g of [original,again,compact])g.dispose();

    const shapes=plan.colliders.list,shape=tree.shape;
    const neighbor=plan.trees.find(t=>t!==tree&&t.kind==='palm'&&Math.hypot(t.x-tree.x,t.z-tree.z)<64);
    const before=total(),owned=new Set(initial.filter(m=>!m.isInstancedMesh).map(m=>m.geometry));
    const released=new Set();let sharedDisposed=false;
    for(const g of owned)g.addEventListener('dispose',()=>released.add(g));
    shared.addEventListener('dispose',()=>{sharedDisposed=true;});
    say(shapes[shape.index]===shape&&neighbor?.shape,'Expected both registered trunk collisions');
    world.ruin.hurt(tree.x,tree.y+1.4,tree.z,.42,tree.ruin.strength+1,null);
    update();
    say(tree.ruin.down&&shapes[shape.index]!==shape&&total()===before-1,'Felling must remove collision and one palm');
    say(!neighbor.ruin.down&&shapes[neighbor.shape.index]===neighbor.shape,'Neighbor palm must stay intact');
    const fallen=pixels();say(difference(windy,fallen)>100,'Rendered crown and trunk must disappear');

    plan=neonCircuit();setPlace(world,plan);view.show(plan);tree=pick();update();
    say(total()===before&&!tree.ruin.down&&plan.colliders.list[tree.shape.index]===tree.shape,'Reload restored palm');
    say(released.size===owned.size&&!sharedDisposed,'Stream reload disposes cell geometry and retains shared meshes');
    say(batches().some(m=>m.isInstancedMesh&&m.geometry===shared),'Far template must survive reload');
    stage.follow(aim.x,aim.y,aim.z);stage.drawHalf(camera,0);
    update(follow);
    stage.follow(aim.x,aim.y,aim.z,follow);stage.drawHalf(follow,1);
    say(gl.getError()===gl.NO_ERROR,'Split shadows or foliage produced a WebGL error');

    // A different quality step gets compact geometry even for the same location.
    options.quality='low';stage.configure();
    update();
    say(batches().length&&batches().every(m=>m.userData.palmLevel===0),'Low must exclusively use far palm batches');
    draw();
    const park=griftworld(),fruit=park.coast.find(isResortPalm);
    say(fruit?.art.filter(p=>p[0]==='ball').length===3,'Expected the original resort fruit record');
    setPlace(world,park);view.show(park);
    camera.position.set(fruit.x+10,fruit.y+3.5,fruit.z+12);
    aim.set(fruit.x,fruit.y+4,fruit.z);camera.lookAt(aim);update();draw();
    const parkPalms=total();
    say(parkPalms>0&&fruit.ruin.kind==='coast','Resort palms retain their coast owner');
    world.ruin.hurt(fruit.x,fruit.y+1.4,fruit.z,.42,fruit.ruin.strength+1,null);
    update();
    say(fruit.ruin.down&&total()===parkPalms-1,'Resort tree and fruit must stream out together');
    draw();
    return {before,perTree,moved,parkPalms};
  }finally{performance.now=fixed;}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:[
    '--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-timer-throttling']});
  try{
    const page=await browser.newPage({viewport:{width:720,height:480}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{
      if(/Shader Error|GL_INVALID|VALIDATE_STATUS|context lost/i.test(m.text()))errors.push(m.text());
    });
    await page.route('**/*',r=>r.abort());
    await local(page);
    await page.route('http://127.0.0.1:8783/palm-test',r=>r.fulfill({contentType:'text/html',body:`
      <!doctype html><style>body{margin:0}canvas{width:100vw;height:100vh}</style>
      <script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
      "three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script><canvas></canvas>`}));
    await page.goto('http://127.0.0.1:8783/palm-test',{timeout:120000});
    const result=await page.evaluate(verify);
    assert.deepEqual(errors,[]);
    console.log('PASS palms',JSON.stringify(result));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
