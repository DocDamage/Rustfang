// From repo root: NODE_PATH=<Playwright modules> node tools/sculpted/rf117/street.cjs [--loop | --run] [--trial]
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const { chromium } = require('playwright');
const root = path.resolve(__dirname,'../../..');
const id = process.argv.find(a=>a.startsWith('--id='))?.slice(5) ?? (process.argv.includes('--officer') ? 'rf001b' : 'rf117a');
const artist=require('../musicians.json')[id];
const showcase={
  'mu-mile-marker': {venue:'PARK CITY MUSIC HALL', front:7.5, oblique:2},
  'mu-cherry-toll': {venue:'INFINITY HALL', front:7, oblique:13.5, rear:5},
  'mu-fog-index': {venue:'THE WEBSTER', front:4, oblique:12},
  'mu-indigo-quill': {venue:'HARTFORD STAGE', front:4, oblique:13.5, rear:5,cameraX:.67,checkRear:true},
  'mu-gravel-jack': {venue:'XFINITY THEATRE', front:8, oblique:14.5,
    booking:{act:'gravel-jack',artist:'Gravel Jack',bpm:70,steps:['sway','sway','sway','sway'],style:'guitar'}},
  'mu-mothbyte': {venue:'MOHEGAN SUN ARENA', front:4, oblique:9.5,
    booking:{act:'mothbyte',artist:'Mothbyte',bpm:128,steps:['tick','cross','tick','snap'],style:'dance'},
    arenaDeck:{width:40,inset:9,height:14,accent:0xb26cf2}},
}[id];
const ensemble=!showcase && process.argv.includes('--ensemble');
const performanceClip=process.argv.includes('--ensemble') || process.argv.includes('--performance');
const members=ensemble ? Object.keys(require('../musicians.json')).filter(name=>require('../musicians.json')[name].act===artist?.act) : [id];
const cast=members.join(',');
if (performanceClip && !artist) throw Error('Expected performer ID');
if (!artist && !/^rf\d{3}[a-d]$/.test(id)) throw Error('Invalid pedestrian ID');
const out = path.join(root,'art/pedestrians',id.toUpperCase(),'game');
const baseline = process.argv.includes('--baseline');
const sewer = !baseline && /^rf011[a-d]$/.test(id);
const patrol = !baseline && id==='rf001a';
const gas = !baseline && /^rf012[ab]$/.test(id);
const assetName = sewer || patrol || gas ? id+'-realism' : id;
const run = process.argv.includes('--run');
const loop = performanceClip || run || process.argv.includes('--loop');
const trial = process.argv.includes('--trial');
const clip = ensemble ? 'ensemble' : performanceClip ? 'performance' : run ? 'run' : 'walk-loop';
const file = path.join(root,baseline ? 'art/pedestrians/review-01' : 'assets/sculpted',assetName+'.rfs');
const bytes = fs.readFileSync(file);
const data = zlib.gunzipSync(bytes);
const meta = JSON.parse(data.toString('utf8',8,8+data.readUInt32LE(4)));
if (!meta.tailor || !meta.rest || meta.id !== id) throw Error('RF117A rig missing');
const hash = require('node:crypto').createHash('sha256').update(bytes).digest('hex');
const memberAssets = ensemble ? Object.fromEntries(members.map(name => [name,require('node:crypto')
  .createHash('sha256').update(fs.readFileSync(path.join(root,'assets/sculpted',name+'.rfs'))).digest('hex')])) : null;
const folder = trial ? path.join(out,'trial') : baseline ? path.join(out,'baseline') : out;
fs.mkdirSync(folder,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,
   executablePath:process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
   args:['--disable-gpu-watchdog','--enable-unsafe-swiftshader','--no-first-run']});
 try {
   const errors=[], shots={};
   const page=await browser.newPage({viewport:ensemble?{width:1024,height:576}
     :showcase&&performanceClip?{width:640,height:720}:loop?{width:512,height:672}:{width:768,height:1000}});
   page.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
   page.on('console',msg=>{
     if(/Shader Error|VALIDATE_STATUS|No sculpt/.test(msg.text()))errors.push(msg.text().slice(0,500));
     if(msg.text().includes('[RF117]') || msg.type()==='error' && !msg.text().includes('Failed to load resource'))console.log(msg.text().slice(0,500));
   });
   let requests=0;
   const memberRequests=Object.fromEntries(members.map(name=>[name,0]));
   await page.route('**/*',r=>{
     const url=new URL(r.request().url());
     let f=decodeURIComponent(url.pathname.slice(1)) || 'index.html';
     if(url.hostname==='cdn.jsdelivr.net')f=f.replace('npm/three@0.170.0/','node_modules/three/');
     else if(url.hostname!=='localhost'||/^assets\/(music|sfx|radio)\//.test(f))return r.abort();
     if(f==='assets/sculpted/'+assetName+'.rfs'){
       requests++;
       if(baseline)return r.fulfill({body:bytes,contentType:'application/octet-stream'});
     }
     if(ensemble && f.startsWith('assets/sculpted/') && f.endsWith('.rfs')){
       const name=path.basename(f,'.rfs');
       if(Object.hasOwn(memberRequests,name)) memberRequests[name]++;
     }
     const loc=path.resolve(root,f);
     if(!loc.startsWith(root+path.sep)||!fs.statSync(loc,{throwIfNoEntry:false})?.isFile())
       return r.fulfill({status:404,body:''});
     if(f==='src/core/match.js'){
       // Expose the real private crowd renderer to this browser's test driver only.
       const source=fs.readFileSync(loc,'utf8').replace('return match;', 'match.crowd=crowd; return match;');
       return r.fulfill({body:source,contentType:'application/javascript'});
     }
     if(baseline && f==='index.html'){
       // Only this isolated browser context adds the rig, before the match constructs its crowd.
       const html=fs.readFileSync(loc,'utf8').replace('<script type="module" src="src/main.js"></script>',
         `<script type="module">
            import {TAILOR} from '/src/sculpted/folk.js';
            TAILOR.add('rf117a');
            await import('/src/main.js');
          </script>`);
       return r.fulfill({body:html,contentType:'text/html'});
     }
     return r.fulfill({path:loc,headers:{'Access-Control-Allow-Origin':'*'}});
   });
   await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
   await page.goto('http://localhost/?sculpt='+cast+'&folk='+cast+'&hook&smallArenaTest&arena=Empty%20yard',{waitUntil:'domcontentloaded',timeout:90000});
   await page.waitForFunction(()=>window.__omGame?.game,null,{timeout:90000});
   console.log('game ready');
   await page.exposeFunction('saveFrame',(name,uri)=>{shots[name]=Buffer.from(uri.split(',')[1],'base64');});
   const report=await page.evaluate(async({loop,run,baseline,id,performanceClip,members,ensemble,showcase,sewer,patrol,gas})=>{
     const g=__omGame.game,m=g.match,stage=g.stage;
     g.loop.stop();m.skipWarmUp=true;
     const {rulesFor}=await import('/src/modes/catalog.js');
     const {createPose}=await import('/src/render/crowd/pose.js');
     const {actWalk,actWork,actFlail}=await import('/src/render/crowd/acting.js');
     const {phase117}=baseline?{phase117:d=>d*4.8}:await import('/src/render/crowd/rf117-motion.js');
     const {FOLK}=await import('/src/config/folk.js');
     const place=g.arenas.plan(g.arenas.city);
     m.go(place);await m.choose('sawtooth',false);
     await m.fight(place,1,0,null,'hybrid',rulesFor('foot-roam'));g.play();
     console.log('[RF117] match loaded',place.name);
     for(let i=0;i<210;i++)m.tick();
     stage.page.samples=0;stage.renderer.setPixelRatio(1);
     m.draw(1,1/60,1/60,false);
     const {folk,root}=m.crowd;
     await folk.prepare();
     const model=root.getObjectByName('sculpted-'+id);
     if(!model)throw Error(id+' did not load');
     const pipeline=(target=model)=>{
       const renderer=stage.renderer,gl=renderer.getContext();
       const program=renderer.properties.get(target.material).currentProgram;
       const source=gl.getShaderSource(program.fragmentShader);
       if(!gl.getProgramParameter(program.program,gl.LINK_STATUS) || !source.includes('surfaceLight(')
         || !source.includes('sculptMap.z') || source.includes('inkSculpt(') || !stage.page.uniforms.uExposure)
         throw Error('Pedestrian is not using the gear surface and filmic pass');
       let finishes;
       if(showcase || id.startsWith('mu-iron-') || id.startsWith('mu-sugar-') || id.startsWith('mu-venom-')){
         const bytes=target.geometry.attributes.finish.array;
         finishes={unclassified:0,hair:0,skin:0,eyes:0,metal:0};
         const classes=['unclassified','hair','skin','eyes'];
         for(let i=0;i<bytes.length;i+=4){
           if(bytes[i+2]===0) finishes[classes[bytes[i+3]>>6]]++;
           if(bytes[i]>153) finishes.metal++;
         }
         if((showcase || target.name==='sculpted-mu-iron-morga' || target.name.startsWith('sculpted-mu-sugar-') ||
             target.name.startsWith('sculpted-mu-venom-')) &&
            Object.values(finishes).some(count=>!count))
           throw Error(target.name+' is missing a gear surface class '+JSON.stringify(finishes));
       }
       return {renderer:'gear-redesign',hdr:stage.page.hdr,exposure:stage.page.uniforms.uExposure.value,
         ...(finishes && {finishes})};
     };
     const geo=model.geometry, who=FOLK.indexOf(id);
     geo.computeBoundingBox();
     const height=geo.boundingBox.max.y;
     if(who<0)throw Error('Missing role '+id);
     const camera=stage.camera.clone();
     camera.near=.04;camera.fov=Math.max(19,height*10.8);camera.updateProjectionMatrix();
     let beat=0,frame=0,z=-10;
     const captures=[];
     let renders=0;
     model.onAfterRender=()=>{renders++};
     if(performanceClip){
       const {actStage}=await import('/src/render/crowd/stage/index.js');
       const {programs}=await import('/src/stages/clubs/program.js');
       const prism=id.startsWith('mu-prism-'), briar=id.startsWith('mu-briar-'), sol=id.startsWith('mu-sol-');
       const rites=id.startsWith('mu-rites-'), curb=id.startsWith('mu-curb-'), iron=id.startsWith('mu-iron-');
       const sugar=id.startsWith('mu-sugar-'), venom=id.startsWith('mu-venom-');
       const venue=prism ? 'MOHEGAN SUN ARENA' : briar ? 'MOHEGAN SUN' : sol ? 'HARTFORD HEALTHCARE AMPHITHEATER'
         : rites ? 'THE BUSHNELL' : curb ? 'XFINITY THEATRE' : iron ? 'PREMIER THEATER'
         : sugar ? 'TOTAL MORTGAGE ARENA' : venom ? 'THE KLEIN' : showcase?.venue;
       const bill=venue ? (await import('/src/stages/river/playbill.js')).playbill.get(venue) : programs.get('CENTERFOLDS');
       const program=showcase?.booking ? {...bill,...showcase.booking} : bill;
       // Sample either side of exact downbeats. Mio repeats the same pose on beats 8 and 12.
       const fullPhrase=curb || iron || sugar || venom || showcase;
       const firstBeat=fullPhrase ? 0 : rites ? 31.93 : sol ? 6.98 : prism || briar ? 7.02 : 3.4;
       const artists=members.map((name,i)=>{
         const mesh=root.getObjectByName('sculpted-'+name);
         if(!mesh)throw Error('Missing '+name);
         const entry={name,mesh,i,pose:createPose(),draws:0};
         mesh.onAfterRender=()=>entry.draws++;
         return entry;
       });
       const tools=new Set(),fps=30;
       const frames=fullPhrase ? Math.ceil(16*60/program.bpm*fps)+Number(curb) : rites ? 216 : sol ? 154 : 150;
       const props={'mu-gilt-vesper':['gilt-mic'],'mu-gilt-knox':['gilt-knox-mic'],'mu-gilt-relay':['gilt-decks'],
         'mu-prism-mio':['prism-mic'],'mu-prism-aza':['prism-keytar'],'mu-prism-lux':['prism-headset'],
         'mu-briar-june':['briar-guitar','briar-stand'],'mu-briar-pike':['briar-banjo'],'mu-briar-wren':['briar-fiddle','briar-bow']};
       const contact={};
       let verifyContact;
       if(briar){
         const {Matrix4,Raycaster,Vector3}=await import('three');
         const {restOf}=await import('/src/render/crowd/folk-pose.js');
         const bone=new Matrix4(), prop=new Matrix4(), ray=new Raycaster();
         const anchors={'mu-briar-june':[['briar-guitar',0,'left']],
           'mu-briar-pike':[['briar-banjo',0,'left']],
           'mu-briar-wren':[['briar-fiddle',0,'left'],['briar-bow',1,'right']]};
         for(const actor of artists){
           actor.rest=restOf(actor.mesh.userData.rest);
           contact[actor.name]={gripMax:0};
         }
         function locate(q,joint,palette,offset){
           const index=offset+joint*12;
           bone.set(...palette.subarray(index,index+12),0,0,0,1);
           return q.applyMatrix4(bone);
         }
         verifyContact=(actor,palette,offset,j,fingers)=>{
           const {name,pose,rest}=actor, measure=contact[name];
           const palm=side=>locate(new Vector3(...rest.arms[side].palm),4+side*2,palette,offset);
           for(const [name,side,key] of anchors[actor.name]){
             const hand=pose.tools.slice(0,pose.count).find(tool=>tool.name===name);
             if(!hand || !(hand[key]>0))throw Error('Missing authored grip for '+name);
             root.getObjectByName('prop-'+name).getMatrixAt(0,prop);
             const distance=palm(side).distanceTo(new Vector3(0,hand[key],0).applyMatrix4(prop));
             measure.gripMax=Math.max(measure.gripMax,distance);
             if(distance>.002)throw Error('Fret or bow grip slipped for '+name+' at '+j+' by '+distance+'m');
           }
           if(name==='mu-briar-wren'){
             root.getObjectByName('prop-briar-fiddle').getMatrixAt(0,prop);
             const bridge=new Vector3(0,.17,.0465).applyMatrix4(prop);
             root.getObjectByName('prop-briar-bow').getMatrixAt(0,prop);
             bridge.applyMatrix4(prop.invert());
             const gap=Math.hypot(bridge.x,bridge.z+.01,Math.max(0,.01-bridge.y,bridge.y-.63));
             measure.bowBridgeMax=Math.max(measure.bowBridgeMax??0,gap);
             if(gap>.002)throw Error('Bow hair left the violin bridge at '+j+' by '+gap+'m');
             return;
           }
           const toolName=anchors[name][0][0];
           const instrument=root.getObjectByName('prop-'+toolName);
           const fretted=pose.tools.slice(0,pose.count).find(tool=>tool.name===toolName);
           const fret=fretted.left;
           measure.fretMin=Math.min(measure.fretMin??Infinity,fret);
           measure.fretMax=Math.max(measure.fretMax??0,fret);
           if(fret>(name==='mu-briar-june'?.72:.7)+.0001)throw Error('Fret hand overshot the playable neck at '+j);
           instrument.getMatrixAt(0,prop);
           const elbow=locate(new Vector3(...rest.joints[6]),6,palette,offset);
           const wrist=locate(new Vector3(...actor.mesh.userData.rest.hands[1]),6,palette,offset);
           const arm=wrist.clone().sub(elbow);
           ray.set(elbow,arm.clone().normalize());
           ray.far=arm.length();
           if(ray.intersectObject(instrument,false).length)throw Error('Picking forearm crossed '+toolName+' at '+j);
           measure.clearForearmFrames=(measure.clearForearmFrames??0)+1;
           for(const hip of [7,9]){
             const thigh=locate(new Vector3(...rest.joints[hip]).add(new Vector3(0,0,.06)),hip,palette,offset);
             const knee=locate(new Vector3(...rest.joints[hip+1]).add(new Vector3(0,0,.04)),hip+1,palette,offset);
             const leg=knee.sub(thigh);
             ray.set(thigh,leg.clone().normalize());
             ray.far=leg.length();
             if(ray.intersectObject(instrument,false).length)throw Error('Thigh crossed '+toolName+' at '+j);
           }
           measure.clearThighFrames=(measure.clearThighFrames??0)+1;
           const digit=actor.mesh.userData.fingers[1].digits[0];
           const tip=locate(new Vector3(...digit.points[3]),digit.index+2-11,fingers,offset/156*384);
           const stringGap=tip.distanceTo(new Vector3(...fretted.pick).applyMatrix4(prop));
           measure.pickTipMin=Math.min(measure.pickTipMin??Infinity,stringGap);
           measure.pickTipMax=Math.max(measure.pickTipMax??0,stringGap);
           const pick=palm(1).applyMatrix4(prop.invert());
           const clearance=Math.hypot(Math.max(0,Math.abs(pick.x)-.10),pick.y-.015,
             pick.z-(name==='mu-briar-june'?.06:.052));
           measure.pickMax=Math.max(measure.pickMax??0,clearance);
           if(clearance>.17)throw Error('Picking hand left the instrument at '+j+' by '+clearance+'m');
           if(name!=='mu-briar-june')return;
           root.getObjectByName('prop-briar-stand').getMatrixAt(0,prop);
           const mouth=locate(new Vector3(0,1.55,.062),2,palette,offset);
           const distance=mouth.distanceTo(new Vector3(0,1.47,0).applyMatrix4(prop));
           measure.micMin=Math.min(measure.micMin??Infinity,distance);
           measure.micMax=Math.max(measure.micMax??0,distance);
         };
       }
       let solReview;
       if(sol){
         const {Matrix4,Vector3}=await import('three');
         const {restOf}=await import('/src/render/crowd/folk-pose.js');
         const {swings}=await import('/src/render/crowd/stage/common.js');
         if(program.act!=='sol-de-cobre')throw Error('Wrong performance plan for Sol de Cobre');
         const bone=new Matrix4(), matrix=new Matrix4();
         const meshOf=name=>root.getObjectByName('prop-'+name);
         const count=(name, expected, j)=>{
           const mesh=meshOf(name);
           if((mesh?.count??0)!==expected||expected&&!mesh.visible)throw Error(`${name} count at ${j}: ${mesh?.count??0}, expected ${expected}`);
         };
         const minMax=(stats, key, value)=>{
           stats[key+'Min']=Math.min(stats[key+'Min']??Infinity,value);
           stats[key+'Max']=Math.max(stats[key+'Max']??-Infinity,value);
         };
         const prop=(name, i=0)=>{
           meshOf(name).getMatrixAt(i,matrix);
           return matrix;
         };
         for(const actor of artists){
           actor.rest=restOf(actor.mesh.userData.rest);
           contact[actor.name]={};
         }
         verifyContact=(actor,palette,offset,j,fingers,beat)=>{
           const {name,pose,rest}=actor, stats=contact[name], phase=beat%16;
           const locate=(point, joint)=>point.applyMatrix4(bone.set(...palette.subarray(offset+joint*12,offset+joint*12+12),0,0,0,1));
           const palm=side=>locate(new Vector3(...rest.arms[side].palm),4+side*2);
           const point=(item, at, i=0)=>new Vector3(...at).applyMatrix4(prop(item,i));
           const placed=pose.tools.slice(0,pose.count);
           const held=(item,i,side,at=[0,0,0])=>{
             const gap=palm(side).distanceTo(point(item,at,i));
             minMax(stats,'gripGap',gap);
             return gap;
           };
           if(name==='mu-sol-alba'){
             const verse=phase<10;
             count('sol-mic',Number(verse),j);
             count('sol-maraca',verse?1:2,j);
             stats[verse?'verseFrames':'maracaBreakFrames']=(stats[verse?'verseFrames':'maracaBreakFrames']??0)+1;
             placed.filter(tool=>tool.name==='sol-maraca').forEach((tool,i)=>{
               if(tool.by>1||held('sol-maraca',i,tool.by)>.002)throw Error('Alba lost a maraca grip at '+j);
               minMax(stats,'maracaHeight',point('sol-maraca',[0,.15,0],i).y);
             });
             if(verse){
               if(held('sol-mic',0,1)>.002)throw Error('Alba lost her mic grip at '+j);
               const mouth=locate(new Vector3(0,1.595,.075),2);
               minMax(stats,'micDistance',mouth.distanceTo(point('sol-mic',[0,.16,0])));
             }
           }else if(name==='mu-sol-teo'){
             for(const item of ['sol-treble','sol-bass','sol-bellows'])count(item,1,j);
             minMax(stats,'bellowsLength',new Vector3().setFromMatrixColumn(prop('sol-bellows'),1).length());
             minMax(stats,'endDistance',point('sol-treble',[0,0,0]).distanceTo(point('sol-bass',[0,0,0])));
             const bend=swings({beat},4);
             if(held('sol-treble',0,1,[.195,-.017*bend,.070])>.003||held('sol-bass',0,0,[-.184,0,.030])>.003)
               throw Error('Teo lost the accordion end at '+j+' '+JSON.stringify(stats));
             const connection=Math.max(point('sol-bellows',[0,0,0]).distanceTo(point('sol-treble',[0,0,0])),
               point('sol-bellows',[0,1,0]).distanceTo(point('sol-bass',[0,0,0])));
             minMax(stats,'bellowsJointGap',connection);
             if(connection>.003)throw Error('Bellows came away from an accordion end at '+j);
           }else{
             count('sol-timbales',1,j);
             count('axle-stick',2,j);
             const sticks=placed.filter(tool=>tool.name==='axle-stick');
             const [left,right]=sticks;
             if(!left?.aimed||!right?.aimed)throw Error('Nico stopped aiming his strikes at '+j);
             const roll=phase>13.3&&phase<15.7;
             stats.rollFrames=(stats.rollFrames??0)+Number(roll);
             const drumHeight=point('sol-timbales',[0,1.02,0]).y;
             if(right.tx>.06)stats.cowbellFrames=(stats.cowbellFrames??0)+1;
             sticks.forEach((tool,side)=>{
               const grip=side?tool.right:tool.left;
               if(!(grip>0)||held('axle-stick',side,side,[0,grip,0])>.002)throw Error('Nico lost a stick grip at '+j);
               const tip=point('axle-stick',[0,.365,0],side);
               const aim=point('sol-timbales',[tool.tx,tool.ty,tool.tz-.56]);
               minMax(stats,side?'rightTipLift':'leftTipLift',tip.y-drumHeight);
               minMax(stats,'strokeTrackingError',tip.distanceTo(aim));
               if(tool.ty<1.035)minMax(stats,side?'rightHeadGap':'leftHeadGap',tip.distanceTo(aim));
               if(tool.tx>.097&&tool.ty<1.204)minMax(stats,'cowbellGap',tip.distanceTo(aim));
             });
           }
         };
         solReview=()=>{
           const alba=contact['mu-sol-alba'], teo=contact['mu-sol-teo'], nico=contact['mu-sol-nico'];
           if(alba&&(!alba.verseFrames||!alba.maracaBreakFrames||alba.maracaHeightMax<1.5||alba.micDistanceMin>.15))
             throw Error('Sol capture missed the vocal refrain or the twin maracas '+JSON.stringify(alba));
           if(teo&&teo.bellowsLengthMax-teo.bellowsLengthMin<.15)throw Error('Teo did not open and close the bellows');
           if(nico&&(!nico.rollFrames||!nico.cowbellFrames||nico.leftTipLiftMax-nico.leftTipLiftMin<.12||
               nico.rightTipLiftMax-nico.rightTipLiftMin<.12||!(nico.leftHeadGapMin<.05&&nico.rightHeadGapMin<.05&&nico.cowbellGapMin<.05)))
             throw Error('Nico did not play the rolls and cowbell '+JSON.stringify(nico));
         };
       }
       const ritesReview = rites ? (await import('/tools/sculpted/mu-rites-dirge/stage-review.mjs'))
         .prepareLastRites(root,artists,program,contact) : null;
       const curbReview = curb ? (await import('/tools/sculpted/mu-curb-rush/stage-review.mjs'))
         .prepareCurbVoltage(root,artists,program,contact) : null;
       const ironReview = iron ? await (await import('/tools/sculpted/mu-iron-morga/stage-review.mjs'))
         .prepareIronVesper(root,artists,program,contact) : null;
       const sugarReview = sugar ? await (await import('/tools/sculpted/mu-sugar-kip/stage-review.mjs'))
         .prepareSugarCircuit(root,artists,program,contact) : null;
       const venomReview = venom ? await (await import('/tools/sculpted/mu-venom-raven/stage-review.mjs'))
         .prepareVelvetVenom(root,artists,program,contact) : null;
       const soloReview = showcase ? await (await import('/tools/sculpted/'+id+'/stage-review.mjs'))
         .prepareShowcase(root,artists,program,contact) : null;
       let floor = 0;
       const curbMarks = {
         'mu-curb-rush': [-.64, .37, 0, 0], 'mu-curb-jinx': [-2.14, -.18, 0, .2],
         'mu-curb-brick': [.94, -1.98, .48, -.13],
       };
       const ironMarks = {
         'mu-iron-morga': [1.17,.24,0,.06], 'mu-iron-cairn': [-2.08,.12,0,.11],
         'mu-iron-ash': [0,-1.97,.48,0],
       };
       const sugarMarks = {
         'mu-sugar-kip': [1.13,.30,0,-.05], 'mu-sugar-rio': [-1.88,.03,0,.12],
         'mu-sugar-tizzy': [0,-1.97,.48,0],
       };
       const venomMarks = {
         'mu-venom-raven': [1.03,.30,0,-.04], 'mu-venom-dove': [-1.82,.13,0,.10],
         'mu-venom-ruby': [0,-1.97,.48,0],
       };
       if ((rites || fullPhrase) && ensemble) {
         const [{BoxGeometry,Group,Mesh,MeshLambertMaterial},{stage:buildStage},{places}] = await Promise.all([
           import('three'), import('/src/stages/river/concert.js'), import('/src/stages/river/places.js'),
         ]);
         const theater = places.find(place=>place.title===venue);
         const hall = new Group(), colors = new Map(), deck = {};
         hall.name = theater.name+' stage';
         root.add(hall);
         const put = (x,depth,w,d,y,h,color,yaw=0)=>{
           const centerMonitor = x===0 && depth===3 && y===1.3;
           if (centerMonitor && !iron && !sugar) x=3.7;
           if (!colors.has(color)) colors.set(color,new MeshLambertMaterial({color}));
           const part=new Mesh(new BoxGeometry(w,h,d),colors.get(color));
           part.position.set(45+x,y+h/2,z-1.97+depth);
           part.rotation.y=yaw;
           part.receiveShadow=true;
           hall.add(part);
         };
         const settings = sugar ? [40,0,14,0xad343a] : curb ? [48, 0, 17, 0xb83767] : [Math.min(38,theater.W*1.35),0,
           (iron ? 22 : 19)*.68,iron ? 0xe19540 : 0xffb634];
         buildStage({a:deck,box:put,paint:put},...settings);
         floor = 1.31;
       }
       if(showcase){
         const [{BoxGeometry,Group,Mesh,MeshLambertMaterial},{concert,stage:buildStage},{places}] = await Promise.all([
           import('three'),import('/src/stages/river/concert.js'),import('/src/stages/river/places.js'),
         ]);
         const theater=places.find(place=>place.title===venue);
         const group=new Group(), colors=new Map(), hall={};
         const box=(x,depth,w,d,y,h,color,yaw=0)=>{
           if(!colors.has(color))colors.set(color,new MeshLambertMaterial({color}));
           const part=new Mesh(new BoxGeometry(w,h,d),colors.get(color));
           part.position.set(x,y+h/2,depth);
           part.rotation.y=yaw;
           part.receiveShadow=true;
           group.add(part);
         };
         const geometry={a:hall,box,paint:box,frame(){},sign(){}};
         if(showcase.arenaDeck){
           // The arena deck has its own builder. Scoreboards and concourses need a live river world.
           const {width,inset,height,accent}=showcase.arenaDeck;
           buildStage(geometry,width,-theater.D+inset,height,accent);
         } else concert(null,theater,geometry);
         group.position.set(45+Math.min(hall.concertRig.w*.12,2.13),0,z-hall.concertRig.z-1.97);
         group.name=program.venue+' stage';
         root.add(group);
         floor=1.31;
       }
       const frontFrame=fullPhrase ? Math.round((showcase?.front ?? (venom ? 2.75 : sugar ? 3.25 : 6.5))*60/program.bpm*fps) : rites ? Math.round(fps*2.67) : Math.round(fps*1.5);
       const obliqueFrame=fullPhrase ? Math.round((showcase?.oblique ?? (venom ? 10 : sugar ? 9.5 : 14))*60/program.bpm*fps) : rites ? Math.round(fps*6.19) : frontFrame;
       let heartFrames=0, keytarSoloFrames=0, rearVisibleFraction;
       camera.position.set(iron&&ensemble?43.35:sugar&&ensemble?44.22:ensemble?45:id==='mu-iron-morga'?43.72:id==='mu-venom-raven'?42.65:46,
         (iron&&ensemble?1.43:1.18)+floor,
         z+(ensemble?7.85:6.8));camera.lookAt(45,height*.52+floor,z);
       camera.fov=fullPhrase && ensemble ? 25 : 23;camera.updateProjectionMatrix();
       if(showcase){
         camera.position.set(45+(showcase.cameraX??-.06),2.63,z+5.82);
         camera.lookAt(45.18,2.28,z);
         camera.fov=22;
         camera.updateProjectionMatrix();
       }
       for(let j=0;j<frames;j++){
         const t=j/fps;
         const currentBeat=(t*program.bpm/60+firstBeat)%32;
         folk.begin(camera.position,t,false);
         for(const {pose,name,i} of artists){
           actStage(pose,name,{...program,beat:currentBeat,flash:0,good:false});
           const [x,depth,raise,yaw] = venom && ensemble ? venomMarks[name] : sugar && ensemble ? sugarMarks[name] : iron && ensemble ? ironMarks[name] : curb && ensemble ? curbMarks[name] :
             [[0,0,0,0],[-1.48,-.42,0,0],[1.48,-.42,0,0]][i];
           folk.at(i,45+x+pose.aside,pose.rise+floor+raise,z+pose.ahead+depth,yaw+pose.turn,pose.pitch,pose.roll,pose);
         }
         folk.end();
         stage.draw(null,camera);
         for (const actor of artists){
           const {mesh,pose,name}=actor;
           if(!actor.draws || !mesh.visible || mesh.geometry.instanceCount!==1)throw Error('Performer missing '+name+' at '+j);
           actor.draws=0;
           const palette=stage.renderer.properties.get(mesh.material).uniforms.folkBones.value.image.data;
           const offset=mesh.geometry.attributes.who.getX(0)*156;
           if(!palette.subarray(offset,offset+156).every(Number.isFinite))throw Error('Invalid stage pose '+j);
           for(const tool of pose.tools.slice(0,pose.count))tools.add(tool.name);
           for(const prop of props[name] ?? []){
             if(!root.getObjectByName('prop-'+prop)?.count)throw Error('Missing '+prop+' at '+j);
           }
           if(verifyContact || ritesReview || curbReview || ironReview || sugarReview || venomReview || soloReview){
             const fingers=stage.renderer.properties.get(mesh.material).uniforms.fingerBones.value.image.data;
             verifyContact?.(actor,palette,offset,j,fingers,currentBeat);
             ritesReview?.verify(actor,palette,offset,j,currentBeat,fingers,floor);
             curbReview?.verify(actor,palette,offset,j,currentBeat,fingers);
             ironReview?.verify(actor,palette,offset,j,currentBeat,fingers);
             sugarReview?.verify(actor,palette,offset,j,currentBeat,fingers);
             venomReview?.verify(actor,palette,offset,j,currentBeat,fingers);
             soloReview?.verify(actor,palette,offset,j,currentBeat,fingers,floor);
           }
           if(name==='mu-prism-mio' && pose.tools.slice(0,pose.count).some(tool=>tool.name==='prism-heart')){
             if(!root.getObjectByName('prop-prism-heart')?.count)throw Error('Missing Mio heart effect at '+j);
             heartFrames++;
           }
           if(name==='mu-prism-aza' && pose.hands[1].on && pose.hands[1].y>=1.86)keytarSoloFrames++;
           if(j===frames-1)pipeline(mesh);
         }
         await saveFrame('frame-'+j,stage.renderer.domElement.toDataURL('image/png'));
         if(showcase && j===obliqueFrame){
           const side=camera.clone();
           side.position.set(48.24,3.44,z+4.73);
           side.lookAt(45.15,2.28,z);
           stage.draw(null,side);
           await saveFrame('stage-oblique',stage.renderer.domElement.toDataURL('image/png'));
           for(const actor of artists)actor.draws=0;
         }
         if(showcase?.rear && j===Math.round(showcase.rear*60/program.bpm*fps)){
           const side=camera.clone();
           side.position.set(48.24,3.37,z-(showcase.checkRear?3.85:4.6));
           side.lookAt(45.15,2.28,z);
           if(showcase.checkRear){
             side.fov=25;
             side.updateProjectionMatrix();
           }
           stage.draw(null,side);
           const rear=stage.renderer.domElement.toDataURL('image/png');
           if(showcase.checkRear){
             const sample=document.createElement('canvas');
             sample.width=128;sample.height=144;
             const ctx=sample.getContext('2d',{willReadFrequently:true});
             async function readPixels(uri){
               const image=new Image();
               image.src=uri;
               await image.decode();
               ctx.drawImage(image,0,0,sample.width,sample.height);
               return ctx.getImageData(0,0,sample.width,sample.height).data;
             }
             for(const actor of artists)actor.mesh.visible=false;
             stage.draw(null,side);
             const [drawn,empty]=await Promise.all([
               readPixels(rear),readPixels(stage.renderer.domElement.toDataURL('image/png')),
             ]);
             for(const actor of artists)actor.mesh.visible=true;
             let visible=0;
             for(let i=0;i<drawn.length;i+=4){
               if(Math.abs(drawn[i]-empty[i])+Math.abs(drawn[i+1]-empty[i+1])+Math.abs(drawn[i+2]-empty[i+2])>24)visible++;
             }
             rearVisibleFraction=visible/(drawn.length/4);
             if(rearVisibleFraction<.10)throw Error('Indigo rear view obscured '+rearVisibleFraction);
           }
           await saveFrame('solo-rear-quarter',rear);
           for(const actor of artists)actor.draws=0;
         }
         if(sugar && !ensemble && id==='mu-sugar-kip' && j===obliqueFrame){
           const side=camera.clone();
           side.position.set(49.96,1.63,z-3.53);
           side.lookAt(45,1.16,z);
           stage.draw(null,side);
           await saveFrame('solo-rear-quarter',stage.renderer.domElement.toDataURL('image/png'));
           for(const actor of artists)actor.draws=0;
         }
         if(!ensemble && (id==='mu-sugar-rio'||id==='mu-venom-dove') && j===Math.round(12.5*60/program.bpm*fps)){
           const side=camera.clone();
           if(id==='mu-venom-dove'){
             const {pose}=artists[0], x=45+pose.aside, depth=z+pose.ahead, yaw=pose.turn-.55;
             side.position.set(x+6.18*Math.sin(yaw),2.10+floor,depth+6.18*Math.cos(yaw));
             side.lookAt(x,1.01+floor,depth);
           }else{
             side.position.set(48.66,2.38+floor,z+5.55);
             side.lookAt(45,1.02+floor,z);
           }
           stage.draw(null,side);
           await saveFrame('bass-oblique',stage.renderer.domElement.toDataURL('image/png'));
           for(const actor of artists)actor.draws=0;
         }
         if((sol||rites||fullPhrase)&&ensemble&&j===obliqueFrame){
           const oblique=camera.clone();
           oblique.position.set(venom?42.05:sugar?42.5:iron?41.9:curb?49.15:41.35,(venom?2.24:sugar?2.31:iron?2.04:curb?2.36:1.62)+floor,z+7.5);
           oblique.lookAt(45,height*.52+floor,z);
           stage.draw(null,oblique);
           await saveFrame('ensemble-oblique',stage.renderer.domElement.toDataURL('image/png'));
           for(const actor of artists)actor.draws=0;
         }
       }
       if(solReview)solReview();
       ritesReview?.complete();
       curbReview?.complete();
       ironReview?.complete();
       sugarReview?.complete();
       venomReview?.complete();
       soloReview?.complete();
       if(members.includes('mu-prism-mio') && !heartFrames)throw Error('Mio heart phrase was outside the capture');
       if(members.includes('mu-prism-aza') && !keytarSoloFrames)throw Error('Aza solo gesture was outside the capture');
       if(members.includes('mu-briar-june') && contact['mu-briar-june'].micMin>.27)throw Error('June missed the microphone');
       if(briar && ensemble){
         camera.position.set(40.1,1.50,z+6.62);
         camera.lookAt(45,height*.52,z);
         camera.updateProjectionMatrix();
         stage.draw(null,camera);
         await saveFrame('ensemble-oblique',stage.renderer.domElement.toDataURL('image/png'));
       }
       return {...pipeline(),place:place.name,phase:g.phase,frames,fps,tools:[...tools],bpm:program.bpm,
         ...(prism && {firstBeat,heartFrames,keytarSoloFrames}),
         ...((briar||sol||rites||fullPhrase) && {venue:program.venue,firstBeat,contact}),
         ...(rites && {frontFrame,obliqueFrame,...(ensemble && {set:'The Bushnell stage geometry'})}),
         ...(curb && {frontFrame,obliqueFrame,lastBeat:(frames-1)/fps*program.bpm/60,
           ...(ensemble && {set:'Xfinity Theatre stage geometry'})}),
         ...(iron && {frontFrame,obliqueFrame,beats:16,lastBeat:(frames-1)/fps*program.bpm/60,
           ...(ensemble && {set:'Premier Theater stage geometry'})}),
         ...(sugar && {frontFrame,obliqueFrame,beats:16,lastBeat:(frames-1)/fps*program.bpm/60,
           ...(ensemble && {set:'Total Mortgage Arena stage geometry'})}),
         ...(venom && {frontFrame,obliqueFrame,beats:16,lastBeat:(frames-1)/fps*program.bpm/60,
           ...(ensemble && {set:'The Klein stage geometry'})}),
         ...(showcase && {frontFrame,obliqueFrame,beats:16,lastBeat:(frames-1)/fps*program.bpm/60,
           ...(showcase.booking && {reviewBooking:true}),
           ...(showcase.checkRear && {rearVisibleFraction}),
           set:program.venue+' stage geometry'}),
         members,source:'actStage',vertices:geo.attributes.position.count,gl:!stage.renderer.getContext().isContextLost()};
     }
     if(loop){
       // One actual city pedestrian. Drive a straight path, leaving follow, gait, IK, props and skinning to the game.
       const fps=30, frames=run?60:135, speed=run?3.7:1.5, street=m.world.crowd.people;
       const samples=baseline?null:await import('/src/render/crowd/rf117-samples.js');
       const action=samples?.[run?'RUN':'WALK'];
       const coatReview=id==='mu-iron-morga';
       const ankleReview=patrol || sewer || gas || showcase || coatReview || id.startsWith('mu-sugar-') || id.startsWith('mu-venom-');
       const rear=coatReview || id==='mu-fog-index' ? camera.clone() : null;
       for(const actor of street)actor.state='gone';
       const p=street[0];
       Object.assign(p,{who,x:45,y:0,z,px:45,py:0,pz:z,state:run?'flee':'walk',yaw:0,work:false,foe:null,prey:null});
       const at=folk.at;
       let fab=null,vase=false,axe=false,axeFrames=0,kit=false,kitFrames=0,wand=false,wandFrames=0,sack=false,sackFrames=0,cone=false,coneFrames=0,rake=false,rakeFrames=0,broom=false,broomFrames=0,hotstick=false,hotstickFrames=0,valveKey=false,keyFrames=0;
       const carryName=sewer?'torch':gas?'wrench':null;
       const contactMark=gas ? (await import('/src/render/crowd/jobs/gas.js')).WRENCH_MARK : 0;
       let carried=false,carryFrames=0,carryGripMax=0;
       let carryGrip;
       if(carryName&&!run){
         const [{Matrix4,Vector3},{restOf}]=await Promise.all([import('three'),import('/src/render/crowd/folk-pose.js')]);
         const palm=restOf(model.userData.rest).arms[1].palm;
         const propMatrix=new Matrix4(),boneMatrix=new Matrix4(),handle=new Vector3(),hand=new Vector3();
         carryGrip=(bones,j)=>{
           const item=root.getObjectByName('prop-'+carryName);
           if(!item?.visible||item.count!==1)throw Error(carryName+' missing in the rendered scene at '+j);
           item.getMatrixAt(0,propMatrix);
           const gap=hand.fromArray(palm).applyMatrix4(boneMatrix.set(...bones.subarray(72,84),0,0,0,1))
             .distanceTo(handle.set(0,contactMark,0).applyMatrix4(propMatrix));
           if(gap>.006)throw Error(carryName+' handle left the right hand at '+j+' ('+gap+' m)');
           return gap;
         };
       }
       folk.at=function(...args){
         const pose=args[7];
         if(args[0]===p.id){
           fab=pose.fab117?{...pose.fab117}:null;
           vase=pose.tools.slice(0,pose.count).some(tool=>tool.name==='vase');
           valveKey=pose.tools.slice(0,pose.count).some(tool=>tool.name==='key');
           if(carryName)carried=pose.tools.slice(0,pose.count).some(tool=>tool.name===carryName);
           hotstick=pose.tools.slice(0,pose.count).some(tool=>tool.name==='hotstick');
           broom=pose.tools.slice(0,pose.count).some(tool=>tool.name==='broom');
           rake=pose.tools.slice(0,pose.count).some(tool=>tool.name==='rake');
           cone=pose.tools.slice(0,pose.count).some(tool=>tool.name==='cone');
           sack=pose.tools.slice(0,pose.count).some(tool=>tool.name==='sack');
           wand=pose.tools.slice(0,pose.count).some(tool=>tool.name==='wand');
           kit=pose.tools.slice(0,pose.count).some(tool=>tool.name==='medkit');
           axe=pose.tools.slice(0,pose.count).some(tool=>tool.name==='axe');
         }
         return at.apply(this,args);
       };
       let prev=null,prevBones=null,maxAngularStep=0,minAngularStep=Infinity,maxStep=0,maxPhaseError=0;
       let independentAnkleFrames=0;
       let source='',fabFrames=0,vaseFrames=0,wraps=0,startZ=0,endZ=0;
       const expected=phase117(speed/fps,speed)/(2*Math.PI);
       // Warm up the game's velocity filter before starting the recording.
       for(let j=-36;j<frames;j++){
         p.pz=p.z;p.z=z+j*speed/fps;
         if(j===0)startZ=p.z;
         endZ=p.z;
         camera.position.set(48,1.04,p.z+5.3);camera.lookAt(45,height*.5,p.z);
         fab=null;vase=false;axe=false;kit=false;wand=false;sack=false;cone=false;rake=false;broom=false;hotstick=false;valveKey=false;
         carried=false;
         m.crowd.update(1,m.world.time+(j+37)/fps,m.cast.views,camera.position);
         if(j<0)continue;
         if(vase)vaseFrames++;
         if(axe)axeFrames++;
         if(kit)kitFrames++;
         if(wand)wandFrames++;
         if(sack)sackFrames++;
         if(cone)coneFrames++;
         if(valveKey)keyFrames++;
         if(hotstick)hotstickFrames++;
         if(broom)broomFrames++;
         if(carryName&&!run&&!carried)throw Error(carryName+' missing at '+j);
         if(carried)carryFrames++;
         if(id.startsWith('rf010')&&!run&&!valveKey)throw Error('Valve key missing at '+j);
         if(id.startsWith('rf009')&&!run&&!hotstick)throw Error('Hotstick missing at '+j);
         if(id.startsWith('rf008')&&!run&&!broom)throw Error('Broom missing at '+j);
         if(rake)rakeFrames++;
         if(id.startsWith('rf007')&&!run&&!rake)throw Error('Rake missing at '+j);
         if(id.startsWith('rf006')&&!run&&!cone)throw Error('Cone missing at '+j);
         if(id.startsWith('rf005')&&!run&&!sack)throw Error('Sanitation sack missing at '+j);
         if(id.startsWith('rf004')&&!run&&!wand)throw Error('Traffic wand missing at '+j);
         if(id.startsWith('rf003')&&!run&&!kit)throw Error('Medical kit missing at '+j);
         if(id.startsWith('rf002')&&!run&&!axe)throw Error('Fire axe missing at '+j);
         if(id==='rf117a'&&!run&&!vase)throw Error('Collector vase missing at '+j);
         if(!baseline){
           if(!fab?.source||![fab.cycle,fab.frame,fab.speed,fab.blend].every(Number.isFinite))
             throw Error('Missing FAB action at '+j+': '+JSON.stringify(fab));
           if(fab.source!==action.source||Math.abs(fab.frame-fab.cycle*action.thighL.length)>.0001)
             throw Error('Wrong source clip or sample time at '+j);
           source=fab.source;
           if((run?fab.blend<.9:fab.blend>.1)||Math.abs(fab.speed-speed)>.02)
             throw Error('Unexpected FAB speed or action '+JSON.stringify(fab));
           fabFrames++;
           if(prev){
             const step=(fab.cycle-prev.cycle+1)%1;
             if(fab.cycle<prev.cycle)wraps++;
             if(!step||step>.2||fab.frame===prev.frame)throw Error('Stalled or discontinuous action at '+j);
             maxPhaseError=Math.max(maxPhaseError,Math.abs(step-expected));
             maxStep=Math.max(maxStep,step);
           }
           prev=fab;
         }
         const n=renders;
         stage.draw(null,camera);
         if(renders===n||geo.instanceCount!==1)throw Error('Missing rendered actor at '+j);
         // Measure the actual 3x4 bone matrices sent to the sculpt shader. Exclude translation.
         const palette=stage.renderer.properties.get(model.material).uniforms.folkBones.value.image.data;
         const offset=geo.attributes.who.getX(0)*156;
         const bones=palette.slice(offset,offset+156);
         if(bones.length!==156||!bones.every(Number.isFinite))throw Error('Invalid skinning matrices');
         if(carryGrip)carryGripMax=Math.max(carryGripMax,carryGrip(bones,j));
         if(prevBones){
           let largest=0;
           for(let k=0;k<156;k+=12){
             let trace=0;
             for(let i=k;i<k+12;i++)if(i%4!==3)trace+=bones[i]*prevBones[i];
             largest=Math.max(largest,Math.acos(Math.max(-1,Math.min(1,(trace-1)*.5)))*180/Math.PI);
           }
           maxAngularStep=Math.max(maxAngularStep,largest);
           minAngularStep=Math.min(minAngularStep,largest);
         }
         prevBones=bones;
         await saveFrame('frame-'+j,stage.renderer.domElement.toDataURL('image/png'));
         if(ankleReview){
           const ankleDelta=Math.hypot(...Array.from(bones.subarray(132,144),(value,index)=>
             index%4===3 ? 0 : value-bones[144+index]));
           if(ankleDelta>.03) independentAnkleFrames++;
           if(rear && j===(run ? 13 : 20)){
             rear.position.set(49.7,1.33,p.z-3.85);
             rear.lookAt(45,height*.5,p.z);
             stage.draw(null,rear);
             await saveFrame((run?'run':'walk-loop')+'-rear-quarter',stage.renderer.domElement.toDataURL('image/png'));
           }
         }
         if(j%30===0)console.log('[RF117] frame',j,'of',frames,source);
       }
       if(!baseline&&(!wraps||maxPhaseError>.005))throw Error('Phase drift '+JSON.stringify({maxPhaseError,expected,maxStep,wraps}));
       if(minAngularStep<.001||maxAngularStep>75)throw Error('Check bone continuity '+JSON.stringify({minAngularStep,maxAngularStep}));
       if(ankleReview&&independentAnkleFrames<frames/2)throw Error(id+' lost independent ankle rotations');
       return {...pipeline(),place:place.name,phase:g.phase,frames,fps,speed,startZ,endZ,source,fabFrames,vaseFrames,axeFrames,kitFrames,wandFrames,sackFrames,coneFrames,rakeFrames,broomFrames,hotstickFrames,keyFrames,
         ...(carryName && {[carryName+'Frames']:carryFrames,[carryName+'GripMax']:carryGripMax}),
         wraps,expected,maxPhaseError,maxStep,minAngularStep,maxAngularStep,vertices:geo.attributes.position.count,
         tris:geo.index.count/3,...(ankleReview && {independentAnkleFrames}),gl:!stage.renderer.getContext().isContextLost()};
     }
     const audit=sewer ? (await import('/tools/sculpted/rf011a/haul-review.mjs')).prepareSewerHaul(root,model) : null;
     const radioAudit=patrol ? (await import('/tools/sculpted/rf001a/patrol-review.mjs')).preparePatrolRadio(model) : null;
     const valveReview=gas ? await import('/tools/sculpted/rf012a/valve-review.mjs') : null;
     const valveAudit=valveReview?.prepareValveAudit(root,model);
     for(const [action,frames,speed,yaw] of [['neutral',1,0,0],['walk',58,1.5,.55],
         ['run',46,3.7,-.8],['work',patrol?270:sewer?90:valveReview?.valveFrames??55,0,.13],['flail',39,0,-.2]]){
       const pose=createPose();
       const toolCycle=(sewer||gas)&&action==='work';
       const radio=patrol&&action==='work';
       if(toolCycle||radio){
         if(radio){camera.position.set(47.93,1.27,z+5.4);camera.lookAt(45,height*.62,z);}
         else if(gas){camera.position.set(48.93,1.08,z+4.65);camera.lookAt(45,height*.36,z+.25);}
         else {camera.position.set(49.65,1.23,z+4.65);camera.lookAt(45,height*.48,z+.25);}
         for(let warmup=0;warmup<22;warmup++,frame++){
           actWork(pose,who,0);
           folk.begin(camera.position,frame/60,false);
           folk.at(0,45,pose.rise,z,yaw+pose.turn,pose.pitch,pose.roll,pose);
           folk.end();
         }
       }
       for(let j=0;j<frames;j++,frame+=radio?2:1){
         const t=frame/60;
         z+=speed/60;if(speed)beat+=phase117(speed/60,speed);
         if(speed)actWalk(pose,who,beat,speed,t,action==='run');
         if(action==='work')actWork(pose,who,radio?j/30:toolCycle?j/60:t);
         if(action==='flail')actFlail(pose,t);
         if(!toolCycle&&!radio){camera.position.set(45,1.07,z+6.1);camera.lookAt(45,height*.5,z);}
         folk.begin(camera.position,t,false);
         folk.at(0,45,pose.rise,z,yaw+pose.turn,pose.pitch,pose.roll,pose);
         folk.end();
         if(!model.visible||geo.instanceCount!==1)throw Error('Missing sculpt at '+frame);
         if(toolCycle){
           const channel=sewer?'haul':'valve';
           const n=renders;
           stage.draw(null,camera);
           if(renders===n)throw Error(channel+' omitted the actor at work frame '+j);
           const uniforms=stage.renderer.properties.get(model.material).uniforms;
           (sewer?audit:valveAudit).verify(pose,uniforms.folkBones.value.image.data,geo.attributes.who.getX(0)*156,
             uniforms.fingerBones.value.image.data,j);
           if(j%2===0)await saveFrame(channel+'-frame-'+j,stage.renderer.domElement.toDataURL('image/png'));
           if(gas&&j===Math.floor(frames*.46))await saveFrame('work',stage.renderer.domElement.toDataURL('image/png'));
         }
         if(radio){
           const n=renders;
           stage.draw(null,camera);
           if(renders===n)throw Error('Patrol radio clip omitted the actor at work frame '+j);
           const uniforms=stage.renderer.properties.get(model.material).uniforms;
           radioAudit.verify(pose,uniforms.folkBones.value.image.data,geo.attributes.who.getX(0)*156,
             uniforms.fingerBones.value.image.data,j);
           const screenshot=stage.renderer.domElement.toDataURL('image/png');
           await saveFrame('radio-frame-'+j,screenshot);
           if(j===68)await saveFrame('work',screenshot);
         }
         if(j===frames-1){
           if(!toolCycle&&!radio){
             const n=renders;
             stage.draw(null,camera);
             if(renders===n)throw Error(id+' omitted from draw');
           }
           if(!radio&&!(gas&&action==='work'))await saveFrame(action,stage.renderer.domElement.toDataURL('image/png'));
           if(action==='neutral'){
             const front=camera.clone();
             front.position.set(45,1.1,z+16);
             front.lookAt(45,height/2,z);
             front.fov=height*3.82;front.updateProjectionMatrix();
             stage.draw(null,front);
             await saveFrame('front',stage.renderer.domElement.toDataURL('image/png'));
             for(const [view,angle] of [['right',Math.PI/2],['left',-Math.PI/2],['back',Math.PI],['face',0]]){
               folk.begin(camera.position,t,false);
               folk.at(0,45,0,z,angle,0,0,pose);
               folk.end();
               if(view==='face')break;
               const before=renders;
               stage.draw(null,front);
               if(renders===before)throw Error(id+' missing '+view);
               await saveFrame(view,stage.renderer.domElement.toDataURL('image/png'));
             }
             front.position.set(45,1.57,z+3.85);
             front.lookAt(45,height-.205,z);
             front.fov=7.6;front.updateProjectionMatrix();
             stage.draw(null,front);
             await saveFrame('portrait',stage.renderer.domElement.toDataURL('image/png'));
           }
           const tools=pose.tools.slice(0,pose.count).map(tool=>tool.name);
           if(id.startsWith('rf002')&&action==='work'&&!['hose','jet','nozzle'].every(name=>tools.includes(name)))
             throw Error('Incomplete firefighter gear '+tools);
           if(id.startsWith('rf003') && ['walk','work'].includes(action) && !tools.includes('medkit'))throw Error('Missing medical kit');
           if(id.startsWith('rf004') && ['walk','work'].includes(action) && !tools.includes('wand'))throw Error('Missing traffic wand');
           if(id.startsWith('rf005') && ['walk','work'].includes(action) && !tools.includes('sack'))throw Error('Missing sanitation sack');
           if(id.startsWith('rf006') && ['walk','work'].includes(action) && !tools.includes(action==='walk'?'cone':'jackhammer'))throw Error('Missing road tool');
           if(id.startsWith('rf010') && ['walk','work'].includes(action) && !tools.includes('key'))throw Error('Missing valveKey');
           if(sewer && action==='walk' && !tools.includes('torch'))throw Error('Sewer walk omitted torch carry');
           if(sewer && action==='work' && !['line','cover'].every(name=>tools.includes(name)))throw Error('Sewer work omitted the line or manhole cover');
           if(gas && action==='walk' && !tools.includes('wrench'))throw Error('Gas walk omitted the wrench');
           if(gas && action==='work' && !['wrench','riser'].every(name=>tools.includes(name)))throw Error('Gas work omitted the wrench or riser');
           if(id.startsWith('rf009') && ['walk','work'].includes(action) && !tools.includes('hotstick'))throw Error('Missing hotstick');
           if(id.startsWith('rf008') && ['walk','work'].includes(action) && !tools.includes('broom'))throw Error('Missing broom');
           if(id.startsWith('rf007') && ['walk','work'].includes(action) && !tools.includes('rake'))throw Error('Missing rake');
           captures.push({action,frame,mode:pose.mode,props:pose.count,tools,fab:pose.fab117});
           console.log('[RF117] capture',action);
         }
       }
     }
     const pedestrians=m.world.crowd.people;
     for(const p of pedestrians)p.state='gone';
     const p=pedestrians[0];
     Object.assign(p,{who,x:45,y:0,z:-10,px:45,py:0,pz:-10,state:'walk',yaw:0,work:false,foe:null,prey:null});
     for(let i=0;i<45;i++){
       p.pz=p.z;p.z+=1.45/60;
       camera.position.set(48,1.04,p.z+5.3);camera.lookAt(45,height*.5,p.z);
       m.crowd.update(1,m.world.time+i/60,m.cast.views,camera.position);
     }
     const n=renders;
     stage.draw(null,camera);
     if(renders===n||geo.instanceCount!==1)throw Error('Street crowd missed RF117A');
     await saveFrame('street',stage.renderer.domElement.toDataURL('image/png'));
     return {...pipeline(),place:place.name,phase:g.phase,frames:frame,captures,streetSteps:45,vertices:geo.attributes.position.count,
       tris:geo.index.count/3,...(audit && {sewerHaul:audit.complete()}),
       ...(valveAudit && {gasValve:valveAudit.complete()}),
       ...(radioAudit && {patrolRadio:radioAudit.complete()}),gl:!stage.renderer.getContext().isContextLost()};
   },{loop,run,baseline,id,performanceClip,members,ensemble,showcase,sewer,patrol,gas});
   if(!requests||errors.length||!report.gl||report.vertices!==meta.parts[0].vertices||
      ensemble && Object.values(memberRequests).some(count=>!count))throw Error(JSON.stringify({report,requests,memberRequests,errors}));
   if(loop){
     const {execFileSync}=require('node:child_process');
     const frames=Object.entries(shots).filter(([name])=>name.startsWith('frame-')).map(([,data])=>data);
     const seen=new Map(), duplicates=[];
     for(const [index,img] of frames.entries()){
       const key=require('node:crypto').createHash('sha256').update(img).digest('hex');
       if(seen.has(key))duplicates.push([index,seen.get(key)]);
       else seen.set(key,index);
     }
     report.uniqueFrames=seen.size;
     if(frames.length!==report.frames||report.uniqueFrames!==report.frames){
       throw Error('Duplicate or missing frame '+JSON.stringify({rendered:frames.length,expected:report.frames,duplicates}));
     }
     const movie=path.join(folder,clip+'.mp4');
     execFileSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe',
       '-framerate','30','-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-crf','15',
       '-pix_fmt','yuv420p','-movflags','+faststart',movie],
       {input:Buffer.concat(frames),windowsHide:true});
     const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-select_streams','v:0',
       '-show_entries','stream=width,height,duration,avg_frame_rate:frame=pts_time',movie],{encoding:'utf8',windowsHide:true}));
     report.video=probe.streams[0];
     if(probe.frames.length!==report.frames||probe.frames.some((frame,i)=>Math.abs(+frame.pts_time-i/30)>1e-5))throw Error('Frame timestamp gap');
     if(ensemble)fs.writeFileSync(path.join(folder,'ensemble.png'),frames[report.frontFrame ?? Math.round(report.fps*1.5)]);
     if(shots['ensemble-oblique'])fs.writeFileSync(path.join(folder,'ensemble-oblique.png'),shots['ensemble-oblique']);
     if(showcase&&performanceClip){
       fs.writeFileSync(path.join(folder,'stage-front.png'),frames[report.frontFrame]);
       fs.writeFileSync(path.join(folder,'stage-oblique.png'),shots['stage-oblique']);
     }
     if(shots['solo-rear-quarter'])fs.writeFileSync(path.join(folder,'solo-rear-quarter.png'),shots['solo-rear-quarter']);
     if(shots['bass-oblique'])fs.writeFileSync(path.join(folder,'bass-oblique.png'),shots['bass-oblique']);
     if(shots[clip+'-rear-quarter'])fs.writeFileSync(path.join(folder,clip+'-rear-quarter.png'),shots[clip+'-rear-quarter']);
   }else{
     const work=sewer?{channel:'haul',samples:45,step:2,clip:'haul',report:report.sewerHaul}
       :patrol?{channel:'radio',samples:270,step:1,clip:'radio-call',report:report.patrolRadio}
       :gas?{channel:'valve',samples:report.gasValve.frames/2,step:2,clip:'valve',report:report.gasValve}:null;
     if(work){
       const {execFileSync}=require('node:child_process');
       const frames=Array.from({length:work.samples},(_,i)=>shots[work.channel+'-frame-'+i*work.step]);
       if(frames.some(frame=>!frame))throw Error('Missing a 30 Hz '+work.channel+' sample');
       const unique=new Set(frames.map(frame=>require('node:crypto').createHash('sha256').update(frame).digest('hex')));
       if(unique.size!==frames.length)throw Error('Duplicate '+work.channel+' sample');
       const movie=path.join(folder,work.clip+'.mp4');
       execFileSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','png',
         '-i','pipe:0','-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',movie],
         {input:Buffer.concat(frames),windowsHide:true});
       const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-select_streams','v:0',
         '-show_entries','stream=width,height,duration,avg_frame_rate:frame=pts_time',movie],{encoding:'utf8',windowsHide:true}));
       if(probe.frames.length!==frames.length||probe.frames.some((frame,i)=>Math.abs(+frame.pts_time-i/30)>1e-5))
         throw Error('Invalid '+work.clip+' presentation timestamps');
       Object.assign(work.report,{video:probe.streams[0],videoFrames:frames.length,uniqueVideoFrames:unique.size});
     }
     for(const [name,image] of Object.entries(shots))if(!work||!name.startsWith(work.channel+'-frame-'))
       fs.writeFileSync(path.join(folder,name+'.png'),image);
   }
   fs.writeFileSync(path.join(folder,ensemble?'ensemble.json':performanceClip?'performance.json':run?'run-capture.json':loop?'walk-loop.json':'street.json'),JSON.stringify({asset:path.relative(root,file),hash,requests,...(ensemble && {memberAssets,memberRequests}),...report},null,2));
   console.log(report);
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});





