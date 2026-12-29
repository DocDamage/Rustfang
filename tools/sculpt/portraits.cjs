// Render the actual indexed heads using the same postprocess as the arena.
const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
  try{
    const p=await b.newPage({viewport:{width:256,height:256}});
    if(process.env.THREE_DIR)await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({
      path:process.env.THREE_DIR+'/build/three.module.min.js',contentType:'application/javascript'}));
    const url=process.env.GAME_URL;
    await p.route(url+'/portrait-bake',r=>r.fulfill({contentType:'text/html',body:
      '<style>*{margin:0}canvas{width:256px;height:256px}</style><canvas></canvas><script type="importmap">'+
      '{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js"}}</script>'}));
    await p.goto(url+'/portrait-bake');
    const ids=await p.evaluate(async()=>{
      const {createStage}=await import('/src/render/stage.js');
      const {prepareSculpt,mount,sculptOf}=await import('/src/drivers/sculpts.js');
      const {suit}=await import('/src/drivers/roster.js');
      const {OrthographicCamera,Color,Box3,Vector3}=await import('three');
      const canvas=document.querySelector('canvas');
      const stage=createStage(canvas,{quality:'medium',resolution:1.5,outline:.88});
      stage.renderer.setPixelRatio(1);stage.page.samples=2;
      stage.scene.userData.stageSky.visible=false;
      const eye=new OrthographicCamera(-1,1,1,-1,.01,30);
      eye.position.z=5;
      // Wide hair would shrink these faces: [zoom, face across, face up] within the full framing.
      const near={punchline:[1.3,-.04,-.14],'punchline-alt':[1.25,-.06,-.06],
        highwire:[1.65,-.03,.1],'highwire-alt':[1.55,-.4,.2],
        whistlestop:[1.15,-.1,-.05],mayfly:[1.35,-.08,-.12],'tall-order':[1.6,.03,.2],'blue-note':[1.2,0,.08],
        'scent-trail':[1.15,.05,.08],prometheus:[1.9,-.03,.4],'mayfly-ii':[1.25,.03,.05],bramble:[1.35,-.1,0],
        'whistlestop-alt':[1.55,-.05,-.1],'mayfly-alt':[1.6,.02,-.12],'dock-brawler-alt':[1.45,-.03,.1],
        'tall-order-alt':[1.4,.05,.15],'blue-note-alt':[1.6,0,.25],'scent-trail-alt':[1.5,.03,.28],
        'honey-run-alt':[1.35,.05,-.15],'vesper-alt':[1.5,0,.25],'prometheus-alt':[1.8,-.03,.35],
        'baker-street-alt':[1.2,0,0],'whistlestop-ii-alt':[1.35,0,.12],'mayfly-ii-alt':[1.15,0,0],
        'ranger-alt':[1.4,0,.2],'bramble-alt':[1.6,0,.08],
        'blacktop-alt':[1.33,.05,.27],frostbite:[1.9,-.05,.37],graveworm:[1.53,.02,.14],
        greasetrap:[1.38,.02,.04],'greasetrap-alt':[1.23,.02,.14],guttermaw:[1.58,.01,.24],
        'guttermaw-alt':[1.3,.07,.09],lowblow:[1.7,.04,.32],'machwraith-alt':[1.35,-.23,.2],
        pallbearer:[2.13,-.02,.61],'pallbearer-alt':[1.28,-.03,.15],prismwrit:[1.65,.01,.43],
        railreaper:[1.25,-.07,.15],sawtooth:[1.3,.28,.13],'sawtooth-alt':[1.9,-.07,.46],skidrift:[1.25,.14,.05],
        'skidrift-alt':[1.53,.29,.21],skyhook:[1.5,-.24,.13],'skyreaver-alt':[1.13,-.38,.13],till:[1.43,.01,.05],
        tombhaul:[1.2,0,.33],'tombhaul-alt':[1.23,-.03,.16],undertow:[1.2,.04,.03]};
      window.bake=async(id,alt)=>{
        await prepareSculpt(id,alt);
        const d=suit(id,alt),mesh=mount(stage.scene,sculptOf(d).face);
        stage.scene.background=new Color(d.color).lerp(new Color(0xffd4a2),.28);
        mesh.rotation.set(.065,-.29,-.075);
        const box=new Box3().setFromObject(mesh),size=box.getSize(new Vector3());
        const scale=1.94/Math.max(size.y,size.x*.78);
        const [zoom,across,up]=near[id+(alt?'-alt':'')]??[1,0,0];
        mesh.scale.setScalar(scale*zoom);box.getCenter(mesh.position).multiplyScalar(-scale*zoom);
        mesh.position.x-=across*zoom;mesh.position.y-=up*zoom;
        stage.draw(null,eye);
        stage.scene.remove(mesh);
        return canvas.toDataURL('image/webp',.96).split(',')[1];
      };
      return (await import('/src/config/fighters.js')).ALL_IDS;
    });
    // DRIVERS=punchline,highwire bakes only those.
    const only=process.env.DRIVERS?.split(',');
    for(const id of only??ids)for(const alt of [false,true]){
      const bytes=await p.evaluate(([id,alt])=>window.bake(id,alt),[id,alt]);
      fs.writeFileSync('assets/drivers/'+id+(alt?'-alt':'')+'.webp',Buffer.from(bytes,'base64'));
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
