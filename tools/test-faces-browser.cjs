const assert=require('node:assert/strict');
const {capture}=require('./capture-scenes.cjs');

async function survey({views,quality,alt,driver}){
  const g=window.__omGame.game;
  const {page,renderer,camera}=g.stage;
  const T=await import('three');
  const {prepareSculpt,releaseSculpt,sculptOf}=await import('/src/drivers/sculpts.js');
  const {buildDriver}=await import('/src/drivers/rig.js');
  const {SHARED}=await import('/src/render/ink/shared.js');
  g.play();g.loop.stop();
  Object.assign(g.input.options,{quality,blur:false,resolution:1});
  g.stage.configure();
  const gl=renderer.getContext(),photos={},metrics={};
  const studio=new T.Scene();
  studio.background=new T.Color(0x343d43);
  const lamp=new T.DirectionalLight(0xffede0,2.56);
  lamp.position.set(-.75,1.1,1.7);
  studio.add(lamp,new T.HemisphereLight(0xe6efff,0xe2b591,1.51));
  SHARED.lampCount.value=0;
  SHARED.climate.value.set(0,0,0,0);
  camera.near=.01;camera.fov=29;camera.updateProjectionMatrix();
  const modes=['front','angle','other','side','Blink','Focus','Surprise','Look','Shout'];
  const body={stance:[0,1,4.37],quarter:[.84,1,4.45],profile:[1.565,1,4.4],back:[3.14,1,4.38],
    waist:[.24,1.38,2.28],boot:[.66,.39,1.77],upper:[-.38,1.57,2.32],hood:[2.94,1.35,2.34]};
  const muckBody={waist:[.24,.90,2.28],upper:[-.38,1.38,2.40],hood:[2.94,1.22,2.44]};
  const bubbaBody={stance:[0,1.18,4.95],quarter:[.84,1.18,4.957],profile:[1.565,1.18,4.953],back:[3.14,1.18,4.952],
    waist:[.24,1.24,2.95],boot:[.66,.39,1.77],upper:[-.38,1.62,2.94],hood:[2.94,1.60,2.83]};
  const idaBody={stance:[0,.88,3.82],quarter:[.84,.88,3.82],profile:[1.565,.88,3.82],back:[3.14,.88,3.82],
    waist:[.24,.94,2.33],boot:[.66,.34,1.41],upper:[-.38,1.318,2.139],hood:[2.94,1.348,2.139]};
  const gusHead=alt?1.658:1.654,gusHeight=alt?.966:.935,gusDistance=alt?4.14:4.02;
  const gusBody={stance:[0,gusHeight,gusDistance],quarter:[.84,gusHeight,gusDistance],
    profile:[1.56,gusHeight,gusDistance],back:[3.14,gusHeight,gusDistance],
    waist:[.24,gusHeight*1.07,gusDistance*.61],boot:[.66,.34,gusDistance*.37],
    upper:[-.38,gusHead-.28,gusDistance*.56],hood:[2.94,gusHead-.25,gusDistance*.56]};
  const jetHead=alt?1.957:1.93,jetHeight=alt?1.063:1.04,jetDistance=alt?4.72:4.52;
  const jetBody={stance:[0,jetHeight,jetDistance],quarter:[.84,jetHeight,jetDistance],
    profile:[1.56,jetHeight,jetDistance],back:[3.14,jetHeight,jetDistance],
    waist:[.24,jetHeight*1.07,jetDistance*.61],boot:[.66,.34,jetDistance*.37],
    upper:[-.38,jetHead-.28,jetDistance*.56],hood:[2.94,jetHead-.25,jetDistance*.56]};
  const dellaBody={stance:[0,1.005,4.31],quarter:[.84,1.005,4.31],profile:[1.56,1.005,4.31],back:[3.14,1.005,4.31],
    waist:[.24,1.07535,2.6291],boot:[.66,.34,1.5947],upper:[-.38,1.568,2.4136],hood:[2.94,1.598,2.4136]};
  const shots=views?views.split(','):modes;
  if(shots.some(x=>!modes.includes(x)&&!Object.hasOwn(body,x)))throw Error('Unknown view');
  await prepareSculpt(driver,alt);
  const model=buildDriver(driver,alt);
  const vivi=driver==='sawtooth',gino=driver==='greasetrap',nell=driver==='skidrift';
  const silas=driver==='pallbearer',hank=driver==='gallows',muck=driver==='guttermaw';
  const bubba=driver==='tombhaul',kite=driver==='skyreaver',leon=driver==='blacktop';
  const ida=driver==='warbringer';
  const jet=driver==='machwraith',gus=driver==='earthmover';
  const della=driver==='railreaper';
  const m=model.expression;
  const {figure}=sculptOf(model.d);
  const {finishKind}=m.geometry.attributes;
  const tags=Array.from(new Set(finishKind.array)).sort((a,b)=>a-b);
  const morphs=m.geometry.morphAttributes.position.map(a=>[a.name,a.array.some(n=>n!==0)]);
  const keys=m.morphTargetDictionary;
  const target=new T.Vector3();
  studio.add(model.root);
  if(gino||nell||leon||ida||della)for(const part of model.limbs)for(const item of part.items)item.visible=false;
  for(const shot of shots){
    for(const [key,i] of Object.entries(keys))m.morphTargetInfluences[i]=shot===key?1:0;
    model.bones.jaw.rotation.x=shot==='Shout'?.21:0;
    const orbit=shot==='side'?1.566:shot==='angle'?.69:shot==='other'?-.69:0;
    const authored=gus?gusBody:della?dellaBody:jet?jetBody:ida?idaBody:bubba||kite?bubbaBody:muck?muckBody:null;
    const full=authored?.[shot]??body[shot];
    const faceView=gus?[orbit,gusHead,alt?1.52:1.44]
      :della?[orbit,alt?1.848:1.847,alt?1.02:1.0]:jet?[orbit,jetHead,alt?1.41:1.22]
      :ida?[orbit,alt?1.598:1.597,alt?.99:.96]:leon?[orbit,1.733,alt?.99:.91]
      :kite?[orbit,1.947,1.175]:bubba?[orbit,alt?1.946:1.931,alt?1.47:1.45]
      :muck?[orbit,alt?1.616:1.511,alt?1.87:1.48]
      :hank?[orbit,1.856,.925]:silas?[orbit,alt?2.047:1.983,alt?1.025:.895]
      :vivi?[orbit,1.922,.813]:[orbit,1.859,.885];
    const standing=(gino||nell)&&['stance','quarter','profile','back'].includes(shot);
    const [angle,height,dist]=standing?[full[0],nell?.89:1.105,nell?3.75:4.7]:
      full??(nell?[orbit,alt?1.574:1.581,alt?.84:.87]:gino?[orbit,alt?1.855:1.89,alt?.99:1.18]:faceView);
    const scale=silas&&full&&(dist>4)?(alt?.65:.36):(muck||bubba)&&alt&&full?.34:0;
    const depth=della?.019:jet||ida||gus?.026
      :full?(bubba?.022:.04):silas||muck||bubba?.03:vivi?-.027:leon&&alt?.011:.045;
    target.set(0,height+scale*.25,depth);
    camera.position.copy(target).add(new T.Vector3(Math.sin(angle)*(dist+scale),.014,Math.cos(angle)*(dist+scale)));
    camera.lookAt(target);camera.updateMatrixWorld();
    page.draw(studio,camera);
    photos[shot]=renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1];
    metrics[shot]=gl.getError();
  }
  studio.remove(model.root);
  model.skeleton.dispose();
  releaseSculpt(model.d);
  return {photos,metrics,tags,portrait:figure.portrait,morphs:Object.fromEntries(morphs)};
}

capture(survey,'FACE_CAPTURE',stats=>{
  for(const error of Object.values(stats.metrics))assert.equal(error,0);
  assert(stats.portrait);
  const driver=process.env.DRIVER,alt=process.env.ALT==='1';
  const silas=alt?[0,1,2,3,4,8,12]:[0,1,2,3,8];
  const hank=alt?[0,1,2,3,4,5,6,7,8]:[0,1,2,3,7,8];
  const gino=alt?[0,1,2,3,4,7,8]:[0,1,2,3,7,8];
  const muck=alt?[0,1,2,4,7,8]:[1,2,3,4,5,6,7,8];
  const nell=[0,1,2,3,4,5,6,7,8];
  const kite=alt?[0,2,3,4,5,6,7,8]:[0,2,3,7,8];
  const leon=[1,2,3,4,7,8];
  const ida=alt?[0,1,2,3,4,5,7,8]:[0,1,2,3,4,7,8];
  const jet=alt?[...leon,12]:leon;
  const della=[0,1,2,3,4,5,7,8];
  const gus=alt?[0,1,2,3,4,5,7,8]:[1,2,3,4,5,7,8];
  assert.deepEqual(stats.tags,driver==='earthmover'?gus:driver==='railreaper'?della:
    driver==='machwraith'?jet:driver==='warbringer'?ida
    :driver==='blacktop'?leon
    :driver==='skyreaver'?kite:driver==='skidrift'?nell:driver==='guttermaw'?muck
    :driver==='greasetrap'?gino:driver==='gallows'?hank:driver==='pallbearer'?silas
    :driver==='sawtooth'||driver==='tombhaul'?[1,2,3,4,7,8]:[1,8,13]);
  assert.deepEqual(stats.morphs,{Blink:true,Focus:true,Surprise:true,Look:true,Shout:true});
},process.env.WARDROBE?{width:768,height:768}:{width:600,height:600})
  .catch(e=>{console.error(e);process.exitCode=1;});
