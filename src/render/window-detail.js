import {tube,rod} from '../parts/pieces.js';

// Project a small section into the plane of the frame. Ray samples follow the exported glass,
// including raked and trapezoidal panes. All hardware stays on its host during the change.
function projection(piece,side){
  const {indices,positions:v}=piece;
  const axis=side?0:2, across=2-axis;
  const point=(x,y,lift=0)=>{
    let best=-Infinity;
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
      const ux=v[b+across]-v[a+across],uy=v[b+1]-v[a+1];
      const vx=v[c+across]-v[a+across],vy=v[c+1]-v[a+1];
      const dx=x-v[a+across],dy=y-v[a+1],det=ux*vy-uy*vx;
      if(Math.abs(det)<1e-8)continue;
      const s=(dx*vy-dy*vx)/det,t=(ux*dy-uy*dx)/det;
      if(s<-.0001||t<-.0001||s+t>1.0001)continue;
      const d=(1-s-t)*v[a+axis]+s*v[b+axis]+t*v[c+axis];
      best=Math.max(best,d*(side||1));
    }
    if(!Number.isFinite(best))return null;
    return side?[(best+lift)*side,y,x]:[x,y,best+lift];
  };
  return point;
}

function frame(out,project,corners){
  // Separate pieces leave the corners square. Skip an unsupported edge rather than bridging empty air.
  for(let i=0;i<corners.length;i++){
    const [x,y]=corners[i],[u,v]=corners[(i+1)%corners.length];
    const points=[0,.33,.67,1].map(t=>project(x+(u-x)*t,y+(v-y)*t,.006));
    if(!points.every(Boolean))continue;
    out.push(tube('rubber',points,.011,{sides:5,finish:'rubberSeal',detail:.22}));
  }
}

function wipers(out,at,x0,x1,y0,y1){
  const width=x1-x0,h=y1-y0;
  if(width<.38||h<.205)return;
  const n=width>.83?2:1;
  for(let i=0;i<n;i++){
    const w=width/n;
    const left=x0+w*i;
    const y=y0+h*.12,x=left+w*.16;
    const start=at(x,y,.015),end=at(x,y+h*.63,.015);
    if(!start||!end)continue;
    const slope=(end[2]-start[2])/(h*.63);
    const vertical=Math.hypot(1,slope);
    const reach=Math.min(w*.706,h*vertical*.82);
    const angle=Math.min(1.23,Math.asin(Math.min(.99,h*.84*vertical/reach)));
    const sweep={pivot:start,slope,angle};
    const p=(t,dy,bias)=>at(x+t*reach,y+dy*h,bias);
    const blade=[p(.24,.054,.022),p(.61,.07,.022),p(1,.084,.022)];
    const arm=[start,p(.15,.013,.041),p(.35,.052,.044),p(.58,.068,.034)];
    if(![...blade,...arm].every(Boolean))continue;
    const rubber={sides:5,finish:'wiper',detail:.19,sweep};
    out.push(rod('iron',[.023,.024,.035,'z',10],start,{finish:'fastener'}),
      tube('rubber',blade,.009,rubber),tube('iron',arm,.008,rubber));
  }
}

function bellows(out,part,piece){
  // The stock coupe has continuous glazing under three distinct cut steel panels.
  if(part.name==='windshield'){
    const point=projection(piece,0);
    frame(out,point,[[-.658,-.073],[.658,-.073],[.539,.181],[-.539,.181]]);
    wipers(out,point,-.627,.627,-.065,.175);
  }
  if(part.name==='rearWindow'){
    const reverse=projection({...piece,positions:piece.positions.map((v,i)=>i%3===2?-v:v)},0);
    const point=(x,y,z)=>{
      const p=reverse(x,y,z);
      if(p)p[2]*=-1;
      return p;
    };
    frame(out,point,[[-.55,-.05],[.55,-.05],[.441,.184],[-.441,.184]]);
    for(let j=0;j<7;j++){
      const y=-.027+j*.03,w=.524-j*.014;
      const path=[-1,-.6,0,.6,1].map(a=>point(w*a,y,.003));
      if(path.every(Boolean))out.push(tube('copper',path,.0013,{sides:3,detail:.093}));
    }
  }
  const left=part.name==='roof'?-.556:part.name==='rearWindow'?-1.08:.223;
  const right=part.name==='roof'?.185:part.name==='rearWindow'?-.684:.454;
  const z=part.car.p[2];
  for(const side of [-1,1]){
    const project=projection(piece,side);
    const front=part.name==='windshield';
    const corners=[[left-z,-.113],[right-z,-.113],[right-z,front?-.025:.112],[left-z,front?.121:.132]];
    frame(out,project,corners);
  }
}

// Extract the outboard face of a boxed or bevelled pane. Inset the weather strip to clear the bevel.
function trim(out,part,piece){
  const {positions:v}=piece;
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<v.length;i++){
    const j=i%3;
    lo[j]=Math.min(lo[j],v[i]);
    hi[j]=Math.max(hi[j],v[i]);
  }
  const [dx,h,dz]=lo.map((x,i)=>hi[i]-x);
  const side=dz>dx?(Math.sign((hi[0]+lo[0])*.5+part.car.p[0]*Math.sign(part.side||1))||1):0;
  const rear=!side&&(/back|rear/i.test(part.name)||part.car.p[2]+(hi[2]+lo[2])*.5<-.65);
  if(rear||h<.153||Math.max(dx,dz)<.25||piece.indices.length>156)return;
  const project=projection(piece,side);
  const axis=side?2:0;
  const l=lo[axis]+.028,r=hi[axis]-.028,y=lo[1]+.027,t=hi[1]-.027;
  const mid=project((l+r)/2,(y+t)/2);
  if(!mid)return;
  frame(out,project,[[l,y],[r,y],[r,t],[l,t]]);
  if(!side&&/cab|screen|roof|wind/i.test(part.name))wipers(out,project,l,r,y,t);
}

export function windowDetail(part,owner){
  const hardware=[];
  if(part.axle)return hardware;
  for(const piece of part.shape){
    if(piece.kind!=='forged'||piece.color!=='glass')continue;
    if(owner==='hellblock'&&['windshield','roof','rearWindow'].includes(part.name))bellows(hardware,part,piece);
    else trim(hardware,part,piece);
  }
  return hardware;
}
