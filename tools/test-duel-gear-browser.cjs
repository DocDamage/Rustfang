// Run from gear with NODE_PATH, CHROMIUM_PATH and THREE_DIR. DUEL_CAPTURES optionally saves the armory frames.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {local}=require('./test-realism-browser.cjs');

const base='http://127.0.0.1:8783',root=path.resolve(__dirname,'..');
const out=process.env.DUEL_CAPTURES;
async function verifyLive(){
  const { Group,Vector3 }=await import('three');
  const {createCrowdView}=await import('/src/render/crowd/crowd-view.js');
  const {makeArmory}=await import('/src/contestants/weapons.js');
  const {DUEL_MUZZLES}=await import('/src/render/crowd/contestant-sidearms.js');
  const scene=new Group(),world={cast:[],flyers:[],partnership:{human:null}},options={flashes:true};
  const crowd=createCrowdView(scene,world,{layerOf:()=>0},false,options);
  const [beam,other]=crowd.root.children.filter(node=>node.isLine);
  const eye=new Vector3(-2,1.8,1),from=new Vector3(),to=new Vector3();
  const draw=now=>crowd.update(1,now,[],eye);
  const check=(pass,label)=>{if(!pass)throw Error(label);};
  const figures=[];
  const white=new Vector3();
  function select(id,key,now,range){
    const armory=makeArmory(id);
    armory.slot=armory.ids.indexOf(key);
    const move=armory.items[key],[start,active,recovery]=move.frames;
    const body={x:.7,y:0,z:.41};
    const run={key,move,frame:start+active-1,start,active,recovery};
    const yaw=id==='mara'?.64:-.91,dx=Math.sin(yaw),dz=Math.cos(yaw);
    const tracer={x:body.x,y:body.y+1.16,z:body.z,dx,dz,length:range,until:now+.09};
    const h={spec:{id},armory,body,prev:{...body},yaw,move:run,tracer,visible:true,mode:'idle'};
    world.partnership.human=h;
    return h;
  }
  for(const id of ['mara','luz']){
    for(const key of makeArmory(id).ids.filter(key=>DUEL_MUZZLES[key])){
      const now=3+figures.length,range=9.4;
      const h=select(id,key,now,range);
      draw(now);
      const pos=beam.geometry.attributes.position;
      const name=id==='mara'?'Mara Velez':'Luz Navarro';
      const actor=crowd.root.children.find(node=>node.name===name&&node.visible);
      const held=actor?.getObjectByName(key);
      check(held?.isMesh,key+' posed item');
      const socket=DUEL_MUZZLES[key];
      const origin=held.localToWorld(new Vector3(...socket));
      const head=held.localToWorld(new Vector3(socket[0],socket[1]-.18,socket[2]));
      from.fromBufferAttribute(pos,0);to.fromBufferAttribute(pos,1);
      const forward=head.sub(origin).normalize(),ray=white.copy(to).sub(from).normalize();
      check(beam.visible&&!other.visible&&origin.distanceTo(from)<.00001,key+' muzzle point');
      const {tracer}=h;
      check(to.distanceTo(new Vector3(tracer.x+tracer.dx*range,tracer.y,tracer.z+tracer.dz*range))<.00001,
        key+' simulated endpoint');
      const degrees=Math.acos(Math.min(1,Math.max(-1,forward.dot(ray))))*180/Math.PI;
      check(degrees<.02,key+' bore axis');
      figures.push({id,key,degrees,triangles:held.geometry.attributes.position.count/3});

      h.move=null;h.armory.slot=-1;
      draw(now+.04);
      check(beam.visible&&from.distanceTo(white.fromBufferAttribute(pos,0))<.00001,'Release keeps emitted ray');
      h.armory.slot=h.armory.ids.indexOf(h.armory.ids[0]);
      draw(now+.05);
      check(beam.visible&&from.distanceTo(white.fromBufferAttribute(pos,0))<.00001,'Swap keeps emitted ray');
      draw(now+.1);check(!beam.visible,'Tracer expires');
    }
  }
  const masked=select('mara','countNine',30,11);
  masked.perch=true;
  draw(30);check(!beam.visible,'Masked gear has no new tracer');
  masked.perch=null;
  draw(30.03);check(!beam.visible,'Unmask cannot revive a stale ray');
  const interrupted=select('mara','countNine',40,10);
  interrupted.move=null;
  draw(40);check(!beam.visible,'Interrupted unpresented shot does not jump to the ready gun');
  select('luz','laneLaser',50,.24);
  draw(50);check(!beam.visible,'A point-blank endpoint behind the muzzle cannot draw backward');
  select('luz','laneLaser',60,9.4);
  options.flashes=false;
  draw(60);check(!beam.visible,'Flash setting suppresses the tracer');
  return figures;
}

const inject=`
window.duelAudit=({reverse,capture})=>{
  const keys=Array.from(part.options).filter(o=>o.value.startsWith('Duel/')).map(o=>o.value);
  const gl=renderer.getContext(),width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
  const rgba=new Uint8Array(width*height*4),mask=new Uint8Array(width*height),queue=new Int32Array(width*height);
  return keys.map(key=>{
    part.value=key;show();
    if(reverse){zoom=.57;turn.rotation.set(.72,2.52,.19,'ZXY');resize();}
    gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
    if(gl.getError()||gl.isContextLost())throw Error('Duel WebGL error '+key);
    let edge=0;
    for(let i=0;i<mask.length;i++){
      mask[i]=Number(rgba[i*4+3]>30);
      if(mask[i]&&(i<width||i>=mask.length-width||i%width===0||i%width===width-1))edge++;
    }
    const parts=[];
    for(let i=0;i<mask.length;i++){
      if(!mask[i])continue;
      let next=0,end=1,xmin=width,xmax=0,ymin=height,ymax=0;
      mask[i]=0;queue[0]=i;
      while(next<end){
        const at=queue[next++],x=at%width,y=at/width|0;
        xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
        for(let j=Math.max(y-1,0);j<=Math.min(y+1,height-1);j++)for(let k=Math.max(x-1,0);k<=Math.min(x+1,width-1);k++){
          const p=j*width+k;
          if(mask[p]){queue[end++]=p;mask[p]=0;}
        }
      }
      if(end>=5)parts.push([end,xmin,height-1-ymax,xmax,height-1-ymin]);
    }
    return {key:key.slice(5),slot:part.selectedIndex+1,edge,parts:parts.sort((a,b)=>b[0]-a[0]),
      image:capture?canvas.toDataURL('image/png').split(',')[1]:null};
  });
};
`;

(async()=>{
  if(out)fs.mkdirSync(out,{recursive:true});
  const chromiumOptions={executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader',
    '--use-angle=swiftshader']};
  const browser=await chromium.launch(chromiumOptions);
  try{
    const page=await browser.newPage({viewport:{width:942,height:552},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{
      if(/Shader Error|GL_INVALID|VALIDATE_STATUS|context lost/i.test(m.text()))errors.push(m.text());
    });
    await page.route('**/*',r=>r.abort());
    await local(page);
    await page.route(base+'/tools/armory.mjs',r=>r.fulfill({
      body:fs.readFileSync(path.join(root,'tools/armory.mjs'),'utf8')+inject,contentType:'application/javascript'}));
    await page.goto(base+'/tools/armory.html',{timeout:120000});
    await page.waitForFunction(()=>window.duelAudit,null,{timeout:120000});
    const rows=[];
    for(const reverse of [false,true]){
      const result=await page.evaluate(data=>window.duelAudit(data),{reverse,capture:!!out});
      for(const {image,...row} of result){
        const angle=reverse?'reverse':'front';
        if(out)fs.writeFileSync(path.join(out,row.key+'-'+angle+'.png'),Buffer.from(image,'base64'));
        if(row.edge||row.parts.length!==1)console.log('CHECK',row.key,angle,JSON.stringify(row.parts),row.edge);
        rows.push({...row,angle});
      }
    }
    if(out)fs.writeFileSync(path.join(out,'alpha.json'),JSON.stringify(rows,null,2));
    assert.equal(rows.length,24);
    assert.deepEqual(errors,[]);
    assert(rows.every(r=>r.edge===0&&r.parts.length>0),'Clipped or empty Duel item');
    assert(rows.every(r=>r.parts.length===1),'Detached parts');
    console.log('PASS',rows.length,'connected Duel armory views');
    const figures=await page.evaluate(verifyLive);
    assert.equal(figures.length,8);
    console.log('PASS live Duel tracers',JSON.stringify(figures));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
