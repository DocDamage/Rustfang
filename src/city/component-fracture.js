import {addBlock,removeShape} from '../physics/colliders.js';

// Use the same local slabs for collision, authored box faces and clipped detail.
export function fracture(o,set,owners,x,y,z,radius,power,events){
  const a=o.object;
  if(o.kind==='tree'||o.kind==='vehicle'||a.shell||a.walls||a.bumper||a.moving||a.curves?.length)return false;
  const reach=Math.min(5,radius*.98,Math.max(.16,radius*.77+Math.sqrt(power)*.095));
  let count=0;
  for(const s of [...o.shapes]){
    if(!s.hx||!s.hz||s.rise||s.under||set.list[s.index]!==s||s.maxY<=s.minY)continue;
    if(a.lifts?.some(l=>s===l.floor||l.moving.some(p=>s===p.shape)||l.gates.some(p=>s===p.shape)))continue;
    const {cx,cz,cos:c,sin:t,hx,hz,minY:B,maxY:T,group}=s;
    const u=(x-cx)*c-(z-cz)*t,w=(x-cx)*t+(z-cz)*c;
    const dist=Math.hypot(Math.max(0,Math.abs(u)-hx),Math.max(0,Math.abs(w)-hz),Math.max(0,B-y,y-T));
    if(dist>=reach)continue;
    const yaw=Math.atan2(t,c);
    const raw=a.boxes?.find(b=>b.x===cx&&b.z===cz&&b.hx===hx&&b.hz===hz&&b.y0===B&&b.y1===T);
    const spec=(l,r,b,h,f,k)=>({x:cx+c*(l+r)/2+t*(f+k)/2,z:cz-t*(l+r)/2+c*(f+k)/2,
      hx:(r-l)/2,hz:(k-f)/2,y0:b,y1:h,yaw,group,color:raw?.color});
    const next=[],boxes=[];
    function keep(...bounds){
      const q=spec(...bounds);
      if(Math.min(q.hx*2,q.hz*2,q.y1-q.y0)<.001)return;
      const block=addBlock(set,q);
      if(raw&&(s.post||o.shapes.length===1&&T-B>4*Math.max(hx,hz)&&
          /pier|pillar|post|column|pylon/i.test(a.asset??''))){
        block.post=s.post??s;block.postBox=q;
      }
      owners.set(block,o);next.push(block);boxes.push(q);
    }
    const bottom=Math.max(B,y-reach),top=Math.min(T,y+reach);
    keep(-hx,hx,B,bottom,-hz,hz);keep(-hx,hx,top,T,-hz,hz);
    const n=Math.min(5,Math.ceil((top-bottom)/.55));
    let removed=false;
    for(let i=0;i<n;i++){
      const b=bottom+(top-bottom)*i/n,h=bottom+(top-bottom)*(i+1)/n;
      const d=Math.sqrt(Math.max(0,reach**2-((b+h)/2-y)**2));
      const l=Math.max(-hx,u-d),r=Math.min(hx,u+d),f=Math.max(-hz,w-d),k=Math.min(hz,w+d);
      if(l>=r||f>=k){keep(-hx,hx,b,h,-hz,hz);continue;}
      keep(-hx,l,b,h,-hz,hz);keep(r,hx,b,h,-hz,hz);
      keep(l,r,b,h,-hz,f);keep(l,r,b,h,k,hz);
      const q=spec(l,r,b,h,f,k);
      (o.cuts??=[]).push({...q,raw:!!raw});
      removed=true;
    }
    if(!removed){
      for(const q of next){owners.delete(q);removeShape(set,q);}
      continue;
    }
    if(raw)a.boxes.splice(a.boxes.indexOf(raw),1,...boxes);
    removeShape(set,s);owners.delete(s);
    for(const list of new Set([o.shapes,a.shapes,a.collision])){
      const j=list?.indexOf(s)??-1;if(j>=0)list.splice(j,1,...next);
    }
    const q=spec(Math.max(-hx,u-reach),Math.min(hx,u+reach),bottom,top,
      Math.max(-hz,w-reach),Math.min(hz,w+reach));
    events.emit('fracture',{...q,y:(bottom+top)/2,hy:(top-bottom)/2,power,kind:o.kind});
    if(++count===12)break;
  }
  return count>0;
}

// Follow load down through the surviving sections of each freestanding post.
// A coincident edge alone can't carry a vertical load.
export function dropSeveredPosts(o,set,owners,events){
  const roots=new Set(o.shapes.map(s=>s.post).filter(Boolean));
  for(const root of roots){
    const parts=o.shapes.filter(s=>s.post===root);
    const supported=new Set(parts.filter(s=>s.minY<=root.minY+.001));
    for(const p of supported)for(const q of parts){
      if(supported.has(q)||Math.abs(p.maxY-q.minY)>.001)continue;
      const dx=q.cx-p.cx,dz=q.cz-p.cz;
      if(Math.abs(dx*p.cos-dz*p.sin)<p.hx+q.hx-.001&&
         Math.abs(dx*p.sin+dz*p.cos)<p.hz+q.hz-.001)supported.add(q);
    }
    for(const s of parts)if(!supported.has(s)&&set.list[s.index]===s){
      const raw=s.postBox;
      const index=o.object.boxes.indexOf(raw);
      if(index<0)continue;
      o.object.boxes.splice(index,1);
      removeShape(set,s);owners.delete(s);
      for(const list of new Set([o.shapes,o.object.shapes,o.object.collision])){
        const j=list?.indexOf(s)??-1;if(j>=0)list.splice(j,1);
      }
      events.emit('fracture',{...raw,y:(s.maxY+s.minY)/2,hy:(s.maxY-s.minY)/2,kind:o.kind});
    }
  }
}
