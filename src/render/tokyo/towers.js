export function drawTower(q,o){
  const {x,z,base,levels,decks,sides,h}=o,sky=sides>4;
  const steel=sky?0xc8def8:0xff5227,light=sky?0x92dfff:0xff9b45;
  const at=(i,y,r)=>[x+Math.cos((i+.5)*Math.PI*2/sides)*r,base+y,z+Math.sin((i+.5)*Math.PI*2/sides)*r];
  q.drum(x,z,base,base+levels.at(-1)[0],sky?9:4,3,12,0x686e91,2);
  for(let j=1;j<levels.length;j++){
    const [y,r]=levels[j-1],[Y,R]=levels[j],n=Math.ceil((Y-y)/15);
    for(let k=0;k<n;k++){
      if(decks.some(([h,,d])=>y+(Y-y)*k/n<h+d*.42&&y+(Y-y)*(k+1)/n>h-d*.3))continue;
      const pt=(i,d)=>at(i,y+(Y-y)*(k+d)/n,r+(R-r)*(k+d)/n);
      const color=sky||j<4||k%4<2?steel:0xffeee4;
      for(let i=0;i<sides;i++){
        q.beam(pt(i,0),pt(i,1),1.45,color);
        q.beam(pt(i,0),pt(i+1,0),.63,color);
        for(const d of [0,1])q.beam(pt(i,d),pt(i+1,1-d),sky?.32:.55,color);
        if(i%3===0)q.beam(pt(i,.05),pt(i,.65),1.49,light,1);
      }
    }
  }
  for(const [y,r,d] of decks){
    const room=o.rooms.find(a=>a.id===o.id+':deck:'+y);
    if(room?.ruin?.down)continue;
    const b=base+y;
    q.drum(x,z,room.base-4,room.base,r*.45,r,24,steel);
    if(!room?.storeys)q.drum(x,z,b-d*.3,b+d*.42,r,r,24,0x353862,2);
    for(const u of [room.base-.25,room.roof])q.drum(x,z,u,u+.4,r+.4,r+.4,24,light,1);
    q.drum(x,z,room.roof,room.roof+1,r,.1,24,steel);
  }
  const top=levels.at(-1)[0],step=(h-top)/14;
  for(let i=0;i<14;i++)q.drum(x,z,base+top+i*step,base+top+(i+1)*step,
    (15-i)*.21,(14-i)*.21,10,i%2?0xfff1dc:steel);
  q.box(x,base+h-.6,z,1.2,1.2,1.2,0xff2919,1);
}
