import { connectedRoute } from './circuits.js';

export const MISSIONS=[
  {kind:'survey',label:'Survey district',instruction:'Reach the marked observation point.'},
  {kind:'intercept',label:'Intercept raiders',instruction:'Wreck the hostile machines.'},
  {kind:'recover',label:'Recover cargo',instruction:'Collect the lost cargo at the marker.'},
  {kind:'secure',label:'Secure the block',instruction:'Hold the zone against hostile machines.',hold:12},
  {kind:'extract',label:'Return to dispatch',instruction:'Report back at the dispatch marker.'},
  {kind:'scan',label:'Scan the wreckage',instruction:'Remain at the marker to finish the scan.',hold:8},
];
const CONTRACTS=[
  ['Reconnaissance','survey','scan','extract'],
  ['Roadblock response','survey','intercept','extract'],
  ['Recovery detail','recover','secure','extract'],
  ['Emergency relief','survey','secure','recover','extract'],
  ['Raider pursuit','intercept','recover','extract'],
  ['Missing shipment','recover','scan','extract'],
  ['District sweep','survey','intercept','secure','extract'],
  ['Hazard inspection','scan','survey','extract'],
];
export function planContract(world,m,p) {
  const roll=world.rng.next();
  let index=Math.floor(roll*CONTRACTS.length)%CONTRACTS.length;
  if(index===p.template)index=(index+1)%CONTRACTS.length;
  const [label,...kinds]=CONTRACTS[index],tier=Math.min(5,1+Math.floor(p.completed/3));
  const route=connectedRoute(world,6,m.points,{angle:world.rng.next()*Math.PI*2,radius:0.75+tier*.12});
  const start=Math.floor(world.rng.next()*route.length)%route.length;
  p.template=index;p.label=label;p.tier=tier;p.contract++;
  p.stages=kinds.map((kind,i)=>{
    const stage=MISSIONS.find(s=>s.kind===kind);
    return {...stage,target:route[(start+i)%route.length],hold:stage.hold?stage.hold+tier-1:0};
  });
  p.deadline=m.elapsed+180+kinds.length*35+tier*12;
}
