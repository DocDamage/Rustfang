// Serve the repository root, set GAME_URL to its origin, then run with Node and Playwright.
// Use the regular title, arena picker, streaming renderer and fight loader. No small-arena boot.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

async function run(page) {
  const errors = [];
  page.on('pageerror', error => {console.error(error.message);errors.push(error.message);});
  page.setDefaultTimeout(180000);
  if (process.env.THREE_DIR) {
    await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', route => route.fulfill({
      path: path.join(process.env.THREE_DIR, route.request().url().split('0.170.0/')[1]),
      contentType: 'application/javascript',
    }));
  }
  await page.addInitScript(() => {
    localStorage.setItem('rustfang.admission.v1', 'true');
    localStorage.setItem('rustfang.controls.v1',JSON.stringify({quality:'low',resolution:1,volume:0}));
    window.locks = 0;
    document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) window.locks++; });
  });
  await page.goto(new URL('/?hook', process.env.GAME_URL).href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__omGame?.game.rounds.ready === 1);
  const booth = await page.evaluate(() => {
    const g = __omGame.game;
    g.loop.stop();
    return [g.phase, g.match.skipWarmUp, g.stage.renderer.info.memory.geometries, g.ui.title.coversStage];
  });
  assert.deepEqual(booth, ['title', false, 0, true]);
  console.log('PASS full booth without hidden geometry uploads');

  for (const label of ['Ginza G09','Shinjuku Suites','Mukojima','Ioto','Sofugan','Rainbow Bridge','Shibuya Underground','Hachioji Shops','Okutama','Chichijima','Oshima','Tachikawa']) {
    if(process.env.ONLY&&!process.env.ONLY.split(',').includes(label))continue;
    const arena='Tokyo • '+label, fight=label==='Tachikawa',mode=fight?'Quick Match':'Practice';
    console.log('Entering',arena);
    await page.evaluate(({ mode, arena, fight }) => {
      const g = __omGame.game;
      if (g.phase !== 'title') g.act.home();
      const click = (selector, name) => {
        const node = [...document.querySelectorAll(selector)].find(el => el.textContent === name);
        if (!node) throw Error('Missing menu option ' + name);
        node.click();
      };
      click('.ticket b', mode);
      if (g.ui.title.coversStage) throw Error('Fighter preview is covered');
      document.querySelector('.cover.selected').click();
      const row = name => click('.pause.open .menu-row button', name);
      row('Arena');
      row(arena);
      if (fight) g.rounds.bots = 2;
      row(fight ? 'Fight!' : 'Start practice');
    }, { mode, arena, fight });
    await page.waitForFunction(name => {
      const g = __omGame.game;
      return g.phase === 'playing' && g.match.world.place.name === name;
    }, arena);
    await page.evaluate(()=>window.gc?.());
    const shots=await page.evaluate(label=>{
      const g=__omGame.game,m=g.match,w=m.world,stage=g.stage,cam=stage.camera,p=w.place;
      const b=m.player.body,shots=[];
      stage.renderer.setPixelRatio(1);
      const gl=stage.renderer.getContext();
      const {x,y,z,yaw}=p.spawn;
      const at=(u,v,h)=>[x+Math.cos(yaw)*u+Math.sin(yaw)*v,y+h,z-Math.sin(yaw)*u+Math.cos(yaw)*v];
      function take(name,from,target,fov=68){
        const old=cam.fov;
        if(from){
          cam.position.set(...from);cam.lookAt(...target);cam.fov=fov;cam.updateProjectionMatrix();
          for(let i=0;i<15;i++)m.scenery.clearView(cam.position,[],0,w.time,-1);
          stage.follow(...target);
        }
        stage.draw();
        if(gl.isContextLost()||gl.getError())throw Error('WebGL failure '+name);
        shots.push([name,stage.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]]);
        cam.fov=old;cam.updateProjectionMatrix();
      }
      for(let i=0;i<12;i++)m.tick();
      m.draw(1,.016,.016,false);
      const objects=w.ruin.owners.map(o=>o.object);
      if(label==='Ginza G09'){
        const stop=p.colliders.land.tubeAt(b.x,b.z,b.y);
        if(stop?.ref!=='G09'||!stop.gate)throw Error('No Ginza stop');
        take('Ginza_Platform',at(3.3,-8,2.6),at(-1,9,1.4),70);
        take('Ginza_Rail',at(-5.4,-6,2),at(-3.7,16,2.5),77);
        const tube=objects.find(o=>o.line==='G'&&!o.station&&Math.hypot(o.shapes[0].cx-x,o.shapes[0].cz-z)<140);
        if(!tube)throw Error('Ginza approach missing');
        const {cx,cz,sin,cos}=tube.shapes[0],h=(tube.y0+tube.y1)/2;
        take('Ginza_Tunnel',[cx,h+1.9,cz],[cx+sin*20,h+2.4,cz+cos*20],78);
        for(const dir of [1,-1]){
          __omGame.sendAction({press:'horn'});
          for(let j=0;j<5;j++)m.tick();
          if(dir===1&&b.y-y<7||dir===-1&&Math.abs(b.y-y)>1)throw Error('Station transfer failed '+b.y);
        }
        if(!w.ruin.byShape.has(stop.shapes[1]))throw Error('Unbound platform');
      }else if(label==='Shinjuku Suites'){
        const storeys=p.suites.storeys,level=storeys.levels.find(l=>Math.abs(l.y-y)<.1);
        if(!level||!storeys.levels.every(l=>l.items.length))throw Error('Unfurnished floor');
        take('Shinjuku_Office',at(2,-5,2.24),at(-6,1,1.16),81);
        const wall=level.walls[0],s=wall.shapes[0],eye=at(-1,-3,1.85),aim=[s.cx,y+1.6,s.cz];
        take('Intact',eye,aim,72);
        w.ruin.hurt(s.cx,y+1.42,s.cz,1.38,29,m.player);
        if(!wall.cut||wall.ruin.down||w.colliders.list[s.index]===s)throw Error('Wall failed to fracture');
        for(let j=0;j<12;j++)m.tick();
        m.draw(1,.016,.016,false);
        take('Fracture',eye,aim,72);
        for(let j=0;j<140;j++)m.tick();
        m.draw(1,.016,.016,false);
        take('Opening',eye,aim,72);
        __omGame.sendAction({press:'horn'});
        for(let j=0;j<5;j++)m.tick();
        if(b.y<y+2.8)throw Error('Floor transfer failed');
        m.draw(1,.016,.016,false);
        take('Next_Floor',at(-7,-2,b.y-y+2.14),at(0,0,b.y-y+1.2),79);
      }else if(p.island&&['Ioto','Mukojima','Sofugan'].includes(label)){
        if(p.colliders.land.cover(b.x,b.z)===2)throw Error('Ocean start');
        if(label==='Ioto')take(label,[x-37,y+16,z+42],[x+30,y-1,z-9],65);
        if(label==='Mukojima')take(label,[x+72,y+38,z+45],[x-4,y-3,z-16],66);
        if(label==='Sofugan')take(label,at(85,98,-6),at(0,0,-28),65);
      }else if(label==='Rainbow Bridge'){
        if(objects.filter(o=>o.pylon).length!==2||b.y<60)throw Error('Missing suspension span');
        take('Rainbow_Bridge',[1518,108,4325],[1398,63,4168],55);
        take('Suspension',[1250,96,4190],[1460,82,4202],54);
        take('Bridge_Drive',at(-1,-9,3.2),at(0,25,1.6),60);
      }else if(label==='Shibuya Underground'){
        if(!p.colliders.land.tubeAt(b.x,b.z,b.y)?.covered)throw Error('Surfaced');
        take('Tunnel',at(.8,-8,2.2),at(0,13,1.7),75);
      }else if(label==='Hachioji Shops'){
        const room=objects.find(o=>o.room&&Math.hypot(x-o.room.cx,z-o.room.cz)<o.room.d/2&&
          Math.abs(o.room.yaw-yaw)<.001);
        if(!room)throw Error('Missing interior');
        const eye=at(-1,-4,2.8),aim=at(0,10,1.7);
        take('Shop',eye,aim,80);
        const stock=room.room.stock[0],s=stock.shapes[0];
        w.ruin.hurt(s.cx,s.maxY-.2,s.cz,.12,1000,m.player);
        if(!stock.ruin.down||room.ruin.down)throw Error('Stock damage failed');
        for(const [i,panel] of room.room.walls.slice(0,3).entries()){
          const shape=panel.shapes[0];
          w.ruin.hurt(shape.cx,shape.maxY-1,shape.cz,.1,1000,m.player);
          if(i===0){
            if(room.ruin.down||!panel.ruin.down)throw Error('Wrong panel support');
            take('Breach',eye,aim,80);
          }
        }
        if(!room.ruin.down||room.shapes.some(s=>w.colliders.list[s.index]===s))throw Error('Intact shell');
        for(let i=0;i<48;i++)m.tick();
        m.draw(1,.016,.016,false);
        take('Shop_Collapse',eye,aim,80);
      }else{
        const offset={
          Okutama:[-95,105,126],Chichijima:[-299,97,67],Oshima:[-185,74,96],Tachikawa:[88,114,132]
        }[label];
        take(label,[x+offset[0],y+offset[1],z+offset[2]],[x-(label==='Chichijima'?155:0),y+6,z],62);
      }
      const drive=['Rainbow Bridge','Shibuya Underground'].includes(label);
      if(drive)g.input.command.throttle=1;
      for(let i=0;i<180;i++)m.tick();
      g.input.command.throttle=0;
      m.draw(1,.016,.016,false);
      if(drive&&Math.hypot(b.x-x,b.z-z)<35)throw Error('Blocked drive');
      if(label==='Shibuya Underground'&&!p.colliders.land.tubeAt(b.x,b.z,b.y))throw Error('Left tunnel');
      if(label==='Rainbow Bridge'){
        const post=objects.find(o=>o.pylon===-285);
        const s=post.shapes[1];
        w.ruin.hurt(s.cx,s.maxY-1,s.cz,1.5,999,m.player);
        if(!post.ruin.down||objects.filter(o=>o.suspended&&o.ruin.down).length<12)throw Error('Span held');
        take('Bridge_Collapse',[1518,108,4325],[1398,63,4168],55);
      }
      if(label==='Shibuya Underground'){
        const tunnel=p.colliders.land.tubeAt(b.x,b.z,b.y),s=tunnel.shapes[1];
        w.ruin.hurt(s.cx,s.maxY-1,s.cz,.7,1000,m.player);
        if(!tunnel.ruin.down)throw Error('Tunnel held');
      }
      return {shots,stats:[w.tick,w.fighters.length,Math.round(b.y),objects.length]};
    },label);
    console.log('PASS',label,shots.stats);
    for(const [name,bytes] of shots.shots)if(process.env.CAPTURE)
      require('node:fs').writeFileSync(path.join(process.env.CAPTURE,'Rustfang_Tokyo_'+name+'.jpg'),Buffer.from(bytes,'base64'));
    if(label==='Tachikawa'&&process.env.CAPTURE){
      await page.evaluate(async()=>{
        const g=__omGame.game;
        g.loop.start();
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{g.loop.stop();resolve();})));
      });
      await page.screenshot({path:path.join(process.env.CAPTURE,'Rustfang_Tokyo_Match.jpg'),quality:94});
    }
  }
  assert.deepEqual(errors,[]);
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
    args: ['--js-flags=--expose-gc --max-old-space-size=1280','--disable-gpu-watchdog','--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--num-raster-threads=2'] });
  try {
    await run(await browser.newPage({ viewport: { width: 1280, height: 720 } }));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
