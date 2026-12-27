import {addBlock} from '../../physics/colliders.js';

// Width profile, observation levels and antenna sections in metres above local ground.
const towers=[
  {x:39.2,z:1821.8,name:'Tokyo Tower',h:333,levels:[[0,54],[45,32],[90,18],[140,10],[160,9],[240,4],[260,3]],
    decks:[[150,20,14],[250,6,7]],sides:4},
  {x:5945.4,z:-3892,name:'Tokyo Skytree',h:634,levels:[[0,39],[80,30],[160,24],[260,19],[340,15],[450,12],[500,10]],
    decks:[[350,34,27],[450,22,14]],sides:12},
];
export function landmarks(cell){
  for(const t of towers)if(t.x>=cell.x&&t.x<cell.x+250&&t.z>=cell.z&&t.z<cell.z+250){
    cell.objects.push({...t,id:t.name,kind:'building',tower:true});
  }
  cell.objects=cell.objects.filter(o=>!o.rings||!towers.some(t=>o.h>290&&
    Math.hypot(o.rings[0][0][0]-t.x,o.rings[0][0][1]-t.z)<90));
}
export function towerShapes(set,o,group){
  const {x,z,levels,decks,h,sides}=o;
  o.group=group;o.base=set.land.level(x,z);o.roof=o.base+h;o.arch={name:o.name};
  const box=(u,v,a,b,r)=>addBlock(set,{x:x+u,z:z+v,hx:r,hz:r,y0:o.base+a,y1:o.base+b,group});
  o.shapes=[box(0,0,0,sides===4?220:levels.at(-1)[0],sides===4?4:8),box(0,0,levels.at(-1)[0],h,2)];
  if(sides===4)o.shapes.push(box(0,0,220,260,1.4));
  o.rooms=[];
  for(const [y,r,d] of decks){
    const polygon=radius=>{
      const points=Array.from({length:24},(_,i)=>[x+Math.cos(i*Math.PI/12)*radius,z+Math.sin(i*Math.PI/12)*radius]);
      return [...points,points[0]];
    };
    const floors=sides===12?(y===350?[340,345,350]:[445,450]):y===150?[145,150]:[250];
    const room={floors,id:o.id+':deck:'+y,base:o.base+floors[0],roof:o.base+y+5,
      name:o.name+' '+y+' m',host:o,group,observation:true,kind:'building',cell:o.cell,
      use:'observatory',material:'glass',style:1,h:d*.72,rings:[polygon(r),polygon(sides===4?(r<10?2.1:5.9):11.6).reverse()]};
    room.high=room.base;room.arch={name:room.name};
    o.rooms.push(room);o.cell.objects.push(room);
  }
  for(let j=1;j<levels.length;j++){
    const [a,r]=levels[j-1],[b,R]=levels[j];
    for(let i=0;i<sides;i++){
      const t=(i+.5)*Math.PI*2/sides;
      for(let k=0;k<4;k++){
        const bottom=a+(b-a)*k/4,top=a+(b-a)*(k+1)/4;
        if(decks.some(([h,,d])=>bottom<h+d*.42&&top>h-d*.3))continue;
        const u=r+(R-r)*(k+.5)/4;
        o.shapes.push(box(Math.cos(t)*u,Math.sin(t)*u,a+(b-a)*k/4,a+(b-a)*(k+1)/4,1.8));
      }
    }
  }
}
