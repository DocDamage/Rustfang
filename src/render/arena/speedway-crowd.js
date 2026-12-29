// The tiers rise behind the concrete wall. Figures share a seated mesh, with a cheaper
// silhouette beyond the point at which separate limbs are smaller than a pixel.
import {
  BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Group,InstancedMesh,LOD,MeshLambertMaterial,Object3D,
} from 'three';
import {createRng} from '../../core/rng.js';
import {inked} from '../ink/shared.js';

const colors=[0x484b52,0x697782,0x632e2a,0x494b41,0xb39871,0xbf5231,0xb1a98c,0x395164,0x334151,0x443732];
const steps=20;

function seated(close){
  const pos=[],id=[],indices=[];
  function form(rows,count,tone){
    let start=pos.length/3;
    for(const [i,[x,y,z,w,d,t=tone]] of rows.entries()){
      for(let j=0;j<count;j++){
        const a=(j+.5)*Math.PI*2/count;
        pos.push(x+Math.sin(a)*w,y,z+Math.cos(a)*d);
        id.push(t,0,0);
        if(!i)continue;
        const p=start+j,q=start+(j+1)%count;
        indices.push(p-count,q-count,p,q-count,q,p);
      }
      start+=count;
    }
  }
  if(close){
    form([[0,.41,0,.19,.14],[0,.59,-.024,.164,.143],[0,.91,-.079,.248,.15],
      [0,.97,-.08,.113,.109]],6,0);
    form([[0,.94,-.103,.067,.065],[0,1.022,-.128,.109,.127],
      [0,1.155,-.12,.121,.125],[0,1.227,-.095,.082,.083,2],[0,1.239,-.094,.001,.001,2]],5,1);
    for(const s of [-1,1]){
      form([[s*.2,.91,-.068,.066,.082],[s*.25,.676,-.112,.058,.067],
        [s*.146,.596,-.34,.043,.064,1]],4,0);
      form([[s*.115,.057,-.33,.066,.08],[s*.119,.466,-.327,.091,.092],
        [s*.101,.562,-.144,.096,.206]],4,3);
    }
  }else{
    for(const [y,w,h,t] of [[.27,.218,.7,0],[.97,.11,.233,1]]){
      const a=id.length/3;
      pos.push(-w,y,0,w,y,0,w,y+h,0,-w,y+h,0);
      for(let j=0;j<4;j++)id.push(t,0,0);
      indices.push(a,a+1,a+2,a,a+2,a+3);
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new Float32BufferAttribute(id,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function fans(){
  const mat=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
  mat.onBeforeCompile=s=>{
    s.vertexShader='uniform float inkTime;\n'+s.vertexShader.replace('#include <color_vertex>',`
      float ticket=fract(.14417*float(gl_InstanceID));
      vec3 skin=mix(vec3(.143,.06,.037),vec3(.612,.341,.19),ticket);
      vec3 hair=mix(vec3(.022,.014,.009),vec3(.232,.142,.065),ticket*ticket);
      vColor=color.r<.5?instanceColor:color.r<1.5?skin:color.r<2.5?hair:vec3(.036,.049,.061);
      vColor*=smoothstep(-.04,.67,position.y)*.66+.34;
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float lean=smoothstep(.52,1.09,position.y);
      transformed.x+=lean*(ticket-.5)*.088;
      transformed.z+=lean*.048*sin(inkTime*(.7+ticket)+ticket*91.);
    `);
    s.fragmentShader='uniform float floodPower;\n'+s.fragmentShader.replace('// RF_FINISH',`
      rough=.92;
      ao*=.67;
      totalEmissiveRadiance+=base*floodPower*.132;
    `);
  };
  mat.customProgramCacheKey=()=>'seated-crowd';
  return inked(mat);
}

export function spectators(){
  const root=new Group(),rng=createRng(651),body=seated(true),silhouette=seated(false);
  const fabric=fans(),pose=new Object3D(),shade=new Color();
  for(const side of [-1,1]){
    const lod=new LOD(),size=steps*80;
    const near=new InstancedMesh(body,fabric,size),far=new InstancedMesh(silhouette,fabric,size);
    let n=0;
    for(let i=0;i<steps;i++)for(let j=0;j<80;j++){
      if(j%20===0||j%20===19||rng.next()<.153)continue;
      pose.position.set((j-39.5)*.725+rng.range(-.06,.06),i*.861,i*.917+.19);
      pose.rotation.y=rng.range(-.37,.37);
      pose.scale.set(rng.range(.86,1.16),rng.range(.946,1.14),1);
      pose.updateMatrix();
      shade.setHex(rng.pick(colors)).multiplyScalar(rng.range(.71,1.2));
      for(const mesh of [near,far]){
        mesh.setMatrixAt(n,pose.matrix);
        mesh.setColorAt(n,shade);
      }
      n++;
    }
    near.count=far.count=n;
    near.receiveShadow=far.receiveShadow=true;
    lod.position.set(0,10.13,231*side);
    lod.rotation.y=side===1?0:Math.PI;
    lod.addLevel(near,0).addLevel(far,89,.15);
    root.add(lod);
  }
  return root;
}

export function terraces(draw,side){
  const grey=0x655f58,steel=0x444748,iron=0x302f2b;
  for(let j=0;j<steps;j++){
    const z=side*(231+j*.917),y=10+j*.861;
    draw(0,y-.389,z,59.65,1.02,1.02,grey);
    draw(0,y+.22,z+side*.24,59,.27,.433,j%4?iron:0x733327);
    draw(0,y+.028,z-side*.485,59.75,.089,.052,steel);
  }
  for(let i=-4;i<=4;i++){
    const x=i*7.4;
    draw(x,17,side*249,.32,34,.34,steel);
    draw(x,17.46,side*240,.394,.59,25.3,steel,0,-side*.746);
    draw(x,31,side*237,.276,.31,25.12,iron,0,side*.13);
    draw(x,11,side*230,.107,2.07,.11,iron);
  }
  for(const y of [10.64,11.27,11.96])draw(0,y,side*230,59.33,.089,.1,steel);
}
