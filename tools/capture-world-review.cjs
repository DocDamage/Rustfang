// Full-resolution captures of the actual World Tour renderer. Supply Chrome and local Three if offline.
// NODE_PATH=/path/to/playwright/node_modules CHROMIUM_PATH=/path/to/chrome THREE_DIR=/path/to/three node tools/capture-world-review.cjs /path/to/output
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[2]??'world-review');
const names=process.argv.slice(3).length?process.argv.slice(3):[
 'west-haven-beach','savin-rock','west-haven-park-street','west-shore-hills','west-haven-ocean-avenue','oyster-river-shore','boston-post-milford',
 'newhallville','whalley','hillhouse','lighthouse-point','carousel-pavilion','fort-nathan-hale','black-rock-fort','pardee-seawall',
 'yale-atrium','yale-court','yale-upper-gallery','yale-childrens','yale-smilow','yale-raphael','hazell-court','unh-upper-gallery','westside-lobby','winchester-lobby'
];
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-background-timer-throttling']});
 try{
  const page=await b.newPage({viewport:{width:3840,height:2160},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')console.log('Console:',m.text())});
  if(process.env.THREE_DIR)await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>r.fulfill({
   path:path.join(process.env.THREE_DIR,r.request().url().split('three@0.170.0/')[1]),contentType:'application/javascript'}));
  await page.route('http://127.0.0.1:8877/**',r=>{
   const file=path.resolve(root,'.'+new URL(r.request().url()).pathname);
   if(!file.startsWith(root+path.sep))return r.abort();
   return r.fulfill({path:file,contentType:/\.(mjs|js)$/.test(file)?'application/javascript':undefined});
  });
  await page.goto('http://127.0.0.1:8877/tools/world-tour-review.html?view='+names[0],{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',{}, {timeout:240000});
  for(const [i,name] of names.entries()){
    console.log('RENDERING',name);
    if(i)await page.evaluate(name=>window.__worldTourReview.move(name),name);
    await page.screenshot({path:path.join(out,name+'.png'),timeout:180000});
    if(errors.length)throw Error(errors.join('\n'));
    console.log('CAPTURED',name,'3840 × 2160');
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
