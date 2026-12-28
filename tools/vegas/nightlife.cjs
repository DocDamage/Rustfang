// Serve the project root. Set GAME_URL, CHROMIUM_PATH, THREE_DIR as in test-vegas-browser.cjs.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
async function run(page){
  const errors=[];
  page.setDefaultTimeout(90000);
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message);});
  page.on('console',m=>{if(/Shader Error|CONTEXT_LOST|INVALID_OPERATION/i.test(m.text())){
    console.log(m.text().slice(0,1200));errors.push(m.text());
  }});
  if(process.env.THREE_DIR)await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>
    r.fulfill({path:path.join(process.env.THREE_DIR,r.request().url().split('0.170.0/')[1]),
      contentType:'application/javascript'}));
  await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
  await page.goto(process.env.GAME_URL+'/?hook&smallArenaTest&arena=Empty%20yard');
  await page.waitForFunction(()=>window.__omGame?.game?.match?.view);
  await page.evaluate(async()=>{
    const g=__omGame.game;
    g.loop.stop();
    const {loadVegas}=await import('/src/stages/vegas/map.js');
    const {vegasWorld}=await import('/src/stages/world/vegas.js');
    await loadVegas();
    g.match.go(vegasWorld('Vegas • Red Light District'));
    await g.match.choose('hellblock',false);
    g.play();
    g.stage.renderer.setPixelRatio(1);
    g.stage.renderer.setSize(1152,648,false);
    for(let i=0;i<30;i++)g.match.tick();
    g.match.draw(1,0,.016,false);
  });
  const shots=[
    ['gateway',-1,0,3.9,-5,0,6,65],
    ['velvet',0,7,3.5,38,0,5,15],
    ['valet',0,-10,2.1,29,-5,2.4,19],
    ['cabaret',0,1,2.2,11,0,2.4,-10],
    ['sapphire',15,-3,2.4,8,0,2,-10],
    ['diner',1,0,2.1,10,-3,1.6,-6],
    ['cards',4,1.3,2.5,9,-2,1,-6],
    ['tattoo',2,.3,1.8,6,0,1.5,-5],
    ['museum',18,-2,2.1,9,1,1.6,-5],
    ['runway',3,-1,2.6,9,0,2,-7],
    ['bar',0,-7,2.1,6,-13,1.6,0],
    ['stage',3,3,1.7,7,0,2,-6],
    ['rhino',13,5,3.7,34,0,5,11],
    ['pool',9,1,2.7,5,-5,1.2,-1],
    ['records',5,-1,2.6,5,4,1.4,-1],
    ['costumes',17,0,2.6,6,-7,1.6,0],
    ['breach',1,9,2.2,24,6,1.6,11],
  ];
  for(const shot of shots){
    const [name]=shot;
    const {image,error,draws,triangles}=await page.evaluate(([name,i,x,h,z,u,H,v])=>{
      const {match:m,stage:s}=__omGame.game,w=m.world,c=s.camera,p=w.place,r=p.night.rooms[i];
      const pos=(a,b,d)=>{
        if(!r){
          const {x,z,y,yaw}=p.spawn;
          return [x+Math.sin(yaw)*d+Math.cos(yaw)*a,y+b,z+Math.cos(yaw)*d-Math.sin(yaw)*a];
        }
        const [X,Z]=r.at(a,d);
        return [X,r.y+b,Z];
      };
      if(name==='breach'){
        for(const [a,b] of [[-6,0],[7,r.club.D]]){
          const [X,Z]=r.at(a,b);
          w.ruin.hurt(X,r.y+.9,Z,2.6,48,w.hero);
        }
        const ruin=p.blocks.get(r.index).ruin;
        if(!ruin.cuts?.length||ruin.down)throw Error('Missing diner damage');
      }
      c.position.set(...pos(x,h,z));c.lookAt(...pos(u,H,v));
      c.fov=r?72:62;c.updateProjectionMatrix();
      m.scenery.view.update(c.position,[],0,w.time,-1,null,true);
      s.atmosphere(w);s.follow(...pos(0,3,0));s.draw();
      const gl=s.renderer.getContext(),{calls,triangles}=s.renderer.info.render;
      return {image:gl.canvas.toDataURL('image/jpeg',.94),error:gl.getError(),draws:calls,triangles};
    },shot);
    console.log(name,draws,triangles,image.length);
    assert(!error&&image.length>5000);
    if(process.env.CAPTURE)fs.writeFileSync(path.join(process.env.CAPTURE,name+'.jpg'),Buffer.from(image.split(',')[1],'base64'));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS Vegas nightlife');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog']});
  try{await run(await browser.newPage({viewport:{width:1152,height:648}}));}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
