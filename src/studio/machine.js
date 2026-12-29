import { Color } from 'three';

const groups=[
  ['eyes','Eyes / optics',/eye|optic|visor/i],
  ['glass','Glass',/windshield|window|glass|windscreen/i],
  ['lights','Lights',/lamp|light|beacon|siren/i],
  ['wheels','Wheels',/wheel|tyre|tire|tread|hub|brake/i],
  ['head','Head',/head|helmet|skull|jaw|mouth|neck|tooth|face|horn/i],
  ['arms','Arms',/arm|fist|elbow|palm|claw|hand|finger|knuckle|shoulder/i],
  ['legs','Legs',/leg|heel|ankle|calf|thigh|foot|toe|shin|knee/i],
  ['motor','Powertrain',/motor|engine|cylinder|blower|intake|exhaust|pipe|jet|radiator|nitro/i],
  ['trim','Trim',/grill|plate|badge|mirror|bumper|fin|spoiler|trim|stripe/i],
  ['body','Bodywork',/.*/],
];
const region=name=>groups.find(([, ,pattern])=>pattern.test(name))[0];
const title=name=>name.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,a=>a.toUpperCase());

export function machinePaint(view) {
  const {parts,road,group}=view;
  const categories=parts.map(p=>region(p.name));
  const labels={body:'Bodywork'};
  for(const [key,text] of groups)if(categories.includes(key))labels[key]=text;
  const random=Object.keys(labels).filter(k=>k!=='glass'&&k!=='lights');
  for(const [i,p] of parts.entries())labels['p'+i]=title(p.name)+' · '+(i+1);
  labels.kit='Mounted kit';
  // Snapshot after the showroom has applied the current prize paint. Work from pristine
  // attributes every time, including the lamp geometry that shares the moving bones.
  const buffers=new Map();
  let lastKit,active={};
  function colorize(geo,glow,colors) {
    if(!geo?.attributes.color)return;
    const {color,skinIndex}=geo.attributes;
    const a=color.array;
    if(!buffers.has(color)){
      if(!Object.keys(colors).length)return;
      buffers.set(color,a.slice());
    }
    const original=buffers.get(color);
    a.set(original);
    for(let i=0;i<color.count;i++){
      const id=skinIndex.getX(i), zone=categories[id]??'kit';
      const pigment=colors[id]??colors[glow&&zone!=='eyes'&&zone!=='kit'?'lights':zone];
      if(!pigment)continue;
      const k=i*3;
      const l=a[k]*.30+a[k+1]*.59+a[k+2]*.11;
      const gain=glow?1:Math.min(1.18,.16+1.58*Math.sqrt(l));
      const shine=glow?0:Math.max(0,l-.58);
      for(let j=0;j<3;j++)a[k+j]=Math.min(1,pigment[j]*gain+shine*(1-pigment[j]));
    }
    color.needsUpdate=true;
  }
  function refresh(){
    lastKit=road.kit.geometry;
    const keep=new Set([road.source,group.children[1].geometry,...road.kit.group.children.map(m=>m.geometry)]);
    for(const attr of buffers.keys())if(![...keep].some(g=>g.attributes.color===attr))buffers.delete(attr);
    for(const mesh of road.kit.group.children)colorize(mesh.geometry,mesh.material.isMeshBasicMaterial,active);
  }
  return {
    labels,random,
    hint:'Choose a group or scroll for individual parts. Individual colors take priority. Copy the URL to keep them.',
    apply(colors) {
      active={};
      for(const [k,v] of Object.entries(colors)){
        const name=/^p\d+$/.test(k)?k.slice(1):k;
        active[name]=new Color('#'+v).toArray();
      }
      colorize(road.source,false,active);
      colorize(group.children[1].geometry,true,active);
      refresh();
    },
    tick(){if(lastKit!==road.kit.geometry)refresh();},
    release(){
      for(const [attr,original] of buffers){
        attr.array.set(original);
        attr.needsUpdate=true;
      }
      buffers.clear();
    },
  };
}
