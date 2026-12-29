import { Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import { humanParts, irisOffset } from './palettes.js';
import { complexion, dyes, iris, light, shade, skinWeight } from './pigment.js';

// RF25 drivers pack the same body parts into different places on every sheet.
// Infer each eye from its strongest Look displacements, in texture space.
export function eyeCenters(face,w,h) {
  const look=face.morphAttributes.position?.find(m=>m.name==='Look');
  if(!look)return [];
  const {position,uv}=face.attributes;
  return [-1,1].flatMap(side=>{
    let x=0,y=0,yy=0,weight=0,level=0;
    for(let i=0;i<look.count;i++){
      if(position.getX(i)*side<=0)continue;
      const v=uv.getY(i)*h, k=look.getX(i)**2;
      weight+=k;
      x+=uv.getX(i)*w*k;
      y+=v*k;
      yy+=v*v*k;
      level+=position.getY(i)*k;
    }
    if(!weight)return [];
    y/=weight;
    const r=Math.min(w*.022,Math.max(2,Math.sqrt(Math.max(0,yy/weight-y*y))*1.28));
    return [{x:x/weight,y,r,level:level/weight,side}];
  });
}

const zones=['','face','hair','top','sleeve','hands','pants','boots','trim'];
function label(bone,height,eye,front) {
  if(/^wrist/.test(bone))return 5;
  if(/^(arm|hand|elbow|clavicle)/.test(bone))return 4;
  if(/^foot/.test(bone))return 7;
  if(/^(leg|knee|shin|hips)/.test(bone))return 6;
  if(/^(puff|hair|tail|braid|flame|lock|mane)/.test(bone))return 2;
  if(/^(face|jaw|neck)/.test(bone))return height>eye+.045||height>eye-.055&&front<0?2:1;
  return /^(chest|spine)/.test(bone)?3:8;
}

// Scan-convert the triangles in atlas coordinates once per active driver.
export function regions(parts,w,h,eyes) {
  const map=new Uint8Array(w*h);
  const level=eyes[0]?.level??parts.figure.bones.find(b=>b[0]==='face')[2][1]+.09;
  for(const geo of [parts.body,parts.face]){
    const {skinIndex:b,uv,position:p}=geo.attributes;
    const ids=geo.index.array;
    for(let i=0;i<ids.length;i+=3){
      const a=ids[i],u=ids[i+1],v=ids[i+2];
      const z=label(parts.figure.bones[b.getX(a)][0],p.getY(a),level,p.getZ(a));
      const x0=uv.getX(a)*w,y0=uv.getY(a)*h,x1=uv.getX(u)*w,y1=uv.getY(u)*h;
      const x2=uv.getX(v)*w,y2=uv.getY(v)*h;
      const ax=x1-x0,ay=y1-y0,bx=x2-x0,by=y2-y0,det=ax*by-bx*ay;
      if(Math.abs(det)<.001)continue;
      const xmax=Math.min(w,Math.ceil(Math.max(x0,x1,x2))),ymax=Math.min(h,Math.ceil(Math.max(y0,y1,y2)));
      for(let y=Math.floor(Math.min(y0,y1,y2));y<ymax;y++){
        for(let x=Math.floor(Math.min(x0,x1,x2));x<xmax;x++){
          const dx=x+.5-x0,dy=y+.5-y0;
          const s=(dx*by-dy*bx)/det,t=(dy*ax-dx*ay)/det;
          if(s>=0&&t>=0&&s+t<=1)map[y*w+x]=z;
        }
      }
    }
  }
  return map;
}
function driverSheet(parts,original) {
  const {width:w,height:h}=original.image;
  const ctx=new OffscreenCanvas(w,h).getContext('2d');
  ctx.drawImage(original.image,0,0);
  const raw=ctx.getImageData(0,0,w,h).data, a=raw.slice();
  const eyes=eyeCenters(parts.face,w,h);
  const mask=regions(parts,w,h,eyes);
  const samples=[],sum=new Float64Array(9),count=new Uint32Array(9);
  for(let i=0;i<mask.length;i+=7){
    const n=mask[i];
    if(n===1)samples.push(i*4);
    sum[n]+=light(raw,i*4);
    count[n]++;
  }
  const base=complexion(raw,samples);
  const mean=sum.map((n,i)=>Math.min(204,Math.max(48,n/Math.max(1,count[i]))));
  const map=new DataTexture(new Uint8Array(a.buffer),w,h);
  Object.assign(map,{colorSpace:SRGBColorSpace,minFilter:LinearMipmapLinearFilter,magFilter:LinearFilter,
    generateMipmaps:true,anisotropy:4});
  function apply(colors) {
    const palette=dyes(colors);
    a.set(raw);
    for(let i=0;i<mask.length;i++){
      const n=mask[i],k=i*4;
      if(!n)continue;
      const key=zones[n],color=palette[key];
      if(!color&&!palette.skin)continue;
      const skin=n===7||n===8||n===5&&color?0:skinWeight(raw,k,base,n===1);
      if(skin)shade(a,k,palette.skin,base.l,skin);
      if(color)shade(a,k,color,mean[n],1-skin);
    }
    const [dx,dy,size]=irisOffset(colors.iris);
    if(size)for(const eye of eyes){
      const r=eye.r*size,cx=eye.x+eye.side*eye.r*dx*2,cy=eye.y-eye.r*dy*2;
      for(let y=Math.max(0,Math.floor(cy-r));y<Math.min(h,cy+r);y++){
        for(let x=Math.max(0,Math.floor(cx-r));x<Math.min(w,cx+r);x++){
          const k=4*(w*y+x);
          a[k]=raw[k];a[k+1]=raw[k+1];a[k+2]=raw[k+2];
          iris(a,k,palette.eyes,(x-cx)/r,(y-cy)/r);
        }
      }
    }
    map.needsUpdate=true;
    return map;
  }
  return {apply,dispose:()=>map.dispose()};
}

function kitPaint(rig) {
  const originals=new Map();
  for(const {items} of rig?.limbs??[])for(const item of items)item.traverse(node=>{
    const attr=node.geometry?.attributes.color;
    if(attr)originals.set(attr,attr.array.slice());
  });
  return hex=>{
    const dye=hex&&new Color('#'+hex).toArray();
    for(const [attr,base] of originals){
      attr.array.set(base);
      if(dye)for(let i=0;i<base.length;i+=3){
        const v=base[i]*.3+base[i+1]*.59+base[i+2]*.11;
        if(v<.025||v>.78)continue;
        for(let j=0;j<3;j++)attr.array[i+j]=dye[j]*(.32+v);
      }
      attr.needsUpdate=true;
    }
  };
}

export function driverPaint(parts,rig) {
  const material=parts?.figure?.material,original=material?.map;
  if(!original)return null;
  let sheet;
  const labels={...humanParts,trim:'Cloth / details',gear:'Handheld kit'};
  const gear=kitPaint(rig);
  if(!eyeCenters(parts.face,1,1).length)delete labels.eyes;
  return {
    labels,random:Object.keys(labels).filter(k=>k!=='hands'),
    hint:'Select Eyes for a close-up. Hair may include headwear. The link keeps your colors.',
    apply(colors){
      gear(colors.gear);
      if(!Object.keys(colors).length)material.map=original;
      else material.map=(sheet??=driverSheet(parts,original)).apply(colors);
    },
    release(){
      gear();
      material.map=original;
      sheet?.dispose();
    },
  };
}
