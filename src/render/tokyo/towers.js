import {lattice} from '../../stages/tokyo/truss.js';
export function drawTower(q,o){
  const {x,z,base,levels,decks,sides,h}=o,sky=sides>4;
  const steel=sky?0xc8def8:0xff5227,light=sky?0x92dfff:0xff9b45;
  q.drum(x,z,base,base+levels.at(-1)[0],sky?9:4,3,12,0x686e91,2);
  lattice(q,o);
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
