// Handheld loading and quarrying machinery.
import {Vector3} from 'three';
import {amber,brass,bucket,coat,coal,edge,fastener,leather,mesh,profile,rolled,steel,tar,tooth} from './grade-forms.js';

function shaft(k,z,palette,alt){
  k.shaft(tar,-.155,z,.024);
  for(let i=0;i<21;i++){
    const b=-.152+i*.0132;
    k.shaft(i%7===0?palette:leather,b,b+.0121,alt?.0286:.0276);
  }
  k.shaft(steel,.121,.160,.0312);
  k.shaft(palette,.144,.166,.0331);
  k.shaft(tar,.165,z-.021,.0249);
}

function fist(k,alt,stamp){
  const z=alt?.345:.281;
  shaft(k,z,coat(alt),alt);
  k.shaft(steel,.131,.225,.0625,.009);
  k.shaft(tar,.195,.265,.0731,.010);
  bucket(k,stamp,z,alt,true);
  for(const a of [-1,1]){
    k.shaft(edge,.182,z-.038,.013,.044,a*.066);
    k.shaft(coat(alt),.206,z-.064,.018,.045,a*.066);
    k.shaft(steel,z-.073,z-.042,.0188,.044,a*.066);
  }
  if(alt){
    k.p(coat(alt),[[z-.092,.050],[z-.047,.116],[z+.011,.126],[z+.045,.089],
      [z-.010,.072],[z-.055,.048]],.177);
    for(const x of [-.052,0,.052])tooth(stamp,x,.058,z-.021,.021,.010,.055);
  }else{
    k.p(steel,[[z-.092,-.031],[z-.075,.079],[z+.003,.101],[z+.028,.076],
      [z-.020,.053],[z-.008,.019],[z-.082,-.036]],.119);
    for(const x of [-.045,.045])k.shaft(brass,z-.082,z+.014,.0099,.054,x);
  }
}

function ring(k,z,y,r){
  const points=Array.from({length:21},(_,i)=>[z+r*Math.cos(i*Math.PI/10),y+r*Math.sin(i*Math.PI/10)]);
  k.wire(steel,points,.0086);
  k.wire(edge,points.map(([z,y])=>[z+.0012,y+.0014]),.0042);
}

function chisel(stamp,z){
  const outline=[[-.060,-.039],[-.055,.037],[.055,.109],[.080,.111],[.176,-.056],
    [.170,-.071],[.139,-.066],[-.044,-.053]];
  const center=new Vector3(0,.005,z+.042),normal=new Vector3(),u=new Vector3(),v=new Vector3(),p=new Vector3();
  const rim=outline.map(([f,y])=>[0,y,z+f]);
  const skin=side=>outline.map(([f,y])=>{
    const taper=Math.max(.12,1-(f+.034)*2.8);
    return [side*.066*taper,y*.82+.005,z+.035+(f-.035)*.86];
  });
  function outward(points){
    const [a,b,c]=points;
    normal.crossVectors(u.fromArray(b).sub(v.fromArray(a)),p.fromArray(c).sub(v));
    p.set(0,0,0);
    for(const point of points)p.add(v.fromArray(point));
    return normal.dot(p.multiplyScalar(1/points.length).sub(center))<0?points.reverse():points;
  }
  for(const side of [-1,1]){
    const sheet=skin(side),face=[],bevel=[],sharpened=[];
    for(let i=1;i<sheet.length-1;i++)face.push(outward([sheet[0],sheet[i],sheet[i+1]]));
    for(let i=0;i<sheet.length;i++){
      const j=(i+1)%sheet.length;
      const strip=outward([rim[i],rim[j],sheet[j],sheet[i]]);
      (i===3||i===4?sharpened:bevel).push(strip);
    }
    mesh(stamp,steel,face);
    mesh(stamp,0x85796c,bevel);
    mesh(stamp,0xab9f90,sharpened);
  }
}

function breaker(k,alt,stamp){
  const z=alt?.739:.681;
  shaft(k,z,coat(alt),alt);
  for(let i=0;i<4;i++)k.shaft(i%2?steel:coat(alt),z-.154+i*.027,z-.140+i*.027,.0304);
  rolled(k,alt,z-.081,.012,.050,.021,.081);
  k.shaft(steel,z-.125,z-.084,.0368,.004);
  k.shaft(brass,z-.100,z-.086,.0381,.004);
  fastener(k,z-.104,.008,.0084,.092);
  if(alt){
    chisel(stamp,z);
    k.shaft(steel,-.172,-.138,.031);
    ring(k,-.206,-.001,.048);
    profile(k,coat(alt),.356,.010,.049,.033,.073);
  }else{
    k.p(steel,[[z-.061,.037],[z+.026,.058],[z+.092,.087],[z+.161,.110],
      [z+.204,.096],[z+.183,.079],[z+.128,.072],[z+.066,.015],[z-.049,-.027]],.105);
    k.p(edge,[[z-.040,.035],[z+.040,.059],[z+.129,.093],[z+.203,.100],
      [z+.172,.084],[z+.121,.079],[z+.064,.033],[z-.026,.011]],.107);
    const tip=z+.166;
    for(const x of [-.039,.039])tooth(stamp,x,.090,tip,.0181,.0143,.068);
    k.shaft(brass,-.166,-.144,.031);
  }
}

function verticalDrum(stamp,z,steps){
  const slices=32;
  const sample=(y,r,i)=>{
    const a=i*2*Math.PI/slices;
    return [r*Math.cos(a),y,z+r*Math.sin(a)];
  };
  for(let i=1;i<steps.length;i++){
    const [y0,r0]=steps[i-1],[y1,r1,col]=steps[i],outer=[];
    for(let j=0;j<slices;j++)outer.push([sample(y0,r0,j),sample(y1,r1,j),sample(y1,r1,j+1),sample(y0,r0,j+1)]);
    mesh(stamp,col,outer);
  }
}

function pile(k,alt,stamp){
  const z=alt?.662:.580;
  shaft(k,z,coat(alt),alt);
  if(alt){
    verticalDrum(stamp,z,[[-.172,.001],[-.172,.101,steel],[-.162,.116,edge],[-.137,.116,coal],
      [-.112,.101,steel],[-.089,.099,coat(true)],[.088,.098,coal],[.112,.113,coat(true)],
      [.138,.117,steel],[.162,.112,edge],[.169,.091,coal],[.172,.001,steel]]);
    profile(k,tar,z,0,.053,.081,.223);
    profile(k,brass,z,0,.045,.069,.230);
    profile(k,0x443b20,z,0,.028,.055,.232);
    profile(k,amber,z,0,.017,.043,.2333);
    for(const y of [-.023,0,.023])profile(k,coal,z,y,.023,.0035,.236);
    for(const y of [-.057,.058])fastener(k,z+.041,y,.0091,.228);
    k.shaft(steel,z-.194,z-.098,.042,.003);
  }else{
    k.shaft(coal,z-.106,z+.039,.0801,.016);
    k.shaft(steel,z+.036,z+.074,.0915,.016);
    k.shaft(edge,z+.071,z+.253,.0431,.016);
    for(let i=0;i<4;i++)k.shaft(i%2?coal:brass,z-.075+i*.043,z-.059+i*.043,.084,.016);
    k.shaft(tar,z+.224,z+.248,.0601,.016);
    k.shaft(edge,z+.246,z+.284,.0619,.016);
    rolled(k,alt,z-.057,.006,.043,.049,.166);
    fastener(k,z-.058,.013,.0113,.178);
    for(let i=0;i<4;i++)profile(k,i===2?brass:edge,z-.087+i*.020,.046,.0047,.0083,.172);
    k.shaft(coal,z+.282,z+.287,.052,.016);
    for(const x of [-.057,.057])k.shaft(steel,z-.082,z+.178,.0158,.013,x);
  }
}

export const gradeTools=[fist,breaker,pile];
