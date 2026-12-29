// Probe full-size robot clearance with the real collision solver.
// Test the public entrance, a route to each service counter and both suites.
export async function walk(p){
 const {createBody,moveBody}=await import('../../src/physics/body.js');
 const {ROBOT}=await import('../../src/config/robot.js');
 const failures=[];
 for(const a of p.clubs){
  if(a.club.ny)continue;
  const {x,y,z,club:o,layout:l}=a,{W,D,c,s}=o;
  const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const origin=point(0,D+3);
  const b=createBody(origin[0],y,origin[1]);
  for(const k of ['height','radius','snap','step'])b[k]=ROBOT[k];
  b.axle=0;
  const visiting=new Set(),goal=new Map();
  const [i,j]=l.bar;
  goal.set('bar',l.island?[0,8]:[i+2.8,j]);
  goal.set('stage',[l.stages[0][0],l.stageZ]);
  goal.set('lounge',[-W+4,-D+4.4]);
  goal.set('party',[W-4,-D+4.4]);
  goal.set('seating',[W-4,l.rear+4]);
  const queue=[[0,Math.round(D+3),y]];
  const seen=new Set();
  for(const [u,v,Y] of queue){
   if(Math.abs(u)>=W||v< -D||v>D+4||visiting.size===goal.size)continue;
   for(const [name,[U,V]]of goal)if(Math.hypot(U-u,V-v)<1.55)visiting.add(name);
   for(const [du,dv] of [[0,-1],[1,0],[-1,0],[0,1]]){
    const k=(u+du)*100+v+dv;
    if(seen.has(k))continue;
    const [X,Z]=point(u,v);
    Object.assign(b,{x:X,z:Z,y:Y,grounded:true,vx:(du*c+dv*s)*6,vz:(dv*c-du*s)*6,vy:-1});
    moveBody(p.colliders,b,1/6);
    const [A,B]=point(u+du,v+dv);
    if(Math.hypot(b.x-A,b.z-B)>.085||b.y>y+.85||b.y<y-.8)continue;
    seen.add(k);queue.push([u+du,v+dv,b.y]);
   }
  }
  const missed=[...goal.keys()].filter(k=>!visiting.has(k));
  if(missed.length)failures.push([o.title,missed,queue.length]);
 }
 return {clubs:p.clubs.filter(a=>!a.club.ny).length,failures,exits:p.exitSurvey.length,
   added:p.exitSurvey.filter(a=>a.added).length,
  maxOffset:Math.max(...p.exitSurvey.map(a=>a.offset)),north:p.exitSurvey.filter(a=>a.north).length};
}
