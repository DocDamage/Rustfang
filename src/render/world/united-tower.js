// United Church. HABS CT-3-1 sheets 1 and 2 and the Temple Street photograph in ELM-LANDMARKS.md.
const PAPER=0xf1eadc,DARK=0x30373b,TRIM=0xc8c3b6,BRICK=0x994e40,GOLD=0xdcac53;
const {PI,sin,cos}=Math;
function circle(q,point,r,R,c,d,from=0,to=2*PI,n=32){
  const p=(a,t)=>point(t*cos(a),t*sin(a),d);
  for(let i=0;i<n;i++){
    const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;
    if(r===0)q.quad([p(a,0),p(b,R),p(a,R),p(a,R)],c);
    else q.quad([p(a,r),p(b,r),p(b,R),p(a,R)],c);
  }
}
function rose(q,p){
  circle(q,p,0,1.52,0x733e34,.023);
  circle(q,p,1.12,1.4,0xb8644d,.04);
  circle(q,p,0,1.1,PAPER,.048);
  circle(q,p,0,1,DARK,.052);
  // The curving white muntins converge at both ends of the central meridian.
  for(let i=-3;i<=3;i++){
    const t=i*.24;
    const a=(v,d)=>p(t*cos(v)+d,sin(v),.065);
    for(let j=0;j<12;j++){
      const u=(j/12-.5)*PI,v=u+PI/12;
      q.quad([a(u,-.018),a(v,-.018),a(v,.018),a(u,.018)],PAPER);
    }
    const x=Math.sqrt(1-t*t);
    q.quad([p(-x,t-.016,.069),p(-x,t+.016,.069),p(x,t+.016,.069),p(x,t-.016,.069)],PAPER);
  }
  for(let i=0;i<4;i++){
    const t=i*PI/2,a=(x,y)=>p(x*cos(t)-y*sin(t),x*sin(t)+y*cos(t),.077);
    q.quad([a(1.1,-.11),a(1.1,.11),a(1.64,.11),a(1.64,-.11)],0x874539);
  }
}
function drum(q,p,clock,r){
  circle(q,p,0,r,TRIM,.03);
  circle(q,p,0,r*.91,clock?DARK:PAPER,.04);
  if(!clock)return;
  for(let i=0;i<12;i++){
    const a=i*PI/6,t=(x,y)=>p(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),.052);
    q.quad([t(.64*r,-.025),t(.64*r,.025),t(.83*r,.025),t(.83*r,-.025)],PAPER);
  }
  q.quad([p(-.022,0,.062),p(-.022,.71*r,.062),p(.022,.71*r,.062),p(.022,0,.062)],GOLD);
  q.quad([p(0,-.03,.07),p(0,.03,.07),p(.53*r,.19,.07),p(.53*r,.13,.07)],GOLD);
}
export function unitedTower(q,s){
  const {kind,bottom,top}=s.crown,h=s.roof-s.base;
  const tone=kind==='brick'?BRICK:kind==='dome'?0x71897f:kind==='spire'?GOLD:PAPER;
  const cx=(top[0][0]+top[(top.length-1)/2][0])/2,cz=(top[0][1]+top[(top.length-1)/2][1])/2;
  for(let i=1;i<bottom.length;i++){
    const [x,z]=bottom[i-1],[X,Z]=bottom[i],w=Math.hypot(X-x,Z-z),a=(X-x)/w,b=(Z-z)/w;
    const p=(u,y,d=0)=>[(x+X)/2+a*u+b*d,s.base+y,(z+Z)/2+b*u-a*d];
    const upper=j=>[top[j][0],s.roof,top[j][1]];
    const rect=(l,r,y,Y,d,color)=>q.quad([p(l,y,d),p(l,Y,d),p(r,Y,d),p(r,y,d)],color);
    const center=y=>(x,v,d)=>p(x,v+y,d);
    q.quad([p(-w/2,0),upper(i-1),upper(i),p(w/2,0)],tone);
    const tip=[cx,s.roof,cz];
    q.quad([upper(i),upper(i-1),tip,tip],tone);
    if(kind==='brick'){
      for(let y=.1;y<h;y+=.105)rect(-w/2,w/2,y,y+.009,.009,0xad6551);
      if(i!==2)rose(q,center(h-2.74));
      rect(-w/2,w/2,h-5.2,h-5.08,.03,0x603e38);
    }
    if(kind==='cornice'){
      rect(-w/2,w/2,.15*h,.35*h,.02,TRIM);
      const n=Math.floor(w/.24);
      for(let j=0;j<n;j++)rect(-w/2+j*w/n,-w/2+(j+.52)*w/n,.23*h,.57*h,.046,PAPER);
    }
    if(kind==='clock')drum(q,center(h*.5),i%2===1,Math.min(w*.46,h*.46));
    if(kind==='belfry'||kind==='lantern'){
      const upper=kind==='lantern',r=w*(upper?.27:.17),y=h*.58,low=.16*h;
      circle(q,center(y),0,r+.13,TRIM,.023,0,PI,18);
      circle(q,center(y),0,r,DARK,.032,0,PI,18);
      rect(-r,r,low,y,.034,DARK);
      for(let j=0;j<(upper?5:16);j++){
        const v=low+(y-low)*j/(upper?5:16);
        rect(-r,r,v,v+.045,.04,upper?PAPER:0x626766);
      }
      if(upper)for(let j=-1;j<=1;j++)rect(j*r/2-.019,j*r/2+.019,low,y+.78*r,.056,PAPER);
      for(const side of [-1,1])for(const t of upper?[.425]:[.263,.425]){
        const mid=side*w*t;
        rect(mid-.125,mid+.125,.03*h,.95*h,.06,TRIM);
        rect(mid-.091,mid+.091,.03*h,.95*h,.11,PAPER);
        rect(mid-.155,mid+.155,.89*h,.94*h,.14,TRIM);
      }
    }
  }
}
