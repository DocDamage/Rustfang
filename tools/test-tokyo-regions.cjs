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

  for (const label of ['Ginza','Tokyo Tower','Shinjuku Suites','Skytree','Hachioji','Ginza G09','Mukojima','Ioto','Sofugan','Rainbow Bridge','Shibuya Underground','Hachioji Shops','Okutama','Chichijima','Oshima','Tachikawa']) {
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
      if(label==='Ginza'){
        for(const [role,model,name] of [['market','chiller','Market'],['fashion','apparel','Fashion'],
            ['salon','mirror','Salon'],['chemists','medicine','Pharmacy'],['restaurant','booth','Restaurant']]){
          const host=objects.filter(o=>!o.room&&o.survey?.tenants?.some(t=>t[3]===role&&t[2]===0)&&
              Math.min(o.shapes[0].hx,o.shapes[0].hz)>=6&&o.h>3)
            .sort((a,b)=>Math.abs(a.shapes[0].hx-10)-Math.abs(b.shapes[0].hx-10))
            .find(o=>p.tokyo.activate(o)&&o.storeys.levels[o.storeys.basement].items.some(item=>item.model===model));
          if(!host)throw Error('Missing tenant '+role);
          const {levels,basement,lift,yaw}=host.storeys,level=levels[basement];
          const item=level.items.find(item=>item.model===model),s=item.shapes[0];
          const point=(u,v,h)=>[s.cx+s.cos*u+s.sin*v,level.y+h,s.cz-s.sin*u+s.cos*v];
          const view=role==='fashion'?point(.94,-2.18,1.74):point(-.48,-1.42,1.54);
          take(name,view,point(.15,0,1.09),86);
          take(name+'_Aisle',[lift.x,level.y+1.76,lift.z],[s.cx,level.y+1.13,s.cz],86);
          if(role==='fashion'){
            const at=point(.23,0,1.27);
            w.ruin.hurt(...at,.43,8,m.player);
            if(!item.ruin.strikes?.length||item.ruin.down)throw Error('Rack did not fracture');
            for(let i=0;i<14;i++)m.tick();
            take('Rack_Eject',point(.94,-2.18,1.74),point(.15,0,1.09),86);
            for(let i=0;i<72;i++)m.tick();
            take('Rack_Cut',point(.94,-2.18,1.74),point(-.63,0,1.13),83);
          }
        }
      }else if(label==='Tokyo Tower'){
        const tower=objects.find(o=>o.tower),s=tower.shapes.find(s=>s.member?.primary&&s.minY>tower.base+18);
        const h=(s.minY+s.maxY)/2,dx=s.cx-tower.x,dz=s.cz-tower.z;
        const eye=[s.cx+.27*dx,h+3,s.cz+.27*dz],aim=[s.cx,h,s.cz];
        take('Tower_Frame',eye,aim,77);
        w.ruin.hurt(...aim,1.54,24,m.player);
        if(!tower.ruin.strikes?.length||tower.ruin.down)throw Error('Frame did not breach');
        for(let i=0;i<19;i++)m.tick();
        take('Tower_Steel',eye,aim,77);
      }else if(label==='Ginza G09'){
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
        take('Okadaya_6F',at(4,1,2.9),at(-6,.5,1.48),76);
        take('Yarn',at(-5,0,1.72),at(-14,3,1.46),73);
        take('Facade',at(22,25,8),at(-11,1,1),78);
        take('Frontage',at(12,19,-18),at(-12,1,-6),84);
        const wall=level.walls[0],s=wall.shapes[0],eye=at(-.4,.65,2.35),aim=[s.cx,y+1.6,s.cz];
        take('Before',eye,aim,72);
        w.ruin.hurt(s.cx,y+1.42,s.cz,1.38,29,m.player);
        if(!wall.cut||wall.ruin.down||w.colliders.list[s.index]===s)throw Error('Wall failed to fracture');
        for(let j=0;j<12;j++)m.tick();
        m.draw(1,.016,.016,false);
        take('Shards',eye,aim,72);
        const field=p.tokyo.debris;
        if(!field.pieces.length)throw Error('No rigid bodies');
        for(let i=0;i<18;i++)m.tick();
        take('Flying_Glass',eye,aim,72);
        w.ruin.hurt(s.cx-4*s.sin,y+1.72,s.cz-4*s.cos,1.69,32,m.player);
        if(wall.ruin.breakSpec?.length!==2)throw Error('Second opening missing');
        for(let j=0;j<140;j++)m.tick();
        m.draw(1,.016,.016,false);
        take('Two_Breaches',eye,aim,72);
        __omGame.sendAction({press:'horn'});
        for(let j=0;j<5;j++)m.tick();
        if(b.y<y+2.8)throw Error('Floor transfer failed');
        m.draw(1,.016,.016,false);
        take('Ribbon_7F',at(-8,1,b.y-y+2.4),at(-1,4,b.y-y+1.1),79);
        for(let i=0;i<2;i++){
          __omGame.sendAction({press:'horn'});
          for(let j=0;j<5;j++)m.tick();
        }
        m.draw(1,.016,.016,false);
        take('Textiles_9F',at(-10,1,b.y-y+2.7),at(0,3,b.y-y+1.3),73);
        const view=at(22,25,8),target=at(-11,1,1);
        const {lift}=storeys;
        w.ruin.hurt(lift.x,level.y-.06,lift.z,.08,500,m.player);
        if(!level.slab.ruin.down)throw Error('Failed floor still collides');
        for(let j=0;j<60;j++)m.tick();
        m.draw(1,.016,.016,false);
        take('Collapse',view,target,76);
        for(let i=0;i<62;i++)m.tick();
        take('Falling',view,target,76);
        take('Failure_Wide',at(30,34,22),at(-11,1,5),76);
        for(let j=0;j<42;j++)m.tick();
        take('Failure_Close',at(16,21,12),at(-8,1,2),82);
        if(!field.stats.pairs||!field.stats.contacts)throw Error('No physical debris contacts');
        shots.physics={...field.stats};
        for(let j=0;j<258;j++)m.tick();
        m.draw(1,.016,.016,false);
        take('Remaining',view,target,76);
      }else if(label==='Hachioji'){
        for(const [role,name] of [['home','Residence'],['office','Office'],['medical','Ward']]){
          const host=objects.filter(o=>o.survey?.use===role&&!o.room&&o.h>=6&&Math.min(o.shapes[0].hx,o.shapes[0].hz)>7)
            .sort((a,b)=>Math.abs(a.shapes[0].hx-10)-Math.abs(b.shapes[0].hx-10)).find(o=>p.tokyo.activate(o));
          if(!host)throw Error('Missing '+role);
          const {lift,levels,yaw}=host.storeys,l=levels[0];
          const point=(u,v,h)=>[lift.x+Math.cos(yaw)*u+Math.sin(yaw)*v,l.y+h,lift.z-Math.sin(yaw)*u+Math.cos(yaw)*v];
          const items=l.items.filter(o=>o.model);
          const [focus]=items.sort((a,b)=>Math.abs(a.shapes[0].cx-lift.x)-Math.abs(b.shapes[0].cx-lift.x));
          const a=focus.shapes[0];
          take(name,point(0,0,1.86),[a.cx,l.y+1.14,a.cz],84);
          take(name+'_Wide',point(0,-2.25,2.09),point(1,4,1.15),88);
        }
        const narrow=objects.filter(o=>o.rings&&!o.room&&o.h>=3&&Math.min(o.shapes[0].hx,o.shapes[0].hz)<2)
          .find(o=>p.tokyo.activate(o)&&o.storeys.compact&&o.storeys.levels[0].items.length>1);
        if(!narrow)throw Error('No compact storage');
        const l=narrow.storeys.levels[0],a=l.items[0].shapes[0],v=l.items[1].shapes[0];
        take('Storage',[a.cx,l.y+1.53,a.cz],[v.cx,l.y+.71,v.cz],80);
        w.ruin.hurt(a.cx,a.minY+.44,a.cz,.15,45,m.player);
        if(!l.items[0].ruin.down||l.slab.ruin.down)throw Error('Compact fixture could not break separately');
      }else if(label==='Skytree'){
        const tower=objects.find(o=>o.tower);
        Object.assign(b,{x:tower.x+27,z:tower.z,y:tower.base});
        for(const n of [340,345,350,445,450]){
          __omGame.sendAction({press:'horn'});
          for(let i=0;i<4;i++)m.tick();
          if(Math.abs(b.y-tower.base-n)>.2)throw Error('Skytree '+n+' at '+(b.y-tower.base));
          if(n===350||n===450){
            m.draw(1,.016,.016,false);
            take('Skytree_'+n,[b.x+3,b.y+2.1,b.z-3],[b.x-7,b.y+1.25,b.z+2],82);
          }
        }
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
        const tunnel=p.colliders.land.tubeAt(b.x,b.z,b.y),s=tunnel.panels[0].shapes[0];
        w.ruin.hurt(s.cx,s.maxY-1,s.cz,.7,1000,m.player);
        if(!tunnel.ruin.down)throw Error('Tunnel held');
      }
      return {shots,physics:shots.physics,stats:[w.tick,w.fighters.length,Math.round(b.y),objects.length]};
    },label);
    console.log('PASS',label,shots.stats);
    if(shots.physics)console.log('Contacts',shots.physics);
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
