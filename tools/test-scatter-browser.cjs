const assert=require('node:assert/strict');
const {capture}=require('./capture-scenes.cjs');

async function survey(){
  const g=window.__omGame.game;
  const {renderer,page,camera}=g.stage;
  const {SHARED}=await import('/src/render/ink/shared.js');
  const {prepareSculpt,sculptOf,mount}=await import('/src/drivers/sculpts.js');
  const {conifers}=await import('/src/render/world/conifers.js');
  const {treeMesh}=await import('/src/render/world/dressing.js');
  const {foliage}=await import('/src/render/world/foliage.js');
  const T=await import('three');
  g.play();g.loop.stop();
  Object.assign(g.input.options,{quality:'high',blur:false,resolution:1});
  g.stage.configure();
  const gl=renderer.getContext(),photos={},metrics={};
  const scene=new T.Scene();
  scene.background=new T.Color(0x343d43);
  const lamp=new T.DirectionalLight(0xffe5bd,4.1);
  lamp.position.set(-.92,.41,-.72);
  scene.add(lamp,new T.HemisphereLight(0xe6efff,0xe2b591,1.13));
  SHARED.inkTime.value=7;
  SHARED.lampCount.value=0;
  SHARED.climate.value.set(0,0,0,0);
  camera.near=.01;
  camera.fov=32;
  camera.updateProjectionMatrix();
  const sample={value:1};
  function patch(mat){
    const before=mat.onBeforeCompile;
    mat.onBeforeCompile=(shader,r)=>{
      before.call(mat,shader,r);
      shader.uniforms.scatteringEnabled=sample;
      shader.fragmentShader='uniform float scatteringEnabled;\n'+
        shader.fragmentShader.replace('+scattered+direct*','+scatteringEnabled*scattered+direct*');
    };
    mat.customProgramCacheKey=()=>mat.uuid;
    mat.needsUpdate=true;
  }
  function compare(name,model,eye,aim){
    patch(model.material);
    camera.position.set(...eye);
    camera.lookAt(...aim);camera.updateMatrixWorld();
    const render=(amount,power,key)=>{
      sample.value=amount;
      lamp.intensity=power;
      page.draw(scene,camera);
      const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
      gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data);
      if(key)photos[key]=renderer.domElement.toDataURL('image/jpeg',.98).split(',')[1];
      return data;
    };
    const baseline=render(0,4.1,name+'-off'),lit=render(1,4.1,name);
    const dark=render(0,0),control=render(1,0);
    let changed=0,peak=0,darkDelta=0;
    for(let i=0;i<lit.length;i+=4){
      const d=Math.abs(lit[i]-baseline[i]);
      if(d>2)changed++;
      peak=Math.max(peak,d);
      darkDelta=Math.max(darkDelta,Math.abs(dark[i]-control[i]));
    }
    metrics[name]={changed,peak,darkDelta,error:gl.getError()};
    scene.remove(model);
  }
  for(const id of ['hellblock','scent-trail']){
    await prepareSculpt(id);
    const model=mount(scene,sculptOf({id,alt:false}).face);
    const box=new T.Box3().setFromObject(model);
    const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
    const span=Math.max(size.y,size.x*.64);
    const offset=new T.Vector3(-.89,.01,1.71).multiplyScalar(span);
    compare(id,model,offset.add(center).toArray(),center.toArray());
  }
  const fir=conifers([{x:0,y:0,z:0,w:3,h:16,age:.71,kind:'pine'}]);
  scene.add(fir);
  compare('pine',fir,[-.44,4.7,7],[.3,5.7,0]);
  const leaf=new T.Mesh(treeMesh([{x:0,y:0,z:0,w:3,h:10,kind:'broadleaf'}]),foliage);
  scene.add(leaf);
  compare('oak',leaf,[0,5,9],[0,7,0]);
  return {photos,metrics};
}

capture(survey,'SCATTER_CAPTURE',stats=>{
  for(const {changed,peak,darkDelta,error} of Object.values(stats.metrics)){
    assert.equal(error,0);
    assert(changed>100&&peak>=5);
    assert.equal(darkDelta,0);
  }
}).catch(e=>{console.error(e);process.exitCode=1;});
