import {eastEnd} from './gateway.js';
import {hallText,linkConcourses} from './concourse.js';
import {unit} from '../world/grift-kit.js';
import {nearestOpen} from '../world/plan.js';

const colors={1:0xe93233,2:0xe93233,3:0xe93233,4:0x159252,5:0x159252,6:0x159252,7:0x99369b,
  A:0x195398,C:0x195398,E:0x195398,B:0xf87126,D:0xf87126,F:0xf87126,M:0xf87126,
  N:0xffcc26,Q:0xffcc26,R:0xffcc26,W:0xffcc26,L:0x96999b,G:0x7fbe42};
function entrance(p,r,name){
  const b=unit(p,r.x,r.z,'Subway · '+name,.506),green=0x115747;
  const y=r.y;
  for(const k of [-1,1]){
    b.box(k*1.55,0,.15,4.4,y-.45,1.67,green);
    b.box(k*1.55,-2,.19,.19,y,3.3,green);
    b.ball(k*1.55,y+3.42,-2,.34,0xc5ead6);
    b.ball(k*1.55,y+3.56,-2,.33,0x28b764,.25);
  }
  for(let i=0;i<9;i++)b.paint(0,1.9-i*.47,3,.45,y+.025,.05,i%2?0x353a3e:0x495152);
  b.banner(name,y+2.35,-2,5.9,.98,0x121c24);
  const lines=[...new Set(r.options.map(s=>s.line))].slice(0,7);
  lines.forEach((s,i)=>b.ball((i-(lines.length-1)/2)*.53,y+1.41,-1.78,.24,colors[s]??0x888888));
  return b.a;
}
export function subway(p){
  const [stops,shapes,routes]=p.nyc.transit;
  const stations=new Map(),entrances=p.nyc.entries.filter(v=>v[3]==='subway_entrance');
  for(const [id,[name,x,z]] of Object.entries(stops)){
    let nearest=85,X=x,Z=z;
    for(const [u,v] of entrances){
      const d=Math.hypot(u-x,v-z);
      if(d<nearest){nearest=d;X=u;Z=v;}
    }
    const y=p.colliders.land.surfaceHeightAt(X,Z);
    stations.set(id,{name,x:X,z:Z,y,origin:[x,z],id,options:[],hosts:[],seats:[{}],metro:true});
  }
  for(const [line,seq,key] of routes)for(let j=1;j<seq.length;j++){
    const [from,i]=seq[j-1],[to,k]=seq[j],r=stations.get(from),target=stations.get(to);
    if(i>=k||r.options.some(a=>a.line===line&&a.target===target))continue;
    const path=shapes[key].slice(i,k+1),arc=[0];
    for(let h=1;h<path.length;h++)arc.push(arc[h-1]+Math.hypot(path[h][0]-path[h-1][0],path[h][1]-path[h-1][1]));
    if(arc.at(-1)>1)r.options.push({line,target,path,arc,source:r});
  }
  // Only chain legs observed consecutively on the same feed trip.
  for(const [line,seq] of routes)for(let j=2;j<seq.length;j++){
    const [from,via,to]=seq.slice(j-2,j+1).map(([id])=>stations.get(id));
    const leg=from.options.find(o=>o.line===line&&o.target===via);
    const next=via.options.findIndex(o=>o.line===line&&o.target===to);
    if(leg&&next>=0&&to!==from)leg.next??=next;
  }
  const byEntrance=new Map();
  for(const r of stations.values()){
    r.label=r.name;
    const key=r.x+','+r.z,shared=byEntrance.get(key);
    if(shared){shared.options.push(...r.options);r.hosts=shared.hosts;}
    else byEntrance.set(key,r);
  }
  p.boarding=[];
  for(const r of byEntrance.values()){
    if(!r.options.length)continue;
    r.hosts.push(entrance(p,r,r.name));
    p.boarding.push(r);
  }
  linkConcourses(stations);
  eastEnd(p,stations.get("128"));
  p.stations=stations;
  p.metroRiders=new Set();
}
export function beginTrip(p,f){
  const a=f.passenger;
  a.option=0;a.boarding=a.ride.service?8:4;a.lock=0;a.distance=0;
  p.metroRiders.add(f);
}
export function selectTrip(a,cmd,dt){
  if(a.boarding<=0)return;
  a.lock-=dt;
  if(Math.abs(cmd.moveX)>.6&&a.lock<=0){
    const n=a.ride.options.length;
    a.option=(a.option+(cmd.moveX>0?1:n-1))%n;
    a.lock=a.ride.service?.21:.38;
    if(a.ride.service)a.boarding=8;
  }
  if(cmd.throttle>.2)a.boarding=0;
}
export function metroText(a,r){
  if(!a)return r.label+'  •  H / D-pad ↑ to board'+(r.hall?'  •  Brake + H concourse':'');
  const b=a.battle;
  const status=b?.active?'  •  KOs '+b.kills+'  •  Shield '+Math.round(100*b.energy)+'%':'';
  if(a.walk)return hallText(a)+status;
  const {line,target,next}=r.options[a.option];
  const transfer=target.hall&&a.remaining<180?(a.transfer?'  •  Entering concourse':'  •  Hold brake for concourse'):'';
  const more=next===undefined?'':a.stay?'  •  H / ↑ exit next':'  •  H / ↑ stay to '+target.options[next].target.name;
  return (r.service?r.service+' '+(a.option+1)+'/'+r.options.length+'  ':'')+line+'  →  '+target.name+(a.boarding>0?
    '  •  Steer to select  •  Go in '+Math.ceil(a.boarding)+'s':'  •  '+Math.ceil(a.remaining)+' m'+(transfer||
    more))+status;
}
export function rideTrain(a,dt){
  a.boarding-=dt;
  const leg=a.ride.options[a.option];
  const {arc,path,target}=leg,length=arc.at(-1);
  const elapsed=Math.max(0,-a.boarding),speed=Math.min(a.ride.service?34:23,Math.sqrt(length*3)),ramp=speed/3;
  const duration=length/speed+ramp;
  if(elapsed>=duration)return target;
  const d=elapsed<ramp?1.5*elapsed**2:elapsed>duration-ramp?length-1.5*(duration-elapsed)**2:speed*(elapsed-ramp/2);
  a.distance=d;a.remaining=length-d;
  let i=1;
  while(i<arc.length-1&&arc[i]<=d)i++;
  const t=(d-arc[i-1])/(arc[i]-arc[i-1]||1),[x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
  if(leg.profile)leg.grade??=leg.profile(leg);
  const elevation=leg.grade?.(d);
  a.tunnel=elevation?.tunnel??true;
  a.pose=[x+dx*t,elevation?.y??-36,z+dz*t,Math.atan2(dx,dz)];
}
export function platformExit(p,r){
  return nearestOpen(p,r.x,r.z,2.35,85)??r.origin;
}
