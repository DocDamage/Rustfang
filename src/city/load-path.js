// Thin-shell damage is lazy. Leave authored room, landmark and compound
// collision models intact, including shapes owned by attached fixtures.
import {facets,cutWall,rebuild,wallPoint} from '../stages/vegas/walls.js';

function eligible(owner){
  const s=owner.object;
  return owner.shapes.length===1&&s.polygons?.length===1&&
    owner.shapes[0].rings?.length===s.polygons[0].length&&owner.shapes[0].rings.every((r,
      i)=>r===s.polygons[0][i])&&s.roof-s.base>2.7&&
    !s.shapes[0].roofProfile&&!s.hall&&!s.arcade&&!s.room&&!s.stores&&!s.community&&
      !s.venue&&!s.gate&&!s.hospital&&!s.unhRooms&&
    !s.taft&&!s.church&&!s.crown&&!s.carillon&&!s.poplar&&!s.icon&&!s.outline&&
    !s.fuelRoof&&!s.coastalPavilion;
}

function connected(p,q){
  // A shared edge carries load. Touching corners cannot support a panel.
  const horizontal=Math.min(p.v,q.v)-Math.max(p.u,q.u);
  const vertical=Math.min(p.Y,q.Y)-Math.max(p.y,q.y);
  return horizontal>=-1e-7&&vertical>=-1e-7&&(horizontal>1e-6||vertical>.001);
}
export function support(w){
  const keep=new Set(w.panes.filter(p=>p.y<=w.low+.001));
  for(const p of keep)for(const q of w.panes){
    if(!keep.has(q)&&connected(p,q))keep.add(q);
  }
  return keep;
}
export function cutShell(owner,x,y,z,r,power,set,byShape){
  const s=owner.object;
  if(!s.shell&&!eligible(owner))return false;
  if(power<12){
    const hits=s.chips??=new Map(),key=[x,y,z].map(n=>Math.floor(n/2)).join(',');
    power+=hits.get(key)??0;
    if(power<12){hits.set(key,power);return false;}
    hits.delete(key);
  }
  const walls=s.walls??facets({...s,eave:s.roof-.24});
  const radius=Math.max(1.25,Math.min(16,r*.81+Math.sqrt(power)*.19));
  let changed=false;
  for(const w of walls)if(cutWall(w,x,y,z,radius,owner)){
    changed=true;
    const dx=w.b[0]-w.a[0],dz=w.b[1]-w.a[1],length=Math.hypot(dx,dz);
    const c=dx/length,t=dz/length;
    const u=Math.min(length,Math.max(0,(x-w.a[0])*c+(z-w.a[1])*t));
    const X=w.a[0]+c*u,Z=w.a[1]+t*u;
    const ground=set.land.surfaceHeightAt?.(X,Z)??set.land.heightAt(X,Z);
    const hit={x:X,z:Z,y:ground+.04,c,t,l:Math.min(u,radius),r:Math.min(length-u,radius)};
    const scars=s.breaks??=[];
    if(scars.length>=32)scars.shift();
    scars.push(hit);
  }
  if(!changed)return false;
  if(!s.shell){
    s.shell=true;s.outline=owner.shapes[0];s.eave=s.roof-.24;s.posts=[];s.walls=walls;
  }
  rebuild(set,owner,byShape);
  return true;
}

export function settleShell(owner,set,byShape,onFall){
  const s=owner.object;
  let base=0,total=0,changed=false;
  for(const w of s.walls){
    const width=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);
    total+=width;
    const supported=w.cut?support(w):null;
    if(supported&&supported.size!==w.panes.length){
      for(const p of w.panes)if(!supported.has(p)){
        const [x,,z]=wallPoint(w,p.u,p.y),[X,,Z]=wallPoint(w,p.v,p.y);
        onFall({x0:Math.min(x,X),x1:Math.max(x,X),z0:Math.min(z,Z),z1:Math.max(z,Z),
          y0:p.y,y1:p.Y,floor:w.low},[[x,z],[X,Z]]);
      }
      w.panes=w.panes.filter(p=>supported.has(p));
      changed=true;
    }
    for(const p of w.panes)if(p.y<=w.low+.001)base+=width*(p.v-p.u);
  }
  // Gameplay threshold for the remaining ground contact around the perimeter.
  const failed=total>0&&base/total<.26;
  if(changed&&!failed)rebuild(set,owner,byShape);
  return {failed,changed};
}
