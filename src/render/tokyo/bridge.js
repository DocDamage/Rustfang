import {bridgePoint as pt} from '../../stages/tokyo/bridge.js';
const cable=t=>Math.abs(t)<285?69+55*(t/285)**2:124-(Math.abs(t)-285)*.53;
export {suspension} from '../../stages/tokyo/bridge.js';
// Bent truss stubs and torn hangers remain below a failed span.
// No fragments extend back above the live traffic lanes.
export function brokenSpan(q,o){
  const [a,b]=o.cable,metal=0x554957;
  if(o.pylon){
    const t=o.pylon;
    for(const s of [-1,1]){
      q.beam(pt(t,s*17,-4),pt(t+2,s*17,13),4.3,metal);
      q.beam(pt(t+2,s*17,13),pt(t+43,s*32,0),3.3,0x82787c);
      q.beam(pt(t+1,s*17,13),pt(t-5,s*18,17),.72,metal);
    }
    q.beam(pt(t,-20,3),pt(t,20,3),5,metal);
  }
  for(const sign of [-1,1]){
    const t=sign<0?a:b,u=14*sign;
    const h=12+Math.abs(t%19);
    q.beam(pt(t,u,1),pt(t+3,u+sign*8,-3),.8,metal);
    const toward=Math.abs(o.station)>285?Math.sign(o.station):-Math.sign(o.station);
    if(Math.abs(o.station-toward*(b-a)-Math.sign(o.station)*285)>75||
      Math.abs(o.station+toward*(b-a)-Math.sign(o.station)*285)<=75)continue;
    const edge=toward>0?b:a,end=toward>0?a:b;
    q.beam(pt(edge,u,53),pt(end,u+sign*3,h),.83,metal);
    q.beam(pt(edge,u,60),pt(end,u+sign*3,h+6),.7,metal);
    q.beam(pt(edge,u,53),pt(end,u+sign*3,h+6),.47,metal);
    q.beam(pt(edge,u,60),pt(end,u+sign*3,h),.47,metal);
    q.beam(pt(edge,u,cable(edge)),pt(end,u+sign*6,h+14),.5,metal);
  }
}
