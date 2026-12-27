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
