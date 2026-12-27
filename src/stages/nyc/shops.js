import {addBlock,addPrism,covers,removeShape} from '../../physics/colliders.js';

export function fixture(p,id){
  const [x,z,type]=p.nyc.furniture[id-p.nyc.refs.length],group=100000+id;
  const y=p.colliders.land.surfaceHeightAt(x,z),h=[3.5,.92,7][type],r=type===1?.23:.1;
  const pole=addBlock(p.colliders,{x,z,y0:y,y1:y+h,hx:r,hz:r,group});
  pole.easy=true;
  const s={id:20000000+id,group,shapes:[pole],prop:{x,y,z,type},arch:{family:'fixture'}};
  p.structures.push(s);
  return s;
}

export function fitStores(p,s,ring,locations){
  const set=p.colliders,land=set.land;
  const sign=Math.sign(ring.slice(1).reduce((sum,[x,z],j)=>sum+ring[j][0]*z-ring[j][1]*x,0));
  s.stores=[];
  for(const {i,u:pin,kind,name} of locations){
    const [x,z]=ring[i-1],[X,Z]=ring[i],w=Math.hypot(X-x,Z-z);
    const c=(X-x)/w,t=(Z-z)/w;
    const radius=Math.min(3.9,w/2-.1),u=Math.max(radius,Math.min(w-radius,pin));
    if(s.stores.some(a=>a.i===i&&Math.abs(a.u-u)<radius+a.radius))continue;
    const at=(v,d)=>[x+c*(u+v)-sign*t*d,z+t*(u+v)+sign*c*d];
    const floor=land.surfaceHeightAt(...at(0,0))+.09,ceil=floor+3.7;
    if(ceil+.9>s.roof)continue;
    const front={i,u,radius,kind,name,floor,ceil,entry:at(0,0),normal:[sign*t,-sign*c]};
    s.stores.push(front);
    if(s.room||radius<3.9)continue;
    let fits=true;
    for(const v of [-3.85,0,3.85])for(const d of [-1,.15,3.5,7.1]){
      const a=at(v,d);
      if(Math.abs(land.surfaceHeightAt(...a)-floor)>.38||covers(s.shapes[0],...a,0)!==(d>0))fits=false;
    }
    // Reject re-entrant corners and narrow cuts crossing the proposed room.
    for(let j=1;j<ring.length&&fits;j++){
      if(j===i)continue;
      let lo=0,hi=1;
      for(const [a,b,l,h] of [[c,t,u-3.82,u+3.82],[-sign*t,sign*c,-.01,7.02]]){
        const origin=a*(ring[j-1][0]-x)+b*(ring[j-1][1]-z);
        const delta=a*(ring[j][0]-ring[j-1][0])+b*(ring[j][1]-ring[j-1][1]);
        if(!delta){if(origin<l||origin>h)hi=-1;continue;}
        const m=(l-origin)/delta,n=(h-origin)/delta;
        lo=Math.max(lo,Math.min(m,n));hi=Math.min(hi,Math.max(m,n));
      }
      if(lo<=hi)fits=false;
    }
    if(!fits)continue;
    s.room=front;
    const cut=ring.slice();
    cut.splice(i,0,at(-3.8,0),at(-3.8,7),at(3.8,7),at(3.8,0));
    removeShape(set,s.shapes.pop());
    s.shapes.push(addPrism(set,[ring],ceil,s.roof,s.group),addPrism(set,[cut],s.base,ceil,s.group));
    function block(v,d,hx,hz,y0,y1){
      const [x,z]=at(v,d);
      s.shapes.push(addBlock(set,{x,z,hx,hz,y0,y1,yaw:-Math.atan2(t,c),group:s.group}));
    }
    block(0,3.5,3.8,3.5,floor-.45,floor);
    for(const v of [-3.2,3.2])block(v,3.8,.6,2.65,floor,floor+1.1);
    block(0,6.55,3.8,.45,floor,floor+2.7);
  }
}
