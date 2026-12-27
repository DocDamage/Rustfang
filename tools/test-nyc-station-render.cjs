// In-game passenger simulation with an isolated WebGL pass for station geometry.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:[
  '--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--js-flags=--expose-gc']});
 try{
  const page=await browser.newPage(),root=path.resolve(__dirname,'..'),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,850));}else console.log(m.text());});
  await page.route('http://localhost:8981/**',r=>{
   const url=new URL(r.request().url());
   if(url.pathname==='/')return r.fulfill({contentType:'text/html',body:
    '<script type=importmap>{"imports":{"three":"/node_modules/three/build/three.module.min.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>'});
   const file=path.resolve(root,'.'+url.pathname);
   if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.fulfill({status:404,body:''});
   return r.fulfill({path:file,contentType:file.endsWith('.js')?'application/javascript':undefined});
  });
  await page.goto('http://localhost:8981/');
  const results=await page.evaluate(async()=>{
   const {loadNYC}=await import('/src/stages/nyc/atlas.js');
   const {nycWorld}=await import('/src/stages/nyc/world.js');
   const {createWorld,addFighter,stepWorld}=await import('/src/core/sim.js');
   const {createCommand,ACT}=await import('/src/core/input/actions.js');
   const {enterHall}=await import('/src/stages/nyc/concourse.js');
   const {subwayView}=await import('/src/render/world/nyc.js');
   const T=await import('three');
   await import('/src/render/stage.js');
   await loadNYC();
   const p=nycWorld(),w=createWorld(42,p),f=addFighter(w,'hellblock'),cmd=createCommand();
   const root=subwayView(p),scene=new T.Scene(),cam=new T.PerspectiveCamera(68,2,.1,160);
   scene.add(root,new T.HemisphereLight(0xffffff,0xb8aca2,2));
   const gpu=new T.WebGLRenderer(),pixel=new Uint8Array(128*64*4),gl=gpu.getContext();
   gpu.setSize(128,64);
   function draw(a){
    const [x,y,z,t]=a.pose;
    cam.position.set(x-3*Math.sin(t),y+2.3,z-3*Math.cos(t));
    cam.lookAt(x+6*Math.sin(t),y+1.6,z+6*Math.cos(t));
    root.userData.sync();gpu.render(scene,cam);
    gl.readPixels(0,0,128,64,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    if(gl.getError()||!gpu.info.render.triangles||!pixel.some((v,i)=>i%4!==3&&v>8))throw Error('blank frame '+a.ride.id);
   }
   const results=[];
   for(const r of [...p.stations.values(),...p.commuter.values()]){
    const seat=r.seats[0];seat.rider=f;p.metroRiders.add(f);
    for(const h of [...r.decks,...r.mezzanines]){
      const a=f.passenger={ride:r,seat,option:0,elapsed:0};
      enterHall(a,h);cmd.held=0;stepWorld(w,[cmd]);draw(a);
      cmd.held=ACT.fire;stepWorld(w,[cmd]);cmd.held=0;
      if(!h.state.broken?.size||!a.battle?.shots.length||!f.passenger)throw Error('impact '+r.id+' '+h.name);
      draw(a);results.push([r.id,h.level,h.mezzanine?'mezzanine':'platform',h.state.broken.size]);
    }
    seat.rider=null;f.passenger=null;
    if(results.length%20<2){console.log('checked',results.length,r.id);window.gc?.();}
   }
   return results;
  });
  if(errors.length)throw Error(errors[0]);
  if(new Set(results.map(v=>v[0])).size!==536)throw Error('missing stops');
  if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(results));
  console.log('PASS 536 stop records,',results.length,'levels rendered before and after firing');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
