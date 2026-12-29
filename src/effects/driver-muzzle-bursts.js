// Camera-facing cross section with its long axis following the projected bore.
import {
  InstancedBufferAttribute, InstancedMesh, Matrix4, PlaneGeometry, Quaternion, ShaderMaterial,
  Vector3, AdditiveBlending,
} from 'three';

const LIMIT=48;
const FLASH_LIFE=.09,PLUME_LIFE=.24;
const FORWARD=new Vector3(0,0,1);
const vertexShader=`
  attribute vec3 burn;
  varying vec2 profile;
  varying vec3 fuel;
  void main(){
    mat4 transform=modelViewMatrix*instanceMatrix;
    vec4 center=transform[3];
    vec3 axis=transform[2].xyz;
    float width=length(transform[0].xyz);
    vec2 projected=axis.xy-center.xy*axis.z/min(-.01,center.z);
    float span=length(projected);
    vec2 along=span<.0001?vec2(1.,0.):projected/span;
    vec2 crosswise=vec2(-along.y,along.x);
    if(burn.z>0.){
      center.xyz+=axis*uv.x;
      // When viewed along the bore, the remaining width is the jet's cross section.
      float face=1.-smoothstep(.03,width*.7+.031,span);
      center.xy+=along*(uv.x-.5)*width*face*.62;
    }else center.xy+=along*(span*uv.x+width*(uv.x-.20))*1.05;
    center.xy+=crosswise*(uv.y-.5)*width;
    profile=vec2(uv.x,2.*(uv.y-.5));
    fuel=burn;
    gl_Position=projectionMatrix*center;
  }`;
const fragmentShader=`
  layout(location = 1) out highp vec4 inkOut;
  varying vec2 profile;
  varying vec3 fuel;
  void main(){
    float tip=profile.x;
    float spread=abs(profile.y);
    float root=smoothstep(0.,.16,tip);
    vec3 shade;
    if(fuel.z>1.5){
      float flow=tip*8.-fuel.y*2.1;
      float curl=(sin(flow*4.4)*.25+sin(flow*9.3+2.8)*.15)*(1.-tip*.6);
      float rim=.69+.20*sin(flow*7.9+profile.y*3.)+.09*sin(flow*17.);
      float width=rim*(.57+tip*.31);
      float edge=smoothstep(0.,.055,tip)*(1.-smoothstep(.82,1.,tip));
      float smoky=edge*(1.-smoothstep(.07,width,abs(profile.y-curl)));
      float fray=.54+.30*sin(flow*4.9+10.*profile.y)+.15*sin(flow*13.4);
      float vein=edge*(1.-smoothstep(.07,.36,abs(profile.y-curl)));
      shade=vec3(.88,.27,.06)*smoky*(.34+fray*.34)+vec3(1.,.43,.10)*vein*.15;
    }else if(fuel.z>0.){
      // Faster eddies near the nozzle, wider orange tongues where the jet meets the billows.
      float age=fuel.y;
      float flow=tip-age*1.4;
      float curl=(sin(flow*21.)*.21+sin(flow*46.+4.2)*.10)*smoothstep(.04,.67,tip);
      float tongue=abs(profile.y-curl);
      float ragged=.84+.12*sin(flow*39.+profile.y*8.)+.07*sin(flow*70.-profile.y*10.);
      float width=mix(.25,.91,smoothstep(.01,.62,tip))*ragged;
      float edge=smoothstep(.0,.10,tip)*(1.-smoothstep(.55,1.,tip));
      float under=edge*(1.-smoothstep(.41*width,width,tongue));
      float core=(1.-smoothstep(.08,.62,tip))*(1.-smoothstep(.08,.38,tongue))*root*(1.-smoothstep(.11,.39,age));
      float bright=.83+.17*sin(flow*31.);
      shade=vec3(1.,.23,.032)*under*bright*.70+vec3(1.,.78,.34)*core*.74;
    }else{
      float taper=mix(1.,.18,tip);
      float halo=root*(1.-smoothstep(.18,1.,tip))*(1.-smoothstep(.02,taper,spread));
      float core=root*(1.-smoothstep(.18,.76,tip))*(1.-smoothstep(.02,.29*taper,spread));
      shade=vec3(1.,.52,.15)*halo*.32+vec3(1.,.93,.73)*core*.90;
    }
    gl_FragColor=vec4(shade,fuel.x);
    #include <colorspace_fragment>
    inkOut=vec4(0.);
  }`;

export function createDriverMuzzleBursts(scene,events){
  const geometry=new PlaneGeometry(1,1);
  const fuel=new InstancedBufferAttribute(new Float32Array(LIMIT*3),3);
  geometry.setAttribute('burn',fuel);
  const material=new ShaderMaterial({
    vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,
  });
  const mesh=new InstancedMesh(geometry,material,LIMIT);
  mesh.name='Driver muzzle bursts';
  mesh.count=0;mesh.frustumCulled=false;
  scene.add(mesh);
  const bursts=Array.from({length:LIMIT},()=>({life:0,origin:new Vector3(),aim:new Vector3(),visualShot:null}));
  const matrix=new Matrix4(),rotation=new Quaternion(),size=new Vector3(),position=new Vector3();
  let lastPlume=new WeakMap(),serial=0;
  let cursor=0,active=0;
  const clear=()=>{
    if(active)for(const bit of bursts){bit.life=0;bit.visualShot=null;}
    active=0;mesh.count=0;lastPlume=new WeakMap();
  };
  events.on('place',clear);
  function take(){
    const bit=bursts[cursor];
    cursor=(cursor+1)%LIMIT;
    bit.serial=++serial;
    bit.visualShot=null;bit.carrier=null;bit.carrierSerial=0;bit.mode=0;
    active++;
    return bit;
  }
  return {
    add(shot,plume=false){
      const bit=take();
      if(plume){
        const prior=lastPlume.get(shot.by);
        if(prior&&prior.bit.serial===prior.serial)prior.bit.life=Math.min(prior.bit.life,.044);
        lastPlume.set(shot.by,{bit,serial:bit.serial});
        bit.mode=1;
        const stream=take();
        bit.carrier=stream;bit.carrierSerial=stream.serial;
        stream.mode=2;stream.life=0;stream.width=.54;
      }
      bit.plume=plume;bit.life=plume?PLUME_LIFE:FLASH_LIFE;
      bit.origin.set(shot.x0,shot.y0,shot.z0);
      const {dx,dy,dz}=shot.driverGun;
      bit.aim.set(dx,dy,dz);
      const scale=shot.gun==='shotgun'?1:shot.gun==='nailgun'?.60:.82;
      bit.width=plume?.36:.16*scale;
      bit.reach=plume?1.19:.26*scale;
      return bit;
    },
    update(dt,enabled){
      if(!active)return;
      mesh.count=0;
      for(const bit of bursts){
        if(bit.life<=0)continue;
        if(!enabled&&!bit.mode){bit.life=0;continue;}
        bit.life-=dt;
        if(bit.life<=0)continue;
        const remain=bit.life/(bit.mode?PLUME_LIFE:FLASH_LIFE),age=1-remain;
        const alpha=bit.mode===2?remain*.66:bit.mode?remain*(enabled?1:.58):remain**2;
        const speed=bit.mode===2?12:4.7;
        const drift=bit.mode?Math.min(bit.reach*.68,Math.max(0,age*PLUME_LIFE-.039)*speed):0;
        const reach=bit.reach*(bit.mode===1?.84+.16*Math.min(1,age*4):1)-drift;
        const width=bit.mode?Math.min(bit.width,bit.reach*.65):bit.width;
        position.copy(bit.origin).addScaledVector(bit.aim,drift);
        rotation.setFromUnitVectors(FORWARD,bit.aim);
        matrix.compose(position,rotation,size.set(width,width,reach));
        fuel.setXYZ(mesh.count,alpha,age,bit.mode);
        mesh.setMatrixAt(mesh.count++,matrix);
      }
      active=mesh.count;
      if(active){fuel.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true;}
    },
  };
}
