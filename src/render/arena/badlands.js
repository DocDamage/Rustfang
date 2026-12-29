import {BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshLambertMaterial} from 'three';
import {TRACK} from '../../config/track.js';
import {field} from '../field.js';
import {inked} from '../ink/shared.js';
import {aggregateMap} from '../ink/aggregate.js';

const TAU=Math.PI*2,sectors=16,columns=80;
const saturate=v=>Math.max(0,Math.min(1,v));
const step=v=>{const f=saturate(v);return f*f*(3-2*f);};

// Each radial section has a talus apron, buttresses, undercuts on the softer beds,
// a resistant cap and a second, more distant range. Never cross the arena's boundary.
function section(sample,index,points){
  const {noise,ridge}=sample;
  const count=sectors*columns;
  const a=TAU*((index+count)%count)/count;
  const s=Math.sin(a),c=Math.cos(a);
  const start=(TRACK.reach+4)/Math.max(Math.abs(s),Math.abs(c));
  const x=s*start,z=c*start;
  const relief=ridge(x*.012,z*.012);
  const shale=noise(x*.024+91,z*.024);
  const crown=noise(x*.0078,z*.0078);
  const wash=step((crown+.19*shale+.18*relief-.36)*3.2);
  const slot=step((shale+.35*relief-.26)*3.3);
  const terrace=step((noise(x*.013,z*.013+15)+.19*relief-.56)*5);
  const slope=7+12*relief+4*shale;
  const face=5+wash*(.66+.34*slot)*(40+36*terrace+16*noise(x*.004,z*.004))+relief*9;
  const foot=24+12*shale+13*(1-relief)+9*(1-wash);
  const depth=9+26*(1-slot)+13*(1-relief);
  const add=(r,y)=>points.push(s*(start+r),y,c*(start+r));
  add(0,-2);
  for(let i=1;i<=6;i++){
    const f=i/6;
    const b=ridge((x+foot*f*s)*.039,(z+foot*f*c)*.039);
    add(foot*f,slope*f*f+(b-.5)*4*f);
  }
  for(let j=1;j<=18;j++){
    const f=j/18,h=slope+f*face;
    const cuts=noise(h*.095,x*.01+z*.009)*2.7;
    const rough=ridge(x*.043+h*.009,z*.043-h*.011);
    const jut=noise(x*.133+h*.005,z*.12+h*.006);
    const ledge=j>15?(j-16)*.73:0;
    add(foot+depth*f**.56+cuts+jut*4.6-rough*6.9-ledge,h);
  }
  const cap=foot+depth;
  add(cap+4,slope+face+.8+1.8*relief);
  add(cap+12,slope+face-.8+2.7*shale);
  add(cap+30,slope+face*.65);
  add(cap+49,10+8*relief);
  for(let j=0;j<12;j++){
    const r=cap+56+j*14;
    const u=(start+r)*s,v=(start+r)*c;
    const far=ridge(u*.006,v*.006),peak=noise(u*.0033,v*.0033);
    add(r,12+Math.sin(j/11*Math.PI)**.84*(42+86*far+39*peak));
  }
}

function wall(sample,id){
  const points=[],indices=[];
  // One extra column on each end gives both sides of a seam identical area-weighted normals.
  for(let i=-1;i<=columns+1;i++)section(sample,columns*id+i,points);
  const rows=points.length/(3*(columns+3));
  for(let i=0;i<columns+2;i++)for(let j=0;j<rows-1;j++){
    const a=i*rows+j,b=a+rows;
    indices.push(a,a+1,b,b,a+1,b+1);
  }
  const mesh=new BufferGeometry();
  mesh.setAttribute('position',new Float32BufferAttribute(points,3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  mesh.setDrawRange((rows-1)*6,(rows-1)*6*columns);
  mesh.computeBoundingSphere();
  return mesh;
}

const shale=`
vec2 rockUV=vec2(dot(P.xz,vec2(.82,.69)),P.y);
vec2 crossUV=vec2(dot(P.xz,vec2(-.58,.92)),P.y);
vec4 block=texture2D(rfStone,crossUV*.0127);
vec4 shaleGrain=texture2D(rfStone,rockUV*.0135+block.rg*.011);
float splinter=(shaleGrain.b+block.b-.86);
vec4 wide=texture2D(inkNoise,P.xz*.0043);
float level=P.y+wide.r*4.2+P.x*.021+P.z*.017+splinter*.91;
vec4 seam=texture2D(inkNoise,vec2(rockUV.x*.002,level*.009));
vec4 striation=texture2D(inkNoise,vec2(rockUV.x*.004,level*.07));
vec4 erosion=texture2D(inkNoise,vec2(rockUV.x*.015,P.y*.0017));
vec4 rock=texture2D(rfStone,rockUV*.036);
float vertical=1.-smoothstep(.23,.83,N.y);
float soft=smoothstep(.37,.67,.7*seam.r+.3*seam.a);
float line=.66*striation.r+.34*striation.a-.5;
float crevice=smoothstep(.555,.834,erosion.r+.16*(erosion.a-.48));
float shade=.83+.38*wide.g+.72*(rock.b-.48)+vertical*(.51*line-.43*crevice);
shade*=clamp(1.+splinter*.72+(.5-fleck.r)*.18,.52,1.47);
vec3 sandstone=mix(vec3(.239,.072,.034),vec3(.443,.207,.099),soft);
vec3 silicate=mix(vec3(.202,.115,.08),vec3(.401,.271,.153),wide.a);
base=mix(silicate,sandstone,vertical*.91)*shade;
base*=1.-climate.y*.32;
vec3 U=normalize(vec3(.8,.03,.66));
N=normalize(N+U*((rock.r-.5)*.52+vertical*(erosion.g-.5)*.39)
  +vec3(0.,(rock.g-.5)*.53+line*.55,0.)
  +vec3((block.r-.5)*.53,(shaleGrain.g-.5)*.54,(shaleGrain.r-.5)*.49));
rough=.89-.21*climate.y;
ao=clamp(.56+N.y*.32+seam.g*.48-vertical*crevice*.39+splinter*.32,.21,1.);
base*=mix(.58,1.12,smoothstep(-.39,.6,dot(L,N)));
`;

function sediment(){
  const mat=new MeshLambertMaterial();
  mat.onBeforeCompile=shader=>{
    shader.uniforms.rfStone={value:aggregateMap()};
    shader.fragmentShader='uniform sampler2D rfStone;\n'+shader.fragmentShader
      .replace('// RF_FINISH',shale);
  };
  mat.customProgramCacheKey=()=>'badlands-sediment';
  return inked(mat,{haze:.47});
}

export function badlands(){
  const range=new Group(),sample=field(29171),material=sediment();
  range.name='Badlands';
  for(let i=0;i<sectors;i++){
    const flank=new Mesh(wall(sample,i),material);
    flank.receiveShadow=true;
    range.add(flank);
  }
  return range;
}
