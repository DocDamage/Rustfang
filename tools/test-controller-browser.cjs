const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
const p=await b.newPage({viewport:{width:560,height:320},ignoreHTTPSErrors:true,acceptDownloads:true});
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERROR',e.message)});
if (process.env.THREE_DIR) await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',async route=>{
  const f=route.request().url().split('three@0.170.0/')[1];
  await route.fulfill({path:path.join(process.env.THREE_DIR,f),contentType:'application/javascript'});
});
await p.addInitScript(()=>{window.pads=[0,1].map(index=>({id:'Xbox simulated '+index,index,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads});});
const check=async (fn,label,timeout=120000)=>{await p.waitForFunction(fn,{},{timeout});console.log('PASS',label)};
const button=async (i,v,j=0)=>p.evaluate(([i,v,j])=>{pads[j].buttons[i]={pressed:v>0,value:v}},[i,v,j]);
const axis=async(i,v,j=0)=>p.evaluate(([i,v,j])=>pads[j].axes[i]=v,[i,v,j]);
await p.goto((process.env.GAME_URL || 'http://127.0.0.1:8765')+'/?hook&mode=practice',{waitUntil:'domcontentloaded',timeout:120000});
await p.getByRole('button',{name:'Skip to booth'}).click({timeout:120000});
await check(()=>window.__omGame?.game,'game boot');
await check(()=>__omGame.game.arenas.names().includes('Elm City Armageddon'),'worlds loaded');
await p.evaluate(()=>{const g=__omGame.game;g.rounds.arena='Empty yard';g.stage.quality.step=3;g.stage.resize();return __omGame.start()});
await check(()=>__omGame.game.phase==='playing'&&__omGame.game.input.pad.connected,'practice and controller connected');
await button(7,1);await check(()=>__omGame.game.match.player.body.vz**2+__omGame.game.match.player.body.vx**2>2,'controller driving');await button(7,0);
await button(5,1);await check(()=>__omGame.game.match.player.form==='robot','transform using RB');await button(5,0);await check(()=>__omGame.game.input.pad.buttons===0,'transform release');
await button(15,1);await check(()=>__omGame.game.input.wheel.open,'weapon wheel');await axis(3,-1);await check(()=>__omGame.game.input.wheel.index===0,'weapon selection');await button(15,0);await axis(3,0);await check(()=>!__omGame.game.input.wheel.open,'weapon wheel closes');
await button(13,1);await check(()=>__omGame.game.input.quick.open&&__omGame.game.input.quick.kind==='ability','ability wheel');
await button(13,0);await check(()=>!__omGame.game.input.quick.open,'ability wheel closes');
const trial=await p.locator('.lesson b').textContent();
await button(12,1);await check(()=>__omGame.game.input.quick.open&&__omGame.game.input.quick.kind==='radio','radio wheel');
if (process.env.TEST_RADIO) await check(()=>__omGame.game.audio.radio.position(4),'local radio pack loaded');
await axis(2,1);
await check(()=>__omGame.game.input.quick.index===5,'select a station');
await button(12,0);
await check(()=>!__omGame.game.input.quick.open && __omGame.game.audio.radio.index===5,'radio wheel tunes');
await axis(2,0);
assert.equal(await p.locator('.lesson b').textContent(),trial,'holding radio stays on the same trial');
await p.evaluate(()=>__omGame.game.pause(''));
await check(()=>__omGame.game.phase==='paused','pause');
const choose=async name=>p.locator('.pause.open .menu').getByRole('button',{name,exact:true})
  .click({timeout:30000});
await choose('Settings');
await choose('Controller');
await choose('Controller calibration');
await check(()=>document.querySelector('.pause.open .menu-value')?.textContent.includes('Xbox'),'controller page');
await choose('Back');
await choose('Local players (next match)');
await check(()=>__omGame.game.input.options.localPlayers===2,'enable split screen');
await choose('Back');
await choose('Back');
await choose('Photo mode');
await check(()=>__omGame.game.phase==='photo','photo mode');
const tick=await p.evaluate(()=>__omGame.game.match.world.tick);
await axis(0,1);const start=await p.evaluate(()=>__omGame.game.stage.camera.position.x);
await p.waitForFunction(v=>Math.abs(__omGame.game.stage.camera.position.x-v)>.01,start,{timeout:120000});await axis(0,0);
assert.equal(await p.evaluate(()=>__omGame.game.match.world.tick),tick);
console.log('PASS photo camera moves while simulation is frozen');
await button(1,1);await check(()=>__omGame.game.phase==='paused','exit photo');await button(1,0);await check(()=>__omGame.game.input.pad.buttons===0,'photo exit button release');
await p.evaluate(()=>{const g=__omGame.game;g.rounds.arena='Timberfall';g.begin('fight')});
await check(()=>__omGame.game.phase==='playing'&&!!__omGame.game.match.local,'two player battle',240000);
await check(()=>__omGame.game.match.local.input.pad.connected,'P2 connected');
await check(()=>__omGame.game.match.world.place.name==='Timberfall','world match in split screen');
await check(()=>__omGame.game.match.world.bout.phase!=='countdown','battle countdown',120000);
await button(5,1,1);await check(()=>__omGame.game.match.local.fighter.form==='robot','P2 independent transform');await button(5,0,1);
await check(()=>__omGame.game.stage.camera.aspect<1.5,'split screen aspect');
await p.evaluate(()=>__omGame.game.pause(''));
let cdp, extraScreen;
if (process.env.TEST_DUAL_MONITOR) {
  cdp = await p.context().newCDPSession(p);
  const { screenInfos } = await cdp.send('Emulation.getScreenInfos');
  const { screenInfo } = await cdp.send('Emulation.addScreen',
    { left: screenInfos[0].width, top: 0, width: 900, height: 650 });
  extraScreen = screenInfo;
  await cdp.send('Browser.setPermission', {
    permission: { name: 'window-management' }, setting: 'granted', origin: new URL(p.url()).origin,
    browserContextId: (await cdp.send('Target.getTargetInfo')).targetInfo.browserContextId,
  });
}
const [second] = await Promise.all([p.waitForEvent('popup'), choose('Open Player 2 display')]);
if (extraScreen) {
  await second.waitForFunction(left=>screenX>=left,extraScreen.left,{timeout:10000});
  console.log('PASS Player 2 window placed on second screen');
}
await second.getByRole('button',{name:'Full screen · Player 2'}).click();
await second.waitForFunction(()=>document.fullscreenElement);
await p.bringToFront();
await choose('Full screen · Player 1');
await check(()=>document.fullscreenElement,'player 1 fullscreen');
await choose('Resume');
await second.waitForFunction(()=>document.querySelector('output').textContent.startsWith('P2'));
await second.waitForFunction(()=>{
  const canvas=document.querySelector('canvas');
  return canvas.getContext('2d').getImageData(10,10,1,1).data.slice(0,3).some(Boolean);
});
assert.equal(await p.locator('.split-status').textContent().then(s=>s.includes('P1')),true);
assert.equal(await p.locator('.split-status > div').first().isHidden(),true);
await check(()=>__omGame.game.stage.camera.aspect===__omGame.game.stage.aspect,'player 1 uses the whole canvas');
if (extraScreen) {
  assert.ok(await second.evaluate(()=>document.fullscreenElement),'Player 2 remains fullscreen on its own screen');
  const closed = second.waitForEvent('close');
  await cdp.send('Emulation.removeScreen',{screenId:extraScreen.id});
  await closed;
  console.log('PASS removing the second monitor closes Player 2 display');
} else await second.close();
await p.bringToFront();
if (await p.evaluate(()=>__omGame.game.phase==='paused')) await choose('Resume');
await check(()=>__omGame.game.stage.camera.aspect===__omGame.game.stage.aspect/2,'closing restores split screen');
await p.evaluate(()=>pads[1].connected=false);await check(()=>__omGame.game.phase==='paused','P2 disconnect pauses');
assert.deepEqual(errors,[]);console.log('ALL IN-GAME CHECKS PASSED');await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
