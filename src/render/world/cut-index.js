import {Box3} from 'three';

// Collision owners and draw batches have different boundaries. Index by
// coordinates so an adjoining tile, a sign, or a streamed-in interior gets
// the same opening even when its own collider didn't take the hit.
const cell=x=>Math.floor(x/64);
export function cutIndex(){
  const cells=new Map(),items=[],offsets=new WeakMap(),box=new Box3();
  function track(owner){
    if(!owner||owner.down||!owner.cuts?.length)return;
    let i=offsets.get(owner)??0;
    for(;i<owner.cuts.length;i++){
      let q=owner.cuts[i];
      // Box and pane faces are already rebuilt by the collision owner.
      // Inset the clipping planes to avoid a second cut on those faces.
      if(q.raw){
        if(Math.min(q.hx,q.hz,(q.y1-q.y0)*.5)<=.003)continue;
        q={...q,hx:q.hx-.003,hz:q.hz-.003,y0:q.y0+.003,y1:q.y1-.003};
      }
      const r=q.hx+q.hz;
      if(![q.x,q.z,q.y0,q.y1,r].every(Number.isFinite))continue;
      const item={owner,q,r,order:items.length};
      items.push(item);
      for(let x=cell(q.x-r);x<=cell(q.x+r);x++)for(let z=cell(q.z-r);z<=cell(q.z+r);z++){
        const k=x+','+z;
        if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push(item);
      }
    }
    offsets.set(owner,i);
  }
  function query(root){
    if(!items.length)return [];
    box.setFromObject(root);
    if(box.isEmpty())return [];
    const {min,max}=box,out=new Set();
    function consider(i){
      const {q,r,owner}=i;
      if(!owner.down&&max.y>=q.y0&&min.y<=q.y1&&max.x>=q.x-r&&min.x<=q.x+r&&
        max.z>=q.z-r&&min.z<=q.z+r)out.add(i);
    }
    const x0=cell(min.x),z0=cell(min.z),x1=cell(max.x),z1=cell(max.z);
    if((x1-x0+1)*(z1-z0+1)>items.length)items.forEach(consider);
    else for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)cells.get(x+','+z)?.forEach(consider);
    return [...out].sort((a,b)=>a.order-b.order).map(i=>i.q);
  }
  return {track,query};
}
