// Serve the project root. Set GAME_URL, CHROMIUM_PATH, THREE_DIR as in test-vegas-browser.cjs.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
async function run(page){
  const errors=[];
  page.setDefaultTimeout(90000);
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message);});
  page.on('console',m=>{if(/Shader Error|CONTEXT_LOST|INVALID_OPERATION/i.test(m.text())){
    console.log(m.text().slice(0,1200));errors.push(m.text());
  }});
  if(process.env.THREE_DIR)await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>
    r.fulfill({path:path.join(process.env.THREE_DIR,r.request().url().split('0.170.0/')[1]),
      contentType:'application/javascript'}));
  await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
  await page.goto(process.env.GAME_URL+'/?hook&smallArenaTest&arena=Empty%20yard');
  await page.waitForFunction(()=>window.__omGame?.game?.match?.view);
  await page.evaluate(async()=>{
    const g=__omGame.game;
    g.loop.stop();
    const {loadVegas}=await import('/src/stages/vegas/map.js');
    const {vegasWorld}=await import('/src/stages/world/vegas.js');
    await loadVegas();
    g.match.go(vegasWorld('Vegas • Fremont'));
    await g.match.choose('hellblock',false);
    g.play();
    window.shows=await import('/src/render/world/vegas-media.js');
    g.stage.renderer.setPixelRatio(1);
    g.stage.renderer.setSize(1152,648,false);
    for(let i=0;i<30;i++)g.match.tick();
    g.match.draw(1,0,.016,false);
  });
  async function visit(name){
    await page.evaluate(name=>{
      const {match:m,stage:s}=__omGame.game,w=m.world,c=s.camera,f=name==='fremont';
      const [x,z]=f?[2396.725,-6489.44]:[903,-961];
      const y=w.place.colliders.land.terrain(x,z);
      if(f){c.position.set(x-25,y+3,z-12.76);c.lookAt(x+4,y+19,z+2);}
      else {c.position.set(x-10,y+46,z+192);c.lookAt(x,y+52,z);}
      c.fov=f?79:55;c.updateProjectionMatrix();
      m.scenery.view.update(c.position,[],0,w.time,-1,null,true);
      s.vegasTime(21*60);s.follow(x,y+12,z);
    },name);
    await page.waitForFunction(n=>shows[n].uniforms.showFilm.value?.image.currentTime>.08,name);
  }
  async function shot(name,label,loop=true){
    const data=await page.evaluate(name=>{
      const s=__omGame.game.stage,gl=s.renderer.getContext(),u=shows[name].uniforms;
      s.draw();
      const v=u.showFilm.value.image;
      return {time:v.currentTime,loop:v.loop,muted:v.muted,copies:u.showCopies.value,
        url:gl.canvas.toDataURL('image/jpeg',.95),error:gl.getError(),src:v.src};
    },name);
    console.log(label,data.time,data.copies,data.src,data.url.length);
    assert(data.muted&&data.loop===loop&&data.url.length>10000&&!data.error);
    if(process.env.CAPTURE)fs.writeFileSync(path.join(process.env.CAPTURE,label+'.jpg'),
      Buffer.from(data.url.split(',')[1],'base64'));
    return data;
  }
  const click=label=>page.locator('.pause.open .menu-row button').getByText(label,{exact:true}).click();
  async function screens(){
    await page.evaluate(()=>__omGame.game.pause(''));
    await click('Vegas screens');
  }
  async function resume(){
    await click('Back');
    await click('Resume');
  }
  await screens();
  await click('Play horror on both');
  await resume();
  for(const [name,first,next] of [['fremont','bone-carriage','skeleton-duel'],['sphere','count-orlok','haunted-knight']]){
    await visit(name);
    await page.evaluate(n=>{
      const v=shows[n].uniforms.showFilm.value.image;
      v.playbackRate=.25;
      v.currentTime=5;
    },name);
    await page.waitForFunction(n=>!shows[n].uniforms.showFilm.value?.image.seeking&&
      shows[n].uniforms.showFilm.value?.image.currentTime>=4.9,name);
    const opening=await shot(name,'horror-'+name,false);
    assert(opening.src.endsWith('/'+first+'.webm'));
    await page.evaluate(n=>{
      const v=shows[n].uniforms.showFilm.value.image;
      v.currentTime=v.duration-.16;
      v.playbackRate=1;
    },name);
    await page.waitForFunction(([n,id])=>shows[n].uniforms.showFilm.value?.image.src.endsWith('/'+id+'.webm'),[name,next]);
    await shot(name,'next-'+name,false);
  }
  await screens();
  await click('Sphere horror');
  await click('Sphere horror');
  await resume();
  await visit('sphere');
  assert((await shot('sphere','single-horror')).src.endsWith('/skeleton-duel.webm'));
  assert(await page.evaluate(()=>shows.fremont.horrorMode==='all'));
  await screens();
  await click('Restore Skidrift');
  await click('Restore New Haven flyover');
  await resume();
  for(const name of ['fremont','sphere']){
    await visit(name);
    const a=await shot(name,name);
    await page.waitForFunction(([n,t])=>Math.abs(shows[n].uniforms.showFilm.value.image.currentTime-t)>.25,[name,a.time]);
    const b=await shot(name,name+'2');
    assert(a.url!==b.url&&a.copies>1);
    assert.equal(await page.evaluate(n=>shows[n].uniforms.showFilm.value===null,
      name==='sphere'?'fremont':'sphere'),true);
    const damage=await page.evaluate(n=>{
      const {match:m,stage:s}=__omGame.game,w=m.world,p=w.place;
      const film=shows[n].uniforms.showFilm.value;
      const spans=p.parts.filter(a=>a.kind==='canopy');
      const count=()=>{
        let panels=0;
        m.scenery.view.root.traverse(o=>{
          if(o.geometry?.attributes.finish?.array.includes(5))panels++;
        });
        return panels;
      };
      let result;
      if(n==='fremont'){
        const a=spans[3],before=count();
        w.ruin.hurt(a.piece.x,a.y+24,a.piece.z,2,a.ruin.strength*2,m.player);
        result=before===8&&a.ruin.down&&spans.filter(t=>!t.ruin.down).length===7;
      }else{
        const shell=p.blocks.get(p.vegas.buildings.findIndex(a=>a[0]===976405284));
        const {cx,cz}=shell.outline;
        w.ruin.hurt(cx,shell.roof-78.64,cz+78.6,11,155,m.player);
        result=!shell.ruin.down&&shell.walls?.some(wall=>wall.cut);
      }
      m.scenery.view.update(s.camera.position,[],0,w.time,-1,null,true);
      return {result,continuous:film===shows[n].uniforms.showFilm.value,spans:count()};
    },name);
    console.log(name,'damage',damage);
    assert(damage.result&&damage.continuous);
    if(name==='fremont')assert.equal(damage.spans,7);
    await shot(name,name+'-damage');
  }
  await screens();
  assert(await page.evaluate(()=>shows.sphere.uniforms.showFilm.value.image.paused));
  const bad=page.waitForEvent('filechooser');
  await click('Sphere');
  await (await bad).setFiles({name:'bad.webm',mimeType:'video/webm',buffer:Buffer.from('invalid')});
  await page.waitForFunction(()=>document.querySelector('.pause.open .menu-alert').textContent.includes('Cannot play'));
  assert.equal(await page.evaluate(()=>shows.sphere.label),'Skidrift');
  const mp4=await page.evaluate(()=>!!document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'));
  console.log('H.264 support',mp4);
  await click('Sphere layout');
  const chooser=page.waitForEvent('filechooser');
  await click('Sphere');
  await (await chooser).setFiles(path.resolve(__dirname,'../assets/videos/vegas/flyover.webm'));
  await page.waitForFunction(()=>shows.sphere.label==='flyover.webm');
  assert.equal(await page.evaluate(()=>shows.fremont.label),'New Haven flyover');
  await resume();
  await visit('sphere');
  const custom=await shot('sphere','custom');
  assert(custom.src.startsWith('blob:')&&custom.copies===1);
  await screens();
  await click('Restore Skidrift');
  assert(await page.evaluate(()=>shows.sphere.label==='Skidrift'&&!shows.sphere.panorama));
  if(mp4){
    const picker=page.waitForEvent('filechooser');
    await click('Fremont');
    await (await picker).setFiles(path.resolve(__dirname,'../docs/images/sculpts/skidrift-motion.mp4'));
    await page.waitForFunction(()=>shows.fremont.label==='skidrift-motion.mp4');
  }
  await resume();
  await visit('sphere');
  if(mp4){
    await visit('fremont');
    const film=await shot('fremont','local-mp4');
    assert(film.src.startsWith('blob:')&&film.copies>1);
  }
  await page.evaluate(()=>__omGame.game.act.home());
  assert(await page.evaluate(()=>!shows.sphere.uniforms.showFilm.value));
  assert.deepEqual(errors,[]);
  const count=await page.evaluate(async()=>{
    const {horrorClips}=await import('/src/render/world/vegas-horror.js');
    const v=document.createElement('video');
    v.muted=true;
    for(const {url} of horrorClips){
      v.src=url;
      await v.play();
      if(!v.videoWidth||!v.duration)throw Error(url);
      v.pause();
    }
    v.removeAttribute('src');
    v.load();
    return new Set(horrorClips.map(c=>c.url)).size;
  });
  assert.equal(count,36);
  console.log('PASS',count,'horror clips, rotation, single loop, defaults, streaming, file picker, layout and cleanup');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog']});
  try{await run(await browser.newPage({viewport:{width:1152,height:648}}));}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
