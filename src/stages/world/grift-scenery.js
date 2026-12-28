import {unit,tau,ink,milk,gold,cyan,leaf,wood,red,pink,blue,candy,sky} from './grift-kit.js';

function station(p,route){
  const {x,z,angle,trackHeight:h}=route.segments.reduce((a,b)=>a.trackHeight<b.trackHeight?a:b);
  const b=unit(p,x,z,'boarding platform',angle);
  for(const s of [-1,1]){
    b.box(6*s,0,6,18,h-1,.85,ink);
    for(const k of [-1,1])b.box(8*s,7*k,1,1,0,h+9,milk);
    for(let j=0;j<9;j++)b.paint(3.5*s,j*2-8,.6,1.6,h-.15,.14,gold);
    b.box(7*s,0,2,4,h,2.2,route.color);
    b.box(8*s,-9-h*.6,3,h*1.2,0,h,ink,0,true,true);
  }
  b.box(0,0,20,20,h+8,1,route.color);
  b.banner(route.title.toUpperCase(),h+8,10,20,3.3,ink);
}
function prop(p,x,z,i,j,c){
  const b=unit(p,x,z,'coaster set');
  if(i===0){
    // Giant pneumatic mailboxes with raised flags
    b.box(0,0,4,4,0,15,ink);b.box(0,0,17,20,14,12,blue);
    b.pipe([0,26,-10],[0,26,10],8.5,blue,16);
    b.paint(0,10.1,13,.4,21,2,ink);b.box(9,0,.8,.8,20,19,red);
    b.paint(9,4,1,8,35,4,red);b.banner('RETURN',17,10.5,14,3);
  }else if(i===1||i===5){
    for(let k=0;k<6;k++){
      b.box(0,0,32-k*4,29-k*4,k*5,5,i===1?wood:0xb67c37);
      b.pipe([0,k*5,0],[0,k*5+7,0],22-k*2.8,c,7,19-k*2.8);
    }
    if(i===5)b.ball(0,32,0,10,gold);
    else for(let k=-2;k<=2;k++)b.pipe([k*4,33,-14],[k*4,33,14],2,wood,9);
  }else if(i===2||i===4){
    b.box(0,0,2,2,0,33,milk);
    if(i===2){
      b.pipe([0,32,-3],[0,32,3],14,candy[j%5],24);
      b.hit(0,0,22,6,20,24);
      const pt=k=>[.21*k*Math.cos(k*.34),32+.21*k*Math.sin(k*.34),3.4];
      for(let k=0;k<60;k++)b.pipe(pt(k),pt(k+1),.84,milk,5);
    }else for(let k=0;k<12;k++){
      const r=3+k;
      b.pipe([0,k*3,0],[0,k*3+2,0],r,k%2?cyan:c,16,r+1);
      b.hit(0,0,r*1.45,r*1.45,k*3,2);
    }
  }else if(i===3||i===10){
    const h=25+j*4;
    b.box(0,0,20,20,0,h,i===3?milk:ink);
    for(let y=4;y<h-9;y+=6)for(const s of [-1,1])b.paint(s*5,10.1,3,.4,y,4,gold);
    b.pipe([0,h,0],[0,h+18,0],16,c,4,.1);
    b.pipe([0,h-8,10],[0,h-8,10.6],6.5,gold,16);
    b.paint(0,10.8,.72,.5,h-8,5,ink);b.paint(2,10.8,4,.5,h-8,.72,ink);
    if(i===10)b.ball(0,h+18,0,4,pink);
  }else if(i===6||i===9){
    b.box(0,0,7,7,0,27,c);
    for(let k=0;k<7;k++)b.ball(Math.sin(k)*3,k*4,0,6,c);
    b.ball(0,30,0,12,c,10);
    for(const s of [-1,1]){
      b.ball(5*s,33,8,4,milk);b.ball(5*s,33,11,2,ink);
      b.pipe([s*5,27,10],[s*5,21,11],1.7,milk,7,.1);
      if(i===9)for(let k=0;k<4;k++)b.pipe([0,12,0],[s*17,3,k*6-9],2,pink);
    }
  }else if(i===7||i===8){
    b.box(0,0,9,9,0,37,c);
    b.pipe([0,0,0],[0,37,0],10,i===7?sky:milk,8,7);
    b.pipe([0,37,0],[0,59,0],7,c,8,.2);
    for(const s of [-1,1])b.pipe([s*10,0,0],[s*4,24,0],4,c,5,.2);
    if(i===8)for(let k=0;k<4;k++)b.ball(0,14+k*6,8,2,ink);
  }else{
    b.box(0,0,6,6,0,39,wood);
    b.pipe([0,0,0],[0,5,0],14,gold,14);
    b.pipe([-15,37,0],[15,37,0],8,wood,12);
    b.hit(0,0,30,12,30,14);
    for(const s of [-1,1])b.pipe([10*s,37,0],[12*s,37,0],9,gold,12);
  }
}
export function scenery(p,route,x,z,i){
  station(p,route);
  let placed=0;
  const clear=(u,v,d)=>route.segments.every(a=>(a.x-u)**2+(a.z-v)**2>d*d);
  for(let k=0;k<12&&placed<5;k++){
    const t=tau*k/12,u=x+94*Math.cos(t),v=z+94*Math.sin(t);
    if(k%3===0||!clear(u,v,35))continue;
    prop(p,u,v,i,placed++,route.color);
  }
  for(let k=0;k<74;k++){
    const t=2.4*k,r=48+(k*71)%151,u=x+r*Math.cos(t),v=z+r*Math.sin(t);
    if(Math.abs(u-x)<21||Math.abs(v-z)<21||Math.abs(r-94)<29||!clear(u,v,16))continue;
    const b=unit(p,u,v,'topiary');
    b.box(0,0,1.5,1.5,0,7,wood);
    for(let j=0;j<3;j++)b.pipe([0,3+j*4,0],[0,13+j*4,0],7-j,i===7?sky:j%2?0x71ad49:leaf,7,.1);
  }
}
