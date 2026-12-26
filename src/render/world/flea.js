// Flea market weekend. Goods inspired by market photography, especially AntiqueAce's tie-dye
// rail and the mixed cartons. Layout and collision share the same per-pitch transforms.
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam,framed } from '../arena/boxes.js';
export { fleaSigns } from './flea-signs.js';

const black=0x22222b,steel=0x949698,white=0xf5efd8,red=0xbc272b,navy=0x1d3561,tan=0xc99659;
const colors=[0xdf3855,0x3972ad,0xcba44f,0x995690,0x329d99,0x473375,0x96bf53,0xdc7e3a,0x65b7df,0xdfb091];
const covers=[white,0x3966a0,white,0x226b57,navy,white,0xb62828,0xe6bc73,steel,0x5478ac,0xe6e6de,0x386464];

function setup(q,s){
  const point=framed(s),at=(x,h,z)=>point(x,s.y+h,z);
  function box(u,v,w,d,b,t,c){
    const [x,,z]=at(u,0,v);
    drawBeam(q,{x,z,yaw:s.yaw,y0:s.y+b,y1:s.y+t,hx:w/2,hz:d/2},c,'plain',100);
  }
  const quad=(a,b,d,e,c,shade=1)=>q.quad([a,b,d,e],c,{shade});
  const face=(l,r,b,t,z,c)=>quad(at(l,b,z),at(r,b,z),at(r,t,z),at(l,t,z),c);
  const bar=(x,a,y,b,z,w,col)=>quad(at(x,a,z),at(x+w,a,z),at(y+w,b,z),at(y,b,z),col);
  function disk(x,h,z,r,col,n=8){
    const p=i=>at(x+Math.cos(i*2*Math.PI/n)*r,h+Math.sin(i*2*Math.PI/n)*r,z);
    for(let i=1;i<n-1;i+=2)quad(p(0),p(i),p(i+1),p(Math.min(i+2,n-1)),col);
  }
  return {at,box,quad,face,bar,disk};
}
function tent({at,box,quad,bar},k,detail){
  const canopy=covers[k%covers.length],t=2.966+.065*(k%5);
  const w=1.96,d=1.573;
  for(const side of [-1,1]){
    const v=side*d,u=side*w;
    quad(at(-w,2.431,v),at(w,2.431,v),at(.385,t,0),at(-.385,t,0),canopy,side>0?1.1:.91);
    quad(at(u,2.431,-d),at(u,2.431,d),at(side*.385,t,0),at(side*.385,t,0),canopy,.83);
    const trim=k%4?canopy:navy;
    quad(at(-w,2.231,v),at(w,2.231,v),at(w,2.431,v),at(-w,2.431,v),trim,.82);
    quad(at(u,2.231,-d),at(u,2.231,d),at(u,2.431,d),at(u,2.431,-d),trim,.72);
    if(!detail)continue;
    for(const a of [-1.884,1.884]){
      box(a,side*1.476,.054,.054,-.397,2.393,steel);
      box(a,side*1.476,.087,.087,.969,1.063,black);
      for(const i of [.41,.9,1.39])bar(a,2.166,a*i/1.884,2.44,v*.936,.036,steel);
    }
    for(let j=0;j<5;j++){
      const x=-w+j*2*w/5;
      bar(x,2.379,x+.76,2.079,v*.95,.035,steel);
      bar(x,2.079,x+.76,2.379,v*.95,.035,steel);
    }
  }
  if(detail&&k%5===0){
    quad(at(-1.84,.16,-1.468),at(1.84,.16,-1.468),at(1.84,2.317,-1.468),at(-1.84,2.317,-1.468),canopy,.62);
  }
}
function rail({at,box,quad,bar,face},seed){
  box(0,.818,3.421,.052,1.989,2.039,steel);
  for(const x of [-1.659,1.659]){
    box(x,.818,.051,.051,-.32,2.007,steel);
    box(x,.818,.084,.862,-.12,.059,black);
  }
  for(let j=0;j<8;j++){
    const x=-1.415+.404*j,z=.893+j*.048,c=colors[(seed+j*3)%10],b=(j+seed)%3?.454:1.039;
    const p=(a,h)=>at(x+a,h,z);
    bar(x,1.998,x,1.829,z,.012,steel);
    for(const d of [-1,1]){
      bar(x,1.842,x+d*.228,1.711,z,.019,tan);
      quad(p(.129*d,1.762),p(.248*d,1.715),p(.319*d,1.505),p(.156*d,1.47),c,.89);
    }
    quad(p(-.216,b),p(.212,b),p(.152,1.742),p(-.152,1.742),c);
    if(j%2){
      for(const d of [-1,1])bar(x,1.394,x+.141*d,1.568,z+.009,.026,white);
    }else face(x-.171,x+.171,b+.073,b+.112,z+.008,white);
  }
}
function stock(f,s){
  const {box,face,bar,disk}=f,{seed:k,kind}=s;
  if(kind===1){rail(f,k);return;}
  for(const u of [-1.627,1.627])for(const v of [.457,1.287])box(u,v,.061,.061,-.367,.723,steel);
  box(0,.87,3.51,1.082,.699,.789,0x6f4636);
  const fabric=[navy,black,0x533548,0xd69140,0xc1bbb0][k%5];
  if(k%3)face(-1.749,1.749,.151,.793,1.423,fabric);
  box(0,.87,3.514,1.085,.784,.807,fabric);
  for(let i=0;i<5;i++){
    const u=-1.346+.673*i,j=(k+i*11)%10,t=1.213+j*.035;
    if(kind===0){
      // Mixed-goods cartons on a long table.
      box(u,.923,.634,.753,.806,1.081,tan);
      for(let a=-1;a<=1;a++){
        const x=u+a*.188;
        box(x,.994,.17,.384,1.091,1.144+(j+a+2)%3*.061,colors[(j+a+1)%10]);
      }
      face(u-.262,u+.262,.862,1.039,1.312,0xe8c388);
    }else if(kind===2){
      box(u,.991,.584,.548,.805,t+.311,black);
      disk(u,1.074,1.27,.197,0x515160);
      disk(u,1.074,1.278,.101,black);
      disk(u,t+.102,1.27,.082,j%2?steel:tan);
    }else if(kind===3){
      // Ankle boots and shoeboxes.
      box(u,.928,.62,.612,.807,1.019,colors[j]);
      face(u-.282,u+.277,.946,.983,1.239,white);
      for(const a of [-.123,.123]){
        const c=j%2?0x6c4128:0x292c34;
        box(u+a,.909,.187,.281,1.024,t,c);
        box(u+a,1.054,.188,.248,1.022,1.127,c);
      }
    }else if(kind===4){
      // Stacked denim and knits.
      for(let a=0;a<3+j%3;a++)box(u+.023*(a%2),.911,.562,.639,.807+.075*a,.88+.075*a,
        i%2?[navy,0x49729a,0x334067][a%3]:colors[(j+2*a)%10]);
    }else if(kind===5){
      box(u,.855,.61,.684,.805,1.014,0x624127);
      box(u,.855,.569,.646,1.015,1.14,[0xdd5325,0x7baf39,0xe4ab35][j%3]);
      for(let a=-2;a<=2;a++)disk(u+a*.105,1.087+.041*Math.sin(a*13+j),1.181,.061,
        [0xe47c31,0xa3c347,0xead647][j%3],6);
    }else{
      const color=colors[j];
      box(u,1.055,.584,.333,.804,1.225,color);
      for(const d of [-1,1])bar(u+.179*d,1.211,u+.079*d,1.409,1.187,.036,0x522923);
      box(u,1.187,.157,.037,1.374,1.409,0x522923);
      face(u-.201,u+.201,1.114,1.138,1.228,white);
    }
  }
}
function truck({box,face,disk},s,detail){
  const paint=[0xf4e7c4,0x80373d,0xe3a444,0x517791][Math.abs(s.seed)%4];
  box(0,0,4.886,1.935,.293,1.08,paint);
  box(.541,0,3.806,1.965,.949,2.147,paint);
  box(-1.818,0,.885,1.771,1.027,1.911,0x324855);
  box(-1.809,0,1.103,1.837,1.901,1.976,paint);
  if(!detail)return;
  box(.514,.998,2.41,.044,1.059,1.863,black);
  box(.514,1.126,2.488,.335,1.851,1.921,steel);
  box(.514,1.128,2.422,.34,1.063,1.121,white);
  for(const x of [-1.647,1.472])for(const side of [-1,1]){
    box(x,side*.873,.655,.261,-.047,.399,black);
    disk(x,.257,1.018*side,.338,black,12);
    disk(x,.257,1.023*side,.193,steel,8);
  }
  face(-1.308,2.388,.777,.858,.989,white);
  box(-2.437,0,.144,1.923,.36,.534,steel);
  box(-2.448,0,.098,1.513,.691,.808,white);
}
function office({box,face}){
  const orange=0xe76724;
  box(0,0,6.101,2.429,-.322,2.645,white);
  for(let j=0;j<12;j++){
    const u=-3.047+.508*j;
    box(u+.143,0,.274,2.462,-.295,2.604,orange);
    box(u+.141,0,.04,2.509,-.226,2.629,0xc45f2a);
  }
  for(const h of [.069,2.548])box(0,0,6.19,2.536,h,h+.138,steel);
  for(const x of [-3,3])box(x,0,.126,2.54,-.263,2.646,steel);
  box(-2.143,1.256,.911,.139,.204,2.294,navy);
  box(-2.414,1.361,.124,.086,1.021,1.073,steel);
  box(.512,1.246,2.742,.234,.873,2.153,navy);
  face(-.771,1.806,.98,2.057,1.374,0x607986);
  face(-.771,1.806,.98,1.81,1.386,0x354456);
  box(.511,1.377,.078,.102,.93,2.085,steel);
  box(.511,1.39,2.934,.454,.857,.955,white);
  box(.511,1.494,3.014,.632,2.122,2.194,navy);
  box(.511,1.646,2.944,.227,2.192,2.61,white);
}
export function fleaMesh(site,detail){
  const q=createMeshBuilder();
  for(const s of site.stalls){
    const f=setup(q,s);
    if(s.covered)tent(f,s.seed,detail);
    if(detail)stock(f,s);
    else{
      f.box(0,.87,3.51,1.081,.18,.917,s.kind===1?colors[s.seed%10]:tan);
      if(s.covered)for(const u of [-1.884,1.884])f.box(u,1.476,.06,.06,-.36,2.41,steel);
    }
  }
  for(const s of site.vans)truck(setup(q,s),s,detail);
  office(setup(q,site.office));
  const {box}=setup(q,site.board);
  for(const x of [-1.57,1.57])box(x,0,.176,.176,-.354,4.47,navy);
  box(0,0,4.05,.181,1.69,4.441,red);
  return q.build();
}
