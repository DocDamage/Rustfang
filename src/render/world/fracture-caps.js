import {ShapeUtils,Vector2} from 'three';

// Directed edges face into the removed solid. Weld by posed position, since
// normal, material and UV seams often give one point several vertex IDs.
export function sectionBuilder(world,planes,interpolate){
  const sections=planes.map(()=>[]),inside=[];
  const key=i=>{
    const p=world(i);
    return Math.round(p.x*1e5)+','+Math.round(p.y*1e5)+','+Math.round(p.z*1e5);
  };
  // A second cut can land exactly on a vertex made by the first one.
  // Keep distinct collinear edge splits, but discard zero-length edges.
  function append(out,a,b,c){
    const p=world(a),q=world(b),r=world(c);
    if(p.distanceToSquared(q)>1e-18&&q.distanceToSquared(r)>1e-18&&r.distanceToSquared(p)>1e-18)out.push(a,b,c);
  }
  function slice(poly,from=0,out=null){
    const start=out?.length;
    for(let n=from;n<planes.length&&poly.length>=3;n++){
      const f=planes[n],keep=[],drop=[];
      let i=poly.at(-1),di=f(world(i))-.002,enter,leave;
      for(const j of poly){
        const dj=f(world(j))-.002;
        if((di>0)!==(dj>0)){
          const k=interpolate(i,j,di/(di-dj));
          if(di>0)enter=k;else leave=k;
          keep.push(k);drop.push(k);
        }
        (dj>0?drop:keep).push(j);
        i=j;di=dj;
      }
      if(enter!==undefined&&leave!==undefined)sections[n].push([enter,leave]);
      if(out)for(let k=2;k<drop.length;k++)append(out,drop[0],drop[k-1],drop[k]);
      poly=keep;
    }
    if(poly.length<3&&out){out.length=start;return false;}
    for(let k=2;k<poly.length;k++)append(inside,poly[0],poly[k-1],poly[k]);
    return true;
  }
  function finish(){
    const original=inside.length;
    for(let n=0;n<sections.length;n++){
      const links=new Map(),loops=[];
      for(const [a,b] of sections[n]){
        const u=key(a),v=key(b);
        if(u===v)continue;
        if(!links.has(u))links.set(u,[]);
        links.get(u).push([a,v]);
      }
      for(const [start,edges] of links)while(edges.length){
        const ring=[];
        let next=start;
        do{
          const edge=links.get(next)?.pop();
          if(!edge)break;
          ring.push(edge[0]);next=edge[1];
        }while(next!==start);
        // Never bridge an open chain across unrelated shells.
        if(next!==start||ring.length<3)continue;
        const f=planes[n],o={x:0,y:0,z:0};
        const nx=f({...o,x:1})-f(o),nz=f({...o,z:1})-f(o);
        const path=ring.map(id=>{
          const p=world(id);
          return n===2||n===3?new Vector2(p.x,p.z):new Vector2(p.x*nz-p.z*nx,p.y);
        });
        const area=ShapeUtils.area(path);
        if(Math.abs(area)>1e-12)loops.push({ring,path,area,holes:[]});
      }
      // A tube cuts two concentric contours. Filling each independently
      // would seal the bore. Preserve opposite-winding nested contours.
      loops.sort((a,b)=>Math.abs(b.area)-Math.abs(a.area));
      for(let i=0;i<loops.length;i++){
        const l=loops[i];
        for(let j=i-1;j>=0;j--){
          const outer=loops[j];
          if(outer.parent||outer.area*l.area>=0||!l.path.every(p=>contains(outer.path,p)))continue;
          outer.holes.push(l);l.parent=outer;break;
        }
      }
      for(const l of loops){
        if(l.parent)continue;
        const ring=l.ring.concat(...l.holes.map(h=>h.ring));
        for(const [i,j,k] of ShapeUtils.triangulateShape(l.path,l.holes.map(h=>h.path))){
          slice(l.area<0?[ring[k],ring[j],ring[i]]:[ring[i],ring[j],ring[k]],n+1);
        }
      }
    }
    return {inside,original};
  }
  return {slice,finish};
}

// Later planes can split only one side of a shared edge. Insert the matching
// vertex on its neighbor too, interpolating that face's own UVs and weights.
export function stitch(out,base,world,interpolate,ranges,prefix,mask){
  const cuts=new Set();
  for(const i of out)if(i>=base)cuts.add(i);
  if(!cuts.size)return out;
  const axes=['x','y','z'],points=Array.from(cuts,world);
  const lists=axes.map(k=>points.slice().sort((a,b)=>a[k]-b[k]));
  const eps=1e-6,offsets=new Uint32Array(out.length/3+1),result=[];
  function split(a,b,c){
    if(a<base&&b<base&&c<base&&mask[a]===mask[b]&&mask[b]===mask[c]){
      result.push(a,b,c);return;
    }
    const ring=[];
    for(const [i,j] of [[a,b],[b,c],[c,a]]){
      ring.push(i);
      if(i<base&&j<base&&mask[i]===mask[j])continue;
      const p=world(i),q=world(j),x=q.x-p.x,y=q.y-p.y,z=q.z-p.z;
      const len=x*x+y*y+z*z;
      if(len<eps*eps)continue;
      let begin=0,end=Infinity,list;
      for(let h=0;h<3;h++){
        const u=axes[h],lo=Math.min(p[u],q[u])-eps,hi=Math.max(p[u],q[u])+eps;
        const arr=lists[h];
        if(lo>arr.at(-1)[u]||hi<arr[0][u]){end=0;begin=0;break;}
        let l=0,r=arr.length;
        while(l<r){const m=(l+r)>>1;if(arr[m][u]<lo)l=m+1;else r=m;}
        const first=l;r=arr.length;
        while(l<r){const m=(l+r)>>1;if(arr[m][u]<=hi)l=m+1;else r=m;}
        if(l-first<end-begin){list=arr;begin=first;end=l;}
      }
      const along=[];
      for(let h=begin;h<end;h++){
        const v=list[h],dx=v.x-p.x,dy=v.y-p.y,dz=v.z-p.z;
        const t=(x*dx+y*dy+z*dz)/len;
        if(t<=0||t>=1||Math.min(t,1-t)**2*len<=eps*eps)continue;
        if((dx-x*t)**2+(dy-y*t)**2+(dz-z*t)**2<eps*eps)along.push(t);
      }
      let last=0;
      for(const t of along.sort((u,v)=>u-v)){
        if((t-last)**2*len>eps*eps){ring.push(interpolate(i,j,t));last=t;}
      }
    }
    if(ring.length===3){result.push(a,b,c);return;}
    const mid=interpolate(interpolate(a,b,.5),c,1/3);
    for(let i=0;i<ring.length;i++)result.push(mid,ring[i],ring[(i+1)%ring.length]);
  }
  for(let n=0;n<out.length;n+=3){
    offsets[n/3]=result.length;
    split(out[n],out[n+1],out[n+2]);
  }
  offsets[out.length/3]=result.length;
  for(const g of ranges){
    const begin=offsets[g.start/3];
    g.count=offsets[(g.start+g.count)/3]-begin;g.start=begin;
  }
  if(prefix)for(let i=0;i<prefix.length;i++)prefix[i]=offsets[prefix[i]/3];
  return result;
}

function contains(path,p){
  let inside=false,a=path.at(-1);
  for(const b of path){
    if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
    a=b;
  }
  return inside;
}
