import {stories,sequence} from './club-stories.js';
import {printRack} from './club-print.js';
import {keepsake} from './club-keepsake.js';

const gold=0xe9aa55,tarnish=0x815d36,walnut=0x612e21,oak=0xa65f37,steel=0x626471,
 black=0x18151b,cream=0xffdfac,wine=0x751c30,pi=Math.PI;

// Both coast venues and Vegas storefronts supply this room-local coordinate system.
export function dressClub(a,l,level=0){
 const o=a.club,f=a.layout,story=stories.get(o.title);
 if(!story)return l.finish();
 const {W,D,red}=o,{box,post,slat}=l;
 const {art,bind}=printRack(story),rand=sequence(221*story.seed+level);
 function wall(X,Y,Z,angle){
  const c=Math.cos(angle),s=Math.sin(angle);
  const at=(x,y,z)=>[X+x*c+z*s,Y+y,Z+z*c-x*s];
  return {
   box:(x,y,z,w,h,d,col,lit=false,roll=0)=>slat(...at(x,y,z),w,h,d,col,roll,lit,angle),
   post:(x,y,z,r,h,col)=>post(...at(x,y,z),r,h,col),
   art:(k,x,y,z,w,h,r=0)=>art(k,...at(x,y,z),w,h,angle,r)
  };
 }
 function frame(p,k,x,y,w,h,r=0){
  p.box(x,y,.05,w+.21,h+.21,.13,black,false,r);
  p.box(x,y,.126,w+.125,h+.125,.055,tarnish,false,r);
  p.art(k,x,y,.161,w,h,r);
 }
 const twinBar=f.bars?.length===2;
 const side=W-(f.cut||f.stairs?4.67:.92),archiveZ=f.cut||f.stairs?4.7:D-5.88;
 if(!f.patio){
  // The house archive is under picture lights, above the banquette backs.
  const p=twinBar?wall(W*.63,3.52,D-.61,pi):wall(side,3.52,archiveZ,-pi/2);
  p.box(0,0,-.12,6.59,3.26,.23,walnut);
  p.box(0,0,.013,6.32,3.06,.036,black);
  for(const k of [-1,1]){
   p.box(0,1.53*k,.09,6.66,.086,.16,gold);
   p.box(3.22*k,0,.09,.086,3.06,.16,tarnish);
  }
  for(let j=0;j<3;j++){
   const u=(j-1)*2.055;
   frame(p,(j+level)%3,u,0,1.84,2.56,j===1?-.022:0);
   p.box(u,1.75,.25,.064,.12,.61,steel);
   p.box(u,1.71,.52,1.32,.22,.27,tarnish);
   p.box(u,1.59,.52,1.17,.039,.18,cream,true);
  }
  p.art(7,-2.48,-1.07,.2,.87,.42,.18);
  p.art(5,2.43,-1.05,.21,.65,.51,-.13);
  const relic=twinBar?wall(-W*.63,3.66,D-.61,pi):wall(side,3.66,archiveZ-6.11,-pi/2);
  keepsake(level?{...story,relic:['vinyl','radio','mirror'][level-1]}:story,relic,red,o.gold);
  // Low replacement wainscot, cable runs, old brass sockets and pieced-in repairs.
  for(const k of [-1,1]){
   const X=k*(W-.76),end=f.rear??-D+.6;
   if(k===1&&(f.stairs||f.cut))continue;
   for(let v=end+1.17;v<D-1;v+=2.33){
    const u=rand();
    box(X,.7,v,.15,1.4,2.32,u<.16?oak:walnut);
    for(const y of [.16,1.31])box(X-k*.1,y,v,.09,.11,2.33,tarnish);
    box(X-k*.11,.72,v-1.09,.11,1.11,.086,oak);
    if(u>.68){
     box(X-k*.107,.59,v,.12,.36,.24,steel);
     for(const j of [-1,1])box(X-k*.18,.59,v+.05*j,.026,.123,.029,black);
    }
   }
   const z0=(D+end)/2;
   for(const y of [6.33,6.53])box(X,y,z0,.11,.11,D-end,tarnish);
   for(let z=end+1;z<D-1;z+=3.1){
    box(X,6.46,z,.21,.57,.135,black);
    post(X,5.92,z,.045,.94,steel);
    box(X,5.45,z,.32,.34,.35,tarnish);
    post(X,5.19,z,.113,.22,rand()<.12?0x4e3524:cream,true);
   }
  }
  if(!twinBar){
   const entry=wall(-W*.63,3.34,D-.54,pi);
   frame(entry,4,0,0,Math.min(6.64,W*.51),2.04);
   entry.art(7,1.69,-.84,.24,1.13,.56,-.13);
   entry.art(10,-1.84,-.93,.24,.59,.59,.08);
   const front=wall(W*.63,3.28,D-.58,pi);
   frame(front,5,0,.09,2.71,1.85,-.038);
   frame(front,9,2.46,.27,1.63,1.63);
   frame(front,8,-2.37,0,1.69,.94);
  }
  // Sheet metal kick plates, patches left by earlier locks, numbered coat tags.
  if(!level)for(const k of [-1,1]){
   const x=k*3.26;
   box(x,.44,D-.11,.39,.87,.86,tarnish);
   for(let j=0;j<5;j++)box(x,1.36+j*.21,D-.31,.41,.039,.42,j%2?oak:steel);
   for(let j=0;j<7;j++)post(k*(W*.63-1.93+j*.64),1.86,D-.74,.053,.28,j%3?tarnish:cream);
  }
  // Old bills on the street, behind scratched brass trim.
  if(!level&&!a.camera){
   for(const k of [-1,1]){
    const b=wall(k*(W-1.58),2.74,D+(o.ny?1.19:.95),0);
    frame(b,(story.seed+(k>0?1:0))%3,0,0,1.76,2.46,.013*k);
    b.box(0,1.47,0,2.26,.18,.58,walnut);
    b.box(0,1.35,.21,1.86,.075,.19,cream,true);
    b.art(7,k*.36,-1.04,.21,.86,.4,-k*.19);
   }
  }
 }
 // Replacement velvet and the old stage gilding, with several lengths of fringe.
 if(!o.ny&&!f.factory&&!f.glass){
  const span=W-6.28,n=Math.ceil(2*span/.17),width=span*2/n;
  const cloth=story.seed%3===1?0x712339:story.seed%3===2?0x321d3d:0x80222a;
  for(let j=0;j<n;j++){
   const x=-span+width*(j+.5),wave=Math.abs(Math.sin(j*pi*(2+story.seed%3)/n));
   const hem=6.84-.87*wave;
   post(x,(7.89+hem)/2,f.rear+.78,.13,7.89-hem,j%2?cloth:0x481329);
   post(x,hem,f.rear+.81,.132,.082,tarnish);
   post(x,hem-.048,f.rear+.81,.133,.028,gold);
   post(x,hem-.156,f.rear+.82,.018,.18+rand()*.1,gold);
  }
 }
 // A line of earlier footlights survives under the newer light strips.
 for(const [x,z,w,d] of f.stages){
  const edge=z+d/2,H=o.ny ? .6 : .34;
  for(let j=-w/2+.29;j<w/2-.11;j+=.44){
   const u=rand();
   box(x+j,H*.36,edge+.06,.37,H*.65,.095,u<.14?walnut:black);
   post(x+j,H*.49,edge+.133,.067,.09,u<.12?0x49362c:u<.21?red:cream,u>.12);
  }
  for(const k of [-1,1]){
   const X=x+k*(w*.5-.41);
   box(X,H,edge-.44,.56,.028,.6,rand()>.45?steel:tarnish);
   for(const q of [-1,1])for(const j of [-1,1])post(X+q*.22,H+.02,edge-.44+j*.24,.031,.026,black);
   for(let j=0;j<4;j++)box(X+k*.21,H+.023,edge-.84-j*.068,.063,.024,.11,cream,.14*k);
  }
 }
 const bars=f.bars??[[f.bar[0],f.bar[1],f.bar[3]]];
 for(const [x,z,d] of bars){
  const island=f.island,k=island?1:-Math.sign(x),yaw=island?0:k*pi/2;
  const b=wall(x,o.ny?1.4:1.39,z,yaw);
  const run=island?10:d,edge=island?1.7:o.ny ? .68 : 1;
  if(!island&&!a.camera){
   // Salvaged duckboards lift the staff above the machine-scale counter.
   const X=x-k*(o.ny?1.22:1.53);
   for(let n=0;n<2;n++)box(X+k*(n-.5)*.78,.168,z+1.28,.089,.32,2.71,walnut);
   for(let n=-6;n<=6;n++)box(X,.326,z+1.28+n*.21,1.06,.087,.193,n===story.seed%4?oak:walnut);
  }
  // Original fluted face, replacement drawer, brass foot rail and clamps.
  for(let u=-run/2+.21;u<run/2-.1;u+=.38){
   b.box(u,-.71,edge+.081,.35,.95,.09,rand()<.17?oak:walnut);
   b.box(u,-.74,edge+.143,.017,.72,.022,tarnish);
  }
  for(const y of [-1.08,-.16])b.box(0,y,edge+.18,run,.068,.094,gold);
  for(let i=-run/2+.38;i<run/2;i+=1.42)b.box(i,-1.07,edge+.05,.082,.169,.39,steel);
  const pos=island?1:0;
  // Analog till with brass keys, receipt, display and two signed bar mats.
  const end=run/2-1.18;
  b.box(end,.22,pos,.93,.43,.64,black);
  b.box(end,.46,pos-.16,.82,.32,.37,steel);
  b.box(end,.66,pos-.16,.78,.085,.39,black);
  b.art(7,end,.46,pos+.042,.69,.21);
  for(let n=0;n<6;n++)for(let m=0;m<3;m++)b.post(end-.31+n*.118,.46,pos+.077*m+.066,.045,.057,m===1?gold:cream);
  b.box(end-.33,.66,pos+.09,.2,.45,.036,cream);
  b.box(end-.33,.89,pos+.19,.2,.03,.24,cream);
  for(const side of [-1,1]){
   const u=run*.19*side;
   art(8,x+u*Math.cos(yaw)+pos*Math.sin(yaw),o.ny?1.422:1.409,
     z-u*Math.sin(yaw)+pos*Math.cos(yaw),1.39,.59,yaw,side*.049,-pi/2);
   for(let j=0;j<5;j++)b.box(u+.88,.024+j*.017,pos,.22,.014,.22,cream,false);
   b.post(u-.38,.1,pos,.12,.18,steel);
   b.post(u-.38,.195,pos,.105,.018,walnut);
  }
  // Last-round glassware, a ribbed ice bucket and a spare bottle on the back rail.
  const bucket=-run*.38;
  for(let j=0;j<5;j++)b.post(bucket,.04+j*.072,pos,.17+j*.017,.077,j%2?steel:0x877064);
  for(let j=0;j<7;j++)b.box(bucket+rand()*.29-.14,.391,pos+rand()*.28-.14,.081,.072,.084,cream,false,rand());
  b.post(bucket,.48,pos,.077,.27,0x276349);
  b.post(bucket,.67,pos,.043,.17,0x226045);
  b.post(bucket,.77,pos,.047,.097,gold);
  for(let j=0;j<3;j++){
   const u=-.66+j*.4;
   b.post(u,.058,pos,.099,.044,tarnish);
   b.post(u,.169,pos,.021,.21,steel);
   b.post(u,.321,pos,.112,.174,0xa98976);
   b.post(u,.41,pos,.111,.021,j===2?walnut:wine);
   b.post(u,.432,pos,.118,.027,cream);
  }
  const q=island?wall(3.12,2.83,z+.71,0):wall(Math.sign(x)*(W-1.55),4.93,z-d*.27,yaw);
  frame(q,3,0,0,island?1.45:1.86,island?1.94:2.47);
  if(!island){
   for(let n=0;n<4;n++){
    const u=k*(-1.65-n*1.7);
    q.box(u,1.43,.34,.055,.08,.78,black);
    q.box(u,1.43,.69,.62,.115,.23,walnut);
    q.box(u,1.364,.69,.54,.031,.17,cream,true);
   }
   frame(q,4,k*-4.31,.13,5.9,1.97);
   q.art(5,k*-2.55,-.62,.237,.86,.66,.13);
   q.art(7,k*-5.86,-.5,.237,1.03,.49,-.16);
  }
 }
 // Restitched banquettes, mismatched seat leather and stacks of old coasters.
 const seats=f.booths??f.seats.map(([x,z])=>[x,z-.32,0]);
 for(const [x,z,r] of seats){
  const b=wall(x,0,z,r),ny=o.ny;
  const u=rand()>.5?1.04:-1.04,h=ny ? .936 : 1.12;
  b.box(u,h,ny?-.54:.07,.83,.035,.83,rand()<.5?wine:0x57232c);
  for(let n=0;n<8;n++)b.box(u-.34+n*.094,h+.022,ny?-.19:.41,.058,.014,.015,cream);
  const v=ny?.96:1.95,H=ny?1.17:.86;
  for(let n=0;n<3;n++)b.box(.31,H+n*.012,v+.17,.23,.012,.24,n?wine:gold);
  if(!ny){
   b.post(-.16,H+.08,v-.22,.14,.13,black);
   b.post(-.16,H+.16,v-.22,.126,.04,gold);
   b.post(-.16,H+.19,v-.22,.111,.03,walnut);
  }
 }
 // Worn varnish rings and an occasional slip left under the drinks.
 if(!o.ny)for(const [x,z] of f.tables){
  const a=rand()*6.28,u=x+.43*Math.cos(a),v=z+.43*Math.sin(a);
  for(let j=0;j<11;j++){
   const t=j*pi/6;
   box(u+.16*Math.sin(t),1.216,v+.16*Math.cos(t),.084,.009,.021,tarnish,t);
  }
  art(7,x-.32,1.224,z-.18,.45,.21,a*.42,0,-pi/2);
 }
 // League pennants, old draped string lights and house-color ceiling trim.
 if(!f.patio&&(story.relic==='pool'||story.relic==='radio'||story.relic==='port')){
  const w=W-1.26,v=f.stairs||f.cut?D-3.35:Math.max(2,D*.29);
  const span=f.stairs||f.cut?w-3.8:w;
  for(let j=-20;j<=20;j++){
   const x=span*j/20,y=6.04+.0028*j*j;
   slat(x,y,v,span/19,.043,.058,black,Math.atan(.112*j/span));
   if(j%2===0){
    post(x,y-.11,v,.054,.21,tarnish);
    post(x,y-.26,v,.087,.15,j===-6?0x523939:j%6?cream:red,j!==-6);
   }
   if((j+1)%4===0){
    const col=(j+1)%8?wine:story.relic==='port'?0x224875:0x4d295b;
    for(let n=0;n<8;n++)box(x,y-.052-n*.096,v,.8-n*.089,.102,.047,n===1?gold:col);
   }
  }
 }
 const root=l.finish();bind(root);
 return root;
}
