import {DataTexture,MeshLambertMaterial,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter} from 'three';
import {Float32BufferAttribute,MeshStandardMaterial,ShaderLib} from 'three';
import {inked} from '../render/ink/shared.js';

// Tileable surface channels: fine grain, long scoring and broader patches of oxidized metal.
function surface(){
  const n=512,texels=new Uint8Array(n*n*4);
  let seed=491;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const grids=[8,32,128].map(size=>{
    const values=Float32Array.from({length:size*size},rand);
    return (x,y)=>{
      const u=x*size/n,v=y*size/n,a=u|0,b=v|0;
      const row=j=>values[j*size+a]*(1-u+a)+values[j*size+(a+1)%size]*(u-a);
      return row(b)*(1-v+b)+row((b+1)%size)*(v-b);
    };
  });
  for(let y=0;y<n;y++){
    const stripe=rand()*39;
    for(let x=0;x<n;x++){
      const j=(y*n+x)*4;
      texels[j]=rand()*255;
      texels[j+1]=stripe+90+rand()*29;
      texels[j+2]=grids[0](x,y)*106+grids[1](x,y)*90+grids[2](x,y)*59;
      texels[j+3]=255;
    }
  }
  for(let j=0;j<780;j++){
    const start=rand()*n*n|0,dx=rand()-.5,length=2+rand()**4*49;
    for(let i=0;i<length;i++)texels[((start+i+Math.round(i*dx)*n)&262143)*4+1]=j%3?64:225;
  }
  const map=new DataTexture(texels,n,n);
  map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true;
  map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter;map.needsUpdate=true;
  return map;
}

const stock={map:surface(),vertexColors:true};
const finish=new MeshLambertMaterial(stock);
const standalone=new MeshStandardMaterial({...stock,roughness:.46,metalness:.42});
finish.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 stock = texture2D(map,vMapUv).rgb;
    vec3 fine = texture2D(map,vMapUv*2.71+vec2(.13,.62)).rgb;
    float wear = (stock.g-.5)*.51 + (stock.r-.5)*.12 + (fine.r-.5)*.17;
  `).replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 base = diffuseColor.rgb;
    float luma=dot(base,vec3(.3,.58,.12));
    float sat=(max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b)))/max(.005,luma);
    float alloy=1.-smoothstep(.24,.85,sat);
    float copper=smoothstep(.12,.31,base.r-base.b)*smoothstep(.054,.19,base.g);
    float rubber=1.-smoothstep(.009,.044,luma);
    float substrate=max(alloy,copper)*(1.-rubber);
    float grain=sin(390.*vMapUv.y+stock.b*9.+stock.r*1.5);
    float score=smoothstep(.7,.95,stock.g);
    diffuseColor.rgb *= clamp(.82+wear+(stock.b-.5)*.93+.09*grain*(1.-substrate),.25,1.35);
    diffuseColor.rgb += score*vec3(.095,.087,.078)*(.25+fine.b);
    diffuseColor.rgb *= 1.-.18*smoothstep(.72,.91,fine.b);
    diffuseColor.rgb += .012*substrate*max(0.,fine.r-.55);
  `).replace('// RF_FINISH',`
    float abrasion=clamp(score*.87+smoothstep(.62,.84,stock.b)*.25,0.,1.);
    metal=mix(substrate*.84,.97,abrasion);
    rough=clamp(.51+.38*rubber-.18*substrate+.16*(fine.b-.5)-.24*wear,.18,.93);
    coat=(1.-metal)*(1.-rubber)*(.17+.24*climate.y);
    ao*=.84+.16*smoothstep(.19,.57,stock.b);
    vec3 tangent=normalize(cross(N,abs(N.y)<.94?vec3(0.,1.,0.):vec3(0.,0.,1.)));
    N=normalize(N+tangent*(fine.r-.5)*.09+cross(N,tangent)*(stock.g-.5)*.22);
    surfaceReflect=.43*metal+.11*coat;
  `).replace('// RF_ENVIRONMENT',`
    if(probeStrength>0.)skyRadiance=mix(skyRadiance,textureLod(probeMap,R,rough*6.).rgb,.84);
  `);
  if(shader.fragmentShader.includes('textureLod(probeMap')){
    shader.fragmentShader='uniform samplerCube probeMap; uniform float probeStrength;\n'+shader.fragmentShader;
  }
};
standalone.onBeforeCompile=finish.onBeforeCompile;
standalone.customProgramCacheKey=()=> 'worn-metal-preview';
finish.customProgramCacheKey=()=> 'worn-steel-v2';
inked(finish,{line:.19});

export function finishGear(mesh,legacy=false){
  const {position:q,color,normal}=mesh.geometry.attributes,uv=new Float32Array(q.count*2);
  for(let i=0;i<q.count;i++){
    const x=q.getX(i),y=q.getY(i),z=q.getZ(i);
    uv[2*i]=3.8*(Math.abs(normal.getZ(i))>.72?x:z);
    uv[2*i+1]=3.8*(Math.abs(normal.getY(i))>.72?x:y);
    const r=color.getX(i),g=color.getY(i),b=color.getZ(i);
    const l=(r+g+b)/3,nx=Math.abs(normal.getX(i));
    const edge=nx>.25&&nx<.88?.037:0;
    const amount=legacy?.58:.16,value=legacy?.54:.94;
    const coat=t=>((1-amount)*t+amount*l)*value+edge;
    color.setXYZ(i,coat(r),coat(g),coat(b));
  }
  mesh.geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  mesh.material=ShaderLib.lambert.fragmentShader.includes('// RF_FINISH')?finish:standalone;
  return mesh;
}
