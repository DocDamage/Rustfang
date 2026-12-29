import {unit} from '../world/grift-kit.js';
// Projected channel centres and axes. Clearance, saddle heights and cable sag
// are gameplay profiles, not bridge inspection measurements.
const spans=[
  ['Brooklyn Bridge',-916,5848,.764,486,41,84,14,0xb6a48b],
  ['Manhattan Bridge',-475,5608,.413,448,43,102,23,0x517589],
  ['Williamsburg Bridge',958,4876,1.19,488,43,101,23,0x665d60],
  ['George Washington Bridge',2738,-10402,1.32,1067,67,184,23,0x858b91],
  ['Verrazzano',-5213,16882,1.968,1298,73,211,22,0x778b95]
];
const axis=(s,d)=>[s[1]+Math.sin(s[3])*d,s[2]+Math.cos(s[3])*d];
const deck=(s,d)=>s[5]-Math.min(1,(2*d/s[4])**2)*5-Math.max(0,Math.abs(d)-s[4]/2)*.066;
export function bridgeLevel(road,x,z,base){
  const s=spans.find(a=>road.name.includes(a[0]));
  if(!s)return base;
  const d=(x-s[1])*Math.sin(s[3])+(z-s[2])*Math.cos(s[3]);
  const lower=road.name.includes('Lower')||s[0]==='Verrazzano'&&road.layer===2||
    s[0]==='Manhattan Bridge'&&road.layer===2;
  const target=deck(s,d)-(lower?7:0);
  return Math.max(base,target);
}
export function crossings(p){
  for(const s of spans){
    const [name,,,yaw,length,h,top,w,steel]=s,bk=name==='Brooklyn Bridge';
    const L=length/2;
    for(const k of [-1,1]){
      const b=unit(p,...axis(s,k*L),name+' tower',yaw);
      for(const j of [-1,1]){
        b.box(j*w,0,bk?4.6:5,13,-5,top+5,steel);
        b.box(j*w,0,7,16,-5,12,0x838482);
        b.box(j*w,0,5.7,14,top-2,3,steel);
        if(bk){
          b.box(0,0,2,13,-5,top+4,steel);
          for(let i=0;i<9;i++){
            const a=6.5-i*.65;
            for(const t of [-1,1])b.paint(j*w/2+t*a,0,1.6+i*.6,13.1,top-22+i*2,2.1,steel);
          }
        }
      }
      if(!bk)for(let i=0;i<4;i++){
        const a=h+11+i*(top-h-15)/4,H=(top-h-15)/4;
        for(const j of [-1,1])b.pipe([j*w,a,0],[-j*w,a+H,0],.87,steel,6);
        b.box(0,0,w*2,4,a,1.1,steel);
      }
      b.box(0,0,w*2,13,top-6,6,steel);
      b.box(0,0,w*2+5,14,h-16,3,steel);
    }
    const tail=Math.min(265,L*.62),n=Math.ceil((length+2*tail)/14),step=(length+2*tail)/n;
    const sag=d=>Math.abs(d)<=L?h+5+(top-h-5)*(d/L)**2:top-(top-deck(s,L+tail))*(Math.abs(d)-L)/tail;
    for(let i=0;i<n;i++){
      const d=-L-tail+i*step,b=unit(p,...axis(s,d+step/2),name+' cables',yaw);
      for(const k of [-1,1]){
        const y=sag(d),Y=sag(d+step),a=deck(s,d);
        b.pipe([k*w,y,-step/2],[k*w,Y,step/2],bk?.37:.52,steel);
        if(y>a)b.pipe([k*w,a,-step/2],[k*w,y,-step/2],.098,steel);
        b.hit(k*w,0,1,step,(y+Y)*.5-.4,.8);
        if(bk&&Math.abs(Math.abs(d)-L)<155&&i%2===0){
          const delta=Math.sign(d)*L-d;
          b.pipe([k*w,top,delta-step/2],[k*w,a,-step/2],.095,0x655f58);
        }
      }
    }
  }
}
