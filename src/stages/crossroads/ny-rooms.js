// [stage centre x,z,width,depth], [counter centre x,z,length], banquette centres.
// Keep the right-hand stair flight and both landings clear on every storey.
export const H=8.25;
const floor=(name,stages,bars,seats,rooms=[],extra={})=>({
 name,stages,bars,seats,rooms,stageZ:stages[0]?.[1]??-2,...extra
});
const plans={
 lights:()=>[floor('Yonkers Avenue',[[0,-1,4.6,12]],[[-8.6,0,14],[8.6,0,14]],
  [[-6,9],[6,9],[-7,-10],[7,-10]],[],{skyline:true})],
 diamond:()=>[floor('Diamond Club',[[0,-2,6.2,6.2]],[[-9.5,1,10]],
  [[-7.5,9],[8,9],[9,2]],['Amethyst','Ice'],{facets:true})],
 star:()=>[floor('Woodside',[[1,-2.5,7,5],[1,1.5,3,3]],[[-10.5,2,10]],
  [[-8,10],[8,10],[9,3],[9,-4]],['Kitchen','Bottle service'],{kitchen:true})],
 palace:()=>[floor('The Grand Revue',[[0,-9,14,6],[0,-1,4.5,10]],[[-11.5,6.5,11],[11.5,6.5,11]],
  [[-7,6],[7,6],[-7,-.6],[7,-.6],[-11,-9],[11,-9]],[],{theatre:true})],
 blue:()=>[floor('Times Square',[[0,-4,7,8]],[[-8,3,11]],[[4.5,5],[-6,-10]],[],{dj:true}),
  floor('Sky Suites',[],[[-8,2,9]],[[4,4],[3,-2],[-6,10]],['Sapphire','Azure'],{sports:true})],
 rick:()=>[floor('Cabaret',[[-4,-5,6.5,6],[4,-5,5,5]],[[-9.5,4,10]],[[4,3],[4,10]],[],{velvet:true}),
  floor('Steakhouse',[[0,-9,8,4]],[[-9.5,3,13]],[[4,9],[4,2],[4,-4],[-4,9],[-4,2],[-4,-4]],[],{dinner:true}),
  floor('Crystal Room',[[0,-1,5.5,6]],[[-9.5,1,10]],[[5,6],[-7,10]],['Pearl','Onyx'],{crystal:true}),
  floor('Rooftop Patio',[],[[-9.5,0,11]],[[4,6],[4,-2],[-6,-10],[4,-10],[-6,10]],[],{patio:true})]
};
export function nyLayout(o,box){
 const {W,D,style}=o,floors=plans[style](),multi=floors.length>1;
 const wall=0x231d30,seat=0x56213e,trim=0x493647,deck=0x312337;
 for(const [i,f]of floors.entries()){
  const y=i*H,height=f.patio?1.25:H;
  const block=(u,v,w,d,b,h,col=wall)=>box(u,v,w,d,y+b,h,col);
  const goals=f.goals=[];
  for(const k of [-1,1]){
   block(k*W,0,.38,2*D,0,height);
   if(!i)block(k*(W+3.2)/2,D,W-3.2,.4,0,H);
  }
  block(0,-D,W*2,.4,0,height);
  if(i)block(0,D,W*2,.4,0,height);
  else{
   block(0,D,6.4,.4,5.7,H-5.7);
   block(0,D+1.5,11,3.5,5.65,.28);
  }
  const stairs=i<floors.length-1;
  f.cut=!!i;f.stairs=stairs;
  if(i){
   block(-2.2,0,2*W-4.4,2*D,-.25,.25,deck);
   for(const k of [-1,1])block(W-2.2,k*(D+8.58)/2,4.4,D-8.58,-.25,.25,deck);
   goals.push(['landing',W-2.2,-11]);
  }
  if(stairs){
   for(let n=0;n<22;n++)block(W-2.2,8.19-n*.78,4.4,.78,n*.375,.375,trim);
  }else if(!f.patio)block(0,0,2*W,2*D,H-.25,.25);
  if(multi)block(W-4.4,0,.16,17.16,0,stairs?H:1.25);
  for(const [x,z,w,d]of f.stages){
   block(x,z,w,d,0,.5,trim);
   goals.push(['stage '+x+','+z,x,z]);
  }
  for(const [x,z,d]of f.bars){
   block(x,z,1.3,d,0,1.27,trim);
   goals.push(['bar '+x,x-Math.sign(x)*2.3,z]);
  }
  for(const [x,z]of f.seats){
   block(x,z-1,3.6,1,0,.78,seat);
   block(x,z-1.39,3.6,.25,.78,.98,seat);
   block(x,z+.62,1.4,1.2,0,1.05,trim);
  }
  if(f.seats.length)goals.push(['tables',f.seats[0][0],f.seats[0][1]+2.6]);
  if(f.kitchen)block(-1.2,-D+3.5,1.1,4.8,0,.84,trim);
  if(f.dj){
   block(1,-D+4,7,1.4,0,1.36);
   goals.push(['decks',1,-D+2]);
  }
  if(f.rooms.length){
   const rear=f.rear=-D+7;
   block(0,-D+3.5,.23,7,0,H);
   for(const k of [-1,1]){
    const edge=multi&&k>0?W-4.4:W;
    block(k*1.45,rear,2.9,.24,0,H);
    if(edge>7)block(k*(edge+7)/2,rear,edge-7,.24,0,H);
    block(k*4.95,rear,4.1,.24,5.4,H-5.4);
    if(multi&&k>0){
     // Face the banquette into the suite, leaving the stair landing clear.
     block(1.1,-D+3.4,1.4,5,0,.78,trim);
     block(3.1,-D+3.4,1.5,1.5,0,1.08,trim);
    }else{
     block(k*(W-2),-D+3.4,1.4,5,0,f.kitchen&&k<0?1.22:.78,trim);
     if(!f.kitchen||k>0)block(k*(W-4),-D+3.4,1.5,1.5,0,1.08,trim);
    }
    goals.push([f.rooms[k<0?0:1],k*5,-D+3.6]);
   }
  }
  if(f.patio)for(let n=-10;n<=10;n+=4)block(n,-D+1,3.8,1.3,0,.76,trim);
 }
 return {floors};
}
