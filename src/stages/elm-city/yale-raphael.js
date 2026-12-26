// Origin at Orchard and Chapel. Positive v heads down Orchard toward George Street.
// YNHH Saint Raphael walking map (Nov 2024), CT 2023 MaxSurfaceHeight and New Haven cards
// 20518, 20520–22. The CT outline treats the entire main block as one extrusion.
import { addBlock,addPrism } from '../../physics/colliders.js';
const yaw=-.289,c=Math.cos(yaw),t=Math.sin(yaw),X=-2230.88,Z=-228.81;
const world=(u,v)=>[X+c*u+t*v,Z-t*u+c*v];
const local=(x,z)=>[c*(x-X)-t*(z-Z),t*(x-X)+c*(z-Z)];
const types=new Map([[1215787,'main'],[1192008,'selina'],[1208618,'orchard'],[1208629,'garage']]);

function fitCampus(plan,s,site){
  const {colliders:set}=plan,ring=s.polygons[0][0];
  const raised=(path,y0,y1,style,floors)=>{
    const rings=[[...path,path[0]]];
    site.parts.push({rings,y0,y1,style,floors});
    addPrism(set,rings,y0,y1,s.group);
  };
  const wing=(a,b,d,e,...params)=>raised([world(a,b),world(d,b),world(d,e),world(a,e)],...params);
  const course=(i,j)=>ring.slice(i,j+1);
  s.shapes[0].maxY=23.65;
  delete s.shapes[0].roofProfile;
  // Retain the CT perimeter, including stepped returns at both sides of the Chapel entrance.
  raised(course(115,136),23.65,34.5,'brick',3);
  raised([...course(148,157),ring[0],world(-163,34.8),world(-204,34.8)],23.65,34.6,'brick',3);
  raised([...course(94,113),world(-204,34.3),world(-161,34),world(-161,48.2)],23.65,38.2,'brick',4);
  raised([world(-33,9),...course(13,16)],23.65,27.6,'stone',1);
  // Verdi inpatient floors, the ambulatory wing and the roof plant above them.
  wing(-116,32,-50,74,23.65,36.3,'verdi',3);
  wing(-127,64,-104,125,23.65,36.1,'verdi',3);
  wing(-104,74,-53,122,23.65,29.4,'verdi',2);
  wing(-94,47,-68,68,36.3,41.3,'plant',1);
  wing(-86,52,-72,64,41.3,46.8,'plant',1);
  wing(-240,38,-194,47,38.2,40.3,'plant',1);
  raised([...course(50,59),world(-137.1,124.6)],23.65,31.7,'garage',3);
  wing(-100,124.8,-88,135,31.7,36.7,'verdi',1);
  // OSM way 1162256821, adjusted to leave the existing McGivney shell in place.
  // Above the podium the new 8-storey Adams towers are estimated from YNHH's 2025 drone view.
  wing(-253.5,56,-211,132,12.5,27.8,'lobby',3);
  wing(-211,56,-164,112.7,23.65,27.8,'lobby',1);
  wing(-211,112.7,-189,132,12.5,27.8,'lobby',3);
  wing(-253.5,56,-219,121,27.8,51.4,'glass',5);
  wing(-203,56,-164,112.7,27.8,51.4,'glass',5);
  wing(-219,56,-203,66,27.8,51.4,'glass',5);
  wing(-219,104,-203,112.7,27.8,51.4,'glass',5);
  wing(-214,112.7,-202,132,27.8,56,'lift',1);
  wing(-164,66,-133,69.5,24.1,28.5,'glass',1);
  // The CT roof overhangs the ambulance turnaround and George St garage portals.
  // Recess only the ground storey at those drives (OSM 1144287176/8 and 1236513830/1).
  const mouth=[world(-33.9,89.83),world(-33.9,94.77),world(-26.05,94.77)];
  const ramp=[world(-101.22,162.81),world(-101.22,156),world(-117.87,156),world(-117.87,162.88)];
  const ground=[...course(0,32),...mouth,...course(38,58),...ramp,...course(59,ring.length-1)];
  site.parts[0].rings=s.shapes[0].rings=[ground];
  raised([...mouth.slice(0,2),mouth[2],...course(33,37).reverse()],18.92,23.65,'brick',1);
  raised(ramp,18.54,23.65,'garage',2);
  s.roof=56;
}
export function mapRaphael(plan){
  const {colliders:set}=plan;
  const pose=(u,v,turn=0,y)=>{
    const [x,z]=world(u,v);
    return {x,z,y:y??set.land.heightAt(x,z),yaw:yaw+turn};
  };
  const clear=(x,z)=>{
    const [u,v]=local(x,z);
    return (u>-257&&u<-5&&v>6&&v<172)||(u>8&&u<80&&v>30&&v<165);
  };
  const sites=[];
  for(const s of plan.structures){
    const kind=types.get(s.id);
    if(!kind)continue;
    const site=s.raphael={kind,parts:[],pose,local};
    sites.push(s);
    s.arch.name={main:'Yale New Haven Hospital Saint Raphael Campus',selina:'Selina Lewis Building',
      orchard:'Orchard Street Garage',garage:'Orchard Street Garage'}[kind];
    if(kind!=='main'){
      site.parts.push({rings:s.polygons[0],y0:s.base,y1:s.roof,style:kind,floors:kind==='garage'?6:4});
      continue;
    }
    site.parts.push({rings:s.polygons[0],y0:s.base,y1:23.65,style:'main',floors:2});
    fitCampus(plan,s,site);
    const fix=(u,v,w,d,lo,hi)=>{
      const p=pose(u,v);
      addBlock(set,{...p,hx:w/2,hz:d/2,y0:p.y+lo,y1:p.y+hi,group:s.group});
    };
    fix(-147.6,29.5,12,4.5,3.9,5);
    fix(-150.5,11.26,6,1,-.22,2.1);
    fix(-153.36,10.3,.24,.24,-.2,5);
    fix(-152.75,20.6,.17,.17,-.2,12.7);
    fix(-151.72,18.1,.53,.53,-.22,5);
    fix(-24.28,91.5,3.5,12,4,4.8);
    fix(-27.5,108.4,2.54,7.1,-.3,2.96);
    for(const v of [86,96.9])fix(-23.06,v,.38,.38,-.3,4);
    for(const u of [-153.1,-142.1])fix(u,29.65,.41,.41,-.3,4);
    fix(-236,136,33,8,4.8,5.5);
    for(const u of [-251,-221])fix(u,139,.38,.38,-.3,4.9);
  }
  if(sites.length)plan.raphael={sites,clear};
}
