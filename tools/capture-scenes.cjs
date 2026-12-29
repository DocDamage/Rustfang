// Offline WebGL fixture for the in-engine lighting and landscape checks.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {local}=require('./test-realism-browser.cjs');

async function capture(survey,folder,check,viewport={width:960,height:540}){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-watchdog']});
  try{
    const page=await browser.newPage({viewport});
    const errors=[];
    const fail=s=>{if(errors.length<3){errors.push(s.slice(0,800));console.error(s.slice(0,1750));}};
    page.on('pageerror',e=>fail(e.message));
    page.on('console',m=>{if(/Shader Error|GL_INVALID|GL_FRAMEBUFFER|VALIDATE_STATUS|NaN/.test(m.text()))fail(m.text());});
    await local(page);
    await page.goto('http://127.0.0.1:8783/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
    const dest=process.env[folder];
    if(dest)fs.mkdirSync(dest,{recursive:true});
    const quality=process.env.TIER||'ultra',views=process.env.VIEWS;
    const driver=process.env.DRIVER||'hellblock',alt=process.env.ALT==='1';
    const {photos,...stats}=await page.evaluate(survey,{quality,views,alt,driver});
    console.log(stats);
    for(const [name,bytes] of Object.entries(photos)){
      if(dest)fs.writeFileSync(path.join(dest,name+'.jpg'),Buffer.from(bytes,'base64'));
      assert(bytes.length>4000,name);
    }
    assert(Object.keys(photos).length>0);
    assert.deepEqual(errors,[]);
    check(stats);
  }finally{await browser.close();}
}
module.exports={capture};
