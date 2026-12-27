import {cutLeaf} from '../physics/leaf-damage.js';
import {cutPrism} from './prism-fracture.js';
import {addBlock,removeShape} from '../physics/colliders.js';

// Use the same local slabs for collision, authored box faces and clipped detail.
export function fracture(o,set,owners,x,y,z,radius,power,events){
  const a=o.object;
  if(power<2||o.kind==='tree'||o.kind==='vehicle'||a.shell||a.walls&&!a.night||a.moving)return false;
  const reach=Math.min(5,radius*.98,Math.max(.16,radius*.77+Math.sqrt(power)*.095));
  let count=0;
  // A wheel's coarse backing collider overlaps the gondolas. A direct
  // gondola hit belongs to the moving assembly, not the entire wheel.
  const moving=a.lifts||a.motion||a.thrill||a.bumper||a.shape?.mobile;
  const mobile=moving&&o.shapes.some(s=>s.mobile&&
    Math.abs(x-s.cx)<=s.hx+.12&&Math.abs(z-s.cz)<=s.hz+.12&&y>=s.minY-.12&&y<=s.maxY+.12);
  for(const s of [...o.shapes]){
    if(a.night&&!s.interior)continue;
    if(mobile&&!s.mobile)continue;
    if(!s.hx||!s.hz||set.list[s.index]!==s||s.maxY<=s.minY)continue;
    if(a.leaf&&s.road){
      if(cutLeaf(o,set,owners,s,x,y,z,reach,power,events)&&++count===12)break;
      continue;
    }
    if(s.rise){
      if(cutRamp(o,set,owners,s,x,y,z,reach,power,events)&&++count===12)break;
      continue;
    }
    if(s.rings){
      if(cutPrism(o,s,set,owners,x,y,z,reach,power,events)&&++count===12)break;
      continue;
    }
    const {cx,cz,cos:c,sin:t,hx,hz,minY:B,maxY:T,group}=s;
    const u=(x-cx)*c-(z-cz)*t,w=(x-cx)*t+(z-cz)*c;
    const dist=Math.hypot(Math.max(0,Math.abs(u)-hx),Math.max(0,Math.abs(w)-hz),Math.max(0,B-y,y-T));
    if(dist>=reach)continue;
    const yaw=Math.atan2(t,c);
    const root=s.anchor??(s.mobile||a.bumper?s:null);
    const local=(X,Y,Z)=>({u:(X-root.cx)*c-(Z-root.cz)*t,
      w:(X-root.cx)*t+(Z-root.cz)*c,v:Y-(root.minY+root.maxY)/2});
    const raw=!root&&a.boxes?.find(b=>b.x===cx&&b.z===cz&&b.hx===hx&&b.hz===hz&&b.y0===B&&b.y1===T);
    const spec=(l,r,b,h,f,k)=>({x:cx+c*(l+r)/2+t*(f+k)/2,z:cz-t*(l+r)/2+c*(f+k)/2,
      hx:(r-l)/2,hz:(k-f)/2,y0:b,y1:h,yaw,group,color:raw?.color});
    const next=[],boxes=[];
    function keep(...bounds){
      const q=spec(...bounds);
      if(Math.min(q.hx*2,q.hz*2,q.y1-q.y0)<.001)return;
      const block=addBlock(set,{...q,under:s.under});
      if(s.interior)block.interior=true;
      if(root){
        block.mobile=true;block.anchor=root;
        block.offset=local(q.x,(q.y0+q.y1)/2,q.z);
      }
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
      if(root){
        const {u,v,w}=local(q.x,q.y0,q.z);
        (root.cuts??=[]).push({...q,x:u,z:w,y0:v,y1:v+h-b,yaw:0});
      }else if(!s.under)(o.cuts??=[]).push({...q,raw:!!raw});
      if(s.under&&!s.under.cuts?.some(q=>q.x===x&&q.y===y&&q.z===z)){
        const cut={x,y,z,hx:reach,hz:reach,y0:y-reach,y1:y+reach,yaw:0};
        (s.under.cuts??=[]).push(cut);(o.cuts??=[]).push(cut);
      }
      removed=true;
    }
    if(!removed){
      for(const q of next){owners.delete(q);removeShape(set,q);}
      continue;
    }
    if(raw)a.boxes.splice(a.boxes.indexOf(raw),1,...boxes);
    removeShape(set,s);owners.delete(s);
    if(root){
      const fragments=root.fragments??=new Set();
      fragments.delete(s);for(const q of next)fragments.add(q);
      root.gone=!fragments.size;
    }
    for(const list of new Set(root?[o.shapes]:[o.shapes,a.shapes,a.collision])){
      const j=list?.indexOf(s)??-1;if(j>=0)list.splice(j,1,...next);
    }
    const q=spec(Math.max(-hx,u-reach),Math.min(hx,u+reach),bottom,top,
      Math.max(-hz,w-reach),Math.min(hz,w+reach));
    events.emit('fracture',{...q,y:(bottom+top)/2,hy:(top-bottom)/2,power,kind:o.kind});
    if(++count===12)break;
  }
  // Decorative overlays extend beyond their backing colliders (counter
  // tops, light strips, stools). Retain the impact before slab clamping.
  if(count&&a.club)(o.detailCuts??=[]).push({x,z,hx:reach,hz:reach,
    y0:y-reach,y1:y+reach,yaw:a.angle});
  return count?(mobile&&!a.bumper?'mobile':'static'):false;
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
// Preserve the original grade on either side of a through-hole in a ramp.
// Each strip keeps a separate base and the sampled elevation of its low edge.
function cutRamp(o,set,owners,s,x,y,z,r,power,events){
  if(s.deckY!=null&&!s.cutRamp)return false; // articulated bridge decks have their own transform
  const {cx,cz,cos:c,sin:t,hx,hz,minY:y0,rise,group}=s;
  const u=(x-cx)*c-(z-cz)*t,v=(x-cx)*t+(z-cz)*c;
  const low=s.deckY??y0,yaw=Math.atan2(t,c);
  const l=Math.max(-hx,u-r),h=Math.min(hx,u+r),a=Math.max(-hz,v-r),b=Math.min(hz,v+r);
  if(l>=h||a>=b||y-r>low+(b+hz)*rise||y+r<y0)return false;
  const spec=(L,H,A,B)=>({x:cx+c*(L+H)/2+t*(A+B)/2,z:cz-t*(L+H)/2+c*(A+B)/2,
    hx:(H-L)/2,hz:(B-A)/2,yaw,y0,y1:low+(B+hz)*rise,group});
  const next=[];
  function keep(L,H,A,B){
    if(H-L<.001||B-A<.001)return;
    const q=addBlock(set,spec(L,H,A,B));
    Object.assign(q,{rise,deckY:low+(A+hz)*rise,slopeX:t*rise,slopeZ:c*rise,cutRamp:true});
    next.push(q);owners.set(q,o);
  }
  keep(-hx,l,-hz,hz);keep(h,hx,-hz,hz);keep(l,h,-hz,a);keep(l,h,b,hz);
  removeShape(set,s);owners.delete(s);
  for(const list of new Set([o.shapes,o.object.shapes,o.object.collision])){
    const i=list?.indexOf(s)??-1;if(i>=0)list.splice(i,1,...next);
  }
  const q=spec(l,h,a,b);
  (o.cuts??=[]).push(q);
  events.emit('fracture',{...q,y:(y0+q.y1)/2,hy:(q.y1-y0)/2,power,kind:o.kind});
  return true;
}
