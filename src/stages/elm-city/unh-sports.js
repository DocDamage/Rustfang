// North Campus. Set out on the 2023 CT ortho grid, at the boundary of west and UNH survey tiles.
// Home plates, roof edges and football centre are control points. All rotations are in projected metres.
import { addBlock,removeShape } from '../../physics/colliders.js';

const quarter=Math.PI/2;
function point(s,u,v){
  return [s.x+u*Math.cos(s.yaw)+v*Math.sin(s.yaw),s.z-u*Math.sin(s.yaw)+v*Math.cos(s.yaw)];
}
export function mapUnhSports(plan){
  const set=plan.colliders,group=9112410,ground=set.land.heightAt;
  const site=(x,z,yaw=0)=>({x,z,yaw,y:ground(x,z)});
  const local=(s,u,v,turn=0)=>site(...point(s,u,v),s.yaw+turn);
  const football=site(-4400.3,1413.3,.317),baseball=site(-4344.4,1340.45,.291);
  const softball=site(-4171.1,1300,.268),tennis=site(-4113,1304.5,.059);
  const stands=[],fences=[],boards=[],goals=[],nets=[],lamps=[],shelters=[],booths=[],halls=[];
  const rect=(s,w,d,hi,lo=-.47)=>addBlock(set,{...s,hx:w*.5,hz:d*.5,y0:s.y+lo,y1:s.y+hi,group});
  const footprint=id=>plan.structures.find(s=>s.id===id);
  function barrier(field,path,h,style){
    for(let i=1;i<path.length;i++){
      const [a,b]=point(field,...path[i-1]),[x,z]=point(field,...path[i]);
      const l=Math.hypot(x-a,z-b),n=Math.ceil(l/6.3),yaw=Math.atan2(b-z,x-a);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,s=site(a+t*(x-a),b+t*(z-b),yaw);
        rect(s,l/n+.013,.119,h);
        fences.push({...s,w:l/n,h,style});
      }
    }
  }
  function bank(s,w,rows,blue=false){
    const step=.69,rise=.311;
    stands.push({...s,w,rows,step,rise,blue});
    for(let j=0;j<rows;j++){
      const p=local(s,0,-step*(j+.5));
      rect({...p,y:s.y},w,step,(j+1)*rise,-.68);
    }
    rect({...local(s,0,-step*rows),y:s.y},w,.096,rows*rise+.98);
  }
  function cabinet(s,w,d,h,title,high=0){
    rect(s,w,d,h+high,high?high:-.4);
    booths.push({...s,w,d,h,title,high});
  }
  function screen(s,w,h,title){
    const rise=w>6?2.72:2.1;
    rect(s,w,.42,rise+h,rise);
    for(const side of [-1,1])rect(local(s,side*w*.36,0),.22,.22,rise+.4);
    boards.push({...s,w,h,rise,title});
  }
  function light(s,h){
    lamps.push({...s,h});
    rect(s,.32,.32,h);
    rect(s,h>18?5:2.5,.78,h+1,h-1.1);
  }
  function dugout(field,u,v,turn,w,d,h,id){
    const s=local(field,u,v,turn);
    const existing=id&&footprint(id);
    if(existing){
      // The state polygons include the front overhang. Open the area under the eaves.
      existing.unhSport=true;
      for(const shape of existing.shapes)removeShape(set,shape);
    }
    const roof=rect(s,w,d,h,h-.21);
    if(existing)existing.shapes=[roof];
    rect(local(s,0,-d*.5+.12),w,.24,h);
    for(const t of [-1,1])rect(local(s,t*(w*.5-.11),0),.22,d,h);
    rect(local(s,0,-d*.19),w-.53,.53,.58);
    shelters.push({...s,w,d,h});
  }
  // DellaCamera. Continuous west seating with a blue centre section, three visitor banks east.
  bank(local(football,-38.6,0,quarter),78,16,true);
  for(const t of [-1,1])bank(local(football,38.76,30.6*t,-quarter),17.43,7);
  bank(local(football,38.76,0,-quarter),40.43,10);
  cabinet(local(football,-49.2,0,quarter),10.52,3.51,3.05,'DELLACAMERA',5.17);
  screen(local(football,21,-57.7),9.24,5.16,'NEW HAVEN');
  for(const t of [-1,1]){
    const post=local(football,0,56.45*t,t>0?Math.PI:0);
    rect(post,.206,.206,2.9);
    const elevated=(u,v)=>({...local(post,u,v),y:post.y});
    rect(elevated(0,.84),.18,1.74,2.94,2.78);
    rect(elevated(0,1.59),5.75,.121,3.11,2.99);
    for(const k of [-1,1])rect(elevated(k*2.82,1.59),.107,.107,12.19,3.05);
    goals.push(post);
    for(const y of [-32.14,32.14]){
      light(local(football,t*35.04,y,-t*quarter),24.16);
    }
    barrier(football,[[-36,59.34*t],[36,59.34*t],[36,43.07*t]],1.04,'rail');
    barrier(football,[[-36.5,58.4*t],[-36.5,44.3*t]],1.04,'rail');
  }
  // Vieira. Backstop, dugouts, first-base grandstand, outfield wall and right-field scoreboard.
  const press=footprint(1194668);
  if(press){
    press.unhSport=true;
    const {cx:x,cz:z}=press.shapes[0];
    booths.push({...site(x,z,1.066),w:8.8,d:4.53,h:press.roof-press.base,title:'VIEIRA FIELD',high:0});
  }
  dugout(baseball,-16.62,12.39,quarter,12.05,3.94,3.09,1194669);
  dugout(baseball,12.06,-17.33,0,12.55,3.87,3.42,1194670);
  bank(local(baseball,-14.99,51,quarter),43.9,7);
  barrier(baseball,[[-15.21,5],[-15.21,-5],[-7,-15],[5,-15]],7.38,'net');
  barrier(baseball,[[18,-15],[68,-14],[76,-16],[101,-13],[103,12],[101,55],[98,68],[93,79],[87,85],
    [75,90],[44,97],[-2,105],[-12,101]],2.48,'wall');
  barrier(baseball,[[-13,19],[-13.23,72],[-14.7,78]],1.27,'rail');
  screen(local(baseball,86.24,85.17,-2.45),9.47,3.68,'CHARGERS');
  // New Haven Softball Field. Foul territory left open behind the dugouts for access to tennis.
  dugout(softball,9.13,12.15,-quarter,11.91,3.61,2.91);
  dugout(softball,-12.5,-9.61,0,12.46,3.62,2.94);
  cabinet(local(softball,6.49,-6.52,-.785),8.62,3.81,5.1,'SOFTBALL');
  barrier(softball,[[-6,-7.2],[3,-7.2],[7.6,-2.6],[7.6,5.9]],6.72,'net');
  barrier(softball,[[-19,-8],[-55,-8],[-58,1],[-60,14],[-59,25],[-54,37],[-46,47],
    [-36,54],[-27,58],[-17,60],[-2,59],[10,55],[10,24]],1.86,'wall');
  bank(local(softball,-26.7,-8.9),16.4,6);
  bank(local(softball,11.17,43.13,-quarter),16.38,6);
  screen(local(softball,-59.8,13.3,quarter),5.65,2.83,'NEW HAVEN');
  for(const v of [-22.47,22.47]){
    for(const u of [-14.91,0,14.91]){
      const s=local(tennis,u,v);
      nets.push(s);rect(s,12.78,.109,1.02);
      for(const t of [-1,1])light(local(tennis,u-7.42,v+t*7.1,quarter),9.1);
    }
    barrier(tennis,[[-3,v-18.5],[-22.95,v-18.5],[-22.95,v+18.5],[22.95,v+18.5],
      [22.95,v-18.5],[3,v-18.5]],3.01,'court');
  }
  // Preserve the surveyed irregular gym / training centre footprints, including their stepped entries.
  for(const id of [1194467,1215509]){
    const s=footprint(id);
    if(s){s.unhSport=!s.unhRooms;halls.push(s);}
  }
  function clear(x,z){
    if(x< -4475||x> -4068||z<1250||z>1503)return false;
    const inside=(s,u,v,w,d)=>{
      const a=x-s.x,b=z-s.z,c=Math.cos(s.yaw),t=Math.sin(s.yaw);
      return Math.abs(c*a-t*b-u)<w&&Math.abs(t*a+c*b-v)<d;
    };
    return inside(football,0,0,53,61)||inside(baseball,42,42,63,65)||
      inside(softball,-23,22,42,38)||inside(tennis,0,0,25,44);
  }
  plan.unhSports={x:-4277,z:1362,football,baseball,softball,tennis,clear,
    stands,fences,boards,goals,nets,lamps,shelters,booths,halls};
}
