// Live game integration against the compiled, test-only Steam API fixture and real local HTTP bridge.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const statePath = process.env.RF_TEST_INPUT;
  const url = new URL(process.env.NATIVE_URL);
  url.searchParams.set('hook', '');
  const set = (connected, rt, rb, steer = 0) => {
    fs.writeFileSync(statePath + '.tmp', [connected, rt, rb, steer].join(' '));
    fs.renameSync(statePath + '.tmp', statePath);
  };
  set(1, 0, 0);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--disable-dev-shm-usage'] });
  try {
    const page = await browser.newPage({ viewport: { width: 560, height: 320 } });
    const messages = [], errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => {
      if (r.url().endsWith('/__native/effect') && r.status() === 204) messages.push(r.request().postDataJSON());
    });
    if (process.env.THREE_DIR) await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async route => {
      const filename = route.request().url().split('three@0.170.0/')[1];
      await route.fulfill({ path: path.join(process.env.THREE_DIR, filename), contentType: 'application/javascript' });
    });
    const check = async (fn, label) => {
      try { await page.waitForFunction(fn, {}, { timeout: 90000 }); }
      catch (e) {
        console.error('FAILED', label, await page.evaluate(() => {
          const g = window.__omGame?.game;
          return g && { phase: g.phase, connected: g.input.pad.connected, focused: document.hasFocus(),
            native: g.input.pad.device?.native, buttons: g.input.pad.buttons, throttle: g.input.command.throttle,
            raw: g.input.pad.device?.buttons[7], neutral: g.input.pad.neutral, form: g.match.player.form,
            velocity: Math.hypot(g.match.player.body.vx,g.match.player.body.vz) };
        }).catch(() => null));
        throw e;
      }
      console.log('PASS', label);
    };
    await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 150000 });
    await page.getByRole('button', { name: 'Skip to booth' }).click({ timeout: 120000 });
    await check(() => window.__omGame?.game?.input.pad.device?.native, 'native Steam fixture connected in game');
    await page.evaluate(() => {
      const g = __omGame.game;
      g.rounds.arena = 'Empty yard';
      g.stage.quality.step = 3;
      g.stage.resize();
      g.input.options.controllerSpeaker = true;
      return __omGame.start();
    });
    await check(() => __omGame.game.phase === 'playing' && __omGame.game.input.pad.device?.speaker,
      'practice with SDL audio endpoint');
    await check(() => !__omGame.game.input.pad.neutral, 'neutral input');
    await check(() => __omGame.game.input.pad.device?.steamContext === 0, 'Drive action set confirmed');
    set(1, 1, 0);
    await check(() => Math.hypot(__omGame.game.match.player.body.vx, __omGame.game.match.player.body.vz) > 2,
      'native Steam analog throttle drives car');
    set(1, 0, 0);
    await check(() => __omGame.game.input.pad.values[7] === 0, 'throttle release');
    set(1, 0, 1);
    await check(() => __omGame.game.match.player.form === 'robot', 'native Steam RB transforms car');
    set(1, 0, 0);
    await check(() => Boolean(__omGame.game.input.nativeCue), 'native cue routing enabled');
    await check(() => __omGame.game.input.pad.device?.steamContext === 1, 'Robot action set confirmed');
    // Exercise the same haptic event entry point used by combat/movement.
    await page.evaluate(() => __omGame.game.match.rumble.hit('perfect'));
    await check(() => __omGame.game.input.pad.buttons === 0, 'transform release');
    for (let i = 0; i < 600 && !messages.some(m => m.action === 'speaker'); ++i) await new Promise(r => setTimeout(r, 100));
    assert(messages.some(m => m.action === 'speaker' && ['perfect', 'flip'].includes(m.cue)));
    assert(messages.some(m => m.action === 'context' && m.context === 0));
    assert(messages.some(m => m.action === 'context' && m.context === 1));
    console.log('PASS native speaker HTTP dispatch and Drive/Robot action set changes');
    set(0, 0, 0);
    await check(() => __omGame.game.phase === 'paused', 'Steam fixture disconnect pauses game');
    assert.deepEqual(errors, []);
    console.log('ALL NATIVE GAME CHECKS PASSED');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
