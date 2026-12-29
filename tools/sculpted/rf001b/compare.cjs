const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
const id=process.argv[2]||'RF001B';
const artist=require('../musicians.json')[id.toLowerCase()];
if(!artist && !/^RF\d{3}[A-D]$/.test(id))throw Error('Invalid model');
const folder=path.resolve(__dirname,'../../../art/pedestrians',id);
const sheets='../../../docs/images/pedestrians/turnarounds/';
const sheet=artist?path.basename(artist.sheet):fs.readdirSync(path.resolve(folder,sheets)).find(n=>n.startsWith(id+'_'));
const jobIllustrationBounds={RF001A:[57,257,26,442,680],RF011A:[58,245,22,432,680],
  RF011B:[56,241,11,434,680],RF011C:[53,240,12,435,680],RF011D:[41,253,13,435,680],
  RF012A:[53,226,9,433,680],RF012B:[41,240,12,435,680]};
const reviewedJob=Object.hasOwn(jobIllustrationBounds,id);
const sewer=reviewedJob&&id.startsWith('RF011');
const specialReferenceCenter={RF001A:.163,RF012A:.151,RF012B:.154};
const jobClips={RF001A:['radio-call','Shoulder radio check'],RF012A:['valve','Gas valve adjustment'],
  RF012B:['valve','Gas valve adjustment']};
const role=artist?artist.act.replaceAll('-',' '):sewer?'Sewer technician':sheet.split('_').slice(1,-1).join(' ');
const newSolo=['MU-INDIGO-QUILL','MU-GRAVEL-JACK','MU-MOTHBYTE'].includes(id);
const musicianReferenceCenter={
  'MU-GILT-KNOX':.129,
  'MU-AXLE-KIT':.143,
  'MU-AXLE-GRIMM':.138,
  'MU-AXLE-ROOK':.127,
  'MU-PRISM-MIO':.126,
  'MU-PRISM-AZA':.136,
  'MU-PRISM-LUX':.138,
  'MU-BRIAR-JUNE':.152,
  'MU-BRIAR-PIKE':.149,
  'MU-BRIAR-WREN':.153,
  'MU-SOL-ALBA':.134,
  'MU-SOL-TEO':.145,
  'MU-SOL-NICO':.124,
  'MU-RITES-DIRGE':.143,
  'MU-RITES-STATIC':.135,
  'MU-RITES-SEANCE':.140,
  'MU-CURB-RUSH':.134,
  'MU-CURB-JINX':.141,
  'MU-CURB-BRICK':.142,
  'MU-IRON-MORGA':.158,
  'MU-IRON-CAIRN':.139,
  'MU-IRON-ASH':.140,
  'MU-SUGAR-KIP':.152,
  'MU-SUGAR-RIO':.145,
  'MU-SUGAR-TIZZY':.139,
  'MU-VENOM-RAVEN':.142,
  'MU-VENOM-DOVE':.136,
  'MU-VENOM-RUBY':.136,
  'MU-MILE-MARKER':.155,
  'MU-CHERRY-TOLL':.169,
  'MU-FOG-INDEX':.162,
  'MU-INDIGO-QUILL':.159,
  'MU-GRAVEL-JACK':.153,
  'MU-MOTHBYTE':.172,
};
const musicianIllustrationBounds={
  'MU-PRISM-MIO':[93,250],
  'MU-PRISM-AZA':[63,260],
  'MU-PRISM-LUX':[59,272],
  'MU-BRIAR-JUNE':[105,246,52,405,680],
  'MU-BRIAR-PIKE':[100,240,417,749,680],
  'MU-BRIAR-WREN':[95,249,758,1099,680],
  'MU-SOL-ALBA':[83,269,54,390,680],
  'MU-SOL-TEO':[92,242,406,735,680],
  'MU-SOL-NICO':[71,255,752,1094,680],
  'MU-RITES-DIRGE':[40,275,45,392,680],
  'MU-RITES-STATIC':[82,238,402,739,680],
  'MU-RITES-SEANCE':[73,236,748,1103,680],
  'MU-CURB-RUSH':[89,235,46,390,680],
  'MU-CURB-JINX':[85,237,400,738,680],
  'MU-CURB-BRICK':[55,259,751,1098,680],
  'MU-IRON-MORGA':[49,287,45,395,680],
  'MU-IRON-CAIRN':[48,285,404,740,680],
  'MU-IRON-ASH':[42,266,751,1103,680],
  'MU-SUGAR-KIP':[83,252,36,390,680],
  'MU-SUGAR-RIO':[91,251,399,739,680],
  'MU-SUGAR-TIZZY':[60,253,749,1100,680],
  'MU-VENOM-RAVEN':[83,247,38,392,680],
  'MU-VENOM-DOVE':[76,249,402,740,680],
  'MU-VENOM-RUBY':[85,244,749,1100,680],
  'MU-MILE-MARKER':[12,345,95,981,680],
  'MU-CHERRY-TOLL':[26,318,64,990,680],
  'MU-FOG-INDEX':[25,337,64,977,680],
  'MU-INDIGO-QUILL':[23,320,59,990,680],
  'MU-GRAVEL-JACK':[18,327,80,968,680],
  'MU-MOTHBYTE':[26,322,55,980,680],
};
const soloSilhouettes={
  'MU-MILE-MARKER':[[22,95],[345,95],[345,601],[320,750],[320,981],[24,981],[24,622],[12,543],[12,273]],
  'MU-GRAVEL-JACK':[[18,80],[327,80],[327,587],[316,746],[307,892],[301,968],[18,968]],
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
 const page=await browser.newPage({viewport:{width:newSolo||reviewedJob?1520:1450,height:960}});
 let html='<meta charset="utf-8"><title>RF001B · Patrol Officer</title><style>body{margin:0;background:#191b23;color:#faf5ed;font:16px Arial}section{width:max-content;margin:auto;padding:18px}header{letter-spacing:2px;padding-bottom:14px}article{display:flex;gap:8px}div{overflow:hidden;position:relative;width:330px;height:720px}img{position:absolute}figure{margin:0}figcaption{padding:12px 0}video{width:420px}</style>';
 html+='<section><header>RF001B &nbsp; / &nbsp; PATROL OFFICER &nbsp; · &nbsp; MELTDOWN CITY</header><article>';
 for(const [label,file,x] of [['Original turnaround',artist?'../../../'+artist.sheet.slice(0,-4):sheets+sheet.slice(0,-4),id>='RF004A'?.17:id==='RF002B'?.157:id.startsWith('RF002')?.166:.18],['Realistic reference','concept/live-action',musicianReferenceCenter[id] ?? specialReferenceCenter[id] ?? (sewer?.167:id==='RF010A'?.146:id==='RF008C'?.146:id==='RF008A'?.147:id==='RF009A'?.158:id==='RF004A'?.157:id==='RF002B'?.155:id==='RF003A'?.18:.165)],['Blender sculpt','realism/front',.5],['In game','game/front',.5]]){
 if((artist||reviewedJob) && label==='Original turnaround'){
   const [l,t,r,b]=artist?.front??jobIllustrationBounds[id];
   const bounds=musicianIllustrationBounds[id]??jobIllustrationBounds[id];
   const [left,right,upper=t,lower=b,fit=720]=bounds??[l,r];
   const scale=bounds?Math.min(fit/(lower-upper),354/(right-left)):720/(b-t);
   const sheet=fs.readFileSync(path.resolve(folder,file+'.png'));
   const top=(720-(lower-upper)*scale)/2-upper*scale;
   const solo=reviewedJob||artist.sheet.includes('/Solo/');
   const silhouette=soloSilhouettes[id];
   const clip=silhouette?`clip-path:polygon(${silhouette.map(([x,y])=>`${x*scale}px ${y*scale}px`).join(',')});`
     :bounds?'clip-path:inset('+[upper,solo?sheet.readUInt32BE(16)-right:0,sheet.readUInt32BE(20)-lower,solo?left:0]
       .map(edge=>`${edge*scale}px`).join(' ')+');':'';
   html+='<figure><div'+(bounds?' style="background:#eee0cd"':'')+'><img src="'+file+'.png" style="'+clip+'height:auto;width:'+sheet.readUInt32BE(16)*scale+'px;top:'+top+'px;left:'+(183-(left+right)*scale/2)+'px"></div><figcaption>'+label+'</figcaption></figure>';
   continue;
 }
 html+='<figure><div><img src="'+file+'.png" style="height:720px;left:50%;transform:translateX(-'+x*100+'%)"></div><figcaption>'+label+'</figcaption></figure>';
 }
 html+='</article></section><article style="justify-content:center"><video controls muted src="game/walk-loop.mp4"></video><video controls muted src="game/run.mp4"></video></article>';
  if(artist || reviewedJob || id>='RF004A')html=html.replace('width:330px','width:366px');
  html=html.replaceAll('RF001B',id).replace('Patrol Officer',role).replace('PATROL OFFICER',role.toUpperCase());
 if(id==='RF001B'){
   html+='<section id="portrait"><header>RF001B &nbsp; / &nbsp; PORTRAIT</header><article>';
   for(const [label,file,height,top] of [['Realistic reference','concept/live-action',2890,-42],['Previous game model','game/portrait-v1',670,-32],['Blender sculpt','realism/portrait',550,-4],['Revised game model','game/portrait',670,-32]]){
     html+='<figure><div style="width:346px;height:490px"><img src="'+file+'.png" style="height:'+height+'px;top:'+top+'px;left:50%;transform:translateX(-'+(file==='concept/live-action'?16.83:50)+'%)"></div><figcaption>'+label+'</figcaption></figure>';
   }
   html+='</article></section>';
 }
 if(artist)html+='<article style="justify-content:center"><video controls muted src="game/performance.mp4"></video></article>';
 if(sewer)html+='<article style="justify-content:center"><video controls muted playsinline aria-label="Sewer haul" src="game/haul.mp4"></video></article>';
 if(jobClips[id])html+='<article style="justify-content:center"><video controls muted playsinline aria-label="'+jobClips[id][1]+'" src="game/'+jobClips[id][0]+'.mp4"></video></article>';
 const f=path.join(folder,'index.html');fs.writeFileSync(f,html);
 await page.goto(pathToFileURL(f).href);
 if(newSolo||reviewedJob)await page.locator('section').first().locator('img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
 if(id==='RF001B')await page.locator('#portrait').screenshot({path:path.join(folder,'faces.png')});
 await page.locator('section').first().screenshot({path:path.join(folder,'comparison.png')});
 } finally{await browser.close()}
})();


