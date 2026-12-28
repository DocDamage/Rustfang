// Named OSM spot elevations. Restore the narrow crests lost to DSM filtering.
// Intervening slopes remain estimates, with a small level summit for the observation platforms.
export const summits=[
  [24555,3558,710],[30137,3296,392],[29333,3442,220],
  [17124,8756,844],[16748,2667,1021],[17027,2397,920],[-2349,1305,1025]
];
export function restorePeaks(h){
  for(const [x,z,height] of summits){
    const i=Math.round(1480+x/25),j=Math.round(840+z/25);
    for(let a=i-14;a<=i+14;a++)for(let b=j-14;b<=j+14;b++){
      const d=Math.hypot((a-1480)*25-x,(b-840)*25-z);
      if(d>340)continue;
      const k=a+b*2961,t=Math.min(1,Math.max(0,(340-d)/150));
      const target=height-Math.max(0,d-35)*(height===710?1.55:1.15);
      h[k]=Math.max(h[k],Math.round(h[k]+(target*4-h[k])*t*t*(3-2*t)));
    }
  }
}
