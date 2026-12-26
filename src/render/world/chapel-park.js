import { regiment } from './chapel-relief.js';
import { parkSign } from './chapel-sign.js';
// Court backboards, angled steel supports and red rims follow the New Haven Register's May 2021 court view.
import { Vector3 } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { column } from './stonework.js';
import { drawBeam,framed } from '../arena/boxes.js';
export { chapelParkFinish } from './chapel-surface.js';

const iron=0x25282b,steel=0x81888a,white=0xefeee1,red=0xdc4f28,oak=0x9c673e,slate=0x353841;
export function rod(q,a,b,size,shade){
  const dir=new Vector3().fromArray(b).sub(new Vector3(...a)).normalize();
  const axis=Math.abs(dir.y)>.95?new Vector3(1,0,0):new Vector3(0,1,0);
  const u=dir.clone().cross(axis).normalize().multiplyScalar(size*.5);
  const v=dir.clone().cross(u);
  const end=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([da,db])=>
    new Vector3(...p).addScaledVector(u,da).addScaledVector(v,db).toArray());
  const x=end(a),y=end(b);
  for(let i=0;i<4;i++)q.quad([x[i],x[(i+1)%4],y[(i+1)%4],y[i]],shade);
}
export function station(q,s){
  const frame=framed(s),at=(u,h,v)=>frame(u,s.y+h,v);
  const box=(u,v,w,d,lo,hi,c)=>{
    const [x,,z]=at(u,0,v);
    drawBeam(q,{x,z,hx:w/2,hz:d/2,yaw:s.yaw,y0:s.y+lo,y1:s.y+hi},c,'plain',500);
  };
  const bar=(a,b,r,c)=>rod(q,at(...a),at(...b),r,c);
  return {at,box,bar};
}
export function basket(q,s,detail){
  const {at,box,bar}=station(q,s);
  box(0,0,.194,.194,-.22,3.53,iron);
  box(0,.93,.162,1.86,3.37,3.54,iron);
  bar([0,2.21,.04],[0,3.39,1.53],.133,iron);
  box(0,1.91,1.82,.105,2.9,3.99,white);
  box(0,2.057,.132,.213,2.984,3.064,red);
  for(const d of [-1,1]){
    box(d*.3,1.975,.051,.022,3.025,3.51,red);
    if(detail){
      box(d*.886,1.981,.044,.04,2.91,3.977,steel);
      bar([0,3.4,1.1],[d*.59,3.19,1.838],.065,iron);
    }
  }
  for(const h of [3.025,3.46])box(0,1.977,.6,.023,h,h+.05,red);
  if(detail){
    for(let j=1;j<=6;j++)box(0,1.849,1.81,.021,2.9+j*.151,2.917+j*.151,steel);
    box(0,1.81,.19,.073,2.97,3.82,iron);
  }
  const rim=(j,h,r)=>[r*Math.cos(j*Math.PI/6),h,2.31+r*Math.sin(j*Math.PI/6)];
  for(let j=0;j<12;j++){
    bar(rim(j,3.05,.23),rim(j+1,3.05,.23),.037,red);
    if(!detail)continue;
    for(const sign of [-1,1]){
      const a=rim(j,3.032,.225),b=rim(j+sign,2.82,.154),c=rim(j+sign*2,2.66,.142);
      q.quad([[a[0]-.007,a[1],a[2]],a,b,[b[0]-.007,b[1],b[2]]],white);
      q.quad([[b[0]-.007,b[1],b[2]],b,c,[c[0]-.007,c[1],c[2]]],white);
    }
  }
}
function lights(q,s,detail){
  const {box,bar}=station(q,s),{x,z,y,h}=s;
  column(q,x,z,.152,.08,y-.32,y+h,0x777d83,8);
  column(q,x,z,.24,.21,y-.26,y+.42,0x94918a,8);
  if(detail){
    box(0,.18,.28,.21,1.26,1.71,0x505458);
    for(const v of [h-1.12,h-.26])box(0,0,2.62,.1,v-.06,v+.06,iron);
  }
  for(const v of [h-1.16,h-.29])for(const u of [-1,-.34,.34,1]){
    box(u,.13,.52,.37,v-.27,v+.29,steel);
    box(u,.32,.49,.04,v-.255,v+.26,slate);
    if(detail){
      bar([u,v+.23,.4],[u,v+.23,.72],.045,steel);
      box(u,.56,.53,.43,v+.22,v+.26,slate);
    }
    box(u,.353,.434,.042,v-.214,v+.204,0xf9e8b9);
  }
}
function netting(q,s,detail){
  const {at,box}=station(q,s),r=s.length/2;
  const count=Math.ceil(s.length/3.8);
  for(let i=0;i<=count;i++)box(-r+s.length*i/count,0,.104,.104,-.32,5.71,iron);
  for(const h of [.19,2.9,5.64])box(0,0,s.length,.067,h,h+.068,iron);
  if(!detail)return;
  // Clip the two families of wire diagonals at the sloped ends and horizontal rails.
  for(let k=0;k<s.length+5.45;k+=.192){
    const y0=Math.max(0,k-s.length),y1=Math.min(k,5.45);
    if(y1<=y0)continue;
    for(const d of [-1,1]){
      const wire=(y,w)=>at((k-r-y)*d,.19+y+w,0);
      q.quad([wire(y0,0),wire(y1,0),wire(y1,.014),wire(y0,.014)],0x43464a);
    }
  }
}
function bleacher(q,s,detail){
  const {box,bar}=station(q,s);
  for(let i=0;i<3;i++){
    const v=.86-.76*i,y=.41+.34*i;
    box(0,v,6.3,.36,y-.081,y,0xbbc2c3);
    box(0,v+.19,6.3,.032,y-.091,y-.042,steel);
    if(i)box(0,v+.42,6.3,.352,y-.51,y-.43,steel);
    for(const u of [-2.83,-.94,.94,2.83])box(u,v,.09,.125,-.26,y-.072,slate);
  }
  if(!detail)return;
  for(const u of [-2.83,-.94,.94,2.83])bar([u,.008,.952],[u,1.05,-.83],.07,iron);
}
function play(q,park,detail){
  for(const s of park.playground){
    const {box,bar}=station(q,s),h=s.h;
    box(0,0,2.01,2.01,h-.15,h,oak);
    for(const u of [-.95,.95])for(const v of [-.95,.95]){
      box(u,v,.158,.158,-.28,h+1.025,oak);
      box(u,v,.17,.17,h+.964,h+1.063,0x97563a);
    }
    for(const d of [-1,1]){
      box(d*.95,0,.095,1.95,h+.83,h+.938,0x704b33);
      if(detail)for(let i=-3;i<=3;i++)box(d*.95,i*.24,.062,.062,h,h+.842,oak);
      bar([d*.46,h-.07,-.96],[d*.46,0,-1.46],.11,oak);
    }
    for(let i=0;i<h/.28;i++)box(0,-1.46+i*.14,.86,.115,i*.25,i*.25+.062,0x987a54);
  }
  for(const s of park.swings){
    const {box,bar}=station(q,s);
    for(const u of [-3.05,3.05])for(const d of [-1,1])bar([u,-.25,d*1.1],[u,2.8,0],.119,0x675343);
    box(0,0,6.32,.137,2.72,2.87,0x944639);
    for(const u of [-1.92,0,1.92]){
      box(u,0,.524,.251,.51,.55,iron);
      for(const d of [-1,1])bar([u+d*.246,.55,0],[u+d*.32,2.75,0],.021,steel);
    }
  }
}
function memorial(q,park,detail){
  const stone=0x37373f;
  const {box,at}=station(q,park.monument);
  box(0,0,1.85,1.85,-.18,.22,slate);
  box(0,0,1.62,1.62,.22,.41,0x52515b);
  box(0,0,1.36,1.36,.41,2.913,stone);
  box(0,0,1.43,1.43,2.9,2.97,0x4a4a4e);
  const p=i=>at(Math.cos(i*Math.PI/2+Math.PI/4),2.97,Math.sin(i*Math.PI/2+Math.PI/4));
  for(let i=0;i<4;i++)q.quad([p(i),p(i+1),at(0,3.46,0),at(0,3.46,0)],slate);
  if(detail)regiment(q,{box,at});
  for(const s of park.tablets){
    const t=station(q,s);
    t.box(0,0,1.08,.48,-.22,.12,slate);
    t.box(0,0,.97,.33,.12,1.85,stone);
    if(detail)t.box(0,0,.935,.298,1.85,1.875,0x636373);
  }
}
// Tide-darkened stone apron, coping and exposed steelwork follow the measured bank grades.
function riverEdge(q,shore,detail){
  const dark=0x394142;
  const stone=[0x7f7f76,0x9a9287,0x736e68,0x787775,0x8e8881];
  for(const [index,s] of shore.entries()){
    const {at,bar,box}=station(q,s),r=s.length/2;
    const h=v=>(s.b.y-s.a.y)*v/s.length;
    const lip=(u,v,y)=>at(u,h(v)+y,v);
    const run=(u,y,U,Y,c)=>q.quad([lip(u,-r,y),lip(u,r,y),lip(U,r,Y),lip(U,-r,Y)],c);
    run(-.19,-1.3,-.19,.056,0x58554e);
    run(.19,.056,.19,-.54,0x74706a);
    run(-.28,-.017,-.28,.158,0x88817a);
    run(.28,.158,.28,-.017,0x88817a);
    run(-.28,.158,.28,.158,index%3===0?0xafa79b:0xbdb6a9);
    for(const v of s.last?[-r,r]:[-r]){
      box(0,v,.095,.095,h(v)+.15,h(v)+1.218,dark);
      if(detail)box(0,v,.225,.225,h(v)+.154,h(v)+.24,0x60574c);
    }
    for(const y of [.52,1.167])bar([0,h(-r)+y,-r],[0,h(r)+y,r],.077,dark);
    if(!detail)continue;
    bar([0,h(-r)+.846,-r],[0,h(r)+.846,r],.046,0x695e56);
    // Vary the stone edges, keeping every join shared to avoid pinholes through the bank.
    const rock=(i,j)=>{
      const k=4*index+i,d=Math.sin(181.217*Math.sin(k*53.43+j*48.365));
      const y=s.a.apron[j]*(1-i/4)+s.b.apron[j]*i/4-s.y;
      const rise=j===0?.08:j===7?-.27:.182+d*.072;
      return at(-.19-j*.86+j*d*.026,y+rise,-r+s.length*i/4);
    };
    for(let i=0;i<4;i++)for(let j=0;j<7;j++){
      const a=rock(i,j),b=rock(i+1,j),c=rock(i+1,j+1),d=rock(i,j+1);
      const shade=1.05-j*.09,color=stone[(index*17+i*7+j*3)%stone.length];
      q.quad([a,d,c,b],color,{shade});
    }
  }
}
export function chapelParkMesh(park,detail){
  const q=createMeshBuilder();
  for(const s of park.hoops)basket(q,s,detail);
  for(const s of park.lights)lights(q,s,detail);
  for(const s of park.fence)netting(q,s,detail);
  for(const s of park.bleachers)bleacher(q,s,detail);
  riverEdge(q,park.shore,detail);
  play(q,park,detail);
  memorial(q,park,detail);
  parkSign(q,station(q,park.sign),detail);
  return q.build();
}
