import {unit,tau} from '../world/grift-kit.js';
const line=0xfff3d5,metal=0x345b58;
// Localized level pads blend back to the city DEM outside mapped boundaries.
export function courtIndex(rows){
  const tiles=new Map(),list=[];
  for(const [x,z,w,l,yaw,kind,code] of rows){
    if(w<6||l<10)continue;
    const a={x,z,w,l,yaw,kind,code,c:Math.cos(yaw),s:Math.sin(yaw)};
    list.push(a);
    const r=(w+l)/2+6;
    for(let i=Math.floor((x-r)/100);i<=Math.floor((x+r)/100);i++)
      for(let j=Math.floor((z-r)/100);j<=Math.floor((z+r)/100);j++){
        const key=i*1000+j;
        if(!tiles.has(key))tiles.set(key,[]);
        tiles.get(key).push(a);
      }
  }
  function blend(x,z,base,pad){
    const rows=tiles.get(Math.floor(x/100)*1000+Math.floor(z/100));
    if(rows)for(const {x:a,z:b,w,l,c,s} of rows){
      const dx=x-a,dz=z-b;
      const d=Math.max(Math.abs(dx*c-dz*s)-w/2,Math.abs(dx*s+dz*c)-l/2);
      if(d<=(pad||2.5))return base(a,b);
      if(!pad&&d<8.5)return base(a,b)*(1-(d-2.5)/6)+base(x,z)*(d-2.5)/6;
    }
    return pad?undefined:base(x,z);
  }
  return {list,level:(x,z,base)=>blend(x,z,base,0),covers:(x,z)=>blend(x,z,()=>true,.3)};
}
export function courts(p){
  for(const {x,z,w,l,yaw,kind} of p.rio.courts.list){
    const basket=kind==='basketball',y=p.colliders.land.heightAt(x,z)+.17;
    const b=unit(p,x,z,basket?'Basquete':'Quadra',yaw);
    const W=w/2-.56,L=l/2-.56,r=Math.min(W*.34,L*.19,4.8);
    b.box(0,0,w,l,y-.45,.45,basket?0x318886:0x417d54);
    const mark=(u,v,a,d,color=line,t=0)=>b.paint(u,v,a,d,y+.012,.022,color,t);
    for(let j=0;j<10;j++)mark(0,-L+(j+.5)*L/5,W*2,L/5,basket?0x317d86:j%2?0x508d59:0x54975c);
    for(let j=0;j<32;j++)mark(r*Math.cos(j*tau/32),r*Math.sin(j*tau/32),.12,r*.2,line,-j*tau/32);
    mark(0,0,W*2,.12);
    for(const k of [-1,1]){
      mark(k*W,0,.12,L*2);mark(0,k*L,W*2,.12);
      const d=Math.min(L*.38,5.2),g=Math.min(W*.5,4);
      mark(0,k*(L-d),g*2,.12);
      for(const side of [-1,1])mark(side*g,k*(L-d/2),.12,d);
      if(basket){
        b.box(0,k*L,.15,.15,y,3.9,metal);
        b.box(0,k*(L-.55),1.82,.1,y+2.99,1.08,line);
        for(let j=0;j<12;j++){
          const pt=i=>[.24*Math.cos(i*tau/12),y+3.05,k*(L-.9)+.24*Math.sin(i*tau/12)];
          b.pipe(pt(j),pt(j+1),.029,0xf2602d);
        }
      }else{
        const a=Math.min(1.82,W*.39);
        b.box(0,k*L,2*a,.11,y+2.06,.11,line);
        for(const side of [-1,1])b.box(side*a,k*L,.11,.11,y,2.15,line);
        for(let u=-a;u<=a;u+=.27)b.pipe([u,y+2.06,k*L],[u,y,k*(L+.54)],.014,line,4);
        for(let j=0;j<8;j++)b.pipe([-a,y+j*.25,k*(L+.53-.064*j)],[a,y+j*.25,k*(L+.53-.064*j)],.014,line,4);
      }
      for(let j=-3;j<=3;j++)b.box(j*W/3,k*(L+.52),.075,.075,y,4.85,metal);
      for(let j=0;j<12;j++)b.paint(0,k*(L+.52),W*2,.03,y+j*.42,.027,metal);
      for(let j=0;j<3;j++)b.box(k*(W+.08),L*.46,.3,L*.52,y+j*.46,.4,j%2?0xe5b24c:0x288982);
    }
  }
}
