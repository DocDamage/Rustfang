// Run from the project root with Playwright, CHROMIUM_PATH and THREE_DIR pointing to Three r170.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

const {local}=require('./test-realism-browser.cjs');
async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-watchdog']});
  try{
    const page=await browser.newPage({viewport:{width:864,height:540}});
    const errors=[];
    const fail=s=>{if(errors.length<4){console.error(s.slice(0,1800));errors.push(s.slice(0,160));}};
    page.on('pageerror',e=>fail(e.message));
    page.on('console',m=>{if(/Shader Error|GL_INVALID|GL_FRAMEBUFFER|VALIDATE_STATUS/.test(m.text()))fail(m.text());});
    await local(page);
    await page.goto('http://127.0.0.1:8783/?hook');
    await page.waitForFunction(()=>window.__omGame?.game?.rounds?.ready===1,null,{timeout:120000});
    const out=process.env.REALISM_CAPTURE;
    if(out)fs.mkdirSync(out,{recursive:true});
    async function capture(name){
      if(out)await page.screenshot({path:path.join(out,name+'.jpg'),quality:92});
    }
    for(const [width,height] of [[1152,648],[430,850],[640,360]]){
      await page.setViewportSize({width,height});
      await capture('title-'+width);
      const overflow=await page.locator('.board .ticket').evaluateAll(list=>list.filter(t=>
        t.getBoundingClientRect().bottom>innerHeight||t.scrollWidth>t.clientWidth+2).map(t=>t.innerText));
      assert.deepEqual(overflow,[]);
    }
    await page.setViewportSize({width:1152,height:648});
    await page.locator('.board .ticket').first().click();
    await page.waitForSelector('.title.picking');
    await page.waitForFunction(()=>{
      const images=[...document.querySelectorAll('.cover img')];
      return images.length===6&&images.every(t=>t.naturalWidth>0);
    });
    assert(!await page.locator('.mode-hud').isVisible());
    const art=await page.locator('.cover img').evaluateAll(images=>images.map(t=>t.src));
    assert.equal(new Set(art).size,6);
    for(const url of art)assert(url.includes('/assets/roster/'));
    await capture('picker');
    assert.deepEqual(errors,[]);
    console.log('PASS menu at three sizes, distinct roster images and clean gameplay HUD state');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
