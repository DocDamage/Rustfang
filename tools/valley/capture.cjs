// Start a local server in the repo on port 8746. Requires Playwright, Chromium,
// and a local Three 0.170.0 install as in tools/machines/test-browser.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

async function run(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--js-flags=--max-old-space-size=2650 --max-semi-space-size=8 --expose-gc','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog']
  });
  const out=process.env.COAST_CAPTURE||'/tmp/valley-shots';
  fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:1088,height:612}});
    const errors=[];
    page.on('pageerror',e=>{console.error(e);errors.push(e.message);});
    page.on('console',msg=>{
      if(/Shader Error|GL_INVALID|VALIDATE_STATUS|CONTEXT_LOST|WebGL: context lost/i.test(msg.text()))errors.push(msg.text());
    });
    await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',route=>{
      const file=route.request().url().split('three@0.170.0/')[1];
      return route.fulfill({path:path.resolve(process.env.THREE_DIR||'node_modules/three',file),
        contentType:'application/javascript'});
    });
    await page.route(/\/assets\/(music|radio|sfx)\//,r=>r.abort());
    await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
    await page.goto((process.env.GAME_URL||'http://127.0.0.1:8746')+'/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:180000});
    await page.evaluate(([quality,resolution])=>{
      const game=window.__omGame.game;
      game.play();game.loop.stop();
      Object.assign(game.input.options,{quality,resolution});
      game.stage.configure();
      document.querySelector('#ui').style.display='none';
    },[process.env.COAST_QUALITY||'low',Number(process.env.CAP_SCALE||1)]);
    await page.evaluate(async()=>{
      const {loadElmWorld,elmWorld}=await import('/src/stages/elm-city/world-data.js');
      await loadElmWorld();
      const m=window.__omGame.game.match;
      m.go(elmWorld('New Haven · James Hillhouse High School'));
      await m.choose('hellblock',false);
    });
    for(const [i,name,x,y,z,tx,ty,tz] of [
      ['water','Perch',2,6,31,0,6,15],
      ['water','Lagoon',28,3,24,0,5,14],
      ['water','Launch',-18,6,8,-35,7,-8],
      ['water','Outside',18,9,69,0,8,32],
      ['water','Spa',60.9,3.7,4.8,55,.4,0],
      ['water','Patio',64,7,11,54,.4,0],
      ['water','Waterpark',-11,12,26,1,4,-4],
      ['water','Island',-10,5,24,0,5,14],
      ['water','Flumes',24,6,5,-15,6,-11],
      ['school0','Hillhouse',-20,7,44,0,5.6,14],
      ['school0','Entry',1,4,35,0,5,16],
      ['school0','Honors',1.2,1.74,13,-3,1.72,8],
      ['school0','Studio',-46,7.2,5.12,-49,6.6,11],
      ['school0','Hall',-2,2,0,15,1.8,.3],
      ['school0','Manufacturing',34.1,7.3,-5.02,29,6.2,-10],
      ['indoorTrack0','Floyd',-48,8,23,6,3,-4],
      ['indoorTrack0','Infield',33,3.6,8,13,1.3,4],
      ['gym0','Academics',-9,4.1,19,1,3,-4],
      ['gym0','Scorer',7,3.2,6,20,6.1,0],
      ['school1','East-Haven',-12,9,46,0,4,15],
      ['school1','Lockers',-16,1.72,1,-10,1.98,-3],
      ['school1','Atrium',-1.32,2.3,14,1.4,1.55,5],
      ['school1','Piano',45.61,7.4,5.1,51,6.25,10.7],
      ['school1','Writing',-46,2.2,-5.1,-50,1.5,-11],
      ['school1','Chemistry',-45.86,7.6,-5.03,-50,6.4,-12],
      ['library0','Stacks',.7,2.9,13,-7,1.4,1],
      ['dining1','Dining',3,2.9,7,-2,1.5,-9],
      ['gym1','Yellowjackets',-8,5.4,17,3,3,-4],
      ['dining1','Servery',8,2.32,-4,10,1.9,-10],
      ['theater1','Theater',0,3.7,12,0,2,-10],
      ['football1','Stadium',-51,46,66,3,0,0],
      [2,'Mohegan',50,4,-16,41,5,-39],
      [4,'Foxwoods',46,5,-20,42,6,-39],
      [2,'Salon',-45,4,-21,-44,2,-36],
      ['estate','Estate',-16,9,32,0,5,0],
      ['ghost0','Dudleytown',-8,7,-36,14,2,6],
      ['ghost1','Bara-Hack',15,4,-12,32,1.4,5],
      ['farm','Farm',21,14,43,0,2,0],
      ['river','River',78,24,64,-5,4,-9],
    ]){
      if(process.env.ONLY&&!process.env.ONLY.split(',').includes(name))continue;
      const data=await page.evaluate(async ([i,x,y,z,tx,ty,tz])=>{
        const g=window.__omGame.game,m=g.match,w=m.world,p=w.place,h=w.hero;
        const {placeFighter,stepWorld}=await import('/src/core/sim.js');
        const {createCommand}=await import('/src/core/input/actions.js');
        const {at}=await import('/src/stages/sports/grounds.js');
        const a=typeof i==='number'?p.riverVenues[i].a:i==='river'?{x:30209,z:-22194,y:0,angle:0}:
          p.coast.find(a=>i==='water'?a.waterPark:i==='estate'?a.estate:i==='farm'?a.parcel==='farmland'&&a.boxes.length>160:
           i.startsWith('ghost')?a.ghost===(+i.at(-1)?'Bara-Hack':'Dudleytown'):
           a.school?.kind===i.slice(0,-1)&&+a.school.east===+i.at(-1)||i==='football1'&&a.field?.title==='East Haven • Stadium');
        if(!a)throw Error('Missing '+i);
        const plan={x:a.x,z:a.z,yaw:a.angle};
        const [u,v]=at(plan,0,46);
        placeFighter(w,h,u,p.colliders.land.heightAt(u,v),v,a.angle);
        const cmds=w.fighters.map(()=>createCommand());
        for(let j=0;j<4;j++)stepWorld(w,cmds);
        Object.assign(w.air,{front:.1,water:0,minutes:840});
        m.rig.snap(h.body);m.draw(1,.016,.016,false);
        const c=g.stage.camera;
        const [X,Z]=at(plan,x,z),[U,V]=at(plan,tx,tz);
        c.position.set(X,a.y+y,Z);
        c.lookAt(U,a.y+ty,V);
        c.near=.12;c.fov=62;c.updateProjectionMatrix();
        c.updateMatrixWorld();
        for(let j=0;j<5;j++)m.scenery.view.update(c.position,[],1/60,w.time,-1,null,true);
        await new Promise(r=>setTimeout(r,450));
        m.scenery.view.update(c.position,[],1/60,w.time,-1,null,true);
        if(a.school?.kind==='gym'){
          const {updateBoard}=await import('/src/render/sports/parks/signs.js');
          const boards=[],visible=new Set();
          m.scenery.view.root.traverseVisible(o=>{
            if(o.userData.parkScore)visible.add(o);
            for(const b of o.userData.parkBoards||[]){
              if(b.userData.parkScore.title===a.school.title)boards.push(b);
            }
          });
          if(boards.length<2||boards.some(b=>!visible.has(b)))throw Error('Missing gym boards at '+a.school.title);
          for(const b of boards){
            updateBoard(b,{site:a.school,kind:'basketball',score:[7,11]});
            if(b.userData.parkScore.last!=='7/11')throw Error('Gym board ignored score');
            updateBoard(b,null);
            if(b.userData.parkScore.last!=='0/0')throw Error('Gym board did not reset');
          }
        }
        g.stage.draw();
        p.blocks.trim(true);window.gc?.();
        return g.stage.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
      },[i,x,y,z,tx,ty,tz]);
      const frame=Buffer.from(data,'base64');
      assert(frame.length>10000,name+' '+frame.length+' '+errors.join(' '));
      fs.writeFileSync(path.join(out,name+'.jpg'),frame);
      console.log(name,frame.length);
    }
    if(process.env.RIDES){
      await page.evaluate(async()=>{
        const g=window.__omGame.game,m=g.match,w=m.world,h=w.hero,p=w.place;
        const {at}=await import('/src/stages/sports/grounds.js');
        const {prepareSculpt}=await import('/src/drivers/sculpts.js');
        const {placeFighter,stepWorld}=await import('/src/core/sim.js');
        const {ACT,createCommand}=await import('/src/core/input/actions.js');
        const cmds=w.fighters.map(()=>createCommand()),cmd=cmds[0];
        const step=(pressed=0)=>{cmd.pressed=pressed;stepWorld(w,cmds);};
        const [x,z]=at(p.coco,0,36);
        placeFighter(w,h,x,p.coco.y,z,0);w.calm=false;
        await prepareSculpt(h.def.id,!!h.variant);
        step();if(!w.coco.lobby)throw Error('not in water park');
        m.rig.snap(h.body);m.draw(1,.02,.02,false);
        window.captureRide=(i,start,n)=>{
          const s=w.coco;
          if(start){
            if(s.active)step(ACT.jump);
            step();
            for(let j=0;j<9&&s.index!==i;j++)step(ACT.taunt);
            step(ACT.horn);
          }
          cmd.held=ACT.horn;
          for(let j=0;j<n;j++)step(i===4&&j===0&&!s.splash||i===6&&j===0?ACT.horn:0);
          if(!s.active||s.index!==i)throw Error('ride failed '+i+' / '+s.index+' / '+s.time);
          m.draw(1,.067,.067,false);
          if(!m.view.driverRig?.root.visible)throw Error('no driver rig');
          g.stage.draw();
          return g.stage.renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
        };
      });
      for(const [i,count] of [[0,1],[1,1],[2,76],[3,24],[4,50],[5,1],[6,1],[7,1],[8,1]]){
        if(process.env.RIDE_ONLY&&!process.env.RIDE_ONLY.split(",").includes(String(i)))continue;
        for(let j=0;j<count;j++){
          const b=await page.evaluate(args=>window.captureRide(...args),[i,j===0,count===1?80:4]);
          fs.writeFileSync(path.join(out,'Ride-'+i+'-'+String(j).padStart(3,'0')+'.jpg'),Buffer.from(b,'base64'));
        }
        console.log('Ride',i,count);
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
