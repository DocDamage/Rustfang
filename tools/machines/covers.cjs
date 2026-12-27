// Takes the menu picture of every fighter's vehicle in the real game. Needs a server for the project:
//   GAME_URL=http://127.0.0.1:8777 CHROMIUM_PATH=chrome node tools/machines/covers.cjs [ids...]
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '../..');
const SIZE = { width: 660, height: 430 };
const ARENA = process.env.COVER_ARENA || 'The Colosseum';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: SIZE, deviceScaleFactor: 2 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (r) => r.fulfill({
      path: path.join(ROOT, 'node_modules/three', r.request().url().split('three@0.170.0/')[1]),
      contentType: 'application/javascript' }));
    await page.route(/\/assets\/(music|radio|sfx)\//, (r) => r.abort());
    await page.addInitScript(() => localStorage.setItem('rustfang.admission.v1', 'true'));
    await page.goto(`${process.env.GAME_URL || 'http://127.0.0.1:8777'}/?hook`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__omGame?.game?.match?.view, {}, { timeout: 120000 });
    const all = await page.evaluate(async () => {
      const { game } = window.__omGame;
      game.play();
      game.loop.stop();
      Object.assign(game.input.options, { quality: 'high', resolution: 2 });
      game.stage.configure();
      document.querySelector('#ui').style.display = 'none';
      return (await import('/src/config/fighters.js')).ALL_IDS;
    });
    const wanted = process.argv.slice(2);
    for (const id of wanted.length ? wanted : all) {
      await page.evaluate(async ([fighter, arena]) => {
        const { game } = window.__omGame;
        const { match, stage } = game;
        const { forceForm } = await import('/src/modes/state.js');
        match.go(game.arenas.plan(arena));
        await match.choose(fighter, false);
        match.world.calm = true;
        const { hero } = match.world;
        forceForm(hero, 'car');
        for (let i = 0; i < 7; i++) match.draw(1, 1 / 60, 1 / 60, false);
        const view = match.cast.viewOf(hero);
        const lo = [Infinity, Infinity, Infinity];
        const hi = [-Infinity, -Infinity, -Infinity];
        view.group.traverse((mesh) => {
          const { position, skinIndex } = mesh.isSkinnedMesh ? mesh.geometry.attributes : {};
          for (let i = 0; skinIndex && i < position.count; i += 3) {
            const e = mesh.skeleton.bones[skinIndex.getX(i)]?.matrixWorld.elements;
            if (!e || Math.hypot(e[0], e[1], e[2]) < 0.1) continue;
            const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
            for (let k = 0; k < 3; k++) {
              const v = e[k] * x + e[k + 4] * y + e[k + 8] * z + e[k + 12];
              lo[k] = Math.min(lo[k], v);
              hi[k] = Math.max(hi[k], v);
            }
          }
        });
        const [x, y, z] = lo.map((v, k) => (v + hi[k]) / 2);
        const far = Math.max(5, 1.18 * Math.hypot(...lo.map((v, k) => hi[k] - v)));
        const turn = hero.yaw + 0.79;
        stage.camera.fov = 42;
        stage.camera.updateProjectionMatrix();
        stage.camera.position.set(x + Math.sin(turn) * far, y + far * 0.25, z + Math.cos(turn) * far);
        stage.camera.lookAt(x, y + far * 0.01, z);
        stage.camera.updateMatrixWorld();
        stage.draw();
      }, [id, ARENA]);
      const shot = await page.locator('#view').screenshot({ type: 'png', scale: 'css' });
      const webp = await page.evaluate(async (data) => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
        const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
        canvas.getContext('2d').drawImage(image, 0, 0);
        return canvas.toDataURL('image/webp', 0.86).split(',')[1];
      }, shot.toString('base64'));
      require('node:fs').writeFileSync(path.join(ROOT, 'assets/covers', `${id}.webp`), Buffer.from(webp, 'base64'));
      console.log('Took', id);
    }
    if (errors.length) throw new Error(errors.join('\n'));
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
