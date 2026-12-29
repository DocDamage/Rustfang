const assert=require('node:assert/strict');
const {capture}=require('./capture-scenes.cjs');

async function survey({quality,views}){
  const g=window.__omGame.game,m=g.match,w=m.world;
  const {camera,renderer,scene}=g.stage;
  const {forceForm}=await import('/src/modes/state.js');
  const {venue,GRAND_PRIX,COLOSSEUM}=await import('/src/arena/venues.js');
  const {advanceAir}=await import('/src/physics/atmosphere.js');
  g.play();g.loop.stop();
  Object.assign(g.input.options,{quality,blur:false,resolution:quality==='low'?1.5:1});
  g.stage.configure();
  const plan=venue(GRAND_PRIX,'Time trial');
  m.go(plan);
  await m.choose('hellblock',false);
  const hero=w.hero;
  forceForm(hero,'car');
  Object.assign(hero.body,{x:-153,y:0,z:199,grounded:true,afloat:false});
  hero.yaw=Math.PI/2;
  const shapes=plan.colliders.list.length;
  m.draw(1,1/60,1/60,false);
  function visible(){
    let count=0;
    scene.traverseVisible(o=>{if(o.name==='Badlands')count++;});
    return count;
  }
  const active=visible(),gl=renderer.getContext(),photos={},metrics={};
  const shots=[
    ['start',[-161,2.8,202],[-112,6,197],817,.21],
    ['bridge',[-112,4.6,204],[-55,10,200],947,.23],
    ['bank',[242,5,105],[313,22,43],898,.17],
    ['sunset',[227,10,129],[42,22,201],1141,.2],
    ['clouds',[213,45,115],[335,96,204],920,.31],
    ['storm',[241,8,90],[288,23,52],1075,.81],
    ['floodlights',[-125,3.5,191],[-55,11,201],1370,.25],
    ['stands',[83,17,200],[-21,20,246],995,.16],
  ];
  camera.fov=56;camera.updateProjectionMatrix();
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
  m.go(venue(COLOSSEUM));
  const hidden=visible();
  m.go(plan);
  return {photos,metrics,hidden,same,active,restored:visible()};
}

capture(survey,'BADLANDS_CAPTURE',stats=>{
  assert(stats.same);
  for(const item of Object.values(stats.metrics))assert.equal(item.error,0);
  assert.equal(stats.active,1);
  assert.equal(stats.hidden,0);
  assert.equal(stats.restored,stats.active);
}).catch(e=>{console.error(e);process.exitCode=1;});
