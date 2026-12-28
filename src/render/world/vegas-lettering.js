// Lettering belongs to the wall, so panel clipping cuts through each stroke of a sign.
const red=0xd61922,white=0xfffaf0;
const strokes={
  P:[[0,0,.26,1],[0,.8,.86,1],[.72,.47,1,.93],[0,.42,.87,.61]],
  I:[[.1,0,.9,1]],
  B:[[0,0,.26,1],[0,.81,.84,1],[.7,.53,.96,.94],[.7,.07,1,.47],[0,0,.88,.19],[0,.42,.86,.59]],
  L:[[0,0,.29,1],[0,0,1,.19]],
};
// The high white fascia on the west elevation faces Las Vegas Boulevard.
export function pinball(panel,west,y,Y){
  const doors=y+3.85;
  panel(0,1,y,Y,0,0x665d58);
  panel(0,1,doors-.34,Y,.12,white);
  panel(0,1,doors-.58,doors-.34,.16,0x372f32);
  if(!west)return;
  panel(.375,.625,y,doors-.6,.1,0x1b2630);
  for(let i=0;i<=4;i++)panel(.375+i/16,.379+i/16,y,doors-.58,.17,0xd1bc9e);
  for(const v of [.16,.745]){
    panel(v,v+.095,y+.6,y+2.67,.14,0x273442);
    for(let i=1;i<4;i++)panel(v+i*.023,v+i*.023+.003,y+.6,y+2.67,.18,0x9d998e);
  }
  let start=.028;
  for(const letter of 'PINBALL'){
    const w=letter==='I'?.056:.135;
    function bar(a,b,c,d){
      const H=Y-doors-.68;
      panel(start+a*w,start+Math.min(1,c)*w,doors+b*H,doors+d*H,.2,red);
    }
    for(const a of strokes[letter]??[])bar(...a);
    if(letter==='N'||letter==='A')for(let i=0;i<36;i++){
      const t=i/36,h=(i+1)/36;
      if(letter==='A'){
        bar(.324*t,t,.282+.325*t,h);
        bar(.718-.324*t,t,1-.324*t,h);
      }else{
        bar(.705*(1-h),t,.29+.705*(1-t),h);
      }
    }
    if(letter==='N'){bar(0,0,.248,1);bar(.752,0,1,1);}
    if(letter==='A')bar(.148,.265,.852,.42);
    start+=w+.012;
  }
}
