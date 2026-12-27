import {bridgePoint as pt} from '../../stages/tokyo/bridge.js';
const cable=t=>Math.abs(t)<285?69+55*(t/285)**2:124-(Math.abs(t)-285)*.53;
export function suspension(q,o){
  const [a,b]=o.cable,steel=0xd1dce1;
  for(const s of [-1,1]){
    const u=s*14;
    q.beam(pt(a,u,cable(a)),pt(b,u,cable(b)),.61,steel);
    q.beam(pt(a,u,61),pt(b,u,61),.77,steel);
    q.beam(pt(a,u,53),pt(b,u,53),.83,0x8f9aa5);
    q.beam(pt(a,u,53),pt(b,u,61),.39,steel);
    q.beam(pt(a,u,61),pt(b,u,53),.39,steel);
    q.beam(pt(a,u,53),pt(a,u,61),.45,steel);
    q.beam(pt(a,u,61.9),pt(b,u,61.9),.16,0xffd095,1);
    for(const t of [a,(a+b)/2]){
      q.beam(pt(t,u,61),pt(t,u,cable(t)),.19,steel);
      q.beam(pt(t,u,cable(t)),pt(t+.44,u,cable(t)+.12),.31,0x94eaff,1);
    }
  }
  q.beam(pt(a,-14,52),pt(a,14,52),1.05,steel);
  if(!o.pylon)return;
  const t=o.pylon;
  for(const u of [-17,17]){
    q.beam(pt(t,u,-6),pt(t,u,126),4.55,steel);
    for(const j of [-1,1]){
      q.beam(pt(t+j*2.8,u,8),pt(t+j*2.8,u,123),.62,0x8ed4ff,1);
      q.beam(pt(t,u+j*1.7,125),pt(t,u+j*1.7,127),.52,0xff4232,1);
    }
    q.beam(pt(t,u,89),pt(t,u*.52,117),1.58,steel);
    q.beam(pt(t,u,22),pt(t,u*.45,44),1.65,steel);
  }
  for(const y of [2,44,120]){
    q.beam(pt(t,-20,y),pt(t,20,y),y===2?7:4.4,y===2?0x6d7280:steel);
    q.beam(pt(t,-18,y+3.5),pt(t,18,y+3.5),.58,0xefd1ae,1);
  }
}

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
