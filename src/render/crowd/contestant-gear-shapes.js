import {loft,ring,rod,tube} from '../../parts/pieces.js';

const TAU=Math.PI*2;
const signedPower=(x,p)=>Math.sign(x)*Math.abs(x)**p;

// A closed, softly squared shell swept between custom sections on the tool's strike axis.
export function shell(color,rows,sides=14){
  return loft(color,rows.map(([y,x,z,w,d,p=.74])=>[y,Array.from({length:sides},(_,i)=>{
    const t=(i+.25)*TAU/sides;
    return [x+w*signedPower(Math.cos(t),p),-z-d*signedPower(Math.sin(t),p)];
  })]),[0,0,0],{turn:[-Math.PI/2,0,0]});
}

export function knob(color,x,y,z,w,h,d,sides=10){
  const rows=[[-.99,.16],[-.72,.7],[0,1],[.65,.76],[.99,.15]];
  return shell(color,rows.map(([f,r])=>[y+f*h,x,z,w*r,d*r,1]),sides);
}

export function peg(color,x,y,z,w=.011,depth=.014,axis='x'){
  return rod(color,[w*.86,w,depth,axis,8],[x,y,z]);
}

export function welt(color,points,r=.006){
  return tube(color,points,r,{sides:5});
}

export function grip(tint='rubber',shade='gasket',z=0){
  const rows=[[-.16,0,z,.021,.02],[-.139,0,z,.027,.023],[-.11,0,z,.023,.023],[-.068,0,z,.027,.024],
    [-.019,0,z,.027,.022],[.042,0,z,.027,.023],[.06,0,z,.021,.019]];
  return [shell(tint,rows,11),ring('steel',[.024,.0038,'y',12],[0,-.151,z]),
    ring(shade,[.026,.004,'y',12],[0,.043,z]),
    ...[-.124,-.104,-.082,-.064,-.043,-.022,0,.02].map(y=>ring(shade,[.024,.0022,'y',10],[0,y,z]))];
}
