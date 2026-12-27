import {substance} from './materials.js';

// A cut reduces the vertical load path at its thinnest cross section.
// Sample both sides of every newly created corner, not only the hit centre.
export function ligament(cut){
  if(!cut||cut.deck||cut.flat)return cut?.ratio??1;
  let min=1;
  const samples=new Set(cut.pieces.flat().map(p=>p[1]));
  for(const v of samples)for(const y of [v-.0001,v+.0001]){
    if(Math.abs(y)>=cut.H)continue;
    let width=0;
    for(const piece of cut.pieces){
      const edges=[];
      for(let j=0;j<piece.length;j++){
        const [a,b]=piece[j],[c,d]=piece[(j+1)%piece.length];
        if((b>y)!==(d>y))edges.push(a+(c-a)*(y-b)/(d-b));
      }
      if(edges.length>1)width+=Math.abs(edges[0]-edges[1]);
    }
    min=Math.min(min,width/(2*cut.L));
  }
  return min;
}

export function loaded(wall,damage){
  const {host,level}=wall;
  if(host.falling||host.ruin?.down||level.slab.ruin.down)return;
  if(wall.cut)wall.ligament=ligament(wall.cut);
  let full=0,left=0;
  for(const w of level.walls){
    const rating=w.length*substance(w).capacity;
    full+=rating;
    if(!w.ruin.down)left+=rating*(w.ligament??1);
  }
  // Greater overburden and a damaged slab reduce the reserve.
  const overhead=(host.storeys.count-level.n)/host.storeys.count;
  const fraction=left/Math.max(.001,full)*(level.slab.cut?.ratio??1);
  level.reserve=fraction-(.35+.17*overhead);
  if(level.reserve<=0)damage(level.slab.ruin,1);
}
