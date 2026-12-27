import {rigidBlocks} from './rigid-blocks.js';
import {capsuleTest} from './capsule-contact.js';
import {posedReader} from './world/fracture-skin.js';
import {Box3,Triangle,Raycaster,Vector3} from 'three';

// Use the most recently drawn skeletal pose. Translate the ray into that
// pose's frame when the simulation has advanced since the last draw.
export function armorRay(root,f){
  const caster=new Raycaster(),dir=new Vector3(),hits=[];
  let x,y,z;
  function trace(from,dx,dy,dz,limit){
    const b=f.body;
    caster.ray.origin.set(from.x+x-b.x,from.y+y-b.y,from.z+z-b.z);
    dir.set(dx,dy,dz);
    const speed=dir.length();
    if(!speed)return Infinity;
    caster.ray.direction.copy(dir).divideScalar(speed);
    caster.far=limit*speed;
    hits.length=0;
    root.traverseVisible(m=>{
      if(!m.isSkinnedMesh||!m.geometry.attributes.position?.count)return;
      if(!seen.has(m)){m.boundingSphere=null;seen.add(m);}
      m.raycast(caster,hits);
    });
    let nearest=Infinity;
    for(const h of hits)nearest=Math.min(nearest,h.distance);
    return nearest/speed;
  }
  // Test the actual attack volume, so a knuckle can clear an opening
  // while a larger hammer still clips the rim. Reuse transformed vertices
  // across multi-hit attacks until the next pose.
  const seen=new Set(),cache=new WeakMap(),tri=new Triangle();
  const center=new Vector3(),near=new Vector3();
  let revision=0;
  const bounds=new Box3(),up=new Vector3(0,1,0),origin=new Vector3();
  trace.box=(cx,cy,cz,hx,hy,hz,yaw)=>{
    bounds.min.set(-hx,-hy,-hz);bounds.max.set(hx,hy,hz);
    return query(cx,cy,cz,Math.hypot(hx,hy,hz),yaw);
  };
  trace.sphere=(cx,cy,cz,r)=>query(cx,cy,cz,r);
  const capsule=capsuleTest(),a0=new Vector3(),a1=new Vector3();
  trace.capsule=(ax,ay,az,bx,by,bz,radius)=>{
    const b=f.body;
    a0.set(ax+x-b.x,ay+y-b.y,az+z-b.z);
    a1.set(bx+x-b.x,by+y-b.y,bz+z-b.z);
    capsule.set(a0,a1);
    return query((ax+bx)/2,(ay+by)/2,(az+bz)/2,radius+a0.distanceTo(a1)/2,undefined,radius);
  };
  function query(cx,cy,cz,r,yaw,sweep){
    const b=f.body;
    center.set(cx+x-b.x,cy+y-b.y,cz+z-b.z);
    let best=(sweep??r)**2,hit=null;
    root.traverseVisible(m=>{
      if(!m.isSkinnedMesh)return;
      const g=m.geometry,n=g.attributes.position.count;
      let item=cache.get(m);
      if(item?.geometry!==g){
        item={geometry:g,points:new Float32Array(n*3),blocks:rigidBlocks(m),stamps:new Uint32Array(n)};
        cache.set(m,item);
      }
      const pts=item.points;
      if(item.revision!==revision){
        item.read=posedReader(m,false);
        item.revision=revision;
      }
      const idx=g.index?.array,{start,count}=g.drawRange;
      const end=Math.min(idx?.length??n,start+count);
      function fetch(i){
        if(item.stamps[i]!==revision){
          item.read(i,near).toArray(pts,3*i);
          item.stamps[i]=revision;
        }
        return i*3;
      }
      function visit(start,end){
        for(let i=start;i+2<end;i+=3){
          const a=fetch(idx?idx[i]:i),d=fetch(idx?idx[i+1]:i+1),e=fetch(idx?idx[i+2]:i+2);
          if(Math.min(pts[a],pts[d],pts[e])>center.x+r||Math.max(pts[a],pts[d],pts[e])<center.x-r||
             Math.min(pts[a+1],pts[d+1],pts[e+1])>center.y+r||Math.max(pts[a+1],pts[d+1],pts[e+1])<center.y-r||
             Math.min(pts[a+2],pts[d+2],pts[e+2])>center.z+r||Math.max(pts[a+2],pts[d+2],pts[e+2])<center.z-r)continue;
          tri.a.fromArray(pts,a);tri.b.fromArray(pts,d);tri.c.fromArray(pts,e);
          let dist;
          if(sweep!==undefined)dist=capsule.closest(tri,near);
          else if(yaw===undefined)tri.closestPointToPoint(center,near);
          else{
            for(const p of [tri.a,tri.b,tri.c])p.sub(center).applyAxisAngle(up,-yaw);
            if(!bounds.intersectsTriangle(tri))continue;
            tri.closestPointToPoint(origin,near).applyAxisAngle(up,yaw).add(center);
          }
          dist??=near.distanceToSquared(center);
          if(dist<=best){
            best=dist;
            hit={x:near.x+b.x-x,y:near.y+b.y-y,z:near.z+b.z-z};
          }
        }
      }
      if(item.blocks)item.blocks(revision,center,r,start,end,visit);
      else visit(start,end);
    });
    return hit;
  };
  trace.refresh=()=>{({x,y,z}=f.body);seen.clear();revision++;};
  trace.refresh();
  return trace;
}
