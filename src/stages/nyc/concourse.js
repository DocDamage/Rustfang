// Centre lines through the mapped avenue intersections. Depth is a gameplay layer.
const corridors=[
  ['Penn Station  •  33 St',[-504,850.5],[-752,714],['128'],['A28'],17.3736,5.4864],
  ['Times Square  •  41 St',[-195.75,291.75],[-443,154.25],['127','725','902','R16'],['A27'],10,4.8]
];
export function linkConcourses(stations){
  for(const [name,[x,z],[X,Z],east,west,width,height] of corridors){
    const length=Math.hypot(X-x,Z-z),yaw=Math.atan2(X-x,Z-z);
    const ends=[east,west].map(ids=>ids.map(id=>stations.get(id)));
    const hall={name,x,z,length,yaw,width,height,ends,penn:east[0]==='128'};
    ends.forEach((stops,end)=>stops.forEach(r=>{r.hall=hall;r.end=end;}));
  }
}
export function enterHall(a,hall=a.ride.hall){
  const end=hall.platform?0:a.ride.end;
  const dir=end?-1:1;
  a.walk={hall,dir,d:hall.platform?hall.spawnZ-hall.start:end?hall.length-6:6,
    lane:hall.spawnX??0,v:0,index:hall.ends[end].indexOf(a.ride)};
  a.stay=false;
  driveHall(a,{throttle:0,brake:0,moveX:0},0);
}
export function driveHall(a,cmd,dt){
  const m=a.walk,{hall:h,dir}=m;
  const limit=h.width/2-3.2;
  const rubble=h.state?.craters?.some(([x,z])=>Math.hypot(x-m.lane,z-m.d-(h.start??0))<2.5);
  m.v+=((13*cmd.throttle-8*cmd.brake)*(rubble?.56:1)-m.v)*Math.min(1,dt*6);
  const last=m.d,lane=m.lane,pad=h.mezzanine?.2:4;
  m.d=Math.min(h.length-pad,Math.max(pad,m.d+m.v*dir*dt));
  m.lane=Math.max(h.left??-limit,Math.min(h.right??limit,m.lane-cmd.moveX*dir*dt*5));
  if(h.mezzanine&&!inside(h,m.lane,m.d+h.start)){
    if(inside(h,lane,m.d+h.start))m.lane=lane;
    else{m.d=last;m.v=0;if(!inside(h,m.lane,m.d+h.start))m.lane=lane;}
  }
  const s=Math.sin(h.yaw),c=Math.cos(h.yaw);
  a.pose=[h.x+s*m.d+c*m.lane,h.floor??-16,h.z+c*m.d-s*m.lane,h.yaw+(dir<0?Math.PI:0)];
  const end=h.platform?0:m.d<16?0:m.d>h.length-16?1:-1;
  if(m.end!==undefined&&end!==m.end)m.index=0;
  m.end=end;
  m.stop=h.ends[end]?.[m.index];
}
export function cycleHall(a){
  const m=a.walk,options=m.hall.ends[m.end];
  if(!options)return;
  m.index=(m.index+1)%options.length;m.stop=options[m.index];
}
export function hallText({walk:m}){
  const {hall:h,stop:r}=m;
  if(!r)return h.name+'  •  '+Math.round(m.dir>0?h.length-m.d:m.d)+' m  •  Accelerate / reverse';
  if(h.platform)return h.name+(r.mezzanines.length?'  •  J level / mezzanine':r.decks.length>1?
    '  •  J level':'')+(r.hall!==r.deck?'  •  J passage':'')+'  •  H board  •  Jump to street';
  const lines=r.service??[...new Set(r.options.map(o=>o.line))].join(' ');
  return (m.end?'8 Av':'7 Av')+'  •  '+lines+(h.ends[m.end].length>1?'  •  Brake + H change':'')+
    (m.blocked?'  •  Platform unavailable':'  •  H board')+'  •  J platform  •  Jump to street';
}

// Feet relative to local street grade, not absolute vertical datum elevations.
const heights={Q03:-99,Q05:-49,A05:-140,'112':-150,'110':-180,F22:88,'726':-125,B06:-100,Q04:-93};
function profile(r,original,leg){
  const length=leg.arc.at(-1),base=original?.(leg),a=r.deck,b=leg.target.deck;
  function raw(d){
    const t=Math.min(1,Math.max(0,d/length));
    const v=base?.(d);
    const dist=Math.min(d,length-d),end=t<.5?a:b;
    const blend=Math.max(0,1-dist/Math.min(450,length*.5));
    const y=v?v.y+(end.floor+2.8-v.y)*blend**2*(3-2*blend):
      a.floor+2.8+(b.floor-a.floor)*t*t*(3-2*t);
    return {y,tunnel:v&&blend<.5?v.tunnel:end.covered};
  }
  // Keep the station anchors fixed. At each sample retain enough vertical
  // travel to reach the other end, even on a short steep connection.
  const n=Math.ceil(length/8),step=length/n;
  const slope=Math.max(.045,Math.abs(b.floor-a.floor)/length),limit=slope*step;
  const samples=Array.from({length:n+1},(_,i)=>raw(i*step));
  for(let i=1;i<=n;i++){
    const prev=samples[i-1].y,last=b.floor+2.8,reach=(n-i)*limit;
    samples[i].y=Math.max(prev-limit,last-reach,Math.min(samples[i].y,prev+limit,last+reach));
  }
  return d=>{
    const u=Math.max(0,Math.min(n,d/step)),i=Math.min(n-1,Math.floor(u));
    return {y:samples[i].y+(samples[i+1].y-samples[i].y)*(u-i),tunnel:samples[Math.round(u)].tunnel};
  };
}
export function connectPlatforms(p){
  for(const r of [...p.stations.values(),...p.commuter.values()]){
    const [yaw,polys,rails,access,structure,median]=p.nyc.platforms[r.id];
    const ground=p.colliders.land.surfaceHeightAt(...r.origin);
    const levels=[...new Set(polys.map(v=>v[3]??median))].sort((a,b)=>b-a);
    const leg=r.options[0];
    const rail=r.service?leg.profile(leg)(0).y-2.8:null;
    r.decks=levels.map((level,index)=>{
      const polygons=polys.filter(v=>(v[3]??median)===level);
      const points=polygons.flatMap(v=>v[2]),xs=points.map(v=>v[0]),zs=points.map(v=>v[1]);
      const left=Math.min(...xs),right=Math.max(...xs),start=Math.min(...zs),end=Math.max(...zs);
      const delta=r.id==='B08'?(index?-100:-80)*.3048:heights[r.id]!=null?heights[r.id]*.3048:
        r.id==='mnr1'?(level===-2?-40*.3048:-7.6):
        ({Subway:Math.min(-7,(level??-2)*5.5),Elevated:8+5*(level-levels.at(-1)),Viaduct:12,Embankment:5,
          'Open Cut':-6,'At Grade':1,Rail:level<0?Math.min(-8,level*5.5):rail-ground})[structure];
      const floor=ground+delta;
      const centers=polygons.map(([, ,ring])=>{
        const z=ring.map(v=>v[1]),x=ring.map(v=>v[0]);
        return [(Math.min(...x)+Math.max(...x))/2,(Math.min(...z)+Math.max(...z))/2];
      }).sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]));
      let [spawnX,spawnZ]=centers[0];
      // Keep the camera and vehicle out of mapped stair runs when entering.
      for(const shift of [0,-14,14,-28,28,-42,42]){
        const z=spawnZ+shift;
        if(z<start+12||z>end-16)continue;
        if(access.some(([, [x,a],[X,b]])=>Math.abs((x+X)/2-spawnX)<4&&
          Math.min(a,b)<z+9&&Math.max(a,b)>z-11))continue;
        spawnZ=z;break;
      }
      return {platform:r,state:index?{}:r,name:r.label+(levels.length>1?' · '+level:''),level,
        yaw,polygons,rails,access,left,right,start,end,spawnX,spawnZ,floor,covered:delta< -2&&structure!=='Open Cut',
        width:right-left+12,height:7,length:end-start,x:r.origin[0]+start*Math.sin(yaw),
        z:r.origin[1]+start*Math.cos(yaw),ends:[[r],[r]]};
    });
    r.deck=r.decks[0];
    r.mezzanines=(p.nyc.mezzanines[r.id]??[]).map(([level,ids,ring,[spawnX,spawnZ],holes])=>{
      const xs=ring.map(v=>v[0]),zs=ring.map(v=>v[1]);
      const left=Math.min(...xs),right=Math.max(...xs),start=Math.min(...zs),end=Math.max(...zs);
      return {platform:r,mezzanine:true,ids,ring,holes,state:{},level,name:r.name+' · Mezzanine '+level,
        yaw,left,right,start,end,spawnX,spawnZ,covered:true,floor:ground+level*5.5,
        width:right-left,height:4.6,length:end-start,x:r.origin[0]+start*Math.sin(yaw),
        z:r.origin[1]+start*Math.cos(yaw),ends:[[r],[r]]};
    });
    if(!r.hall){r.hall=r.deck;r.end=0;}
    for(const leg of r.options){
      if(leg.source&&leg.source!==r)continue;
      const original=leg.profile;
      leg.profile=l=>profile(r,original,l);
    }
  }
}

function inside(h,x,z){
  let parity=false;
  for(const ring of [h.ring,...h.holes])for(let j=1;j<ring.length;j++){
    const [a,b]=ring[j-1],[c,d]=ring[j];
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))parity=!parity;
  }
  return parity;
}
