// Criscuolo Park, also known as Chapel Park. 2023 CT ortho 5-4, crop (400,50), 0.5 m per pixel.
// Translate on the original projected grid. All boards, bases and light poles share this frame.
import { addBlock } from '../../physics/colliders.js';

const id=43437056;
const point=([u,v])=>[800+u*.5,525+v*.5];
const lawn=[[97,102],[146,98],[291,88],[429,72],[449,248],[475,485],[469,538],[440,559],
  [364,567],[178,454],[157,432]].map(point);
const walks=[
  [[99,149],[138,148],[148,151],[158,163],[165,173],[165,187],[170,224],[189,235],
    [190,254],[184,280],[196,308],[179,346],[179,368],[189,403],[202,423],[225,448],
    [255,452],[305,503],[365,549],[432,552],[468,539]],
  [[427,251],[440,248],[448,239]],[[437,412],[445,438],[465,441]],
].map(path=>path.map(point));
export function courtPoint({x,z,yaw},u,v){
  return [x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];
}
export function mapChapelPark(plan){
  const bounds=plan.geo.osm.features.find(w=>w.type==='way'&&w.id===id)?.geometry;
  if(!bounds)return;
  const {colliders}=plan,{heightAt}=colliders.land;
  const site=([x,z],yaw=0)=>({x,z,y:heightAt(x,z),yaw});
  // Trace the top of the riprap along the Mill River and the dogleg at the point.
  // The narrow walk uses the native terrain. Only the coping and its guard obstruct movement.
  const bank=[[101,107],[165,446],[168,463],[182,474],[351,575]].map(point);
  const shore=[],riverPath=[];
  for(let i=1;i<bank.length;i++){
    const [x,z]=bank[i-1],dx=bank[i][0]-x,dz=bank[i][1]-z;
    const n=Math.ceil(Math.hypot(dx,dz)/3.4),yaw=Math.atan2(dx,dz);
    let a;
    for(let j=0;j<=n;j++){
      const b=site([x+dx*j/n,z+dz*j/n],yaw);
      b.apron=Array.from({length:8},(_,k)=>heightAt(...courtPoint(b,-.19-k*.86,0)));
      riverPath.push(courtPoint(b,1.66,0));
      if(a){
        const y=(a.y+b.y)/2,length=Math.hypot(dx,dz)/n;
        const mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2,y,yaw};
        addBlock(colliders,{...mid,hx:.23,hz:length/2+.013,y0:-.8,y1:y+1.2,group:id});
        shore.push({...mid,a,b,length,last:j===n});
      }
      a=b;
    }
  }
  const court={x:1002.03,z:715.8,yaw:.099},plate={x:993.5,z:590.5,yaw:.108};
  const block=(s,hx,hz,top,base=-.26)=>{
    addBlock(colliders,{...s,hx,hz,y0:s.y+base,y1:s.y+top,group:id});
    return s;
  };
  const local=(s,u,v)=>site(courtPoint(s,u,v),s.yaw);
  const hoops=[];
  for(const u of [-9.12,9.12])for(const side of [-1,1]){
    const support=local(court,u,side*13.95);
    if(side===1)support.yaw+=Math.PI;
    hoops.push(block(support,.101,.101,3.53));
    const board=local(support,0,1.91);
    block({...board,y:support.y},.91,.058,3.99,2.9);
    const rim=local(support,0,2.3);
    block({...rim,y:support.y},.225,.23,3.07,3);
  }
  const backstop=[[327,116],[392,109],[405,119],[412,193]].map(point);
  const fence=[];
  for(let i=1;i<backstop.length;i++){
    const a=backstop[i-1],b=backstop[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const s=site([a[0]+dx/2,a[1]+dz/2],Math.atan2(-dz,dx));
    fence.push({...block(s,length/2,.08,5.68),length});
  }
  const lights=[[282,111],[407,153],[221,209],[343,310],[362,384]].map((p,i)=>{
    const s=site(point(p));
    const target=i===4?court:{x:978,z:607};
    s.yaw=Math.atan2(target.x-s.x,target.z-s.z);
    const h=i===4?10.3:15.75;
    return {...block(s,.145,.145,h),h};
  });
  const bleachers=[[360,108,.107],[412,170,.098-Math.PI/2]].map(([u,v,yaw])=>
    block(site(point([u,v]),yaw),3.15,1.22,1.1));
  const monument=block(site(point([162,173])),.93,.93,3.46);
  const tablets=Array.from({length:8},(_,j)=>{
    const a=(j-3.5)*Math.PI/7.3;
    const s=site([monument.x+4.82*Math.cos(a),monument.z+4.82*Math.sin(a)],Math.PI/2-a);
    return block(s,.485,.17,1.85);
  });
  const sign=block(site(point([312,94]),.103),1.47,.11,1.92);
  const playground=[];
  // Timber climbing yard on the James Street side with a broad gap to the basketball courts.
  for(const [u,v,h] of [[438,442,1.22],[450,441,1.61],[446,455,.85],[165,276,1.28],[169,296,1.62]]){
    const p=site(point([u,v]),.1);
    playground.push({...block(p,1.06,1.06,h),h});
  }
  const swings=[[164,336],[443,430]].map(p=>site(point(p),.1));
  for(const s of swings)for(const u of [-3.05,3.05])block(local(s,u,0),.1,1.05,2.76);
  plan.chapelPark={x:946,z:681,bounds,lawn,walks,court,plate,hoops,lights,fence,bleachers,monument,
    tablets,playground,swings,sign,shore,riverPath};
}
