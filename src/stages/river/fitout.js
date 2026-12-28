// Venue-specific interior and entrance finishes. Keep the center line clear.
import {steel,cream,gold,brick,wood} from '../elm-city/region/kit.js';
const ink=0x152338,glass=0x2e6077;
export function auditorium(o,b,h,accent){
 const {W,D,kind}=o;
 const ornate=kind==='classic'||kind==='theater';
 const base=ornate?0x731f33:0x263548;
 const width=Math.min(6,W*.37);
 for(const k of [-1,1]){
  // Box office set into each street facade and a recessed ticket window.
  const u=k*(W*.68);
  b.paint(u,D+.66,width,.52,.08,4.68,base);
  b.paint(u,D+.98,width*.83,.24,1.32,2,glass);
  b.paint(u,D+1.14,.12,.09,1.32,2,cream);
  b.paint(u,D+1.13,width*.9,.69,1.2,.14,accent);
  for(let i=-2;i<=2;i++)b.paint(u+i*width*.16,D+.96,.16,.15,3.98,.24,cream);
  // Upholstered wall bays, illuminated sconces and balcony cornices.
  b.paint(k*(W-.61),0,.44,D*2-1,2.3,.33,wood);
  b.paint(k*(W-.75),0,.56,D*2-1,h-2.7,.54,base);
  b.paint(k*(W-.83),0,.55,D*2-1,h-2.18,.19,accent);
  for(let v=-D+3;v<D-1;v+=4.5){
   b.paint(k*(W-.88),v,.63,.44,.1,h-1.9,ornate?wood:steel);
   b.paint(k*(W-1.25),v,.38,.72,3.2,2.55,accent);
   for(const y of [3.1,5.6])b.paint(k*(W-1.25),v,.54,.85,y,.24,ink);
  }
  const span=Math.min(12,D*.7);
  // Back bar, mirrored shelves and glassware.
  b.paint(k*(W-.85),2,.4,span,1.28,3.83,ink);
  for(let i=0;i<3;i++){
   b.paint(k*(W-1.09),2,.65,span,1.82+i*.96,.12,accent);
   for(let j=-4;j<=4;j++){
    const v=2+j*span*.096,y=1.94+i*.96;
    const c=[0x288579,0xd47b34,0xd5d7e7,0x873d46][(j+4+i)%4];
    b.paint(k*(W-1.23),v,.27,.31,y,.48,c);
    b.paint(k*(W-1.23),v,.15,.18,y+.48,.18,c);
   }
  }
  for(let i=-2;i<=2;i++){
   b.paint(k*(W-3.95),2+i*span*.18,.22,.22,.02,.81,steel);
   b.paint(k*(W-3.95),2+i*span*.18,.7,.7,.83,.18,base);
  }
  // Extend a stage surround over the back service opening.
  const edge=Math.min(19,W*.675)+.63;
  if(W>edge+2){
   const d=W-edge-1,u=(edge+d*.5)*k;
   b.paint(u,-D+.68,d,.54,0,h-.4,base);
   for(let j=0;j<6;j++){
    b.paint(k*(edge+d*(j+.5)/6),-D+1.03,d*.052,.36,1,h-2.5,j%2?wood:accent);
   }
   for(const y of [2.3,h-3.2])b.paint(u,-D+1.32,d,.4,y,.42,gold);
  }
  for(let j=0;j<2;j++)b.paint(k*(W*.24+.38*j),0,.16,D*2,.04,.015,j?accent:base);
 }
 if(ornate){
  for(let i=0;i<4;i++){
   const y=h-1-i*.71,r=4.6-i*.87;
   for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    b.paint(Math.sin(a)*r,Math.cos(a)*r,r*.39,.44,y,.48,j%2?cream:gold,a);
   }
  }
 }else{
  for(let j=-2;j<=2;j++){
   b.paint(0,D*.28*j,W*1.95,.46,h-.94,.64,ink);
   for(const k of [-1,1])b.paint(k*W*.42,D*.28*j,W*.59,.26,h-1.02,.12,accent);
  }
 }
}
export function forecourt(o,b){
 const {D,kind}=o,sun=kind==='sun',fox=kind==='fox',casino=sun||fox;
 const color=sun?0x4bd7d6:fox?gold:o.x<0?0xc3434b:0x3279ae;
 // Raised spandrel keeps the full width of the drive-through.
 const gate=casino?22:18;
 for(const k of [-1,1]){
  b.box(0,k*D,gate,.8,7.4,casino?10.6:(o.x<0?14.6:18.6),glass);
  for(let j=-4;j<=4;j++)b.paint(j*gate/10,k*(D+.52),.19,.27,7.4,casino?10.6:14.6,cream);
  b.paint(0,k*(D+.67),gate+.1,.34,7.4,.32,color);
  if(casino){
   for(let i=0;i<3;i++){
    const u=k*(15+i*8);
    b.paint(u,D+16,2.18,2.18,.06,.86,ink);
    b.paint(u,D+16,2.08,2.08,1.2,.34,color);
    for(const j of [-1,1])b.paint(u+j*.66,D+16.86,.14,.15,1.55,4.84,gold);
   }
   for(let i=0;i<6;i++)b.paint(k*(2+i*5.3),D+10,2,15,7.82,.21,i%2?cream:color);
   for(let i=0;i<5;i++){
    const u=k*(16+i*5.8);
    b.paint(u,D+24,4.1,.76,.04,.02,cream);
    b.paint(u,D+25.2,4.1,.76,.04,.02,cream);
   }
   for(let i=0;i<6;i++){
    const u=k*(16+9*i);
    b.paint(u,D+.78,7.3,1.03,20.55,1+i%3,ink);
    b.paint(u,D+1.32,7.3,.17,21.24+i%3,.25,color);
   }
   // A setback crown and flanking parapets create a stepped entry silhouette.
   for(let i=0;i<4;i++){
    b.paint(k*(4+8*i),D-2,8,8,20.5,6.4-i*1.41,sun?glass:brick);
    b.paint(k*(4+8*i),D-2,8,8.45,26.9-i*1.41,.46,color);
   }
  }else{
   for(let j=0;j<5;j++){
    const u=k*(13+j*6.3);
    b.paint(u,D+.64,5.95,.41,.15,5.74,ink);
    b.paint(u,D+.95,5.3,.23,1.26,3.94,glass);
    b.paint(u,D+1.1,.19,.19,1.26,3.94,cream);
    b.paint(u,D+1.25,5.74,.72,1.09,.24,color);
    b.paint(u,D+2.91,3.86,1.1,6.11,.18,cream);
   }
  }
 }
}
