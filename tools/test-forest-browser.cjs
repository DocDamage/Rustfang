const assert=require('node:assert/strict');
const {capture}=require('./capture-scenes.cjs');

async function survey({quality,views}){
  const g=window.__omGame.game,m=g.match,w=m.world;
  const {camera,renderer,scene}=g.stage;
  const {forceForm}=await import('/src/modes/state.js');
  const {timberWorld}=await import('/src/stages/world/timber-world.js');
  const {venue,COLOSSEUM}=await import('/src/arena/venues.js');
  const {advanceAir}=await import('/src/physics/atmosphere.js');
  g.play();g.loop.stop();
  Object.assign(g.input.options,{quality,blur:false,resolution:quality==='low'?1.5:1});
  g.stage.configure();
  const plan=timberWorld(),land=plan.colliders.land;
  plan.spawn={x:0,z:-451,yaw:0};
  m.go(plan);
  await m.choose('hellblock',false);
  const hero=w.hero;
  forceForm(hero,'car');
  Object.assign(hero.body,{x:0,y:land.heightAt(0,-451),z:-451,grounded:true,afloat:false});
  const shapes=plan.colliders.list.length;
  m.draw(1,1/60,1/60,false);
  const shared=new Set(),batches=[];
  function visible(){
    let count=0;
    scene.traverseVisible(o=>{
      if(o.userData.sharedConifers){
        shared.add(o.geometry);
        if(!batches.includes(o))batches.push(o);
        count+=o.count;
      }
    });
    return count;
  }
  const active=visible(),gl=renderer.getContext(),photos={},metrics={};
  const point=(x,z,y)=>[x,land.heightAt(x,z)+y,z];
  const t=plan.trees.filter(t=>t.x>0&&t.x<30&&t.h>19).sort((a,b)=>Math.abs(a.z+451)-Math.abs(b.z+451))[0];
  const shots=[
    ['highway',point(1,-442,2.2),point(-2,-485,6),840,.11],
    ['woods',point(-5,-449,4.4),point(45,-471,16),700,.15],
    ['fir',[t.x-6,t.y+3.4,t.z+3],[t.x,t.y+t.h*.33,t.z],940,.12],
    ['ridge',point(-4,-444,41),point(-78,-542,29),1048,.26],
    ['dusk',point(4,-440,3),point(-44,-454,18),1080,.13]
  ];
  camera.fov=57;camera.updateProjectionMatrix();
  for(const [name,eye,at,minutes,front] of shots){
    if(views&&!views.split(',').includes(name))continue;
    Object.assign(w.air,{minutes,front,water:front>.6?2.3:0,soil:0,temperature:21});
    advanceAir(w.air,0,w.place);
    g.stage.atmosphere(w);
    camera.position.set(...eye);camera.lookAt(...at);camera.updateMatrixWorld();
    g.stage.follow(...eye);
    g.stage.draw();
    const bytes=renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1];
    photos[name]=bytes;
    const {calls,triangles}=renderer.info.render;
    metrics[name]={calls,triangles,error:gl.getError()};
  }
  const same=plan.colliders.list.length===shapes;
  let disposed=0,retired=0;
  for(const geo of shared)geo.addEventListener('dispose',()=>disposed++);
  for(const o of batches)o.addEventListener('dispose',()=>retired++);
  const count=batches.length;
  m.scenery.view.update({x:990,z:973},[],0,0,-1,null,true);
  m.scenery.view.update(plan.spawn,[],0,0,-1,null,true);
  const restored=visible();
  const {scar}=await import('/src/city/scars.js');
  scar(w,t.x,t.y+1,t.z,1.4,t.ruin.strength*3,hero);
  m.scenery.view.update(plan.spawn,[],0,0,-1,null,true);
  const removed=restored-visible(),felled=t.ruin.down&&!w.colliders.list.includes(t.shape);
  g.stage.draw();
  if(gl.getError())throw Error('Forest damage left a graphics error');
  m.go(venue(COLOSSEUM));
  const hidden=visible();
  return {photos,metrics,hidden,same,active,count,restored,removed,felled,retired,disposed,buffers:shared.size};
}

capture(survey,'FOREST_CAPTURE',stats=>{
  assert(stats.same);
  for(const item of Object.values(stats.metrics))assert.equal(item.error,0);
  assert(stats.active>100&&stats.active>stats.count);
  assert.equal(stats.retired,stats.count);
  assert.equal(stats.disposed,0);
  assert(stats.buffers>0&&stats.buffers<=3);
  assert.equal(stats.hidden,0);
  assert.equal(stats.restored,stats.active);
  assert(stats.felled&&stats.removed===1);
}).catch(e=>{console.error(e);process.exitCode=1;});
