export function tube(q,o,near){
  const {a,b,y0,y1,width,covered,lanes}=o,r=width/2,{sin,cos}=o.shapes[0];
  const pt=(t,u,h)=>[a[0]+(b[0]-a[0])*t+cos*u,y0+t*(y1-y0)+h,a[1]+(b[1]-a[1])*t-sin*u];
  function stripe(u,v,h,H,c,m=0,start=-.01,end=1.01){
    q.face([pt(start,u,h),pt(end,u,h),pt(end,v,H),pt(start,v,H)],c,m);
  }
  if(o.ruin?.down){
    stripe(-r,r,-1.31,-1.31,0x43323a);
    for(const s of [-1,1])stripe(s*(r+.4),s*(r+.4),-1.4,6.53,0x443941);
    return;
  }
  stripe(-r-.2,r+.2,.005,.005,0x333347);
  for(let j=1;j<lanes;j++){
    const u=width*(j/lanes-.5);
    stripe(u-.08,u+.08,.035,.035,0xf4e7d2,1,.05,.4);
    stripe(u-.08,u+.08,.035,.035,0xf4e7d2,1,.56,.9);
  }
  const dark=o.ruin?.stage?0x39303d:0x747181;
  if(covered)stripe(-r-.35,r+.35,6,6,0x343142);
  for(const s of [-1,1]){
    if(o.panels[s<0?0:1].cut)continue;
    const u=s*r;
    stripe(u,u,-.55,6.3,dark);
    stripe(u-.5*s,u-.36*s,.03,.03,0xffb84e,1);
    stripe(u-.025*s,u-.025*s,1,1.26,0x2abfc6,1);
    stripe(u-.06*s,u-.06*s,.24,.92,0x373748);
    if(!near)continue;
    for(let j=0;j<4;j++){
      const t=(j+.5)/4;
      q.beam(pt(t,u,.15),pt(t,u,5.74),.085,0x514954);
      stripe(u-.09*s,u-.09*s,.65,.78,0xff743b,1,t-.03,t+.03);
    }
    if(covered){
      stripe(u,u-.98*s,4.95,6,0x544c64);
      stripe(u-1.15*s,u-1.51*s,5.91,5.91,0xffcd91,1,.04,.93);
      q.beam(pt(.02,u-.85*s,5.78),pt(.98,u-.85*s,5.78),.13,0x201e30);
      q.beam(pt(.1,u-.2*s,3.1),pt(.1,u-.2*s,3.6),.11,0x9de0ff,1);
    }
  }
}
