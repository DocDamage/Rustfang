import {courses,outerCoaster} from './grift-coasters.js';
import {thrill,thrills} from './grift-thrills.js';
import {linkedTown,townStarts} from './grift-town.js';
import {unit,booth,palm,arch,canopy,candy,ink,gold,milk,cyan,red,tau} from './grift-kit.js';
import {spinner,wheel} from './grift-rides.js';

const gardens=[['Ransom Reef',-745,-745],['Clown Heights',745,-745],['Crash Carnival',-745,745],['Spin City',745,745]];
export const expansionStarts=[
  ...courses.map(([name,x,z])=>['Grift • '+name,x,z+151]),
  ...gardens.map(([name,x,z])=>['Grift • '+name,x,z]),
  ...townStarts
];
function midway(p,x,z,i){
  const c=candy[i%5];
  const b=unit(p,x,z,'prize pavilion');
  canopy(b,10,24,17,c,16);
  b.box(0,0,1.5,1.5,0,27,gold);
  for(let j=0;j<8;j++){
    const t=tau*j/8;
    b.box(22*Math.cos(t),22*Math.sin(t),.7,.7,0,10,red);
  }
  for(const k of [-1,1]){
    booth(p,x+k*33,z,i+k+2,k*tau/4);
    palm(p,x+k*41,z+13,i);
  }
}
function arcade(p,x,z,i){
  const b=unit(p,x,z,'bumper arena');
  b.frame(95,65,13,candy[i%5],28,20);
  b.banner('DENTAL PLAN',12,33,33,5,ink);
  for(const k of [-1,1])for(let j=-2;j<=2;j++){
    const t=unit(p,x+j*16,z+k*16,'bumper car',i+j);
    t.a.bumper={x,z,startX:t.a.x,startZ:t.a.z};t.a.speed=0;
    (p.bumpers??=[]).push(t.a);
    t.box(0,0,6,8,0,1.4,ink);t.box(0,0,5,6,1.4,1.3,candy[j+2]);
    t.box(0,-1,3,2,2.7,1.2,milk);t.pipe([0,2,-2],[0,12,-2],.15,cyan);
  }
}
function plaza(p,x,z,i){
  const c=candy[i%5];
  for(const k of [-1,1])for(let j=0;j<5;j++){
    const u=k*(48+39*j);
    if(j%2)booth(p,x+u,z,i+j);
    else palm(p,x+u,z,i+j);
  }
  const b=unit(p,x,z,'promenade sign');
  for(const k of [-1,1])b.box(14*k,0,2,2,0,12,ink);
  b.banner(courses[i][0].toUpperCase(),12,0,30,5,c);
}
export function expand(p){
  linkedTown(p);
  courses.forEach(([,x,z],i)=>{
    outerCoaster(p,i);
    plaza(p,x,z+238,i);
    for(const k of [-1,1]){
      midway(p,x+k*148,z-226,i);
      for(let j=0;j<8;j++)palm(p,x+k*242,z-205+56*j,i+j);
    }
  });
  gardens.forEach(([name,x,z],i)=>{
    arch(p,x,z+224,name.toUpperCase(),candy[i]);
    for(const k of [-1,1])for(const j of [-1,1]){
      thrill(p,x+140*k,z+j*132,thrills[(i*2+(j+1)+(k+1)/2)%6],candy[i+(k+1)/2]);
      midway(p,x+k*208,z+j*41,i);
    }
    for(const k of [-1,1]){
      arcade(p,x+k*130,z,i);
      for(let j=0;j<8;j++)palm(p,x+k*48,z-203+j*57,j);
    }
    wheel(p,x,z-166);
    if(i%2)spinner(p,x,z+123,true);else midway(p,x,z+122,i);
  });
  // Three avenues in each spoke keep the north/south and east/west approaches open.
  for(let side=0;side<4;side++)for(let row=0;row<2;row++)for(let j=-1;j<=1;j++){
    const index=side*6+row*3+j+1,t=side*tau/4;
    const at=(u,v)=>[Math.round(Math.cos(t)*u+Math.sin(t)*v),Math.round(Math.cos(t)*v-Math.sin(t)*u)];
    const X=j*310,Z=745+row*560;
    const [x,z]=at(X,Z);
    thrill(p,x,z,thrills[(index+side)%6],candy[index%5]);
    const [u,v]=at(X,Z-147);
    if(index%3===0)arcade(p,u,v,index);
    else if(index%3===1)wheel(p,u,v);
    else spinner(p,u,v,true);
    midway(p,...at(X,Z+147),index);
    for(const k of [-1,1]){
      for(let l=0;l<8;l++)palm(p,...at(X+114*k,Z-219+62*l),l);
      for(let l=0;l<4;l++)booth(p,...at(X+k*77,Z-69+46*l),l+index,t);
    }
  }
  for(const [name,x,z] of expansionStarts)p.districts.push({name,x,z:z+37});
}
