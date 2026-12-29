const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
const dir=path.resolve('art/pedestrians/RF117A/realism');
(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await b.newPage({viewport:{width:960,height:1100},deviceScaleFactor:1});
let html='<meta charset="utf-8"><title>RF117A · Model review</title><style>body{background:#211e1d;margin:0;font:16px Arial;color:#fff4e3}section{width:max-content;padding:14px;background:#211e1d;margin:auto auto 20px}article{display:flex;gap:8px}div{overflow:hidden;position:relative}img{position:absolute}header{padding:4px 0 13px;letter-spacing:2px}span{float:right;color:#dfb89d}footer{display:flex;padding:12px 0 0;letter-spacing:1px;font-size:14px}b{flex:1;font-weight:400}</style>';
for(const [name,x,y,w,h,m] of [['front',277,455,430,910,1],['profile',680,455,350,910,1],['reverse',1052,455,350,910,1],['back',1453,455,430,910,1],['detail',277,130,240,240,2],['portrait',277,103,164,180,3],['eyes',277,86,78,38,6],['upper',277,176,244,340,2],['clay',0,0,300,350,1.6]]){
 const clay=name==='clay';
 html+='<section id="'+name+'"><header>RF117A &nbsp; / &nbsp; VINTAGE COLLECTOR <span>'+name.toUpperCase()+'</span></header><article>';
 const panel=(file,width,left,top)=>'<div style="width:'+w*m+'px;height:'+h*m+'px"><img src="'+file+'.png" style="width:'+width*m+'px;left:'+left*m+'px;top:'+top*m+'px"></div>';
 html+=(clay?panel('turn',w,0,0):panel('../concept/live-action',1728,w/2-x,h/2-y))+panel(name,h===910?430:w,h===910?(w-430)/2:0,0)+'</article><footer><b>'+(clay?'Blender · materials':'Approved reference')+'</b><b>'+(clay?'Blender · clay':'Blender · model')+'</b></footer></section>';
}
fs.writeFileSync(path.join(dir,'index.html'),html);
await page.goto(pathToFileURL(path.join(dir,'index.html')).href);
for(const n of ['front','profile','reverse','back','detail','portrait','eyes','upper','clay'])await page.locator('#'+n).screenshot({path:path.join(dir,n+'-comparison.png')});
await b.close();
})()



