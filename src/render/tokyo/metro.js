// Shared running track section and platform module. Local +u is across the line.
export function metro(q,o,near,labels){
  const {a,b,y0,y1,color,station,entry}=o,{sin,cos,hz}=o.profile;
  const at=(u,h,t)=>[a[0]+(b[0]-a[0])*t+cos*u,y0+t*(y1-y0)+h,a[1]+(b[1]-a[1])*t-sin*u];
  const strip=(u,v,h,H,c,m=0)=>q.face([at(u,h,-.01),at(u,h,1.01),at(v,H,1.01),at(v,H,-.01)],c,m);
  const beam=(u,h,v,H,t,r,c,m=0)=>q.beam(at(u,h,t),at(v,H,t),r,c,m);
  const radius=o.width/2;
  strip(-radius,radius,0,0,0x383640);
  strip(-radius,radius,6,6,station?0x727688:0x383845);
  for(const side of [-1,1]){
    const u=side*radius;
    if(!o.panels[side<0?0:1].cut)strip(u,u,0,6,station?0xc6c2b4:0x5a5562);
    if(!o.panels[side<0?0:1].cut)strip(u*.989,u*.989,2.3,2.65,color,1);
    const track=side*2.15;
    strip(track-1.34,track+1.34,.02,.02,0x29222a);
    for(const j of [-1,1]){
      const v=track+j*.69;
      strip(v-.083,v+.083,.13,.13,0xbccad3);
    }
    strip(side*3.4,side*3.67,5.89,5.89,station?0xffefc9:0xede2b7,1);
    if(near)for(let d=.3;d<hz*2;d+=.83)beam(track-1.09,.065,track+1.09,.065,d/(hz*2),.08,0x78695b);
    if(!station)continue;
    strip(side*4.3,u,.32,.32,0xb9b0a0);
    strip(side*4.3,side*4.3,0,.32,0x717688);
    strip(side*4.52,side*4.87,.35,.35,0xffcd40,1);
    strip(side*5.3,side*5.66,5.93,5.93,0xddf5ff,1);
    if(!near||hz<1.4)continue;
    const column=side*6.6;
    beam(column,.32,column,5.97,.05,.39,0xbcb9ad);
    beam(column,1.45,column,1.95,.05,.42,color,1);
    beam(column,5.6,0,5.6,.05,.18,0x585967);
    // Seat shells, backrests, tiled wainscot and route signs.
    strip(u*.992,u*.992,.34,.72,0x455069);
    for(const t of [.35,.5,.65]){
      const d=Math.min(.065,.34/hz);
      q.face([at(6.8*side,.89,t-d),at(7.46*side,.89,t-d),at(7.46*side,.89,t+d),at(6.8*side,.89,t+d)],color);
      beam(7.37*side,.34,7.37*side,1.46,t,.16,0x53647d);
    }
    const sign=side*5.1;
    labels.board([at(sign,3.3,.28),at(sign+side,3.3,.28),at(sign+side,5.5,.28),at(sign,
      5.5,.28)],side+2,side<0?station[0]:o.ref);
    if(entry){
      const [x,y,z]=at(side*6.4,1.57,.77);
      q.box(x,y,z,1.1,2.45,.82,0xe84032);
      q.box(x,y+.46,z,1.13,.72,.84,0x9be2fa,1);
    }
  }
  if(o.gate){
    const {x,y,z}=o.gate;
    for(const s of [-1,1])q.box(x+2.55*s,y+2.35,z,.25,4.7,.25,0x264165);
    q.box(x,y+4.62,z,5.4,.5,.72,color,1);
    q.box(x,y+4.08,z,3.3,.52,.22,0xeae3d4);
    labels.board([[x-2.4,y+1,z+.15],[x-1.3,y+1,z+.15],[x-1.3,y+3.8,z+.15],[x-2.4,y+3.8,z+.15]],0,station[0]);
    for(const h of [.12,4.98])q.box(x,y+h,z,4.9,.08,.7,0x4feaea,1);
  }
}
