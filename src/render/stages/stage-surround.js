import { withPuddles } from '../ink/puddles.js';
// Unique ground finishes, permanent boundary walls, and non-playable skyline dressing for each authored stage.
import { Group, Mesh, MeshLambertMaterial } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBlock } from '../arena/boxes.js';
import { TILE } from '../arena/arena-atlas.js';
import { inked } from '../ink/shared.js';
import { createRng } from '../../core/rng.js';

const HUES = {
  vault: [0x38343b,0x65533e,0xc49a4a,0x242329],
  margin: [0x252637,0x49485e,0xc1a9e9,0x191b2a],
  timber: [0x4d5951,0x6d7060,0xd4b17a,0x293d37],
  gilded: [0x9c9480,0xc2b49b,0xd9b46e,0x365b6e],
};
const box = (q,x,z,w,l,h,hex,y=0) => drawBlock(q,{x,z,hx:w/2,hz:l/2,y0:y,y1:y+h,yaw:0},
  {hex,top:hex,size:8,band:false,tile:'panel'});
function flat(q,x,z,w,l,hex,y=.018) {
  q.quad([[x+w/2,y,z-l/2],[x-w/2,y,z-l/2],[x-w/2,y,z+l/2],[x+w/2,y,z+l/2]],hex);
}
function ring(q,r,w,hex,gap=0,y=.026) {
  const n=96;
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,b=(i+1-gap)*2*Math.PI/n;
    const p=(t,d)=>[Math.sin(t)*d,y,Math.cos(t)*d];
    q.quad([p(a,r),p(a,r+w),p(b,r+w),p(b,r)],hex);
  }
}
function floor(q,theme,r,colors) {
  const [ground,secondary,accent,dark]=colors;
  flat(q,0,0,2*r+90,2*r+90,ground,0);
  for(let x=-r+5;x<r;x+=10)for(let z=-r+5;z<r;z+=10) {
    const tone=(Math.round((x+z)/10)%3===0)?secondary:ground;
    flat(q,x,z,9.85,9.85,tone,.005);
  }
  if(theme==='vault'){
    for(const radius of [16,31,50,97,106]) ring(q,radius,.55,accent,radius===97?.35:0);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3, c=Math.cos(a),s=Math.sin(a);
      const p=(w,d)=>[w*c+d*s,.035,d*c-w*s];
      q.quad([p(-.6,49),p(.6,49),p(.6,104),p(-.6,104)],accent);
    }
  } else if(theme==='margin') {
    for(const radius of [19,33,94]) ring(q,radius,.5,accent,.2);
    for(const x of [-27,0,27])for(let z=-94;z<=94;z+=8) {
      const l=x===0?7.8:x<0?4.2:1.3;
      flat(q,x,z,.42,l,accent,.035);
    }
  } else {
    flat(q,0,0,19,2*r-22,dark,.019);
    flat(q,0,0,2*r-22,20,dark,.02);
    for(let z=-r+18;z<r-14;z+=10)flat(q,0,z,.4,5,accent,.035);
    for(let x=-r+18;x<r-14;x+=10)flat(q,x,0,5,.4,accent,.035);
    if(theme==='gilded') {
      ring(q,21,1.2,accent,0);ring(q,31,.55,0x6da5b2,0);
      for(const x of [-80,80]) for(const z of [-50,50]) flat(q,x,z,13,13,0xd6cbb1,.04);
    } else {
      for(const x of [-49,49]) for(let z=-r+14;z<r-14;z+=12)flat(q,x,z,.55,6,accent,.035);
    }
  }
}
function walls(q,theme,r,colors) {
  const [,base,accent,dark]=colors;
  box(q,0,r+2.5,2*r+10,5,13,base);
  box(q,0,-r-2.5,2*r+10,5,13,base);
  box(q,r+2.5,0,5,2*r,13,base);
  box(q,-r-2.5,0,5,2*r,13,base);
  for(let i=-r+8;i<r;i+=16) {
    for(const side of [-1,1]){
      box(q,i,side*(r+4),2.8,3,17,dark);
      box(q,side*(r+4),i,3,2.8,17,dark);
      box(q,i,side*(r+4),3.2,3.4,.55,accent,17);
      box(q,side*(r+4),i,3.4,3.2,.55,accent,17);
    }
  }
}
function fir(q,x,z,h,hex) {
  box(q,x,z,.9,.9,h*.85,0x624a38);
  for(let band=0;band<3;band++){
    const y=h*(.18+band*.23), width=h*(.24-band*.05), top=y+h*.52;
    const a=[x-width,y,z-width],b=[x+width,y,z-width],c=[x+width,y,z+width],d=[x-width,y,z+width],tip=[x,top,z];
    for(const [p0,p1] of [[b,a],[c,b],[d,c],[a,d]]) q.quad([p0,p1,tip,tip],hex,{shade:1-band*.07});
  }
}
function exterior(q,theme,r,colors) {
  const rng=createRng(214);
  const [,,accent,dark]=colors;
  if(theme==='timber') {
    for(let i=0;i<90;i++){
      const a=i*Math.PI*2/90, d=r+22+rng.range(0,65);
      fir(q,Math.sin(a)*d,Math.cos(a)*d,rng.range(13,31),i%2?0x315447:0x456752);
    }
    for(let i=0;i<14;i++){
      const x=-230+i*35, h=rng.range(45,105), z=215+rng.range(0,35);
      q.quad([[x-55,0,z],[x+55,0,z],[x,h,z+25],[x,h,z+25]],0x5c706d);
    }
  } else if(theme==='gilded') {
    for(let i=0;i<24;i++){
      const a=i*Math.PI*2/24,d=r+32+rng.range(0,53),x=Math.sin(a)*d,z=Math.cos(a)*d;
      const h=rng.range(29,118),w=rng.range(13,28);
      box(q,x,z,w,w,h,0x557887);box(q,x,z,w*.72,w*.72,h*.25,0x75959a,h);
      box(q,x,z,w*.32,w*.32,h*.15,accent,h*1.25);
    }
    // Distinctive tiered skyline silhouette, beyond the playable boundary (not claimed as surveyed).
    const x=26,z=225;
    for(let i=0;i<8;i++)box(q,x,z,38-i*4,38-i*4,27,0x75949e,27*i);
    box(q,x,z,2,2,54,0xc2c9be,216);
  } else {
    for(let i=0;i<24;i++){
      const a=i*Math.PI*2/24,d=r+23,x=Math.sin(a)*d,z=Math.cos(a)*d;
      const h=theme==='vault'?38:30+(i%4)*6;
      box(q,x,z,12,12,h,dark);box(q,x,z,14,14,2,accent,h);
    }
  }
}

export function createStageSurround(atlas,{theme,reach}) {
  const q=createMeshBuilder(), colors=HUES[theme];
  floor(q,theme,reach,colors);walls(q,theme,reach,colors);exterior(q,theme,reach,colors);
  const root=new Group();
  const mesh=new Mesh(q.build(),inked(withPuddles(new MeshLambertMaterial({map:atlas,vertexColors:true}))));
  mesh.receiveShadow=true;
  root.add(mesh);
  return root;
}
