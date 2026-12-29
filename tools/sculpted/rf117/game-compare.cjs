const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
const out=path.resolve(__dirname,'../../../art/pedestrians/RF117A/game');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const page=await browser.newPage({viewport:{width:1090,height:1100}});
 let html='<meta charset="utf-8"><title>RF117A · Meltdown City</title><style>body{background:#211e1d;color:#fff4e3;font:16px Arial;margin:0}section{width:max-content;margin:auto;padding:16px}header{letter-spacing:2px;padding-bottom:14px}span{float:right;color:#dfb89d}article{display:flex;gap:9px}div{position:relative;overflow:hidden}img{position:absolute}footer{display:flex;padding-top:12px;letter-spacing:.5px}b{width:50%;font-weight:400}video{display:block;margin:auto;max-width:100%}</style>';
 for(const [name,w,h,gw,gy] of [['front',430,910,768*.91,0],['portrait',492,540,768*.766,-46]]){
 const panel=(file,width,y)=>'<div style="width:'+w+'px;height:'+h+'px"><img src="'+file+'.png" style="width:'+width+'px;top:'+y+'px;left:'+(w-width)/2+'px"></div>';
 html+='<section id="'+name+'"><header>RF117A &nbsp; / &nbsp; VINTAGE COLLECTOR <span>MELTDOWN CITY</span></header><article>'+panel('../realism/'+name,w,0)+panel(name,gw,gy)+'</article><footer><b>High-detail sculpt &nbsp; · &nbsp; Blender</b><b>In-game &nbsp; · &nbsp; Rustfang</b></footer></section>';
 }
 html+='<section><header>FAB WALK &nbsp; / &nbsp; FAB RUN</header><article><video src="walk-loop.mp4" muted controls playsinline></video><video src="run.mp4" muted controls playsinline></video></article></section>';
 fs.writeFileSync(path.join(out,'index.html'),html);
 await page.goto(pathToFileURL(path.join(out,'index.html')).href);
 for(const name of ['front','portrait'])await page.locator('#'+name).screenshot({path:path.join(out,name+'-comparison.png')});
 }finally{await browser.close()}
})()

