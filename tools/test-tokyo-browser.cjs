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

  for (const [mode, arena] of [['Practice', 'Tokyo'], ['Quick Match', 'Tokyo • Skytree'],
    ['Practice', 'Tokyo • Tokyo Tower']]) {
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
      const objects=w.ruin.owners,landmark=objects.find(o=>o.object.tower);
      const target=landmark??objects.filter(o=>o.kind==='building'&&!o.down).sort((a,b)=>
        Math.hypot(a.box.x0-body.x,a.box.z0-body.z)-Math.hypot(b.box.x0-body.x,b.box.z0-body.z))[0];
      if(!target)throw Error('No destructible Tokyo structure');
      const wall=target.shapes[0],point=wall.rings?.[0][0]??[wall.cx,wall.cz];
      w.ruin.hurt(point[0],wall.minY+1,point[1],2,1000,m.player);
      if(!target.down||target.shapes.some(s=>w.colliders.list[s.index]===s))throw Error('Failed to clear collision');
      // Let the normal frame loop update controls, camera, HUD, scene and postprocessing.
      g.loop.cap = 0;
      g.loop.start();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => { g.loop.stop(); resolve(); })));
      const gl = g.stage.renderer.getContext();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      return { phase: g.phase, ticks: w.tick - tick, fighters: w.fighters.length, bout: !!w.bout,
        moved: Math.hypot(body.x - x, body.z - z), form: m.player.form, locks: window.locks,
        demolished:target.object.name||target.object.id, triangles: __omGame.getStats().triangles, lost: gl.isContextLost(), error: gl.getError() };
    }, arena === 'Tokyo');
    console.log(mode, arena, result);
    assert.equal(result.phase, 'playing');
    assert.equal(result.fighters, fight ? 3 : 1);
    assert.equal(result.bout, fight);
    assert.equal(result.locks, 0);
    assert.ok(result.ticks >= 240 && result.triangles > 0 && !result.lost && result.error === 0);
    if (arena === 'Tokyo') assert.ok(result.moved > 10 && result.form === 'robot');
    if (process.env.CAPTURE) await page.screenshot({
      path: path.join(process.env.CAPTURE, arena === 'Tokyo' ? 'shibuya.jpg' : fight ? 'skytree.jpg' : 'tower.jpg'),
      quality: 92,
    });
  }
  await page.mouse.click(640, 360);
  await page.waitForFunction(() => __omGame.game.input.keys.locked);
  await page.evaluate(() => __omGame.game.pause(''));
  await page.waitForFunction(() => !document.pointerLockElement && __omGame.game.phase === 'paused');
  assert.deepEqual(errors, []);
  console.log('PASS Tokyo transitions, click to capture and pause to release');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
    args: ['--disable-gpu-watchdog','--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--num-raster-threads=2'] });
  try {
    await run(await browser.newPage({ viewport: { width: 1280, height: 720 } }));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
