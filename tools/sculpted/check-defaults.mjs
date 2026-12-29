// Smoke-test normal driver and machine selection in a clean game session.
import { openBrowser, serve } from './camera.mjs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const root = resolve(import.meta.dirname, '../..');
const server = await serve(root, 'index.html');
let browser;
try {
  browser = await openBrowser();
  const { ask, send } = browser;
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: "localStorage.setItem('rustfang.admission.v1','true');performance.setResourceTimingBufferSize(5000)",
  });
  const url = 'http://127.0.0.1:' + server.address().port + '/index.html?hook&smallArenaTest&arena=Empty%20yard';
  await send('Page.navigate', { url });
  for (let n = 0; ; n++) {
    if (await ask('!!window.__omGame?.game').catch(() => false)) break;
    if (n > 400) throw Error('Game did not start ' + browser.heard.join(' '));
    await new Promise(r => setTimeout(r, 200));
  }
  const run = async () => {
    const game = window.__omGame.game;
    game.loop.stop();
    const m = game.match, place = game.arenas.plan('Empty yard');
    const { forceForm } = await import('/src/modes/state.js');
    const { rulesFor } = await import('/src/modes/catalog.js');
    const { sculptOf } = await import('/src/drivers/sculpts.js');
    m.skipWarmUp = true;
    m.world.rng.next = () => .999;
    m.go(place);
    await m.choose('sawtooth', false);
    const calls = [];
    for (const form of ['car', 'robot']) {
      forceForm(m.world.hero, form);
      m.draw(1, 1/60, 1/60, false);
      game.stage.draw();
      calls.push(game.stage.renderer.info.render.calls);
    }
    await m.fight(place, 1, 0, null, 'hybrid', rulesFor('foot-roam'));
    game.play();
    for (let i = 0; i < 210; i++) m.tick();
    for (let i = 0; i < 12; i++) m.draw(1, .065, .065, false);
    game.stage.draw();
    const actor = game.stage.scene.children.find(o => o.visible && o.userData.sculpt === 'sawtooth');
    const model = sculptOf({ id: 'sawtooth', alt: false });
    const files = performance.getEntriesByType('resource').map(r => new URL(r.name).pathname)
      .filter(path => path.includes('/sawtooth.rf'));
    return { calls, files, visible: !!actor, sculpt: !!model?.face?.attributes.finish,
      live: !game.stage.renderer.getContext().isContextLost() };
  };
  const result = await ask('(' + run.toString() + ')()');
  console.log(result);
  assert.ok(result.live && result.visible && result.sculpt && result.calls.every(n => n > 0));
  assert.deepEqual(result.files.sort(), ['/assets/sculpted/sawtooth.rfm', '/assets/sculpted/sawtooth.rfs']);
  const failure = /shader error|sculpt fallback|loading original|older machine/i;
  assert.deepEqual(browser.heard.filter(s => failure.test(s)), []);
  console.log('PASS default car, robot and driver');
} finally {
  server.close();
  server.closeAllConnections();
  await browser?.close();
}
