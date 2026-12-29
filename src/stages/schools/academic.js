import {site,brick,cream,steel,glass,wood} from '../elm-city/region/kit.js';

// Original gameplay layouts. Modules below also drive the interior drawing and wayfinding.
const courses=[
 'Writing Center','English','Literature','Journalism','Algebra','Geometry','Calculus','Statistics','History','Civics',
 'World History','Geography','Spanish','French','Italian','Psychology','Economics','Business','Media Studies','Film',
 'Chemistry','Biology','Earth Science','Physics','Anatomy','Environmental Science',
   'Forensics','Astronomy','Health','Nutrition',
 'Computing','Web Design','Robotics','Engineering','Manufacturing','Drafting','Studio Art','Design','Orchestra','Piano'
];
export function hall(p,b,w,d,h,col,gate=9,side=0){
 b.frame(w,d,h,col,gate,side);
 p.indoorRooms.push(b.a.room);
}
export function academic(p,c){
 const {x,z,yaw,y,east,color}=c,b=site(p,x,z,yaw,y);
 b.a.school={...c,rooms:[],kind:'school'};
 const {rooms}=b.a.school;
 const wall=east?0xdbc59e:brick;
 hall(p,b,132,30,10.6,wall);
 b.box(0,0,119,29.8,4.7,.3,cream);
 for(const k of [-1,1]){
  // Separate stair bays, with a clear landing and a return corridor upstairs.
  b.box(k*62.7,0,6.2,20,0,5,0xa3a39b,0,true,true);
  b.box(k*62.7,12.4,6.6,4.8,4.7,.3,cream);
  b.box(k*59.5,0,.24,20,0,6.1,color);
  b.box(k*7,17,1.1,5,0,10.8,wall);
  b.paint(k*7,19.6,.76,.22,.2,10.4,cream);
  for(let i=0;i<2;i++){
   const h=5*i;
   b.box(k*4.9,10,.23,10,h,4.7,cream);
   b.box(k*4.9,-10,.23,10,h,4.7,cream);
   for(const side of [-1,1])for(let j=0;j<5;j++){
    const u=k*(10+j*10),v=side*9.5;
    const index=(k<0?4-j:5+j)+(side===1?10:0);
    const course=courses[i*20+(index+(east?0:6))%20];
    const number=101+i*100+index;
    const type=/Computing|Design|Media|Film|Journalism|Drafting/.test(course)?'digital':
      /Manufacturing|Robotics|Engineering/.test(course)?'shop':
      /Art/.test(course)?'art':/Piano|Orchestra/.test(course)?'music':
      i===1?'science':'seminar';
    rooms.push({u,v,h,course,number,type});
    b.box(u+k*5,v,.2,10.8,h,4.7,cream);
    for(const t of [-1,1]){
     b.box(u+t*3.25,side*4.1,3.5,.22,h,4.7,cream);
     // Disjoint lab or desk rows leave a continuous central aisle.
     for(const row of [-1,1])b.box(u+t*2.56,v+row*1.58,3.34,1.06,h+.62,.14,
      type==='science'?steel:wood);
    }
    b.box(u,side*4.1,3,.22,h+3.18,1.52,cream);
   }
  }
 }
 b.box(0,18,16,6,4.45,.36,color);
 b.box(0,18,15,5.7,10.6,.44,cream);
 // The two entrance signs follow their distinct fascia profiles in campus/frontage.
 // The courtyard separates the quiet wing, dining commons and performance hall.
 for(const [u,kind] of [[-43,'library'],[0,'dining'],[43,'theater']]){
  const a=site(p,...b.at(u,-41),yaw,y);
  hall(p,a,36,30,kind==='theater'?12:8,wall,10,9);
  a.a.school={...c,kind};
  if(kind==='library'){
   for(const t of [-1,1])for(let j=0;j<4;j++)
    for(const v of [-9,9])a.box(t*(5+j*3.6),v,.87,7,0,2.34,wood);
  }else if(kind==='dining'){
   for(const t of [-1,1]){
    a.box(t*10,-10,11,1.65,0,1,steel);
    for(const v of [0,5,10])for(const x of [6,13])a.box(t*x,v,5,1.4,.7,.12,wood);
   }
  }else{
   a.box(0,-10,25,8,0,1,wood);
   for(const t of [-1,1])for(let j=0;j<7;j++)a.box(t*8,j*2.1-3,10,.7,0,.53,color);
  }
 }
 return b;
}
