import {BufferGeometry,Float32BufferAttribute,InstancedMesh,MeshLambertMaterial,Object3D,DoubleSide} from 'three';
import {inked} from '../render/ink/shared.js';
import {MARK} from '../config/ink.js';

// A broken precast bay with torn corners, recessed strip and exposed vertical bars.
// Its origin is the lower hinge. One instanced draw for all collapsing facades.
function segment(){
  const pos=[],colors=[];
  function quad(a,b,c,d,tint){
    for(const v of [a,b,c,a,c,d]){pos.push(...v);colors.push(...tint);}
  }
  const profile=[[-.49,.03],[.49,0],[.45,.45],[.5,.61],[.39,.94],[.16,.88],
    [.13,.73],[-.1,.93],[-.19,.84],[-.42,.97],[-.5,.53],[-.43,.41]];
  for(let j=0;j<profile.length;j++){
    const a=profile[j],b=profile[(j+1)%profile.length];
    quad([...a,-.5],[...b,-.5],[...b,.5],[...a,.5],[.19,.15,.12]);
    for(const z of [-.5,.5]){
      const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2,z];
      quad([...a,z],mid,[...b,z],[0,.45,z],[.44,.39,.31]);
    }
  }
  for(const z of [-.51,.51]){
    quad([-.46,.19,z],[.48,.19,z],[.48,.27,z],[-.46,.27,z],[.13,.105,.084]);
    for(const x of [-.32,-.22,.09,.31]){
      quad([x,.64,z],[x+.014,.64,z],[x+.054,1.06,z],[x+.04,1.06,z],[.16,.071,.042]);
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setAttribute('color',new Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  return g;
}
export function fallingWalls(scene){
  const limit=72,items=[],pose=new Object3D();
  const mesh=new InstancedMesh(segment(),inked(new MeshLambertMaterial({vertexColors:true,side:DoubleSide}),
    {mark:MARK.effects,line:.48}),limit);
  mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);
  function release(count,box,group){
    const {x0,x1,z0,z1,y0=0,y1}=box;
    if(group?.shell){
      // Only release panels still present. Earlier openings must stay open.
      for(const w of group.walls)for(const p of w.panes){
        if(count<=0)return;
        const at=u=>[w.a[0]+(w.b[0]-w.a[0])*u,w.a[1]+(w.b[1]-w.a[1])*u];
        const edge=[at(p.u),at(p.v)];
        const used=release(count,{...box,y0:p.y,y1:p.Y,floor:w.low},{polygons:[[edge]]});
        count-=used;
      }
      return;
    }
    const requested=count;
    if(y1-y0<(box.floor===undefined?2.2:.4))return 0;
    const outline=group?.polygons?.[0]?.[0]??[[x0,z0],[x0,z1],[x1,z1],[x1,z0],[x0,z0]];
    for(let i=1;i<outline.length&&count>0;i++){
      const [x,z]=outline[i-1],[X,Z]=outline[i],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
      if(len<1.1)continue;
      const n=Math.min(6,Math.ceil(len/3.2));
      for(let j=0;j<n&&count>0;j++,count--){
        const f=(j+.5)/n,s=Math.sin(i*17+j*37)**2;
        const u=x+dx*f,v=z+dz*f;
        if(items.length===limit)items.shift();
        items.push({x:u,z:v,y:y0,floor:box.floor??y0,yaw:Math.atan2(-dz,dx),t:-s*.17,
          turn:(dx*((z0+z1)*.5-v)-dz*((x0+x1)*.5-u)>0?-1:1),
          w:Math.min(4.2,len/n),h:Math.min(y1-y0,3.2+2.8*s),s});
      }
    }
    return requested-count;
  }
  function update(dt){
    if(!items.length)return;
    mesh.count=0;
    for(let j=items.length-1;j>=0;j--){
      const o=items[j];o.t+=dt;
      const t=Math.max(0,o.t),fall=Math.sqrt(o.h/9.81),f=Math.min(1,t/fall);
      const drop=Math.max(0,o.y-o.floor),landing=Math.sqrt(drop/4.905);
      const after=Math.max(0,t-Math.max(fall,landing));
      if(after>.52){items.splice(j,1);continue;}
      const pitch=f*f*1.51-.11*Math.exp(-after*10)*Math.abs(Math.sin(after*24));
      pose.position.set(o.x,Math.max(o.floor,o.y-4.905*t*t)+.14-Math.max(0,after-.16)*1.9,o.z);
      pose.rotation.set(o.turn*pitch,o.yaw,(o.s-.5)*f*.21,'YXZ');
      pose.scale.set(o.w*.96,o.h,.24);
      pose.updateMatrix();mesh.setMatrixAt(mesh.count++,pose.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
  }
  return {release,update,mesh};
}
