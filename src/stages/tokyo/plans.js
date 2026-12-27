import {sections} from './section.js';
import {inPolygon,nearestEdge} from '../../physics/prisms.js';

// Work in a local frame parallel to the longest frontage. The point of
// greatest clearance anchors the circulation aisle, even in L-shaped lots.
export function layout(o){
  const ring=o.rings[0];
  let length=0,yaw=0;
  for(let i=1;i<ring.length;i++){
    const dx=ring[i][0]-ring[i-1][0],dz=ring[i][1]-ring[i-1][1],l=Math.hypot(dx,dz);
    if(l>length){length=l;yaw=Math.atan2(dx,dz);}
  }
  const {cx,cz}=o.shapes[0],cos=Math.cos(yaw),sin=Math.sin(yaw);
  const across=ring.map(([x,z])=>(x-cx)*cos-(z-cz)*sin);
  const along=ring.map(([x,z])=>(x-cx)*sin+(z-cz)*cos);
  const W=Math.min(...across),D=Math.min(...along),X=Math.max(...across),Z=Math.max(...along);
  const at=(u,v)=>({x:cx+u*cos+v*sin,z:cz-u*sin+v*cos,u,v});
  function clearance({x,z}){
    return inPolygon(o.rings,x,z)?nearestEdge(o.rings,x,z)?.distance??0:0;
  }
  let lift=at((W+X)/2,(D+Z)/2),best=clearance(lift);
  const step=Math.max(.52,(X-W)/15,(Z-D)/15);
  for(let u=W+1;u<X-1;u+=step)for(let v=D+1;v<Z-1;v+=step){
    const p=at(u,v),d=clearance(p);
    if(d>best+.025){best=d;lift=p;}
  }
  // Very narrow or concave polygons can miss every sample. Every nonempty
  // trapezoid has an interior point, even when the bounding centre is outside.
  if(best<.66){
    for(const face of sections(o.rings)){
      const [x,z]=face.reduce(([x,z],[a,b])=>[x+a/4,z+b/4],[0,0]);
      const d=clearance({x,z});
      if(d>best){
        best=d;lift=at((x-cx)*cos-(z-cz)*sin,(x-cx)*sin+(z-cz)*cos);
      }
    }
  }
  const sites=[],partitions=[];
  const h=o.roof-(o.room?.y??o.high+.055);
  if(best<.025||h<.86)return;
  if(best<.205){
    // Surveyed posts have an outer jacket and a steel interior, no rooms.
    sites.push({...lift,i:0,j:0,yaw,compact:true,half:best*.43,reinforced:true});
    return {lift,sites,partitions,yaw,compact:true,core:true,clearance:best};
  }
  if(best<.66||h<1.7){
    // Shallow recesses and equipment closets use fitted shelving. Never
    // create human-sized rooms in a column or enlarge its surveyed outline.
    const half=Math.min(.47,(best-.14)*.77);
    const step=Math.max(1.15,(Z-D)/20);
    for(let j=Math.ceil((D-lift.v)/step);j<=Math.floor((Z-lift.v)/step);j++){
      const p=at(lift.u,lift.v+j*step);
      if(clearance(p)<half*1.25+.13)continue;
      sites.push({...p,i:0,j,yaw,compact:true,half});
    }
    if(!sites.length)sites.push({...lift,i:0,j:0,yaw,compact:true,half});
    return {lift,sites,partitions,yaw,compact:true,clearance:best};
  }
  // A narrow unit can be visible and breakable even without enough room
  // to transfer a vehicle. Fit free-standing storage along its long axis.
  if(best<1.33||o.roof-(o.room?.y??o.high+.055)<2.04){
    if(best<.66)return;
    for(let j=Math.ceil((D-lift.v)/1.56);j<=Math.floor((Z-lift.v)/1.56);j++){
      const p=at(lift.u,lift.v+1.56*j);
      if(clearance(p)>=.66)sites.push({...p,i:0,j,yaw,compact:true,recessed:!!(j%2)});
    }
    if(!sites.length)return;
    return {lift,sites,partitions,yaw,compact:true,clearance:best};
  }
  const pitch=Math.max(3.35,(X-W)/11,(Z-D)/12);
  for(let i=Math.ceil((W-lift.u)/pitch);i<=(X-lift.u)/pitch;i++){
    for(let j=Math.ceil((D-lift.v)/pitch);j<=(Z-lift.v)/pitch;j++){
      if(!i&&!j)continue;
      const u=lift.u+i*pitch,v=lift.v+j*pitch,p=at(u,v);
      if(clearance(p)<1.54)continue;
      sites.push({...p,i,j,yaw:yaw+(j<0?Math.PI:0)});
      if(i&&j%2===0&&o.use!=='industrial'&&o.use!=='observatory'){
        // A short partition leaves an opening to the aisle on each side.
        const mid=at(u,v+pitch*.5);
        if(clearance(mid)>1.65)partitions.push({...mid,yaw:yaw+Math.PI/2});
      }
    }
  }
  if(sites.length>5&&sites.some(p=>p.i!==0)){
    for(let k=sites.length-1;k>=0;k--)if(!sites[k].i)sites.splice(k,1);
  }
  // Narrow lots can fit built-in storage against the perimeter even
  // when there is no space for a free-standing desk or double bed.
  if(!sites.length){
    for(let j=0;j<12;j++){
      const a=yaw+j*Math.PI/6;
      for(let d=2.75;d>=1.66;d-=.12){
        const x=lift.x+Math.sin(a)*d,z=lift.z+Math.cos(a)*d;
        if(clearance({x,z})<.64||sites.some(p=>Math.hypot(p.x-x,p.z-z)<1.45))continue;
        sites.push({x,z,i:0,j,yaw:a,compact:true});break;
      }
    }
  }
  if(!sites.length&&best>=1.33){
    // A recessed wall cabinet above vehicle height has a free landing below.
    const edge=nearestEdge(o.rings,lift.x,lift.z);
    sites.push({x:edge.x-edge.nx*.22,z:edge.z-edge.nz*.22,i:0,j:0,
      yaw:Math.atan2(edge.nx,edge.nz),compact:true,recessed:true});
  }
  return {lift,sites,partitions,yaw};
}
const patterns={
  home:['kitchen','table','sofa','media','bed','wardrobe','bath','bookcase'],
  office:['desk','desk','bookcase','plant','meeting','desk','copier','sofa'],
  retail:['rack','counter','rack','rack','plant','counter'],
  school:['student','student','bookcase','student','board','desk'],
  medical:['medical','nurse','medical','curtain','wardrobe','bath'],
  faith:['altar','bench','bench','plant','bench'],
  industrial:['crate','rack','workbench','crate'],
  station:['bench','ticket','bench','rack','counter'],
  hotel:['bed','wardrobe','bath','desk','bed','sofa'],
  restaurant:['booth','table','booth','kitchen','counter','table'],
  market:['chiller','produce','rack','chiller','counter','rack'],
  fashion:['apparel','apparel','counter','wardrobe','apparel'],
  salon:['mirror','mirror','sofa','counter'],
  gym:['treadmill','treadmill','bench','wardrobe'],
  chemists:['medicine','medicine','counter','medicine','rack'],
  library:['bookcase','bookcase','student','bookcase','counter'],
  observatory:['scope','bench','ticket','scope','plant']
};
export function fitting(o,n,site,k){
  if(site.reinforced)return 'reinforcement';
  if(site.half)return 'locker';
  if(site.compact)return site.recessed?'cabinet':'console';
  if(o.okadaya){
    const range=[['rack','counter','wardrobe'],['rack','counter','sofa'],['counter','rack','rack'],
      ['rack','plant','rack'],['counter','rack','rack'],['rack','counter','booth'],
      ['yarn','yarn','rack','thread'],['thread','rack','thread','counter'],['sewing','thread','sewing','rack'],
      ['fabric','fabric','counter'],['fabric','thread','fabric'],['sewing','meeting','workbench','student']][n];
    return range[k%range.length];
  }
  if(o.observation){
    const floor=o.floors[n];
    if(floor===345||floor===145)return ['booth','counter','table','table','rack'][k%5];
    if(floor===150)return ['scope','rack','ticket','bench','altar'][k%5];
  }
  // OSM level zero is the street floor. Adjacent tenants divide a floor
  // by site proximity. Never duplicate a street-level tenant upstairs.
  let distance=Infinity,role;
  const index=n-o.storeys.basement+(o.room?1:0);
  for(const [x,z,level,kind] of o.survey?.tenants??[]){
    if(level!==index)continue;
    const d=(site.x-x*.1)**2+(site.z-z*.1)**2;
    if(d<distance){distance=d;role=kind;}
  }
  if(role){
    const set=patterns[role];
    return set[k%set.length];
  }
  if(o.use==='hotel'&&n===0)return ['counter','sofa','plant','sofa'][k%4];
  if(o.use==='home'&&n===0&&o.storeys.count>1&&!o.style)return ['kitchen','table','sofa','media'][k%4];
  const set=patterns[o.use]??patterns.office;
  return set[(k+(o.use==='home'?n*4:n))%set.length];
}
