// Fair Haven Branch, 182 Grand Avenue. CT 1160186 has its north edge last and entrance on the east.
// Sources: NHFPL FY2018 branch photo, Group C signage study and New Haven Arts' 1917 and 2026 photos.
// Openings and trim are scaled from photographs. The lot side and street front carry the observed details.
import { ShapeUtils,Vector2 } from 'three';
import { elevation } from './stonework.js';

const brick=0x995640,ink=0x302c32,stone=0xdcc6ad,beige=0xba9882,cream=0xffeed5;
const teal=0x337eaa,blue=0x205480,steel=0x53657a,peach=0xe0ab91;

// Single-line capitals for engraved stone, the bilingual directory and canopy lettering.
const letters={
  A:'60020464 4143',B:'60000314243330 3344536360',C:'14030010606354',
  D:'60000314546360',E:'04006064 3033',F:'600004 3033',G:'140300106063543432',
  H:'0060 0464 3034',I:'0004 0262 6064',L:'006064',M:'6000320464',
  N:'60006404',O:'100103145463615010',P:'60000314243330',R:'60000314243330 3264',
  S:'1403011020314354636150',T:'0004 0262',U:'005061635404',V:'006204',W:'0060326404',X:'0064 0460',
  Y:'003204 3262',9:'1433301001031464',7:'000461',1:'110262 6064',8:'3010010314345463615030 3034',2:'10010314246064',
  ' ':'',
};
function engrave(q,f,u,y,d,w,h,str,color,vertical=false){
  const step=w/(str.length*6-2),r=h/12;
  const pt=(a,b)=>vertical?f.at(u+b,y-a,d):f.at(u+a,y+b,d);
  for(let k=0;k<str.length;k++)for(const path of letters[str[k]].split(' ')){
    for(let j=2;j<path.length;j+=2){
      const x=i=>w/2-(k*6+Number(path[i+1]))*step,t=i=>h*(.5-Number(path[i])/6);
      const a=x(j-2),b=t(j-2),c=x(j),v=t(j),length=Math.hypot(a-c,b-v);
      const dx=(v-b)*r/length,dy=(a-c)*r/length;
      q.quad([pt(a+dx,b+dy),pt(c+dx,v+dy),pt(c-dx,v-dy),pt(a-dx,b-dy)],color);
    }
  }
}

function courses(f,ground,roof,seed){
  const {rect,l}=f;
  const tones=[0x8d4938,0xac6246,0x824938,0x99503c,0x9c5943,0xad6c52];
  // Sample individual brick faces over the running bond instead of tessellating every mortar joint.
  for(let j=0;j<56;j++){
    const y=ground+j*.144;
    if(y+.13>=roof)break;
    for(let i=0;i<l/.37;i++){
      const a=-l/2+(i+.5*(j%2))*.37;
      seed=(1664525*seed+1013904223)>>>0;
      if(seed%6||a+.35>l/2)continue;
      rect(a,a+.35,y,y+.126,.009,tones[(seed>>>9)%6]);
    }
  }
}

function windowBay(f,u,y,h,w,detail,cols=3,rows=5){
  const {box,rect}=f;
  box(u,w+.085,y-.08,h+.07,.065,0x734234);
  rect(u-w,u+w,y,h,.083,ink);
  box(u,w+.095,y-.15,y+.012,.21,stone);
  if(!detail){rect(u-w+.08,u+w-.08,y+.08,h-.08,.108,steel);return;}
  const dx=(2*w-.1)/cols,dy=(h-y-.1)/rows;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const a=u-w+.05+i*dx,b=y+.05+j*dy;
    rect(a+.018,a+dx-.018,b+.018,b+dy-.018,.103,[0x384253,0x47525e,0x53687a,0x617886,0x778995,0x899fa9][j]);
    if(j===rows-1)rect(a+.018,a+dx-.018,b+dy-.14,b+dy-.018,.12,0x38404b);
  }
  box(u,w+.06,h-.05,h+.06,.17,0x492e2c);
  for(const side of [-1,1])box(u+side*(w+.055),.054,y,h,.17,0x874532);
}

function cornice(f,y,roof){
  const {box,l}=f,r=l/2;
  for(const [lo,hi,d,col] of [[1.11,1.36,.125,beige],[2.51,2.61,.17,stone]]){
    box(0,r,y+lo,y+hi,d,col);
  }
  for(const [lo,hi,d,col] of [[1.47,1.26,.09,0x66372f],[1.29,1.18,.17,beige],
    [1.18,1.04,.27,stone],[1.04,.91,.41,beige],[.91,.82,.44,stone],[.012,-.06,.08,steel]]){
    box(0,r,roof-lo,roof-hi,d,col,-.13);
  }
}

function street(q,f,y,roof,detail){
  const {box,rect}=f;
  for(const side of [-1,1]){
    const u=side*5.17;
    windowBay(f,u,y+2.73,y+6.22,.79,detail,3,6);
    windowBay(f,u,y+.23,y+1.04,.69,detail,3,1);
    box(u,.12,y+6.28,y+6.76,.145,stone);
    windowBay(f,side*2.03,y+2.72,y+4.32,.305,detail,1,3);
  }
  // The former central opening is infilled in the later frontage photos.
  box(0,1.23,y-.15,roof-1.48,.12,peach);
  box(0,2.15,roof-2.07,roof-1.31,.24,stone);
  if(detail){
    engrave(q,f,0,roof-1.63,.27,3.48,.18,'FREE PUBLIC LIBRARY',ink);
    engrave(q,f,0,roof-1.88,.27,2.6,.112,'FAIR HAVEN BRANCH',ink);
    box(6.97,.43,y+.73,y+1.08,.13,stone);
    engrave(q,f,6.97,y+.9,.16,.63,.14,'1917',ink);
  }
  // Grand Avenue identification sign on two powder-blue legs.
  const d=5.4;
  for(const x of [-1.11,1.11])box(x,.06,y-.5,y+1.15,d,teal,d-.12);
  box(0,1.36,y+1.08,y+2.66,d+.03,cream,d-.12);
  rect(-1.21,1.21,y+1.68,y+2.02,d+.045,0x17664e);
  if(detail){
    for(const [t,h,w,str] of [[2.49,.085,2.33,'NEW HAVEN FREE PUBLIC LIBRARY'],[2.26,.153,2.37,'FAIR HAVEN BRANCH'],
      [1.85,.146,1.93,'182 GRAND AVE'],[1.5,.083,2.14,'BIBLIOTECA PUBLICA DE NEW HAVEN'],
      [1.27,.11,2.28,'SUCURSAL DE FAIR HAVEN']]){
      engrave(q,f,0,y+t,d+.067,w,h,str,t===1.85?cream:0x17664e);
    }
  }
}

function lot(f,y,detail){
  const {box,rect}=f;
  for(const u of [-5.31,-3.57,-.87,.87,3.57,5.31]){
    box(u,.82,y+2.68,y+6.67,.04,0x783e32);
    windowBay(f,u,y+3.91,y+6.44,.535,detail,2,4);
    windowBay(f,u,y+.15,y+1.04,.53,detail,2,1);
  }
  for(const k of [-1,1]){
    box(k*4.43,.235,y+3.02,y+3.23,.32,steel);
    rect(k*4.43-.19,k*4.43+.19,y+2.98,y+3.065,.33,cream);
  }
  // Blue railing at the basement window well.
  for(let i=-3;i<=3;i++)box(i*2,.042,y-.2,y+1.04,1.02,blue,.94);
  for(const t of [.12,1])box(0,6,y+t,y+t+.055,1.03,teal,.94);
  if(detail)for(let i=-36;i<=36;i++)box(i/6,.014,y+.15,y+1,.999,blue,.96);
}

function canopy(q,faces,y,top,detail){
  const [north,east,south]=faces;
  for(const f of faces){
    const {box,l,rect}=f;
    const r=l/2;
    rect(-r,r,y+2.51,top,0,peach);
    box(0,r,top-.13,top+.02,.13,stone,-.14);
    box(0,r,y+2.46,y+2.69,.12,cream);
  }
  // Leave the portico open between the painted posts and striped piers.
  const {at,box}=east,r=east.l/2;
  const slab=(v,col)=>q.quad([at(-r,v,-2.28),at(r,v,-2.28),at(r,v,.1),at(-r,v,.1)],col);
  slab(y+2.47,beige);slab(y+.11,steel);
  for(const f of [north,south]){
    const k=f===north?1:-1;
    const left=k===1?-f.l/2:-f.l/2+2.27;
    const right=k===1?f.l/2-2.27:f.l/2;
    f.rect(left,right,y-.52,y+2.56,0,peach);
    f.box((left+right)/2,(right-left)/2,y+1.17,y+1.44,.05,stone);
    for(const dx of [.29,2.05]){
      const u=k*(f.l/2-dx);
      f.box(u,.21,y-.46,y+2.51,.01,peach,-.42);
      f.box(u,.22,y+1.17,y+1.44,.04,stone,-.45);
    }
    f.box(k*(f.l/2-.19),.085,y-.34,y+2.51,.24,teal,.07);
  }
  windowBay(north,-1.14,y+2.8,y+6.5,.78,detail,3,4);
  east.rect(-r,r,y-.5,y+2.53,-2.22,beige);
  box(0,1.04,y,y+2.35,-2.15,stone,-2.22);
  for(const side of [-1,1]){
    const u=side*.475;
    box(u,.469,y+.1,y+2.29,-2.08,blue,-2.15);
    east.rect(u-.33,u+.33,y+1.18,y+2.08,-2.06,ink);
    box(side*.083,.032,y+.95,y+1.36,-1.994,stone,-2.07);
    box(side*1.34,.105,y-.16,y+2.47,.22,teal,.012);
  }
  box(-1.12,.046,y+1.06,y+1.19,-2.127,ink,-2.22);
  for(const [f,u,r] of [[north,.77,1.22],[east,0,1.43],[south,-1.38,1.05]]){
    f.box(u,r,y+2.61,y+6.38,.18,blue);
    f.rect(u-r,u+r,y+4.59,y+6.38,.197,0x497ba2);
    for(let i=1;i<4;i++)f.rect(u-r+r*i/2-.009,u-r+r*i/2+.009,y+2.61,y+6.38,.218,steel);
    if(!detail)continue;
    if(f===north){
      engrave(q,f,u+.35,y+3.7,.243,1.79,.36,'NHFPL',cream,true);
      engrave(q,f,u-.46,y+3.7,.243,1.62,.112,'FAIR HAVEN',0xf7ca67,true);
    }else for(const [t,str] of [[5.64,'EXPANDING MINDS'],[5.31,'AMPLIANDO MENTES'],
      [3.94,'UNLEASHING POTENTIAL'],[3.61,'LIBERANDO POTENCIAL']]){
      engrave(q,f,u,y+t,.245,r*1.72,.136,str,cream);
    }
  }
}

function libraryRoof(q,ring,front,y,detail){
  // Triangulate the measured perimeter, including the shallow east projection.
  const pts=ring.slice(0,-1).map(([x,z])=>new Vector2(x,z));
  for(const indices of ShapeUtils.triangulateShape(pts,[])){
    const tri=indices.map(i=>[pts[i].x,y,pts[i].y]);
    q.quad([...tri,tri[2]],0x525662);
  }
  const {at,box}=front;
  box(-4.24,.48,y-.01,y+1.12,-9.2,brick,-10.1);
  box(-4.24,.42,y+1.12,y+1.35,-9.26,ink,-10.05);
  box(-4.24,.53,y+1.35,y+1.46,-9.15,stone,-10.15);
  // Two fields of south-tilted photovoltaics, laid out from CT's 2023 orthophoto.
  for(const start of [1.8,16.43]){
    const panel=(a,b,c,d,low,high,col)=>{
      q.quad([at(a,y+low,-d),at(b,y+low,-d),at(b,y+high,-c),at(a,y+high,-c)],col);
    };
    panel(-6.1,5.4,start,start+10.66,.027,.027,0x79899a);
    const n=detail?10:1;
    for(let j=0;j<6;j++)for(let i=0;i<n;i++){
      const a=-6.1+i*11.5/n,b=start+j*1.78;
      panel(a+.03,a+11.5/n-.03,b+.03,b+1.73,.055,.176,(i+j)%3?0x27394f:0x2d4259);
    }
  }
}

export function fairFronts(q,s,detail=true){
  if(s.id!==1160186)return false;
  const ring=s.polygons[0][0],y=s.base+.14,top=s.roof;
  const faces=ring.slice(1).map((b,i)=>elevation(q,ring[i],b));
  for(const i of [0,4,5,6,7]){
    const f=faces[i],r=f.l/2;
    f.rect(-r,r,y-1.19,top,0,brick);
    if(detail)courses(f,y,top,81+i);
    if(i===0||i===7)cornice(f,y,top);
    else{
      f.box(0,r,y+1.11,y+1.36,.125,beige);
      f.box(0,r,y+2.51,y+2.61,.17,stone);
      f.box(0,r,top-.13,top+.02,.13,stone,-.14);
    }
    if(i===4)for(const u of [-3.55,0,3.55])windowBay(f,u,y+3.91,y+6.44,.72,detail);
  }
  street(q,faces[7],y,top,detail);
  lot(faces[0],y,detail);
  canopy(q,faces.slice(1,4),y,top,detail);
  libraryRoof(q,ring,faces[7],top,detail);
  return true;
}
