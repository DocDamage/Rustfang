const {chromium}=require("playwright"), fs=require("node:fs"),path=require("node:path");
const review=path.resolve('tools/sculpted/review/spring');
const preview=path.resolve(process.env.TAILOR_PREVIEW || path.join(review,'preview'));
const out=path.join(review,process.argv[2]||'motion');fs.mkdirSync(out,{recursive:true});
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu-watchdog','--enable-unsafe-swiftshader','--no-first-run']});
try{
 const errors=[];
 const page=await browser.newPage({viewport:{width:960,height:360}});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|No sculpt/.test(m.text()))errors.push(m.text().slice(0,500))});
 await page.route('**/*',r=>{
 const url=new URL(r.request().url());
 let f=url.pathname.slice(1)||'index.html';
 if(url.hostname==='cdn.jsdelivr.net')f=f.replace('npm/three@0.170.0/','node_modules/three/');
 else if(url.hostname!=='localhost'||/assets\/(music|radio|sfx)\//.test(f))return r.abort();
 if(/^assets\/sculpted\/rf\d{3}[a-d]\.rfs$/.test(f)&&fs.existsSync(path.join(preview,path.basename(f))))f=path.join(preview,path.basename(f));
 const loc=path.resolve(decodeURIComponent(f));
 if(!loc.startsWith(process.cwd()+path.sep)||!fs.existsSync(loc))return r.fulfill({status:404,body:''});
 return r.fulfill({path:loc,headers:{'Access-Control-Allow-Origin':'*'}})
 });
 await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
 await page.goto('http://localhost/?hook&smallArenaTest&arena=Empty%20yard&sculpt&folk=rf001a',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__omGame?.game,null,{timeout:60000});
 console.log('game ready');
 await page.exposeFunction('saveFrame',(n,data)=>fs.writeFileSync(path.join(out,n+'.jpg'),Buffer.from(data.split(',')[1],'base64')));
 const result=await page.evaluate(async({id,names})=>{
 const g=__omGame.game,m=g.match,w=m.world,place=g.arenas.plan('Empty yard');
 g.loop.stop();m.skipWarmUp=true;w.rng.next=()=>.999;
 const {rulesFor}=await import('/src/modes/catalog.js');
 const {BodySpring}=await import('/src/render/body-spring.js');
 const {FOLK}=await import('/src/config/folk.js');
 m.go(place);await m.choose(id,false);await m.fight(place,1,0,null,'hybrid',rulesFor('foot-roam'));g.play();
 for(let i=0;i<210;i++)m.tick();


 const {TAILOR}=await import('/src/sculpted/folk.js');
 const {createFolk}=await import('/src/render/crowd/folk.js');
 const {createPose}=await import('/src/render/crowd/pose.js');
 const {actWalk}=await import('/src/render/crowd/acting.js');
 const {MARK}=await import('/src/config/ink.js');
 const stage=g.stage;stage.page.samples=0;stage.renderer.setPixelRatio(1);
 m.draw(1,1/60,1/60,false);
 const camera=stage.camera.clone();camera.near=.04;camera.fov=16;camera.updateProjectionMatrix();
 const root=stage.scene;
 const actors=root.children.filter(o=>o.userData.sculpt);for(const actor of actors)actor.visible=false;
 for(const name of names)TAILOR.add(name);
 const folk=createFolk(root,names,0xe0a048,{mark:MARK.people,lift:.8,line:.8});
 // Exercise the same fallback layers and embedded rest pivots as street actors.
 await folk.prepare();
 const models=names.map(n=>root.getObjectByName('sculpted-'+n));
 const stats=names.map((name,i)=>({name,tris:models[i].geometry.index.count/3,peak:0,step:0,final:0}));
 const old=BodySpring.prototype.sample;let index=0,prev;
 BodySpring.prototype.sample=function(p,t,s){
  const v=old.call(this,p,t,s),r=stats[index];r.peak=Math.max(r.peak,1000*v.length());r.step=Math.max(r.step,1000*v.distanceTo(prev[index]));prev[index].copy(v);r.final=1000*v.length();return v
 };
 const pose=createPose();
 for(let k=0;k<names.length;k+=4){
  const group=names.slice(k,k+4);
  for(const fps of [30,60,120]){
   let z=-55,beat=0;prev=names.map(()=>camera.position.clone().setScalar(0));
   for(let j=0;j<fps*3;j++){
    const t=j/fps,speed=t<.18?0:t<.8?1.55:t<1.6?4.1:0;
    z+=speed/fps;beat+=speed/fps*4.8;
    camera.position.set(0,1.26,z+8.6);camera.lookAt(0,1,z);
    folk.begin(camera.position,t,false);
    for(let i=0;i<group.length;i++){
     index=k+i;actWalk(pose,FOLK.indexOf(group[i]),beat,speed,t,speed>2);
     const yaw=.15-Math.min(1,Math.max(0,(t-.95)*4))*1.15;
     folk.at(index,(i-(group.length-1)/2)*1.47,pose.rise,z,yaw+pose.turn,pose.pitch,pose.roll,pose);
    }
    folk.end();
    if(models.filter(x=>x.visible).length!==group.length||models.slice(k,k+group.length).some(x=>!x.visible))throw Error('Tailor draw missing');
    if(fps===60&&j%2===0){
     stage.draw(null,camera);
     await window.saveFrame('group'+k+'-'+String(j/2).padStart(3,'0'),stage.renderer.domElement.toDataURL('image/jpeg',.96));
    }
   }
  }
 }
 return {stats,gl:!stage.renderer.getContext().isContextLost()};
 },params());
 function params(){
  const names=process.argv.slice(3);
  if(!names.length)throw Error('Specify pedestrian IDs');
  for(const n of names){
   const buf=require('node:zlib').gunzipSync(fs.readFileSync(path.join(preview,n+'.rfs')));
   const meta=JSON.parse(buf.toString('utf8',8,8+buf.readUint32LE(4)));
   if(!meta.tailor||!meta.rest||meta.id!==n)throw Error('Wrong model '+n);
  }
  return {id:'sawtooth',names};
 }
 if(errors.length||!result.gl||result.stats.some(r=>!Number.isFinite(r.peak)||r.tris<1000||r.peak<=0||r.final>.1))throw Error(JSON.stringify({errors,result}));
 fs.writeFileSync(path.join(out,'data.json'),JSON.stringify(result));console.log(result);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
