import {BufferGeometry,Color,Float32BufferAttribute,Group,InstancedBufferAttribute,InstancedMesh,
 Matrix4,MeshBasicMaterial,Vector4} from 'three';
import {inked} from '../../ink/shared.js';

// Local joints per vertex. A single clock drives an entire section, without uploading
// thousands of matrices or evaluating a skeleton per spectator on every frame.
function figure(far){
 const vertices=[],index=[],parts=[],tones=[];
 function shape(x,y,z,w,h,d,tone,part=0){
  const start=vertices.length/3,n=5;
  if(far){
   // At upper-deck distance each volume needs only a tetrahedron.
   for(const [a,b,c] of [[-1,-.56,1],[1,-.56,1],[0,-.56,-1],[0,.73,0]]){
    vertices.push(x+w*a,y+h*b,z+d*c);parts.push(part);tones.push(tone);
   }
   for(const i of [0,1,3,1,2,3,2,0,3,0,2,1])index.push(start+i);
   return;
  }
  for(let layer=0;layer<2;layer++){
   for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n,r=layer?.86:1;
    vertices.push(x+r*w*Math.sin(a),y+(layer-.5)*h,z+r*d*Math.cos(a));
    parts.push(part);tones.push(tone);
    const p=start+j,q=start+(j+1)%n;
    if(layer===0)index.push(p,q,q+n,p,q+n,p+n);
    if(j>=2)index.push(start+layer*n,start+layer*n+j-1,start+layer*n+j);
   }
  }
 }
 shape(0,.32,0,.32,.69,.23,0);
 shape(0,.82,0,.191,.356,.18,1);
 if(!far){
  shape(0,1,0,.203,.13,.19,2);
  shape(0,.975,.138,.17,.039,.17,2);
 }
 for(const side of [-1,1]){
  // One shoulder pivot per side. Elbows are bent forwards at rest.
  shape(side*.273,.407,.065,.092,.33,.1,0,side);
  shape(side*.249,.271,.231,.077,.132,.184,1,side);
  if(!far){
   shape(side*.115,.02,.165,.123,.205,.291,3,2);
   shape(side*.115,-.219,.323,.093,.433,.094,3,3);
   shape(side*.115,-.435,.363,.109,.107,.168,4,3);
  }
 }
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(vertices,3));
 g.setAttribute('part',new Float32BufferAttribute(parts,1));
 g.setAttribute('tone',new Float32BufferAttribute(tones,1));
 g.setIndex(index);
 return g;
}
const code=`
attribute vec4 supporter;
attribute vec3 complexion;
attribute float part;
attribute float tone;
uniform vec4 reaction;
`;
const motion=`
 float clock=reaction.x, age=reaction.y-supporter.x*.35;
 float energy=smoothstep(0.,.32,age)*(1.-smoothstep(1.1,2.3,age))*reaction.w;
 float beat=clock*(7.+supporter.x*4.)+supporter.x*6.28;
 float applaud=energy*(reaction.z==supporter.y?1.:.09);
 float slump=energy-applaud;
 float stand=applaud*supporter.w;
 float sway=sin(beat*.23);
 vec3 transformed=position;
 if(abs(part)==1.){
   vec3 pivot=vec3(.244*part,.554,0.);
   vec3 limb=position-pivot;
   float angle=(.15+.085*sway)+applaud*(1.92+.32*sin(beat));
   limb.yz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*limb.yz;
   limb.x+=part*applaud*(.075+.144*sin(beat*1.36));
   transformed=limb+pivot;
 }
 if(part>=2.){
   float rise=max(stand,1.-supporter.w);
   transformed.z-=rise*(part==2.?.154:.302);
   if(part==2.)transformed.y+=rise*(.93*position.y-.157);
   else transformed.y-=.33*rise;
 }
 float lean=clamp(position.y*1.6,0.,1.);
 transformed.x+=(.026+.07*applaud)*sway*lean;
 transformed.z+=slump*.18*lean;
 transformed.y+=.33*stand+lean*(.015*sway+.108*applaud*abs(sin(beat))-.144*slump);
`;
function section(list,far,uniform){
 const geo=figure(far),n=list.length,colors=new Float32Array(n*3),seeds=new Float32Array(n*4);
 const mat=inked(new MeshBasicMaterial(),{lift:.87,line:.16});
 mat.customProgramCacheKey=()=> 'park-supporters-v1';
 mat.onBeforeCompile=link(mat.onBeforeCompile);
 function link(before){
  return function(shader,r){
   before.call(this,shader,r);
   shader.uniforms.reaction=uniform;
   shader.vertexShader=code+shader.vertexShader.replace('#include <begin_vertex>',motion)
    .replace('#include <color_vertex>',`#include <color_vertex>
      if(tone==1.)vColor.rgb=complexion;
      if(tone==2.)vColor.rgb*=supporter.z;
      if(tone==3.)vColor.rgb=vec3(.027,.048,.071);
      if(tone==4.)vColor.rgb=vec3(.81,.82,.78);`);
  };
 }
 const mesh=new InstancedMesh(geo,mat,n),matrix=new Matrix4(),c=new Color();
 list.forEach(({x,y,z,angle,h,shirt,skin,seed,seat},i)=>{
  matrix.makeRotationY(angle).scale({x:1,y:h,z:1}).setPosition(x,y,z);
  mesh.setMatrixAt(i,matrix);
  mesh.setColorAt(i,c.setHex(shirt));
  c.setHex(skin).toArray(colors,i*3);
  seeds.set([seed,seed>.64?1:0,seed>.48?.09:.81,seat?1:0],i*4);
 });
 geo.setAttribute('supporter',new InstancedBufferAttribute(seeds,4));
 geo.setAttribute('complexion',new InstancedBufferAttribute(colors,3));
 mesh.computeBoundingSphere();mesh.boundingSphere.radius+=1;
 return mesh;
}
export function audience(root,site,rows){
 const crowd=new Group(),uniform={value:new Vector4(0,10,0,0)};
 crowd.name='Supporters • '+site.title;
 crowd.userData.pulse=uniform.value;
 crowd.userData.site=site.title;
 crowd.userData.sport=site.sport;
 for(const far of [false,true]){
  const list=rows.filter(r=>r.far===far);
  if(list.length)crowd.add(section(list,far,uniform));
 }
 // Score faces update in the same pass as supporters on software WebGL.
 for(const child of [...root.children])if(child.userData.parkScore)crowd.add(child);
 if(rows.length)root.add(crowd);
}
export function respond(crowd,s,now){
 const info=crowd.userData,m=s?.match,active=s?.here?.title===info.site&&s.here.sport===info.sport;
 const cue=active&&(m??s).crowdCue;
 if(active&&m)m.audience=crowd;
 const t=active?(m?.crowdTime??s.clock):now;
 info.pulse.set(t,cue?t-cue.at:10,cue?cue.side:0,cue?cue.force:0);
}
