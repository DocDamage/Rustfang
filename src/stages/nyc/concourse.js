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
  a.walk={hall,dir,d:end?hall.length-6:6,lane:0,v:0,index:hall.ends[end].indexOf(a.ride)};
  a.stay=false;
  driveHall(a,{throttle:0,brake:0,moveX:0},0);
}
export function driveHall(a,cmd,dt){
  const m=a.walk,{hall:h,dir}=m;
  const limit=h.width/2-3.2;
  m.v+=(13*cmd.throttle-8*cmd.brake-m.v)*Math.min(1,dt*6);
  m.d=Math.min(h.length-4,Math.max(4,m.d+m.v*dir*dt));
  m.lane=Math.max(-limit,Math.min(limit,m.lane-cmd.moveX*dir*dt*5));
  const s=Math.sin(h.yaw),c=Math.cos(h.yaw);
  a.pose=[h.x+s*m.d+c*m.lane,-16,h.z+c*m.d-s*m.lane,h.yaw+(dir<0?Math.PI:0)];
  const end=m.d<16?0:m.d>h.length-16?1:-1;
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
  const lines=[...new Set(r.options.map(o=>o.line))].join(' ');
  return (m.end?'8 Av':'7 Av')+'  •  '+lines+(h.ends[m.end].length>1?'  •  Brake + H change':'')+
    (m.blocked?'  •  Platform unavailable':'  •  H board')+'  •  Jump to street';
}
