const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const path = require('node:path');
(async () => {
  const b = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, headless:true,
    args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
  try {
    const p = await b.newPage({viewport:{width:640,height:360}, ignoreHTTPSErrors:true});
    const errors = [];
    p.on('pageerror', e => {errors.push(e.message); console.log('PAGE_ERROR',e.message);});
    if (process.env.THREE_DIR) await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async route => {
      const f = route.request().url().split('three@0.170.0/')[1];
      await route.fulfill({path:path.join(process.env.THREE_DIR,f),contentType:'application/javascript'});
    });
    await p.addInitScript(() => {
      window.pad = {id:'Xbox simulated',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
        buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
    });
    await p.goto((process.env.GAME_URL || 'http://127.0.0.1:8765')+'/?hook&arena=Empty%20yard',
      {waitUntil:'domcontentloaded',timeout:120000});
    await p.waitForFunction(()=>window.__omGame?.game,{}, {timeout:120000});
    console.log('PASS boot');
    await p.getByRole('button',{name:/Game modes \/ Championships/}).click();
    await p.getByRole('button',{name:'Motor Mayhem',exact:true}).click();
    await p.getByRole('button',{name:'Demolition Derby',exact:true}).click();
    await p.waitForFunction(()=>__omGame.game.phase==='playing'&&__omGame.game.match.world.bout?.phase==='fight',
      {}, {timeout:240000});
    assert.equal(await p.evaluate(()=>__omGame.game.match.player.form),'car');
    await p.evaluate(()=>pad.buttons[5]={pressed:true,value:1});
    await p.waitForTimeout(600);
    assert.equal(await p.evaluate(()=>__omGame.game.match.player.form),'car');
    await p.evaluate(()=>pad.buttons[5]={pressed:false,value:0});
    console.log('PASS driver menu and locked form');
    await p.evaluate(()=>{const g=__omGame.game;g.pause('');g.act.startMode('cage');});
    await p.waitForFunction(()=>__omGame.game.phase==='playing'&&__omGame.game.match.world.bout?.phase==='fight'
      &&__omGame.game.match.world.bout?.mode?.rules.id==='cage',{}, {timeout:240000});
    assert.equal(await p.evaluate(()=>__omGame.game.match.player.form),'robot');
    assert.equal(await p.evaluate(()=>__omGame.game.match.world.fighters.length),2);
    await p.evaluate(()=>pad.buttons[5]={pressed:true,value:1});
    await p.waitForTimeout(600);
    assert.equal(await p.evaluate(()=>__omGame.game.match.player.form),'robot');
    await p.evaluate(()=>pad.buttons[5]={pressed:false,value:0});
    console.log('PASS robot-only duel and locked form');
    await p.evaluate(()=>{const g=__omGame.game;g.pause('');g.rounds.changeCustom('players',2);
      g.rounds.changeCustom('objective','race');g.rounds.changeCustom('form','car');
      g.rounds.changeCustom('goal',1);g.act.startMode('custom');});
    await p.waitForFunction(()=>__omGame.game.phase==='playing'&&__omGame.game.match.world.bout?.phase==='fight'
      &&__omGame.game.match.world.bout?.mode?.rules.id==='custom',{}, {timeout:240000});
    assert.equal(await p.locator('.mode-hud b').textContent(),'CUSTOM MATCH');
    assert.match(await p.locator('.mode-hud').textContent(),/LAP/);
    console.log('PASS custom race HUD');
    await p.evaluate(()=>{const w=__omGame.game.match.world,m=w.bout.mode,f=w.hero;
      m.stats.get(f).checkpoint=m.points.length-1;Object.assign(f.body,m.points.at(-1));});
    await p.waitForFunction(()=>__omGame.game.phase==='results',{}, {timeout:120000});
    assert.match(await p.locator('.pause h2').textContent(),/FINISH LINE/);
    assert.deepEqual(errors,[]);
    console.log('PASS race finish and results; no page exceptions');
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
