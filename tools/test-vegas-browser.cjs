// Serve the repository root, set GAME_URL to its origin, then run with Node and Playwright.
// Use the regular title, arena picker, streaming renderer and fight loader. No small-arena boot.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

async function run(page) {
  const errors = [], requests = [];
  page.on('request', r => { if (r.url().includes('/assets/stages/')) requests.push(r.url()); });
  page.on('console', m => { if (m.text().includes('Could not load Elm City')||m.text().includes('Shader Error')) errors.push(m.text()); });
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(180000);
  if (process.env.THREE_DIR) {
    await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', route => route.fulfill({
      path: path.join(process.env.THREE_DIR, route.request().url().split('0.170.0/')[1]),
      contentType: 'application/javascript',
    }));
  }
  await page.addInitScript(() => {
    localStorage.setItem('rustfang.admission.v1', 'true');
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
  assert.equal(requests.length,0);
  assert(await page.evaluate(()=>__omGame.game.arenas.names().includes('Elm City Armageddon')));
  console.log('PASS full booth without hidden geometry uploads or city downloads');

  for (const [mode, arena] of [['Practice', 'Las Vegas'], ['Quick Match', 'Vegas • Fremont'],
    ['Practice', 'Vegas • Welcome Sign']]) {
    const fight = mode === 'Quick Match';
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
    const result = await page.evaluate(async drive => {
      const g = __omGame.game, m = g.match, w = m.world, body = m.player.body;
      const { x, z } = body, tick = w.tick;
      if (drive) g.input.command.throttle = 1;
      for (let i = 0; i < 240; i++) m.tick();
      g.input.command.throttle = 0;
      if (drive) {
        __omGame.sendAction({ press: 'transform' });
        for (let i = 0; i < 90; i++) m.tick();
      }
      // Let the normal frame loop update controls, camera, HUD, scene and postprocessing.
      g.loop.cap = 0;
      g.loop.start();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => { g.loop.stop(); resolve(); })));
      const gl = g.stage.renderer.getContext();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      return { phase: g.phase, ticks: w.tick - tick, fighters: w.fighters.length, bout: !!w.bout,
        moved: Math.hypot(body.x - x, body.z - z), form: m.player.form, locks: window.locks,
        triangles: __omGame.getStats().triangles, lost: gl.isContextLost(), error: gl.getError() };
    }, arena === 'Las Vegas');
    console.log(mode, arena, result);
    assert.equal(result.phase, 'playing');
    assert.equal(result.fighters, fight ? 3 : 1);
    assert.equal(result.bout, fight);
    assert.equal(result.locks, 0);
    assert.ok(result.ticks >= 240 && result.triangles > 0 && !result.lost && result.error === 0);
    if (arena === 'Las Vegas') {
      assert.ok(result.moved > 10 && result.form === 'robot');
      assert.ok(await page.evaluate(() => __omGame.game.match.world.place.life.target));
    }
    if (process.env.CAPTURE) await page.screenshot({
      path: path.join(process.env.CAPTURE, arena === 'Las Vegas' ? 'strip.jpg' : fight ? 'fremont.jpg' : 'sign.jpg'),
      quality: 92,
    });
  }
  const damage = await page.evaluate(() => {
    const {match:m,stage}=__omGame.game,w=m.world,p=w.place;
    const sign=p.parts.find(a=>a.kind==='welcome'),s=sign.ruin.shapes[0];
    const {cx:x,cz:z}=s,land=p.colliders.land,y=land.heightAt(x,z);
    const view=m.scenery.view;
    const visit=t=>view.update(t,[],0,w.time,-1,null,true);
    const labels=()=>{
      let count=0;
      view.root.traverse(o=>{
        if(o.geometry?.type==='PlaneGeometry'&&Math.hypot(o.position.x-x,o.position.z-z)<1)count++;
      });
      return count;
    };
    const before=labels();
    w.ruin.hurt(x,y+1,z,8,250,m.player);
    visit(p.spawn);
    const after=labels();
    visit(p.life.home);
    p.blocks.trim(true);
    visit(p.spawn);
    m.draw(1,0,.016,false);
    stage.draw();
    return {before,after,returned:labels(),down:sign.ruin.down,depth:y-land.heightAt(x,z),
      removed:w.colliders.list[s.index]!==s,lost:stage.renderer.getContext().isContextLost()};
  });
  console.log('Destruction and return',damage);
  assert.ok(damage.before===2&&damage.after===0&&damage.returned===0);
  assert.ok(damage.down&&damage.removed&&damage.depth>1&&!damage.lost);
  if(process.env.CAPTURE)await page.screenshot({path:path.join(process.env.CAPTURE,'damage.jpg'),quality:92});
  if(process.env.VEGAS_SHOTS)await require('./vegas/capture.cjs')(page,process.env.VEGAS_SHOTS);
  const passage=await page.evaluate(async()=>{
    const {castSegment}=await import('/src/physics/queries.js');
    const {stage,match:m,input}=__omGame.game,w=m.world,p=w.place,set=w.colliders;
    const target=p.blocks.get(p.vegas.buildings.findIndex(b=>b[0]===1038023891));
    const y=set.land.terrain(157,3098);
    if(!target.walls)w.ruin.hurt(156.7,y+2.1,3098,5.7,55,m.player);
    const through=h=>castSegment(set,151,y+h,3098,165,y+h,3098);
    const lower=through(1),upper=through(9.5);
    m.toSpot({x:145,y:set.land.heightAt(145,3098),z:3098,yaw:Math.PI/2});
    input.command.throttle=1;
    for(let i=0;i<175&&m.player.body.x<166;i++)m.tick();
    input.command.throttle=0;
    m.draw(1,0,.016,false);stage.draw();
    return {lower,upper,x:m.player.body.x,form:m.player.form,down:target.ruin.down};
  });
  console.log('Drive through the breached west wall',passage);
  assert(passage.lower===1&&passage.upper<1&&passage.x>163&&passage.form==='car'&&!passage.down);
  if(process.env.CAPTURE)await page.screenshot({path:path.join(process.env.CAPTURE,'inside.jpg'),quality:92});
  await page.mouse.click(640, 360);
  await page.waitForFunction(() => __omGame.game.input.keys.locked);
  await page.evaluate(() => __omGame.game.pause(''));
  await page.waitForFunction(() => !document.pointerLockElement && __omGame.game.phase === 'paused');
  assert.equal(requests.filter(url=>url.includes('/stages/vegas/')).length,5);
  assert.equal(requests.filter(url=>url.includes('/stages/elm-city/')).length,0);
  assert.deepEqual(errors, []);
  console.log('PASS Vegas transitions, click to capture and pause to release');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
  try {
    await run(await browser.newPage({ viewport: { width: 1280, height: 720 } }));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
