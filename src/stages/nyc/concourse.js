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
export function enterHall(a){
  const {hall,end}=a.ride;
  const dir=end?-1:1;
  a.walk={hall,dir,d:hall.platform?58.5:end?hall.length-6:6,lane:0,v:0,index:hall.ends[end].indexOf(a.ride)};
  a.stay=false;
  driveHall(a,{throttle:0,brake:0,moveX:0},0);
}
export function driveHall(a,cmd,dt){
  const m=a.walk,{hall:h,dir}=m;
  const limit=h.platform?2.65:h.width/2-3.2;
  const rubble=(h.platform??h).broken?.has(Math.floor((m.d-(h.platform?58.5:0))/8)+':floor');
  m.v+=((13*cmd.throttle-8*cmd.brake)*(rubble?.56:1)-m.v)*Math.min(1,dt*6);
  m.d=Math.min(h.length-4,Math.max(4,m.d+m.v*dir*dt));
  m.lane=Math.max(-limit,Math.min(limit,m.lane-cmd.moveX*dir*dt*5));
  const s=Math.sin(h.yaw),c=Math.cos(h.yaw);
  a.pose=[h.x+s*m.d+c*m.lane,h.platform?-38.8:-16,h.z+c*m.d-s*m.lane,h.yaw+(dir<0?Math.PI:0)];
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
  if(h.platform)return h.name+'  •  H board  •  Jump to street';
  const lines=r.service??[...new Set(r.options.map(o=>o.line))].join(' ');
  return (m.end?'8 Av':'7 Av')+'  •  '+lines+(h.ends[m.end].length>1?'  •  Brake + H change':'')+
    (m.blocked?'  •  Platform unavailable':'  •  H board')+'  •  Jump to street';
}

// The boarding renderer has thirteen nine-metre bays centred on the feed stop.
// Use its same extent and orientation in combat instead of inventing another transfer.
export function connectPlatforms(p){
  for(const r of [...p.stations.values(),...p.commuter.values()]){
    if(r.hall||!r.options.length)continue;
    const leg=r.options[0],i=leg.arc.findIndex(v=>v>24);
    const [x,z]=r.origin,[X,Z]=leg.path[i<0?leg.path.length-1:i];
    const yaw=Math.atan2(X-leg.path[0][0],Z-leg.path[0][1]);
    r.end=0;
    r.hall={name:r.label,platform:r,width:14.4,height:8,length:117,
      x:x-58.5*Math.sin(yaw),z:z-58.5*Math.cos(yaw),yaw,ends:[[r],[r]]};
  }
}
