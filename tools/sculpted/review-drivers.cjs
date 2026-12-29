const {chromium}=require("playwright"), fs=require("node:fs"),path=require("node:path");
const out=path.join(__dirname,process.argv.length>2?"review/detail/poses":"review/detail/roster");fs.mkdirSync(out,{recursive:true});
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu-watchdog','--enable-unsafe-swiftshader','--no-first-run']});
try{
 const {ALL_IDS}=await import('../../src/config/fighters.js');
const ids=process.argv.length>2 ? process.argv.slice(2) : ALL_IDS.flatMap(id=>[id,id+'-alt']);
const errors=[];
for(let n=0;n<ids.length;n+=12){
 const page=await browser.newPage({viewport:{width:920,height:620}});
 page.on('pageerror',e=>errors.push(e.stack?.slice(0,450)));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))});
 await page.route('**/*',r=>{
 const url=new URL(r.request().url());
 let f=url.pathname.slice(1)||'index.html';
 if(url.hostname==='cdn.jsdelivr.net')f=f.replace('npm/three@0.170.0/','node_modules/three/');
 else if(url.hostname!=='localhost'||/assets\/(music|radio|sfx)\//.test(f))return r.abort();
 const loc=path.resolve(decodeURIComponent(f));
 if(!loc.startsWith(process.cwd()+path.sep)||!fs.existsSync(loc))return r.fulfill({status:404,body:''});
 if(f==='src/showroom/main.js')return r.fulfill({contentType:'text/javascript',body:`import {viewer} from './viewer.js'; window.inspectDriver=viewer(document.querySelector('#machine'));`});
 return r.fulfill({path:loc,headers:{'Access-Control-Allow-Origin':'*'}})
 });
 await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));

 await page.goto('http://localhost/showroom.html');
 await page.waitForFunction(()=>window.inspectDriver!=null,null,{timeout:90000});
 await page.exposeFunction('saveImage',(key,data)=>fs.writeFileSync(path.join(out,key+'.png'),Buffer.from(data.split(',')[1],'base64')));
 const report=await page.evaluate(async({keys,n})=>{
  const view=window.inspectDriver, canvas=document.querySelector('#machine');
  const grid=document.createElement('canvas');grid.width=960;grid.height=Math.ceil(keys.length/4)*320;
  const ctx=grid.getContext('2d'),results=[];
  for(const [j,key] of keys.entries()){
    const alt=key.endsWith('-alt'), id=alt?key.slice(0,-4):key;
    await view.choose(id,'car',alt,true); view.orbit.zoom=1; view.orbit.angle=.48;
    view.draw(0,0); view.draw(1/60,1);
    const rig=view.view.driverRig, map=rig?.bodyMesh?.material.map;
    if(rig?.root.userData.sculpt!==key || !map || canvas.getContext('webgl2').isContextLost()) throw Error('Missing model '+key);
    const x=(j%4)*240,y=Math.floor(j/4)*320;
    ctx.drawImage(canvas,canvas.width*.5-canvas.height*.4,0,canvas.height*.8,canvas.height,x,y,240,300);
    ctx.fillStyle='#24212b';ctx.fillRect(x,y+300,240,20);
    ctx.fillStyle='white';ctx.font='13px sans-serif';ctx.fillText(key,x+8,y+315);
    await window.saveImage(key,canvas.toDataURL());
    results.push([key,map.image.width,rig.skeleton.bones.length]);
  }
  await window.saveImage('sheet-'+n,grid.toDataURL());
  return results;
 },{keys:ids.slice(n,n+12),n});
 console.log('Reviewed',n,report.length,JSON.stringify(report));
 await page.close();
 if(errors.length)throw Error(errors.join('\n'));
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
