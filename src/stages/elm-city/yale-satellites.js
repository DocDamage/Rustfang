// OSM 232595706 and 174763829 share a single CT outline as do the Temple Medical
// Center (1087760436) and garage (224144504). 269108285 is the Sargent Drive clinic.
import { addBlock,addPrism } from '../../physics/colliders.js';

const hospitals={
  1215538:['liberty','Yale New Haven Psychiatric Hospital',10.27],
  1215540:['temple','Temple Medical Center and Temple Medical Garage',2.432],
  1215525:['wharf','One Long Wharf',2.96],
  1215527:['sargent','New Haven Primary Care Consortium',2.18],
};

// Temple and its garage are elevated above driveways 363823607 and 1147799195.
// Cut out both approaches under the original upper floor, keeping the parcel outline above.
function passages(set,s,r){
  const bottom=2.228,top=9.594;
  const axis=(u,v)=>[-1257.882+.892*u+.452*v,530.347+.452*u-.892*v];
  const a=axis(-3.67,88.64),b=axis(-3.67,-.728);
  const c=axis(3.613,53.277),d=axis(45.476,46.541),e=axis(44.135,10.59);
  const f=axis(45.277,10.545);
  const garage=[...r.slice(43,55),r[1],r[2],a,b,r[43]];
  const east=[...r.slice(11,31),d,e,f,...r.slice(34,39),c,r[11]];
  s.shapes[0].minY=top;
  for(const ring of [garage,east])s.shapes.push(addPrism(set,[ring],bottom,top,s.group));
  const piers=[];
  for(const v of [15,26,36]){
    const [x,z]=axis(52.743,v);
    addBlock(set,{x,z,hx:.389,hz:.372,yaw:-.467,y0:bottom,y1:top,group:s.group});
    piers.push([x,z]);
  }
  s.yaleSatellite.drop={top,piers,walls:[[r[2],a,b,r[43]],[r[38],c,r[11]],[r[30],d,e,f,r[34]]]};
}

export function mapSatellites(plan){
  const set=plan.colliders,land=(x,z)=>set.land.heightAt(x,z);
  const list=[];
  for(const s of plan.structures){
    const spec=hospitals[s.id];
    if(!spec)continue;
    const [kind,name,low]=spec,sites=[];
    const r=s.polygons[0][0];
    s.yaleSatellite={kind,land,sites,low};
    s.arch.name=name;
    // The Hallock Avenue side of One Long Wharf is well above the arrival court.
    // Extend the foundation down to the lower grade, retaining the surveyed roof.
    for(const shape of s.shapes){
      delete shape.roofProfile;
      shape.minY=low;
      shape.maxY=s.roof;
    }
    function part(i,u,d,w,l,b,h,type){
      const [a,z0]=r[i+1],[end,z1]=r[i];
      const yaw=-Math.atan2(z1-z0,end-a),c=Math.cos(yaw),t=Math.sin(yaw);
      const x=(end+a)/2+c*u+t*d,z=(z0+z1)/2-t*u+c*d;
      const y=land(x,z);
      sites.push({type,x,z,y,yaw,h,w,l});
      addBlock(set,{x,z,hx:w*.5,hz:l*.5,y0:b??y-.27,y1:h,yaw,group:s.group});
    }
    if(kind==='liberty'){
      part(11,2.382,3.159,1.648,.191,null,13.926,'sign');
      part(5,0,.991,6.936,1.998,14.06,15.165,'entry');
    }
    if(kind==='sargent'){
      part(17,-9.41,8.047,1.95,.249,null,7.057,'sign');
      part(35,0,3.12,33.64,6.24,9.893,11.085,'walk');
      for(const u of [-10.67,10.67])for(const v of [-.52,.52])for(const d of [4.95,5.925]){
        part(35,u+v,d,.173,.173,null,9.94,'pier');
      }
    }
    if(kind==='wharf'){
      part(0,0,2.08,66.225,4.16,7.593,8.459,'walk');
      for(const u of [-31.16,-20.42,-10.234,-4.94,4.94,10.234,20.42,31.16]){
        part(0,u,3.316,.526,.524,null,7.636,'pier');
      }
    }
    if(kind==='temple')passages(set,s,r);
    list.push(s);
  }
  plan.yaleSatellites=list;
}
