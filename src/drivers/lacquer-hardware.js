// Leon Lacquer's stamped, soldered and repurposed signature equipment, in socket space.
import {Float32BufferAttribute, BufferGeometry, ShapeUtils, Vector2, Vector3} from 'three';

const iron=0x433d43, ink=0x232125, nick=0xad9f8d, steel=0x81787a, buff=0xb48359;
const brass=0x8d6348, leather=0x463231, tar=0x262326, dry=0xb6a48e;

export function hardware(k,z,y,w,r=.006){
  k.disc(tar,z,y,r*1.32,w+.001);
  k.disc(brass,z,y,r,w+.002);
  k.p(ink,[[z-r*.75,y+.0012],[z+r*.75,y-.002],[z+r*.76,y-.0001],[z-r*.73,y+.0026]],w+.004);
}

export function panel(k,col,z,y,length,height,width){
  k.p(col,[[z-length,y-height*.65],[z-length*.82,y-height],[z+length*.87,y-height],
    [z+length,y-height*.58],[z+length,y+height*.63],[z+length*.84,y+height],
    [z-length*.77,y+height],[z-length,y+height*.63]],width);
}

function roundSurface(stamp,color,positions){
  const surface=new BufferGeometry();
  surface.setAttribute('position',new Float32BufferAttribute(positions,3));
  surface.computeVertexNormals();
  stamp(color,surface.attributes.position,surface.attributes.normal);
  surface.dispose();
}

// Join rings into a solid with returning bore, turn marks or a roller's flanged axle.
export function lathe(stamp,rings,place,count=36){
  function vertex([h,r],i){
    const theta=Math.PI*2*(i%count)/count;
    const runout=1+.004*Math.sin(theta*13+h*24)+.003*Math.sin(theta*7);
    return place(r*Math.cos(theta)*runout,r*Math.sin(theta)*runout,h);
  }
  for(let j=1;j<rings.length;j++){
    const points=[];
    for(let i=0;i<count;i++){
      const a=vertex(rings[j-1],i),b=vertex(rings[j-1],i+1);
      const c=vertex(rings[j],i+1),d=vertex(rings[j],i);
      points.push(...a,...b,...c,...a,...c,...d);
    }
    roundSurface(stamp,rings[j][2],points);
  }
}

export function cable(stamp,points,thickness,color){
  for(let i=1;i<points.length;i++){
    const start=new Vector3(...points[i-1]);
    const along=new Vector3(...points[i]).sub(start);
    const length=along.length();
    along.divideScalar(length);
    const up=Math.abs(along.y)>.91?new Vector3(1,0,0):new Vector3(0,1,0);
    const across=up.cross(along).normalize(),normal=along.clone().cross(across);
    const radius=Array.isArray(thickness)?thickness[i-1]:thickness;
    const end=Array.isArray(thickness)?thickness[i]:thickness;
    const rings=[[-radius*.19,0],[-radius*.28,radius,color],[length+end*.28,end,color],
      [length+end*.19,0,color]];
    lathe(stamp,rings,(x,y,z)=>start.clone().addScaledVector(across,x)
      .addScaledVector(normal,y).addScaledVector(along,z).toArray(),10);
  }
}

export function bevel(stamp,outline,thickness,palette){
  if(!ShapeUtils.isClockWise(outline.map(p=>new Vector2(...p))))outline=[...outline].reverse();
  const center=outline.reduce(([x,y],[u,v])=>[x+u/outline.length,y+v/outline.length],[0,0]);
  const edge=(index,w,s)=>{
    const [z,y]=outline[index%outline.length];
    return [w,center[1]+s*(y-center[1]),center[0]+s*(z-center[0])];
  };
  const rim=[[-thickness*.5,.83],[-thickness*.39,1],[thickness*.39,1],[thickness*.5,.83]];
  for(let j=1;j<rim.length;j++){
    const xyz=[];
    for(let i=0;i<outline.length;i++){
      const a=edge(i,...rim[j-1]),b=edge(i+1,...rim[j-1]),c=edge(i+1,...rim[j]),d=edge(i,...rim[j]);
      xyz.push(...a,...b,...c,...a,...c,...d);
    }
    roundSurface(stamp,palette[j-1],xyz);
  }
  const surface=ShapeUtils.triangulateShape(outline.map(p=>new Vector2(...p)),[]);
  for(const side of [-1,1]){
    const xyz=[];
    for(const triangle of surface){
      const [a,b,c]=triangle;
      const order=side>0?[a,c,b]:triangle;
      for(const i of order)xyz.push(...edge(i,side*thickness*.5,.83));
    }
    roundSurface(stamp,palette[side<0?0:2],xyz);
  }
}

export function bore(stamp,x,y,z,r,finish){
  lathe(stamp,[[z-r*.84,r*.92],[z-r*.42,r,iron],[z-r*.14,r,nick],[z,r*.85,finish],
    [z,r*.67,steel],[z-r*.13,r*.63,ink],[z-r*.92,r*.58,tar],[z-r*1.27,0,tar]],
    (u,v,h)=>[x+u,y+v,h]);
}

export function paintFlake(stamp,positions,center,color,roller=true){
  const normals=positions.map((v,i)=>{
    if(i%3===0)return roller?0:v/.055;
    if(i%3===1)return roller?v/.09:0;
    return (v-center)/(roller?.09:.055);
  });
  for(let i=0;i<positions.length;i+=9){
    const a=new Vector3(...positions.slice(i,i+3)),b=new Vector3(...positions.slice(i+3,i+6));
    const c=new Vector3(...positions.slice(i+6,i+9)),n=new Vector3(...normals.slice(i,i+3));
    if(b.sub(a).cross(c.sub(a)).dot(n)>=0)continue;
    for(let j=0;j<3;j++){
      [positions[i+3+j],positions[i+6+j]]=[positions[i+6+j],positions[i+3+j]];
      [normals[i+3+j],normals[i+6+j]]=[normals[i+6+j],normals[i+3+j]];
    }
  }
  stamp(color,new Float32BufferAttribute(positions,3),new Float32BufferAttribute(normals,3));
}

export function rollerMark(stamp,center,half,rad,alt){
  for(let band=0;band<3;band++){
    for(let i=0;i<68;i++){
      const a=i*Math.PI*2/68,b=(i+1)*Math.PI*2/68;
      const offset=(band-1)*half*.64;
      const radius=rad+.00072;
      const rag=.004*Math.sin(i*2.07)+.003*Math.cos(i*1.31);
      const phase=alt?band*.44:band*.24;
      const stripe=(t,d)=>[offset+.018*Math.sin(t+phase)+.009*Math.cos(t*2-phase)+d,
        radius*Math.cos(t),center+radius*Math.sin(t)];
      const lo=alt?.014:.011,hi=alt?.015:.019;
      const p=stripe(a,-lo-rag),q=stripe(b,-lo+.003*Math.sin((i+1)*2.75));
      const r=stripe(b,hi-.002*Math.cos((i+1)*4.21)),s=stripe(a,hi-rag*.69);
      const dull=Math.sin(i*2.49+band)*Math.cos(i*.82)<-.68;
      const color=dull?0x60443a:alt?(band===1?0xc1a68f:0xa16947):(band===1?0xa4603d:0x9a7966);
      paintFlake(stamp,[...p,...q,...r,...p,...r,...s],center,color);
    }
  }
}

export function glyph(k,z,y,w,alt,n){
  // Two hand-laid speed lines and a few hardened paint flecks on the enamel.
  const {p}=k, color=alt?dry:buff;
  p(color,[[z-.021,y-.013],[z+.024,y+.003],[z+.028,y+.009],
    [z+.041,y+.010],[z+.027,y-.001],[z-.022,y-.015]],w);
  p(nick,[[z-.015,y-.009],[z+.031,y+.012],[z+.036,y+.015],[z+.013,y+.008]],w+.001);
  for(let i=0;i<n;i++){
    const u=z+.022*Math.sin(i*1.93),v=y+.010*Math.cos(i*2.37);
    const a=.00062+.00097*(.5+.5*Math.sin(i*3.77));
    p(i%4?color:dry,[[u-a,v],[u+a,v-a*.3],[u+a*.52,v+a*.81],[u-a*.42,v+a*.64]],w+.0014);
  }
}

export function pistolGrip(k,alt){
  const {p,wire}=k;
  p(iron,[[-.079,.056],[-.025,.045],[.036,.029],[.017,-.011],[.002,-.086],[-.006,-.105],
    [-.061,-.113],[-.079,-.105],[-.072,-.083],[-.050,-.017],[-.063,.018]],.039);
  const plate=alt?ink:leather;
  p(plate,[[-.056,.020],[-.014,.021],[.006,.008],[-.014,-.090],[-.026,-.100],
    [-.063,-.106],[-.063,-.084],[-.045,-.028]],.043);
  for(let i=0;i<13;i++){
    const z=-.042-i*.00155,y=-.014-i*.0057;
    p(i%3?tar:iron,[[z,y],[z+.047,y+.008],[z+.047,y+.006],[z,y-.002]],.0445);
  }
  if(alt){
    p(buff,[[-.070,-.102],[-.008,-.096],[.002,-.102],[-.018,-.115],[-.064,-.117]],.048);
  }else{
    p(brass,[[-.081,-.098],[-.068,-.108],[-.007,-.096],[-.010,-.108],[-.063,-.120],
      [-.080,-.113]],.050);
  }
  wire(iron,[[.006,-.023],[.028,-.031],[.073,-.025],[.084,-.014],[.091,.037]],.0052);
  wire(steel,[[.051,.031],[.039,.015],[.044,-.003],[.052,-.010]],.0039);
  hardware(k,-.025,.008,.043,.0044);
  hardware(k,-.050,-.075,.045,.0047);
}

export function handGrip(k,stamp,alt,index){
  const {shaft,wire}=k;
  const foot=index===2?-.176:-.133;
  shaft(iron,foot,.171,.0205);
  shaft(alt?ink:leather,-.128,.111,.0237);
  for(let j=0;j<18;j++){
    const z=-.125+j*.0127;
    if(alt){
      const lead=j%3===1?.003:-.001;
      wire(steel,[[z-.004,-.022],[z+.004,-.015],[z+.007,.012],[z+lead,.023]],.0019);
      shaft(ink,z-.0005,z+.0025,.0245);
    }else shaft(j%4===1?0x574039:leather,z,z+.0106,.0246);
  }
  lathe(stamp,[[foot-.015,0],[foot-.015,.020,iron],[foot-.008,.027,buff],[foot+.012,.028,brass],
    [foot+.020,.024,iron],[foot+.026,.0205,ink]],(x,y,z)=>[x,y,z]);
  shaft(nick,.116,.140,.0275);
  shaft(brass,.135,.160,.024);
  shaft(steel,.155,.205,.0205);
  if(alt){
    k.loop(buff,foot+.006,-.022,.013,.0035);
    wire(brass,[[foot+.004,-.032],[foot+.005,-.051],[foot+.012,-.070]],.0032);
    for(let i=0;i<6;i++){
      const d=(i-2.5)*.0016;
      wire(i%2?brass:dry,[[foot+.012,-.065],[foot+.013+d,-.078],[foot+.023+d*2,-.101]],.0011);
    }
  }
}
