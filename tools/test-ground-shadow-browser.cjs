const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {local}=require('./test-realism-browser.cjs');

async function exercise(){
  window.__omGame.game.loop.stop();
  const {MeshLambertMaterial}=await import('three');
  const {createColliders,addBlock,removeShape}=await import('/src/physics/colliders.js');
  const {shadeGround:update}=await import('/src/render/world/ground-shade.js');
  const colliders=createColliders(1000,{heightAt:()=>0}),trees=[];
  const plan={colliders,trees,stage:{theme:'elm'},geo:{}};
  const first={x:0,z:0,w:160,l:160},second={x:160,z:0,w:80,l:96};
  const face=addBlock(colliders,{x:59,z:39,y0:0,y1:8,hx:7,hz:2.4,yaw:.27});
  addBlock(colliders,{x:192,z:18,y0:0,y1:12,hx:3.8,hz:7,yaw:.14});
  for(const [x,z,kind] of [[7,24,'fir'],[135,76,'broadleaf'],[177,47,'palm']])trees.push({x,z,kind,h:8,w:3});
  const wrap=(tile,worldPlan)=>{
    const material=new MeshLambertMaterial();
    update(material,worldPlan,tile);
    const shader={vertexShader:'#include <uv_vertex>',fragmentShader:'#include <opaque_fragment>',uniforms:{}};
    material.onBeforeCompile(shader);
    return {material,map:shader.uniforms.shadowTile.value};
  };
  const bytes=map=>map.image.data??map.image.getContext('2d').getImageData(0,0,map.image.width,map.image.height).data;
  const surfaces=new Set(),get=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(kind,options){
    if(kind==='2d'&&options?.willReadFrequently)surfaces.add(this);
    return get.call(this,kind,options);
  };
  function distance(a,b){
    if(a.length!==b.length)throw Error('wrong dimensions');
    let sum=0,changed=0,peak=0;
    for(let i=0;i<a.length;i++){
      const d=Math.abs(a[i]-b[i]);sum+=d;changed+=Number(d>2);peak=Math.max(peak,d);
    }
    return {mae:sum/a.length,changed,peak};
  }
  try{
    const control={...plan,stage:{theme:'canvas-control'}};
    const originals=[first,second].map(tile=>wrap(tile,control));
    const next=[first,second].map(tile=>wrap(tile,plan));
    const initial=next.map(({map},i)=>distance(bytes(originals[i].map),bytes(map)));
    const original0=bytes(next[0].map).slice(),original1=bytes(next[1].map).slice(),mapped=next[0].map.image.data;
    removeShape(colliders,face);trees[0].ruin={down:true};
    originals[0].material.refreshShadow();next[0].material.refreshShadow();
    const change=distance(original0,bytes(next[0].map));
    const affected=distance(bytes(originals[0].map),bytes(next[0].map));
    const untouched=distance(original1,bytes(next[1].map));
    const format=next.every(({map},i)=>map.isDataTexture&&map.generateMipmaps&&!map.flipY&&
      map.minFilter===originals[i].map.minFilter&&map.magFilter===originals[i].map.magFilter&&
      map.image.width===originals[i].map.image.width&&map.image.height===originals[i].map.image.height);
    const stable=mapped===next[0].map.image.data;
    for(const tile of originals.concat(next))tile.material.dispose();
    return {canvases:surfaces.size,initial,affected,change,untouched,stable,format,
      released:next.every(({map})=>map.image.data===null)};
  }finally{HTMLCanvasElement.prototype.getContext=get;}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage();
    page.setDefaultNavigationTimeout(120000);
    await page.route('**/*',r=>r.abort());await local(page);
    await page.goto('http://127.0.0.1:8783/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
    const result=await page.evaluate(exercise);
    console.log(JSON.stringify(result,null,2));
    assert.equal(result.canvases,1);
    assert(result.stable&&result.format&&result.released);
    assert(result.change.changed>100);
    assert.deepEqual(result.untouched,{mae:0,changed:0,peak:0});
    assert([...result.initial,result.affected].every(x=>x.mae<.15));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
