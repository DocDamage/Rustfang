// Newhallville and the public coastal recreation areas, in the existing EPSG:6433 grid.
// Referencing CT ECO 2023 aerials and public park descriptions; decorative objects are game interpretations.
import { addBlock,addPrism } from '../../physics/colliders.js';
import { addFootprint } from '../world/plan.js';

export function addOuterDistricts(plan){
  const {geo,colliders}=plan,known=new Set(plan.structures.map(s=>s.id));
  for(const area of [geo.north,geo.point])for(const b of area?.buildings??[]){
    if(!known.has(b[0])){addFootprint(plan,b);known.add(b[0]);}
  }
  const wall=(x,z,hx,hz)=>addBlock(colliders,{x,z,hx,hz,y0:-100,y1:250});
  // Keep the previous coverage limits outside the two new rectangles.
  if(geo.north&&!geo.wh){
    wall(-4200,-2700,1600,.04);wall(2800,-2700,2200,.04);
    wall(-2600,-3100,.04,400);wall(600,-3100,.04,400);
  }
  if(geo.point&&!geo.wh){
    wall(-600,6700,400,.04);wall(2800,6700,600,.04);
    wall(-200,7100,.04,400);wall(2200,7100,.04,400);
  }
}
const stone=0x938c78,cap=0xb2a18a,wood=0x766253,iron=0x4e5556;
export function mapCoast(plan){
  const set=plan.colliders,land=set.land,items=[];
  const cluster=(kind,x,z,y=land.heightAt(x,z))=>{const a={kind,x,z,y,boxes:[],collision:[]};items.push(a);return a;};
  const box=(a,x,z,hx,hz,y0,y1,color,yaw=0,collision=true)=>{
    const b={x,z,hx,hz,y0,y1,yaw,color};a.boxes.push(b);
    if(collision)a.collision.push(addBlock(set,b));
  };
  const segment=(a,A,B,width,y0,y1,col,collision=true)=>{
    const dx=B[0]-A[0],dz=B[1]-A[1];
    box(a,(A[0]+B[0])/2,(A[1]+B[1])/2,width/2,Math.hypot(dx,dz)/2,y0,y1,col,Math.atan2(dx,dz),collision);
  };
  const lighthouse=cluster('lighthouse',911.16,6628.31);
  // Approximate the taper in short octagonal courses. The bore is open
  // throughout the shaft, including the side opposite a fresh breach.
  function course(low,high,r,wall=0){
    const outline=d=>Array.from({length:9},(_,i)=>[lighthouse.x+d*Math.cos((i%8)*Math.PI/4),
      lighthouse.z+d*Math.sin((i%8)*Math.PI/4)]);
    const rings=[outline(r)];
    if(wall)rings.push(outline(r-wall).reverse());
    lighthouse.collision.push(addPrism(set,rings,lighthouse.y+low,lighthouse.y+high));
  }
  course(0,.65,3.6,.22);
  for(let i=0;i<15;i++)course(.65+i*17.15/15,.65+(i+1)*17.15/15,3.5-(i+.5)*1.72/15,.22);
  course(17.8,18.3,2.215,.22);
  course(18.3,18.55,2.65);
  course(18.55,20.47,1.66);
  course(20.47,20.68,1.85);
  course(20.68,21.01,1.43);
  course(21.01,21.34,.60);
  // Retain the measured pavilion footprint, but replace the solid extrusion with a public hall.
  const pavilion=plan.structures.find(s=>s.id===1151483);
  if(pavilion){
    const a=cluster('pavilion',971.2,6677.1,Math.max(pavilion.base,land.heightAt(971.2,6677.1))+.12);
    a.yaw=-.058;a.w=28.3;a.d=47.5;
    pavilion.coastalPavilion=true;pavilion.coastOwner=a;a.collision.push(...pavilion.shapes);
    for(const s of pavilion.shapes){s.minY=a.y+5.4;s.maxY=Math.max(s.minY+.2,pavilion.roof);delete s.roofProfile;}
    const at=(u,v)=>[a.x+u*Math.cos(a.yaw)+v*Math.sin(a.yaw),a.z+v*Math.cos(a.yaw)-u*Math.sin(a.yaw)];
    const pbox=(u,v,w,d,b,h,col,hit=true)=>{
      const [x,z]=at(u,v);box(a,x,z,w/2,d/2,a.y+b,a.y+h,col,a.yaw,hit);
    };
    pbox(0,0,a.w,a.d,-.25,0,0x9c8b77);
    for(const side of [-1,1]){
      for(let v=-a.d/2+1;v<a.d/2;v+=4.1){
        pbox(side*a.w/2,v,.26,3.8,.4,5.4,0xe7dfc6,false);
        pbox(side*a.w/2,v,.42,.36,0,5.4,0xc3b49c,true);
      }
      // Solid lower skirts and a vehicular-width opening at each gable.
      pbox(side*a.w/2,0,.32,a.d,0,.65,0xd1bea2);
      for(const u of [-1,1])pbox(u*8.9,side*a.d/2,10.5,.3,0,5.4,0xd7c8ad);
      pbox(0,side*a.d/2,7.3,.28,3.65,5.4,0xd7c8ad);
    }
    pbox(0,6,18.2,18.2,0,.18,wood,false);
    pbox(0,6,1.05,1.05,0,4.5,0x9d7938,true);
    a.carousel={x:at(0,6)[0],z:at(0,6)[1],y:a.y+.18};
  }
  // Pier trace from the 2023 aerial. T-head is separate from the main access deck.
  const pier=cluster('fishing-pier',957,4415,2.65);
  const A=[1000,4391],B=[907,4446],C=[895.4,4429],D=[914.3,4460.2];
  const deck=(u,v,w,join=null)=>{
    segment(pier,u,v,w,2.28,2.65,0xa5a294);
    const dx=v[0]-u[0],dz=v[1]-u[1],l=Math.hypot(dx,dz),nx=dz/l,nz=-dx/l;
    for(const side of [-1,1]){
      const p=u.map((a,i)=>a+(i? nz:nx)*side*(w*.5-.12));
      const q=v.map((a,i)=>a+(i? nz:nx)*side*(w*.5-.12));
      const gap=join&&side*((A[0]-join[0])*nx+(A[1]-join[1])*nz)>0;
      const mid=join?((join[0]-u[0])*dx+(join[1]-u[1])*dz)/l:0;
      const pos=j=>[p[0]+dx*j/l,p[1]+dz*j/l];
      const ranges=gap?[[0,Math.max(0,mid-3.1)],[Math.min(l,mid+3.1),l]]:[[0,l]];
      for(const [lo,hi] of ranges){
        if(hi-lo<.2)continue;
        segment(pier,pos(lo),pos(hi),.12,3.57,3.69,iron);
        for(let j=lo;j<=hi;j+=2.7){const [x,z]=pos(j);box(pier,x,z,.065,.065,2.65,3.69,iron);}
      }
    }
    for(let j=6;j<l;j+=12){
      const x=u[0]+dx*j/l,z=u[1]+dz*j/l;
      for(const k of [-1,1])box(pier,x+nx*k*w*.31,z+nz*k*w*.31,.26,.26,-3,2.35,stone);
    }
  };
  deck(A,B,4.8);deck(C,D,4.1,B);
  const approach=[1009,4385.7],dx=A[0]-approach[0],dz=A[1]-approach[1];
  const ramp={x:(A[0]+approach[0])/2,z:(A[1]+approach[1])/2,hx:2.4,hz:Math.hypot(dx,dz)/2,
    y0:land.heightAt(...approach)-.08,y1:2.65,color:0xa5a294,yaw:Math.atan2(dx,dz),wedge:true};
  pier.boxes.push(ramp);pier.collision.push(addBlock(set,ramp));
  // Seawall promenade follows the traced Morris Cove shore. It does not obstruct Townsend Avenue.
  const coast=[[1402,4818],[1430,4850],[1484,4904],[1525,4958],[1571,5019],
    [1618,5086],[1651,5142],[1687,5200]];
  for(let i=1;i<coast.length;i++){
    const A=coast[i-1],B=coast[i],length=Math.hypot(B[0]-A[0],B[1]-A[1]),steps=Math.ceil(length/5);
    for(let j=0;j<steps;j++){
      const a=A.map((v,k)=>v+(B[k]-v)*j/steps),b=A.map((v,k)=>v+(B[k]-v)*(j+1)/steps);
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
      const part=cluster('seawall',x,z,Math.max(.6,land.heightAt(x+2,z)));
      segment(part,a,b,.8,-1.8,part.y+.32,stone);
      segment(part,a,b,1.04,part.y+.32,part.y+.53,cap);
    }
  }
  // The historic Black Rock fort is a public reconstructed earthwork, with a stone memorial.
  const fort=cluster('fort',757.35,4241.94);
  const outline=[[754.4,4235.6],[750.5,4244.1],[760.7,4248.3],[763.4,4241.1],[764.2,4239],[761.2,4237.9],[762.1,
    4237.2],[761,4236.6],[760.6,4236.3],[757,4236.8]];
  for(let i=0;i<outline.length;i++){
    const A=outline[i],B=outline[(i+1)%outline.length];
    if(i===1)continue;
    const y=Math.max(land.heightAt(...A),land.heightAt(...B));
    segment(fort,A,B,.75,y-.3,y+1.25,stone);
    segment(fort,A,B,.93,y+1.25,y+1.4,cap);
  }
  const memorial=cluster('memorial',960,4204);
  box(memorial,960,4204,1.1,1.1,memorial.y,memorial.y+.65,stone);
  box(memorial,960,4204,.5,.5,memorial.y+.65,memorial.y+2.1,0xb8b4a8);
  // Public coastal furnishings located clear of roads and the sand's wash zone.
  for(const [x,z] of [[933,6582],[1014,6608],[966,6551],[920,6488],[1000,6480],[1010,4390],[981,4206]]){
    const y=land.heightAt(x,z);if(y<.3)continue;
    const a=cluster('bench',x,z,y);
    for(const s of [-1,1])box(a,x+s*.85,z,.09,.26,y,y+.54,iron);
    box(a,x,z,1.13,.26,y+.51,y+.65,wood);
    box(a,x,z-.24,1.13,.055,y+.73,y+1.22,wood);
  }
  const school=plan.structures.find(s=>s.id===1215270);
  if(school){school.arch={...school.arch,name:'James Hillhouse High School',family:'school',
    tags:{...school.arch.tags,'building:levels':'2'}};}
  plan.coast=items;
}
