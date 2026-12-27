import {addBlock,removeShape} from '../../physics/colliders.js';

// Plane-local coordinates. A fracture removes a jagged band of material.
// Collision follows the individual residual strips, including the lintel.
export function cutMember(plan,owner,x,y,z,radius,power,restore=null){
  const o=owner.object;
  if(!o||o.cut||owner.down)return;
  const deck=o.a&&!o.bore,wall=o.panel||o.interior==='wall';
  if(!deck&&!wall||!restore&&power<12&&owner.stage<1)return;
  const set=plan.colliders,s=o.shapes[0];
  const wide=wall&&s.hx>s.hz;
  const dx=wide?s.cos:s.sin,dz=wide?-s.sin:s.cos;
  const L=wide?s.hx:s.hz,H=deck?s.hx:(s.maxY-s.minY)/2,mid=(s.minY+s.maxY)/2;
  if(L<.8||H<.65)return;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const u=clamp((x-s.cx)*dx+(z-s.cz)*dz,-L,L);
  const v=clamp(deck?(x-s.cx)*dz-(z-s.cz)*dx:y-mid,-H,H);
  const cut=restore??{u,v,r:Math.min(4.6,Math.max(.45,radius*.75+power*.018)),at:plan.tokyo.time};
  const shapes=[],pieces=[],holes=[];
  const slope=deck?s.rise:0;
  function strip(a,b,c,d){
    if(b-a<.015||d-c<.015)return;
    const t=(a+b)/2,k=(c+d)/2;
    const top=deck?s.deckY+(t+L)*slope:mid+d;
    const block=addBlock(set,{x:s.cx+dx*t+(deck?dz*k:0),z:s.cz+dz*t-(deck?dx*k:0),
      hx:deck?(d-c)/2:Math.min(s.hx,s.hz),hz:(b-a)/2,yaw:Math.atan2(dx,dz),group:s.group,
      y0:deck?top-.65-Math.abs(slope)*(b-a)/2:mid+c,y1:deck?top+Math.abs(slope)*(b-a)/2:top});
    if(deck)Object.assign(block,{deckY:s.deckY+(a+L)*slope,rise:slope,slopeX:s.slopeX,slopeZ:s.slopeZ,merge:true,crossing:true});
    shapes.push(block);pieces.push([a,b,c,d]);
  }
  const start=Math.max(-L,cut.u-cut.r),end=Math.min(L,cut.u+cut.r);
  strip(-L,start,-H,H);strip(end,L,-H,H);
  for(let i=0;i<9;i++){
    const a=start+(end-start)*i/9,b=start+(end-start)*(i+1)/9;
    const wav=Math.sin(71*i+cut.u*21+cut.v*7);
    const span=Math.sqrt(Math.max(0,cut.r**2-((a+b)/2-cut.u)**2));
    const low=Math.max(-H,cut.v-span*(1+.15*wav)),high=Math.min(H,cut.v+span*(1-.12*wav));
    strip(a,b,-H,low);strip(a,b,high,H);holes.push([a,b,low,high]);
  }
  if(!shapes.length)return;
  const replace=list=>list.splice(list.indexOf(s),1,...shapes);
  removeShape(set,s);plan.ruinMap.delete(s);
  replace(o.shapes);replace(owner.shapes);
  for(const shape of shapes)plan.ruinMap.set(shape,owner);
  o.cut={...cut,pieces,holes,deck,depth:deck?.65:2*Math.min(s.hx,s.hz),
    point:(a,b,t)=>[s.cx+dx*a+dz*(deck?b:t),deck?s.deckY+(a+L)*slope+t:mid+b,s.cz+dz*a-dx*(deck?b:t)]};
  owner.breakSpec=cut;
  o.cell.revision++;
}
