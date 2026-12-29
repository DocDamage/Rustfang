import { section } from './surface.js';

// Width and height relative to shoulder span and back length. Depth, vertical bias, strap style.
const cuts=[
  [.83,.69,.155,0,0],[.92,.86,.20,.03,0],[.73,.68,.14,0,0],[1.04,.53,.15,-.17,1],[.84,.45,.21,-.19,1],
  [.79,.85,.16,.035,0],[.89,.93,.205,.035,0],[.93,.59,.12,-.13,1],[.60,.62,.13,-.03,1],[.77,.78,.195,.02,0],
];
const dark='241f28', brass='e3b272', silver='a4b1b3';

export function backpack(kit,{model:m,detail:k},look,info,rows) {
  const {cord,pad,bead}=kit;
  const [width,height,thickness,bias,single]=cuts[m];
  const neck=info.joints[2][1],shoulders=(info.joints[3][1]+info.joints[5][1])/2;
  const waist=info.joints[0][1], length=Math.max(.36,shoulders-waist);
  const span=Math.min(.54,Math.max(.31,info.joints[3][0]-info.joints[5][0]));
  const size=length/.58;
  const top=shoulders+(neck-shoulders)*.42;
  const cy=waist+length*(.60+bias), w=span*width, h=length*height;
  const s=section(rows,0,cy),cx=s.x*.45;
  const trim=look.accent,cloth=look.bottom, panel=look.top;
  const samples=Array.from({length:11},(_,i)=>section(rows,0,cy+h*(i/10-.5)));
  const back=Math.min(...samples.map(q=>q.back));
  // Reuse the volume of any bag already baked into the model. Sink the padding, keep the pockets outside.
  const inset=Math.max(0,info.joints[1][2]-back-.174*size);
  const d=Math.max(.085,thickness*size-.55*inset);
  const z=back-d*.69,base=z+d*.5;
  const depth=Math.max(.132,Math.max(...samples.map(q=>q.back))-base+.052);
  const pouch=(c,x,y,offset,W,H,D,r,roll=0)=>pad(c,cx+x*w,cy+h*y,z-offset,W*w,H*h,D,r,roll);
  pouch(cloth,0,0,-depth*.5,1,1,depth,Math.min(w,h)*.17);
  pouch(panel,0,-.11,.011,.83,.60,.055,.026);
  pouch(dark,0,.145,.039,.74,.02,.006,.002);
  pouch(brass,.29,.11,.045,.034,.084,.009,.004);
  for (const side of [-1,1]) {
    const u=cx+side*w*.393;
    cord(trim,.003,[[u,cy-h*.31,z-.026],[u,cy+h*.16,z-.025],[u*.82,cy+h*.39,z-.006]]);
  }
  // A webbing loop goes from each upper anchor over the actual shoulder to a side return.
  const loops=single?[1]:[-1,1];
  for(const side of loops) {
    const upper=side*span*.30;
    const at=(y,x,isFront)=>section(rows,0,y).depth(x)[isFront?1:0];
    const path=[[cx+w*.31*side,cy+h*.32,z+.045]];
    const start=cy+h*.32;
    for(let i=0;i<=6;i++) {
      const y=start+(top-start)*i/6;
      path.push([upper,y,at(y,upper,false)-.005]);
    }
    const b=at(top,upper,false),f=at(top,upper,true);
    const cap=section(rows,0,top);
    const lift=Math.max(.012,Math.min(.06,(cap.right-cap.left)*.094));
    path.push([upper,top+lift,(f+b)/2]);
    let buckle;
    for(let i=0;i<=12;i++){
      const t=i/12, y=top+(cy-h*.205-top)*t;
      const x=upper*(single?1-2.22*t:1+.30*t*t);
      const p=[x,y,at(y,x,true)+.008];
      if(i===6)buckle=p;
      path.push(p);
    }
    const end=single?-side:side;
    const low=cy-h*.205,sideRing=section(rows,0,low);
    path.push([end*(end>0?sideRing.right:-sideRing.left)+end*.009,low,sideRing.z]);
    path.push([cx+w*.45*end,cy-h*.25,z+.044]);
    cord(dark,single?.023:.018,path);
    cord(cloth,single?.017:.012,path.map(([x,y,z])=>[x,y+.005,z+.009]));
    pad(brass,buckle[0],buckle[1],buckle[2]+.019,.047,.029,.012,.004,single?-.42:0);
    pad(dark,buckle[0],buckle[1],buckle[2]+.026,.029,.012,.004);
  }
  const roll=(y,r,c)=>{
    const v=cy+y*h;
    const bar=(length,x,radius,color)=>pad(color,x,v,z,w*length,2*radius,2*radius,radius);
    bar(1.31,cx,r,c);
    for(const side of [-1,1])bar(.094,cx+side*w*.34,r+.003,dark);
  };
  if(m===1||m===5||m===6)roll(.45,m===5?.041:.065,trim);
  if(m===2){
    const board=z-.062;
    pad(trim,cx,cy,board,.174,.66*size,.022,.009);
    for(const side of [-1,1]){
      const y=cy+side*.29*size;
      bead(trim,cx,y,board,.087,.11*size,.011);
      pad(dark,cx,cy+.102*side,board-.016,.21,.033,.015);
      pad(silver,cx,y,board-.04,.146,.025,.06);
      for(const edge of [-1,1])bead(dark,cx+edge*.072,y,board-.06,.022,.028,.028);
    }
  }
  if(single||k===9) {
    pouch(cloth,0,.22,.043,.963,.47,.038,.019);
    pouch(trim,0,.024,.063,.86,.032,.008,.004);
    pouch(brass,0,.032,.072,.12,.13,.021,.005);
  }
  if(m===4)bead(dark,cx,cy-.145*h,z-.054,w*.19,w*.19,.036);
  if(m===6||m===9)for(const side of [-1,1])pouch(silver,side*.48,0,0,.065,1.02,.053,.016);
  const edge=m===2?.077:.042;
  if(k===0||k===6||k===8) {
    const x=cx+w*(k===6?-.54:.54);
    const r=k===8?.06:.038;
    pad(k===8?trim:silver,x,cy,z+.012,r*2,h*.52,r*2,r*.82);
    pad(dark,x,cy+h*.26,z+.012,r*1.3,.034,r*1.3);
    for(const s of [-1,1])pad(panel,x,cy+.048*s,z+.012,r*2.15,.024,r*2.15,r*.8);
    if(k===0)cord(dark,.007,[[x,cy+.06,z-.036],[x,cy-h*.26,z-.035],[x,cy-h*.28,z+.034]]);
  }
  if(k===3)roll(-.47,.046,trim);
  if(k===1||k===4||k===5)for(const side of [-1,1]){
    const u=.27*side;
    if(k===1)pouch(cloth,u,-.13,edge,.38,.39,.071,.016);
    if(k===5)for(let i=0;i<4;i++)pouch(trim,u,.24-i*.15,edge,.26,.066,.023,.009);
    if(k===4)pouch(dark,u,0,edge,.09,.85,.018,.004);
    if(k!==5)pouch(brass,u,-.04,edge+(k===1?.037:.012),.14,.094,.019,.004);
  }
  if(k===2||k===7||m===9)for(const side of [-1,1]){
    const count=k===7?7:4;
    const anchors=Array.from({length:count},(_,i)=>{
      const x=cx+w*.31*side*(i%2?-1:1),y=cy+h*(.21-i*.51/(count-1));
      pad(dark,x,y,z-edge*.5,.019,.021,edge+.015,.005);
      return [x,y,z-edge-.007];
    });
    cord(trim,.005,anchors);
  }
}
