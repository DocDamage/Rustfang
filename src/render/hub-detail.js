import {lathe,rod,box} from '../parts/pieces.js';

// Measurements come from the exported shell, not the collision radius. Saw teeth, rails and
// treads can project well outside the rubber. Axles point along the part's local X axis.
function profile(piece){
  if(piece.color!=='rubber'||piece.kind!=='forged'||piece.indices.length<240)return null;
  let r=0,bore=Infinity,lo=Infinity,hi=-Infinity;
  const v=piece.positions;
  for(let j=0;j<v.length;j+=3){
    const d=Math.hypot(v[j+1],v[j+2]);
    r=Math.max(r,d);
    bore=Math.min(bore,d);
    lo=Math.min(lo,v[j]);
    hi=Math.max(hi,v[j]);
  }
  if(r<.16||bore<.4*r||bore>.82*r||hi-lo<.076||Math.abs(hi+lo)>.006)return null;
  return {r,bore,h:hi};
}

export function hubDetail(part){
  if(!part.axle)return [];
  const shell=part.shape.map(profile).find(Boolean);
  if(!shell)return [];
  const {bore:b,h}=shell;
  const sign=part.side===0&&part.car.p[0]<0?-1:1;
  const result=[];
  const machine=(key,points,finish,sides,detail)=>result.push(lathe(key,
    points.map(([r,x])=>[b*r,h*x*sign]),'x',[0,0,0],{finish,sides,detail}));
  // Rolled lip, inner bead, wheel weights and valve cap. All rotate with the wheel.
  machine('steel',[[.992,.887],[1.034,.933],[1.037,.978],[1.011,1.018],[.979,1.018],
    [.966,.962],[.992,.887]],'rim',36,.16);
  machine('rubber',[[1.032,.914],[1.061,.957],[1.087,.939],[1.057,.866],[1.032,.914]],
    'rubberSeal',32,.11);
  const cap=(x,y,z)=>[sign*h*x,b*y,b*z];
  result.push(
    rod('rubber',[.009,.009,h*.25,'x',8],cap(1.056,.841,.241),{finish:'rubberSeal'}),
    rod('steel',[.007,.007,.012,'x',8],cap(1.177,.841,.241),{finish:'fastener'}),
    box('steel',[.012,.017,b*.16],cap(1.014,-1.007,0),{cut:.002,finish:'fastener'}));
  // Keep the rotor inside the dish and behind the spokes.
  machine('steel',[[.369,.102],[.884,.102],[.884,.184],[.849,.201],[.404,.201],[.369,.164],
    [.369,.102]],'disc',32,.23);
  machine('iron',[[.23,.15],[.37,.15],[.404,.206],[.362,.28],[.23,.28],[.23,.15]],'iron',24,.16);
  return result;
}
