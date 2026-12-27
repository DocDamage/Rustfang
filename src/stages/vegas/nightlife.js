// A room is anchored to a surveyed footprint edge, in metres along the source ring.
// The +Z axis in room space faces the street. Positions and furniture share this frame.
import { addBlock } from '../../physics/colliders.js';
import { inPolygon } from '../../physics/prisms.js';
import { clubLayout } from '../crossroads/club-layout.js';
import { facets, carve, rebuild } from './walls.js';
import { fixture, solid } from './decks.js';
import { openGround } from '../world/plan.js';
import { nightShop } from './night-shops.js';

const rose=0xff2050,blue=0x41dfff,gold=0xffbe54,iris=0xb565ff,mint=0x40f9ba;
const schedule=[
 // OSM building, edge, offset, half-width, half-depth, sign, layout, neon, accent
 [464697833,5,20,17,18,'Velvet Ace','twin',rose,gold],
 [464697833,5,55,14,16,'Last Call','diner',mint,rose],
 [464695966,6,10,8.8,8,'Lucky 13','ink',iris,rose],
 [464697835,0,15,13.8,15,'Pink Cadillac','runway',0xff438b,blue],
 [464697835,2,15,13.2,14,'The Vault','cards',gold,rose],
 [464695965,6,9.4,8.5,9,'Backspin','records',blue,iris],
 [464697838,0,17,15.5,16,'Rouge','cabaret',rose,0xffcd83],
 [464697838,0,50,14,15,'The Blue Hour','glass',blue,iris],
 [464695967,9,16,14.4,15,'Afterglow','lounge',iris,0xff5699],
 [464697840,0,11,9.6,13,'Side Pocket','pool',mint,gold],
 [464700841,2,18,16,14.8,'Electric Rose','island',rose,mint],
 [464700841,2,48,12,13,'Hot Streak','cards',0xff602e,gold],
 [464700851,7,29,17,15,'Boiler Room','factory',gold,blue],
 [276437559,3,58,17,11.3,'Spearmint Rhino','cabaret',mint,0xf3cb74],
 [276437559,6,31,16,12.4,'Rhino Lounge','lounge',gold,mint],
 [464700838,0,84,21,19,'Sapphire','glass',0x3397ff,0xde68ff],
 [464700838,0,37,19,18,'Sapphire Nights','twin',blue,rose],
 [1371341180,0,18,15,14,'Showgirl Supplies','costume',0xff54ab,gold],
 [326493305,4,32,12,12,'Erotic Heritage Museum','gallery',gold,0xff4768],
];
const shops=new Set(['diner','ink','cards','records','pool','costume','gallery']);
function roomOf(site,entry){
  const [id,edge,offset,W,D,title,style,red,gold]=entry;
  const {rings,y,index}=site,[u,v]=rings[0][edge],[U,V]=rings[0][edge+1];
  const length=Math.hypot(U-u,V-v),t=offset/length;
  const X=u+(U-u)*t,Z=v+(V-v)*t;
  let c=(u-U)/length,s=(V-v)/length;
  if(inPolygon(rings,X+s*.1,Z+c*.1)){s=-s;c=-c;}
  const x=X-s*D,z=Z-c*D,angle=Math.atan2(s,c);
  const at=(a,b)=>[x+c*a+s*b,z-s*a+c*b];
  const local=(a,b)=>[(a-X)*c-(b-Z)*s,(X-a)*s+(Z-b)*c];
  const club={title,style,red,gold,W,D};
  const camera={x:X,z:Z,c,t:-s,signum:-1,y,L:-W,R:W,D:D*2,H:8,door:0,clear:5.5,
    local,occupies:()=>!site.host?.ruin?.down};
  const room={id,edge,t,length,index,x,y,z,angle,at,club,camera,shop:shops.has(style),boxes:[]};
  const box=(a,b,w,d,base,height,color,yaw=0)=>{
    // The mapped shell supplies the front wall and the entrance lintel.
    if(b===D&&d===.55)return;
    room.boxes.push({a,b,w,d,base,height,color,yaw});
  };
  if(room.shop){
    room.layout={stageZ:-D+4};
    nightShop(room,{box});
  }else room.layout=clubLayout(club,box);
  return room;
}
export function openNightDoors(plan,s,site){
  site.host=s;
  s.night=site;
  s.arch.name=site.rooms.map(r=>r.club.title).join(' / ');
  s.base=Math.min(s.base,site.y-.55);
  s.eave=s.roof=Math.max(s.roof,site.y+8.65);
  s.walls=facets(s);
  for(const {edge,t,length} of site.rooms)
    carve(s.walls[edge],t-3/length,t+3/length,s.base,site.y+5.8);
  // Remove the original solid prism before the spatial hash admits any players.
  rebuild(plan.colliders,{object:s,shapes:s.shapes},new Map());
  for(const {at,boxes,angle,y} of site.rooms)for(const {a,b,w,d,base,height,yaw} of boxes){
    const [x,z]=at(a,b);
    const shape=addBlock(plan.colliders,{x,z,hx:w/2,hz:d/2,y0:y+base,y1:y+base+height,
      yaw:angle+yaw,group:s.group});
    shape.interior=true;s.shapes.push(shape);
  }
}
export function nightlife(plan){
  const land=plan.colliders.land,sites=new Map(),rooms=[];
  const ids=new Set(schedule.map(r=>r[0]));
  plan.vegas.buildings.forEach(([id,,,,,,rings],index)=>{
    if(!ids.has(id))return;
    const xs=rings[0].map(p=>p[0]),zs=rings[0].map(p=>p[1]);
    const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;
    sites.set(id,{index,rings,rooms:[],y:land.heightAt(x,z)+.035});
  });
  for(const spec of schedule){
    const site=sites.get(spec[0]),r=roomOf(site,spec);
    rooms.push(r);site.rooms.push(r);
  }
  plan.night={sites,rooms};
  plan.indoorRooms=plan.colliders.indoorRooms=rooms.map(r=>r.camera);
  // Blend the DEM into the level floors, retaining the original crater depth.
  const raw=land.heightAt;
  land.heightAt=(x,z)=>{
    const h=raw(x,z);
    if(x< -700||x>120||z< -2550||z> -1600)return h;
    let delta=0,best=8;
    for(const {x:X,z:Z,club:{W,D},camera,y} of rooms){
      if(Math.abs(X-x)>44||Math.abs(Z-z)>44)continue;
      const [u,v]=camera.local(x,z),gap=Math.max(Math.abs(u)-W,Math.abs(v-D)-D,0);
      if(gap<best){best=gap;delta=y-land.terrain(x,z);}
    }
    return h+delta*Math.min(1,(8-best)/6);
  };
}

// Keep street props individually breakable and out of driveways and through lanes.
export function nightStreet(p){
  const land=p.colliders.land;
  const build=(kind,x,z,angle)=>{
    const a=fixture(p,kind,x,z);
    a.angle=angle;a.y=land.heightAt(x,z);
    return a;
  };
  for(const [x,z,angle] of [[-393,-2180,-.467],[-259,-2445,-.467],[-591,-1818,-.61]]){
    const legs=[-12,12].map(d=>[x+Math.cos(angle)*d,z-Math.sin(angle)*d]);
    if(!legs.every(([u,v])=>openGround(p,u,v,.75)))continue;
    const a=build('nightArch',x,z,angle);
    solid(p,a,x,z,25,1.3,a.y+8.3,a.y+11.8,angle);
    for(const [u,v] of legs)solid(p,a,u,v,1.15,1.15,a.y-1,a.y+12.5,angle);
  }
  // Curbside valet stations have their own damage owners, independent of the host.
  for(const r of p.night.rooms){
    if(r.shop)continue;
    const [x,z]=r.at(-7.6,r.club.D+3.6);
    if(!openGround(p,x,z,2)||onRoad(p,x,z,2))continue;
    const a=build('nightValet',x,z,r.angle);
    a.color=r.club.red;
    solid(p,a,x,z,3.4,1.6,a.y-.25,a.y+1.18,r.angle);
    solid(p,a,x,z,4.2,2.55,a.y+3,a.y+4.15,r.angle);
    for(const k of [-1,1]){
      const [u,v]=r.at(-7.6+k*1.52,r.club.D+3.6);
      solid(p,a,u,v,.16,.16,a.y+1.18,a.y+3,r.angle);
    }
  }
  for(const r of p.roads){
    if(r.name!=='Highland Drive'&&r.name!=='Sammy Davis Junior Drive'||r.layer)continue;
    let remain=8;
    for(let i=1;i<r.path.length;i++){
      const [X,Z]=r.path[i-1],dx=r.path[i][0]-X,dz=r.path[i][1]-Z,len=Math.hypot(dx,dz);
      if(!len)continue;
      for(;remain<len;remain+=25){
        const x=X+dx*remain/len,z=Z+dz*remain/len;
        if(z> -1680||z< -2510)continue;
        for(const k of [-1,1]){
          const offset=k*(r.width/2+1.45),u=x+dz/len*offset,v=z-dx/len*offset;
          if(p.night.rooms.some(({camera})=>{
            const [w,d]=camera.local(u,v);
            return Math.abs(w)<5&&d<1&&d> -38;
          }))continue;
          if(!openGround(p,u,v,1))continue;
          if(onRoad(p,u,v,.85,r.name))continue;
          const a=build('nightPalm',u,v,Math.atan2(dx,dz));
          a.side=k;
          solid(p,a,u,v,.68,.68,a.y-.2,a.y+7.8);
        }
      }
      remain-=len;
    }
  }
}

function onRoad(p,u,v,pad,except){
  return p.vegas.streets.get(u,v).some(road=>{
    if(road.walk||road.layer||(except&&road.name===except))return false;
    return road.path.some(([a,b],j)=>{
      if(!j)return false;
      const [m,n]=road.path[j-1],s=a-m,t=b-n;
      const h=Math.max(0,Math.min(1,((u-m)*s+(v-n)*t)/(s*s+t*t||1)));
      return Math.hypot(u-m-h*s,v-n-h*t)<road.width/2+pad;
    });
  });
}
