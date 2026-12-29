// Run against local armory assets with Playwright, CHROMIUM_PATH and THREE_DIR (Three r170).
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {local}=require('./test-realism-browser.cjs');

const audit=`
window.armoryAudit=(()=>{
  const gl=renderer.getContext(),width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
  let pixels=new Uint8Array(width*height*4),alpha=new Uint8Array(width*height),stack=new Int32Array(width*height);
  const scan=(signature)=>{
    render();
    gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    let edge=0,left=width,right=-1,bottom=height,top=-1;
    for(let i=0;i<alpha.length;i++){
      alpha[i]=+(pixels[i*4+3]>30);
      if(!alpha[i])continue;
      const x=i%width,y=i/width|0;
      left=Math.min(left,x);right=Math.max(right,x);bottom=Math.min(bottom,y);top=Math.max(top,y);
      if(!x||x===width-1||!y||y===height-1)edge++;
    }
    const bounds=[left,bottom,right,top],components=[];
    let shape;
    if(signature&&right>=left){
      const bins=new Uint8Array(96*96),k=88/Math.max(right-left+1,top-bottom+1);
      for(let oy=0;oy<96;oy++)for(let ox=0;ox<96;ox++){
        const x=Math.round((left+right)/2+(ox-47.5)/k);
        const y=Math.round((bottom+top)/2+(oy-47.5)/k);
        if(x>=0&&x<width&&y>=0&&y<height)bins[oy*96+ox]=alpha[y*width+x];
      }
      shape=Array.from(bins).join('');
    }
    for(let i=0;i<alpha.length;i++){
      if(!alpha[i])continue;
      let tail=1,head=0,sx=0,sy=0,l=width,r=-1,b=height,t=-1;
      stack[0]=i;alpha[i]=0;
      while(head<tail){
        const at=stack[head++],x=at%width,y=at/width|0;
        sx+=x;sy+=y;l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y);
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
          const X=x+dx,Y=y+dy;
          if(X<0||X>=width||Y<0||Y>=height)continue;
          const next=Y*width+X;
          if(alpha[next]){alpha[next]=0;stack[tail++]=next;}
        }
      }
      if(tail>=5)components.push({size:tail,x:Math.round(sx/tail),y:Math.round(sy/tail),box:[l,b,r,t]});
    }
    components.sort((a,b)=>b.size-a.size);
    return {edge,bounds,components,shape};
  };
  return {
    ids:Array.from(owner.options,o=>o.value),
    survey(id,isAlt,i,reverse,signature){
      if(owner.value!==id||alt.checked!==isAlt){owner.value=id;alt.checked=isAlt;rack();}
      part.selectedIndex=i;show();
      testAngle(reverse);
      const result=scan(signature);
      if(gl.getError()||gl.isContextLost())throw Error('Armory WebGL error '+id);
      return {name:el('title').textContent,...result};
    },
  };
})();
function testAngle(reverse){
  zoom=reverse?.57:1;
  turn.rotation.set(...(reverse?[.72,2.52,.19,'ZXY']:[0,.32,.15,'ZXY']));
  resize();
}
`;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:942,height:552},deviceScaleFactor:1});
    page.setDefaultNavigationTimeout(120000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{
      if(/Shader Error|GL_INVALID|VALIDATE_STATUS|context lost/i.test(m.text()))errors.push(m.text());
    });
    await page.route('**/*',r=>r.abort());await local(page);
    await page.route('http://127.0.0.1:8783/tools/armory.mjs',r=>r.fulfill({
      body:fs.readFileSync('tools/armory.mjs','utf8')+audit,contentType:'application/javascript'}));
    await page.goto('http://127.0.0.1:8783/tools/armory.html');
    await page.waitForFunction(()=>window.armoryAudit,null,{timeout:120000});
    const ids=await page.evaluate(()=>window.armoryAudit.ids);
    const signature=Boolean(process.env.ARMORY_MASKS),result=[];
    for(const id of ids){
      const rows=await page.evaluate(({id,signature})=>{
        const rows=[];
        for(const alt of [false,true])for(let i=0;i<6;i++){
          const key=id+(alt?'-alt':'')+'-0'+(i+1);
          for(const reverse of [false,true]){
            const row=window.armoryAudit.survey(id,alt,i,reverse,signature);
            rows.push({key,reverse,...row});
          }
        }
        return rows;
      },{id,signature});
      result.push(...rows);
    }
    assert.equal(result.length,936);
    assert.deepEqual(errors,[]);
    const invalid=result.filter(row=>row.edge||row.components.length!==1);
    for(const {key,reverse,name,edge,components} of invalid){
      console.error(key,reverse?'reverse':'front',name,edge,JSON.stringify(components));
    }
    if(signature)fs.writeFileSync(process.env.ARMORY_MASKS,JSON.stringify(result));
    assert.equal(invalid.length,0,'Each armory view must show one unclipped alpha component');
    console.log('PASS',result.length,'connected and unclipped armory views');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
