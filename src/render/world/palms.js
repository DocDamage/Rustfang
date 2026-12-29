import {Color,DoubleSide,InstancedMesh,Matrix4,Mesh,MeshDepthMaterial,MeshLambertMaterial,RGBADepthPacking,
  Vector2} from 'three';
import {createRng} from '../../core/rng.js';
import {inked,SHARED} from '../ink/shared.js';
import {leafTransmission} from '../subsurface.js';
import {palmAtlas} from './palm-atlas.js';
import {palmGeometry,palmSeed} from './palm-shape.js';

const wind={value:new Vector2(3,1)};
export function setPalmWind(air){
  wind.value.set(air?.wx??3,air?.wz??1);
}
const io='varying vec2 palmUv; varying float palmLeaf;\n';
const motion=`
#include <begin_vertex>
palmUv=uv;
palmLeaf=step(0.,uv.x);
float phase=palmFlex.x;
#ifdef USE_INSTANCING
  vec3 seed=instanceMatrix[3].xyz;
  phase+=sin(dot(seed.xz,vec2(.073,.119)))*6.29;
#endif
float lever=palmFlex.z*palmFlex.z;
float gust=sin(inkTime*1.36+phase)+.36*sin(inkTime*2.87-phase*.72);
float flutter=sin(inkTime*4.8+palmFlex.z*7.1+phase*1.7);
float speed=length(palmWind);
float strength=.12+min(.39,speed*.035);
vec2 heading=speed>.001?palmWind/speed:vec2(.933,.36);
vec2 push=palmFlex.y*strength*(heading*(.39+.45*gust)+vec2(-heading.y,heading.x)*.13*flutter);
vec3 sway=vec3(push.x,.054*(gust+flutter),push.y);
#ifdef USE_INSTANCING
  vec2 across=instanceMatrix[0].xz;
  vec2 along=instanceMatrix[2].xz;
  sway=vec3(dot(push,across)/dot(across,across),sway.y/instanceMatrix[1].y,dot(push,along)/dot(along,along));
#endif
transformed+=palmLeaf*lever*sway;
`;
const alpha=`
vec4 blade=vec4(.88,.74,0.,1.);
if(palmLeaf>.5&&palmUv.x<1.){
  blade=texture2D(palmBlades,palmUv);
  if(blade.a<.29)discard;
}
`;
const material=alpha+`
if(palmLeaf>.5){
  float rib=smoothstep(.55,.91,blade.g);
  float lamina=blade.r;
  base*=.71+.47*lamina;
  base=mix(base,base*1.23+vec3(.045,.039,.011),rib*.54);
  rough=mix(.54,.38,climate.y);
  N=normalize(N+vec3(0.,.12,0.));
  scattered=transmitLeaf(N,V,L,base,.64+.94*rib)*direct;
  ao*=.87+.11*lamina;
}else{
  vec2 uvBark=vec2(palmUv.x+2.,palmUv.y);
  vec4 bark=texture2D(inkNoise,uvBark*vec2(1.7,.103));
  vec4 grain=texture2D(inkNoise,uvBark*vec2(6.8,.44));
  float fiber=texture2D(inkNoise,uvBark*vec2(4.7,.087)).b;
  float seam=fract(uvBark.y*4.42+uvBark.x*2.+bark.b*.27+.06*sin(uvBark.x*62.83));
  float aa=clamp(fwidth(seam),.015,.18);
  float groove=smoothstep(.01-aa,.01+aa,seam)*(1.-smoothstep(.14-aa,.14+aa,seam));
  float shoulder=smoothstep(.17-aa,.17+aa,seam)*(1.-smoothstep(.31-aa,.31+aa,seam));
  float scar=groove*(.53+.47*smoothstep(.26,.63,grain.b));
  base*=.73+bark.b*.37+grain.r*.15+fiber*.14-.28*scar+.1*shoulder;
  base*=.87+.13*smoothstep(0.,1.1,uvBark.y);
  rough=.89;
  N=normalize(N+(grain.rgb-.5)*.16+(bark.rgb-.5)*.09);
  ao*=.87+.12*bark.b;
}
`;
function patch(shader,depth){
  Object.assign(shader.uniforms,{inkTime:SHARED.inkTime,palmWind:wind,palmBlades:{value:palmAtlas()}});
  shader.vertexShader='uniform float inkTime; uniform vec2 palmWind; attribute vec3 palmFlex;\n'+io+
    shader.vertexShader.replace('#include <begin_vertex>',motion);
  shader.fragmentShader='uniform sampler2D palmBlades;\n'+io+(depth?'':leafTransmission)+
    shader.fragmentShader.replace(depth?'#include <alphatest_fragment>':'// RF_FINISH',depth?alpha:material);
}
const main=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
main.defines={...main.defines,RF_SCATTER:1};
main.onBeforeCompile=shader=>patch(shader,false);
main.customProgramCacheKey=()=> 'palm';
export const palmFinish=inked(main,{line:.43});
const depth=new MeshDepthMaterial({depthPacking:RGBADepthPacking,side:DoubleSide});
depth.onBeforeCompile=shader=>patch(shader,true);
depth.customProgramCacheKey=()=> 'palm-depth';
let distant;
const farGeometry=()=>distant??=palmGeometry([{x:0,y:0,z:0,h:10,w:4}],0);

function farBatch(trees){
  const mesh=new InstancedMesh(farGeometry(),palmFinish,trees.length);
  const transform=new Matrix4(),color=new Color();
  for(let i=0;i<trees.length;i++){
    const {x,y,z,w,h}=trees[i],rng=createRng(palmSeed(x,z));
    const a=rng.range(0,2*Math.PI),c=Math.cos(a),s=Math.sin(a),u=w*rng.range(.218,.271),v=w*rng.range(.219,.273);
    transform.set(u*c,0,v*s,x,0,h*.1,0,y,-u*s,0,v*c,z,0,0,0,1);
    mesh.setMatrixAt(i,transform);
    const tint=rng.range(.89,1.13);
    mesh.setColorAt(i,color.setRGB(tint*rng.range(.9,1.13),tint,tint*rng.range(.93,1.05)));
  }
  mesh.userData.sharedPalmGeometry=true;
  mesh.computeBoundingSphere();
  mesh.boundingSphere.radius+=.8;
  return mesh;
}
function palmBatch(trees,level){
  const mesh=level?new Mesh(palmGeometry(trees,level),palmFinish):farBatch(trees);
  mesh.name='Streamed palms';
  mesh.customDepthMaterial=depth;
  mesh.userData.palmLevel=level;
  mesh.userData.palmCount=trees.length;
  return mesh;
}
export const isResortPalm=a=>a.asset==='palm'&&a.collision?.length===1&&a.boxes?.length===1;

export function resortPalm(a){
  const {x,y,z}=a,shape=a.collision[0];
  return {x,y,z,w:3.8,h:shape.maxY-shape.minY,shape,resort:true};
}

export function plantPalms(parent,trees,detail,step,distance){
  let mesh;
  function sync(quality,distance){
    const close=distance<(mesh?.userData.palmLevel===2?107:91);
    const level=!detail||quality===3?0:quality===2||!close?1:2;
    if(mesh?.userData.palmLevel===level)return false;
    if(mesh){
      parent.remove(mesh);
      if(mesh.isInstancedMesh)mesh.dispose();else mesh.geometry.dispose();
    }
    mesh=palmBatch(trees,level);
    mesh.castShadow=detail;mesh.receiveShadow=true;
    parent.add(mesh);
    return true;
  }
  parent.userData.syncPalms=sync;
  sync(step,distance);
}
