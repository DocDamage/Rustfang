// Shared local metres. The street is +Z. Keep full-height circulation for robot form.
export function clubLayout(o,box){
 const {W,D,style,red,gold}=o;
 const dark=0x191423,wood=0x4c2731,back=0x2d1d32,leather=0x87253c;
 const rear=-D+6.2,glass=style==='glass',twin=style==='twin',island=style==='island';
 const factory=style==='factory';
 const stageZ=rear+4.2;
 const stages=twin?[[-6,stageZ,6,5],[6,stageZ,6,5]]:
  [[style==='lounge'?-3:0,stageZ+(glass?1.5:0),glass?10:8,glass?8:5.4]];
 const pools=twin?[[W-3,4],[W-3,8.5],[W-3,13]]:glass?[[W-3,9]]:[];
 const bar=island?[0,5,10,3.4]:[-W+3.9,3,1.85,Math.min(14,D-2)];
 const booths=[],tables=[];
 if(glass)tables.push([-3.6,2.2],[0,2.2],[3.6,2.2],[-3.6,7.1],[3.6,7.1]);
 else if(twin)tables.push([-6,.25],[-2,.25],[2,.25],[6,.25],[-4,6],[4,6]);
 else if(factory)tables.push([-5.1,0],[5.1,0],[-5.1,6],[5.1,6]);
 else if(island&&W>14)tables.push([-8,3],[8,3],[-8,8],[8,8]);
 else if(!island)tables.push([3.8,4.7],[-2.1,6.3]);
 for(const [u,v] of tables)box(u,v,1.33,1.33,0,1.02,wood);
 box(0,0,W*2+.4,D*2+.4,8,.42,dark);
 box(0,-D,W*2,.45,-1,9,back);
 for(const side of [-1,1]){
  box(side*W,0,.48,D*2,-1,9,factory?0x704236:back);
  box(side*(W+3)/2,D,W-3,.55,-1,9,wood);
  // The two side entrances lead behind the stage into separate lounges.
  box(side*(W-1),rear,2,.36,0,8,back);
  const a=side*(W-4.1);
  booths.push([side*(W*.42),-D+1.2,0]);
  for(let j=0;j<(twin||glass?1:3);j++){
   if(side===-1&&!island)continue;
   booths.push([side*(W-1.25),rear+3.8+j*5,-side*Math.PI/2]);
  }
  if(!twin&&!glass)booths.push([side*(W*.57),D-1.15,Math.PI]);
  // Open passage to each suite, with a proscenium overhead.
  box(a,rear,4.3,.5,5.9,2.1,wood);
 }
 box(0,rear,W*2-12,.4,0,8,back);
 box(0,-D+3,.32,6,0,8,wood);
 box(0,D,6,.55,5.95,2.05,wood);
 box(0,D+1.45,10,3,5.7,.3,dark);
 for(const [x,z,w,d] of stages)box(x,z,w,d,0,.29,dark);
 if(style==='runway'||factory)box(0,stageZ+5.4,3.6,5.6,0,.29,dark);
 if(glass)for(const x of [-5.6,5.6])for(const z of [stageZ-3.6,stageZ+6.6])
  box(x,z,.66,.66,0,8,0xd7bac6);
 if(!island)box(-W+.75,3,1.1,bar[3],0,1.35,wood);
 box(...bar,0,1.24,wood);
 for(const [x,z,yaw] of booths){
  box(x,z,4.5,1.48,0,1.06,leather,yaw);
  box(x+Math.sin(yaw)*1.95,z+Math.cos(yaw)*1.95,1.64,.83,0,.76,wood,yaw);
 }
 for(const [x,z] of pools)box(x,z,2.05,3.35,0,.94,wood);
 return {tables,rear,stages,stageZ,bar,booths,pools,glass,twin,island,factory,red,gold};
}
