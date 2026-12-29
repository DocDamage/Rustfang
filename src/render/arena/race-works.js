import {
  BoxGeometry,Color,CylinderGeometry,DoubleSide,Group,InstancedMesh,Mesh,MeshLambertMaterial,Object3D,
} from 'three';
import {MASTS} from '../../config/floodlights.js';
import {station,TRACK} from '../../config/track.js';
import {inked} from '../ink/shared.js';
import {createMeshBuilder} from './mesh-builder.js';

const steel=0x596064,bracket=0x303338,zinc=0xa6a297,safety=0xba651e,rust=0x6f4131;
const finish=`
vec4 grain=texture2D(inkNoise,plane*vec2(.19,.032));
float stain=smoothstep(.56,.79,grain.a)*smoothstep(.24,.68,fleck.r);
float damp=climate.y;
float primer=step(.039,base.r-base.b);
base=mix(base,vec3(.105,.033,.018),.68*stain);
base*=1.+.22*(fleck.b-.5)-.27*damp;
rough=clamp(.49+.35*stain-.17*damp+.17*(grain.g-.5),.21,.88);
metal=(.74-primer*.57)*(1.-stain);
coat=.43*damp;
`;

const lens=`
float d=length(vUv-.5)*2.;
float flute=.5+.5*cos(d*24.);
float lip=smoothstep(.81,1.,d);
float power=floodPower;
float red=step(.24,base.r-base.g);
float glow=mix(.06+power*13.,.86+power*4.,red);
totalEmissiveRadiance=base*(1.-.94*lip)*(.5+flute*.13+exp(-d*d*3.9))*glow;
base*=.83-.64*lip;
rough=.18;
metal=.47;
coat=.74;
`;

function material(lights=false){
  const m=new MeshLambertMaterial();
  m.onBeforeCompile=s=>{
    const top='uniform float floodPower;\n';
    s.fragmentShader=top+s.fragmentShader.replace('// RF_FINISH',lights?lens:finish);
  };
  if(lights)m.defines={USE_UV:''};
  m.customProgramCacheKey=()=>lights?'race-lens':'race-structure';
  return inked(m);
}

// Write the exact instance count once. The lamp faces use the same direction as their pools of light.
function structures(root){
  const pose=new Object3D(),color=new Color(),metal=material();
  const steelwork=[],cans=[],lamps=[];
  function at(x,z,yaw){
    const a=Math.cos(yaw),b=Math.sin(yaw);
    return (u,y,v,w,h,d,hex,roll=0,pitch=0,kind=0)=>{
      pose.position.set(x+u*a+v*b,y,z-u*b+v*a);
      pose.rotation.set(pitch,yaw,roll,'YXZ');
      pose.scale.set(w,h,d);
      pose.updateMatrix();
      const list=kind===2?lamps:kind?cans:steelwork;
      list.push({matrix:pose.matrix.clone(),hex});
    };
  }
  function add(items,geo,mat,name){
    const mesh=new InstancedMesh(geo,mat,items.length);
    mesh.name=name;
    mesh.castShadow=mesh.receiveShadow=items!==lamps;
    items.forEach(({matrix,hex},i)=>{
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,color.setHex(hex));
    });
    mesh.computeBoundingSphere();
    root.add(mesh);
  }
  function finish(){
    const cylinder=new CylinderGeometry(.5,.5,1,12,1,false);
    cylinder.rotateX(Math.PI*.5);
    add(steelwork,new BoxGeometry(),metal,'Gantry and supports');
    add(cans,cylinder,metal,'Signal hoods');
    add(lamps,cylinder,material(true),'Track lenses');
  }
  return {at,finish};
}

function tower(at,{x,y,z,yaw,dy}){
  const put=at(x,z,yaw);
  const n=Math.ceil(y/5),rise=y/n;
  for(const s of [-1,1]){
    for(const b of [-1,1])put(1.92*s,y*.5,b*.88,.31,y,.31,steel);
    for(let i=0;i<n;i++){
      put(0,(i+.5)*rise,s*.88,.149,Math.hypot(3.84,rise),.159,steel,(i%2?1:-1)*Math.atan2(3.84,rise));
      put(0,(i+1)*rise,s*.88,4.21,.145,.17,zinc);
    }
    put(0,y+s*2.7,0,16.8,.28,.77,bracket);
    put(s*7.87,y,0,.24,5.46,.72,steel);
  }
  for(let i=-3;i<=3;i++){
    put(i*2.29,y,0,.22,5.54,.55,steel);
    for(const j of [-1,1]){
      const pitch=Math.asin(dy);
      put(i*2.29,y+j*1.23,-.55,2.15,2.12,.86,bracket,0,pitch);
      put(i*2.29,y+j*1.23+dy*.49,-1,1.82,1.82,.215,0xe6efff,0,pitch,2);
    }
  }
}

function gantry(at,side){
  const put=at(-63*side,200*side,Math.PI/2);
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      put(s*23,8,k*1.31,2.73,16,.17,steel);
      for(let i=0;i<6;i++){
        put(s*23,.9+i*2.5,k*1.417,2.62,.175,.075,i===0?safety:bracket);
      }
      for(const t of [-1,1])put(s*23+t*1.21,8,k*1.47,.21,16.8,.31,bracket);
      put(s*23,1.22,k*1.53,2.7,2.44,.19,rust);
      put(s*23,1.84,k*1.67,2.69,.54,.09,safety);
      put(s*23,.46,k*1.67,2.69,.19,.08,zinc);
      put(s*19.32,17.4,k*.65,7.28,2.56,.55,bracket);
      for(let j=0;j<3;j++){
        const u=s*(17.16+j*2.11);
        put(u,17.44,k*1.02,1.8,1.8,.72,steel,0,0,1);
        put(u,17.44,k*1.41,1.48,1.48,.126,j?0xb22416:0xffc362,0,0,2);
        put(u,18.33,k*1.47,1.84,.115,.81,bracket);
      }
      if(s>0){
        for(const y of [14.83,16.18,23.13])put(0,y,k*1.2,47.5,.24,.27,steel);
        for(let i=-10;i<=10;i++){
          put(i*2.19,15.52,k*1.18,.155,2.5,.17,zinc,(i%2?-1:1)*1.003);
        }
      }
    }
    put(s*23,19.6,0,.34,7.56,2.62,bracket);
    put(s*15.14,19.69,0,.38,6.93,2.84,steel);
    put(s*19.11,21.02,0,.28,9.1,.61,steel,-s*1.08);
    put(s*23,23.65,0,.26,1.32,.29,bracket);
    put(s*23,24.33,0,.52,.42,.45,0xe52512,0,0,2);
  }
  put(0,19.7,0,30.04,6.71,2.59,bracket);
  put(0,23.23,0,31.32,.25,3.25,zinc);
  put(0,16.18,0,30.84,.29,3.04,bracket);
  for(let i=-4;i<=4;i++){
    put(i*3.61,23.57,0,.157,.85,.167,bracket);
    put(i*3.61,23.92,0,1.83,.17,.42,0xf4d99b,0,0,2);
  }
}

function fence(at){
  const q=createMeshBuilder();
  for(let i=0;i<TRACK.steps;i+=2){
    const straight=i%64<16;
    const {x,z,yaw}=station(i+1,straight?54:40);
    const put=at(x,z,yaw-Math.PI*.5);
    const span=straight?26.5:31.65,c=Math.sin(yaw),s=-Math.cos(yaw);
    for(let j=-2;j<=2;j++){
      put(j*span/5,8.33,0,.139,4.46,.187,steel);
      put(j*span/5,10.83,-.47,.128,1.47,.132,steel,0,-.79);
    }
    for(const [y,v] of [[6.3,0],[10.39,0],[11.36,-1]])put(0,y,v,span,.128,.17,zinc);
    const edge=(u,y,v)=>[x+c*u+s*v,y,z+c*v-s*u];
    const wire=(y0,y1,z0,z1,h)=>{
      const p=span/2;
      q.quad([edge(-p,y0,z0),edge(p,y0,z0),edge(p,y1,z1),edge(-p,y1,z1)],0xffffff,{uv:[0,0,span,h]});
    };
    wire(6.23,10.39,0,0,4.16);
    wire(10.39,11.36,0,-1,1.4);
  }
  const wire=new MeshLambertMaterial({color:0x4c4e4c,side:DoubleSide,transparent:true,depthWrite:false});
  wire.defines={USE_UV:''};
  wire.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      vec2 cells=vec2(vUv.x+vUv.y,vUv.x-vUv.y)*4.;
      vec2 fade=clamp(fwidth(cells),vec2(.01),vec2(.49));
      vec2 alpha=1.-smoothstep(vec2(.037)-fade,vec2(.037)+fade,abs(fract(cells+.5)-.5));
      float closeUp=1.-smoothstep(.28,.82,length(fwidth(cells)));
      diffuseColor.a=mix(.112,max(alpha.x,alpha.y)*.78,closeUp);
    `);
  };
  wire.customProgramCacheKey=()=>'race-fence';
  return new Mesh(q.build(),inked(wire));
}

export function raceWorks(){
  const root=new Group();
  const {at,finish}=structures(root);
  for(const mast of MASTS)tower(at,mast);
  for(const side of [-1,1])gantry(at,side);
  root.add(fence(at));
  finish();
  return root;
}
