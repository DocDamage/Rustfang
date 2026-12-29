// Shape primitives shared by the two signature workshops. Dimensions stay in the existing grip space.
import {BufferGeometry,Float32BufferAttribute,Vector3} from 'three';

const metal=0x676c6b,black=0x25282b,steel=0xa6a59a;
const TAU=Math.PI*2;

function band(stamp,color,a,b,n){
  const position=new Float32Array(n*6),faces=[];
  for(let i=0;i<n;i++){
    position.set(a(i),i*3);
    position.set(b(i),(i+n)*3);
    const j=(i+1)%n;
    faces.push(i,j,j+n,i,j+n,i+n);
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(position,3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  const panels=geometry.toNonIndexed();
  stamp(color,panels.attributes.position,panels.attributes.normal);
  panels.dispose();geometry.dispose();
}

// Axial profiles may turn inward to form a real rim and recess on the end of a tube.
export function turning(stamp,x,y,rings,sides=28,aspect=1,scar=.005){
  const circle=([z,r],j)=>{
    const theta=j*TAU/sides;
    const radius=r*(1+scar*Math.sin(theta*9+z*74)+scar*.45*Math.sin(theta*5-z*38));
    return [x+radius*Math.cos(theta)*aspect,y+radius*Math.sin(theta),z];
  };
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],b=rings[i];
    band(stamp,b[2],j=>circle(a,j),j=>circle(b,j),sides);
  }
}

export function aperture(stamp,x,y,z,r,col,edge){
  turning(stamp,x,y,[
    [z-.046,r*.81],[z-.035,r*.84,black],[z-.023,r*.96,col],[z-.006,r,edge],[z,r*.89,edge],
    [z,r*.67,steel],[z-.010,r*.57,black],[z-.032,r*.54,black],[z-.034,.0002,0x101319],
  ],24);
  return [x,y,z];
}

export function rim(stamp,x,y,z,r,thickness,color,edge){
  turning(stamp,x,y,[
    [z-thickness,r*.82],[z-thickness,r*.94,color],[z-thickness*.55,r,color],
    [z+thickness*.47,r,edge],[z+thickness,r*.88,edge],[z+thickness,r*.76,black],
    [z-thickness,r*.79,color],[z-thickness,r*.82,edge],
  ],36);
}

export function hex(stamp,x,y,z,r,color=metal){
  turning(stamp,x,y,[
    [z-.007,r*.72],[z-.007,r,black],[z+.003,r,color],[z+.009,r*.78,color],
    [z+.009,0,steel],
  ],6);
}

export function screw(k,z,y,width,r=.006,finish=steel){
  const {disc,p}=k;
  disc(black,z,y,r*1.13,width);
  disc(finish,z,y,r,width+.0012);
  p(black,[[z-r*.67,y-.002],[z+r*.64,y+.001],[z+r*.61,y+.0028],[z-r*.69,y-.0002]],width+.0024);
}

export function bead(k,points,shade,size=.005){
  k.wire(shade,points,size);
  const left=points[0],right=points.at(-1);
  k.sphere(shade,...left,size);
  k.sphere(shade,...right,size);
}

const grips={
  tape:[-.081,.015,.031,.045,.010],corded:[-.089,.027,.020,.049,.019],
  hide:[-.066,.010,.041,.052,.025],tread:[-.074,.010,.026,.044,.001],
  bronze:[-.099,-.004,.051,.052,.035],ribbed:[-.061,.018,.038,.048,.014],
};

export function grip(k,scale,lining,wrap,brace,style,pins=true){
  const {p,wire}=k;
  const [heel,toe,nose,width,yoke]=grips[style];
  p(lining,[[-.092,.051],[-.061,.020],[heel+.017,-.066],[heel,-.104],[heel+.012,-.117],
    [toe-.010,-.110],[toe+.005,-.094],[toe+.010,-.034],[toe+.015,-.004],
    [nose+.063,.018],[nose+.070,.052],[.014,.063]],width);
  p(scale,[[-.053,.009],[-.042,-.011],[heel+.017,-.088],[heel+.027,-.105],
    [toe-.007,-.094],[toe+.002,-.044],[toe+.008,-.011],[toe+.003,.012]],width+.003);
  const tape=style==='tape'||style==='corded';
  const bronze=style==='bronze';
  for(let j=0;j<(bronze?7:10);j++){
    const y=-.012-j*.008,z=-.033-j*.0026;
    const lift=tape?(j%3?.010:-.005):.003;
    const reach=bronze?.026:.037;
    p(j%4===0?brace:wrap,[[z-.009,y],[z+reach,y+lift],[z+reach+.001,y+lift-.005],[z-.011,y-.005]],width+.0045);
  }
  p(brace,[[heel+.002,-.104],[toe-.003,-.093],[toe+.008,-.108],
    [heel+.014,-.120],[heel-.001,-.113]],width+.007);
  const guard=[[toe+.002,-.028],[toe+.020,-.046-yoke*.27],[nose+.026,-.051-yoke*.44],
    [nose+.054,-.033-yoke*.39],[nose+.071,.003],[nose+.071,.040]];
  bead(k,guard,brace,bronze?.008:.0053);
  bead(k,guard.map(([z,y])=>[z-.001,y+.002]),lining,.0028);
  wire(black,[[nose+.013,.036],[nose+.005,.012],[nose+.005,-.004],[nose+.014,-.015]],.0034);
  if(pins){
    screw(k,-.032,-.009,width+.006,.006);
    screw(k,heel+.028,-.086,width+.006,.005,brace);
  }
}
export function clothHandle(k,color,trim,a=-.139,b=.144,r=.027){
  const {shaft}=k;
  shaft(black,a-.008,b+.028,r*.84);
  for(let i=0;i<20;i++){
    const z=a+(b-a)/20*i;
    const width=(b-a)/20;
    shaft(i%5===0?trim:color,z,z+width*.97,r*(.95+.05*Math.sin(i*2)));
  }
  for(const z of [a-.008,b+.006]){
    shaft(metal,z,z+.012,r*1.12);
    shaft(steel,z+.012,z+.015,r*1.06);
  }
}

export function seam(k,points,shell,bright,r=.003){
  k.wire(shell,points,r);
  k.wire(bright,points.map(([z,y])=>[z+.0013,y+.0015]),r*.44);
}

// Rings are centered on actual mechanical pivots. Successive links can rotate into the perpendicular plane.
export function link(stamp,center,long,tall,wire,color,heading=0,sides=20){
  const cs=Math.cos(heading),sn=Math.sin(heading),tube=8;
  const point=(i,j)=>{
    const a=i*TAU/sides,b=j*TAU/tube;
    const z=(long+wire*Math.cos(b))*Math.cos(a),h=(tall+wire*Math.cos(b))*Math.sin(a);
    const x=h*sn+wire*Math.sin(b)*cs,y=h*cs-wire*Math.sin(b)*sn;
    return [x+center[0],y+center[1],z+center[2]];
  };
  for(let i=0;i<sides;i++)band(stamp,color,j=>point(i,j),j=>point(i+1,j),tube);
}

export function shield(k,z,y,w,r,body,edge,face){
  const faceOf=(scale)=>Array.from({length:8},(_,i)=>{
    const a=(i+.5)*TAU/8;
    return [z+r*scale*Math.cos(a),y+r*.73*scale*Math.sin(a)];
  });
  k.p(body,faceOf(1),w);
  k.p(edge,faceOf(.91),w+.002);
  k.p(face,faceOf(.79),w+.004);
}

// Tiny cast lettering on a physical side plate.
const font={
  A:'00132330 0121',B:'00032332312101 2130300001',C:'331302011030',
  D:'0003132332312010',E:'33030030 0222',F:'330300 0222',G:'3313020110303121',
  H:'0003 3033 0131',I:'0333 1310 0030',J:'1333 3331100001',
  K:'0003 0133 0130',L:'030030',M:'0003113330',N:'00033033',O:'100102132332312010',
  P:'000323322101',Q:'100102132332312010 2130',R:'000323322101 1130',S:'33030211313000',
  T:'0333 1310',U:'030110203133',V:'031033',W:'0310223033',
  X:'0330 0033',Y:'031133 1110',
  0:'100102132332312010 0132',1:'021310 0030',2:'02133332110030',
  3:'0313333231301000 1131',4:'030131 3330',5:'3303021131301000',
  6:'331302011030312101',7:'03333210',8:'10011131301202133332211110',9:'320313233332321101',
  '-':'1131','/':'0033',
};
export function legend(stamp,title,z,y,width,height,color){
  const xyz=[],normal=[],pitch=height*.58,center=z+(title.length-1)*pitch*.5;
  const coordinate=(strip,index,letter)=>[
    z+letter*pitch+Number(strip[index])*pitch*.24,y+Number(strip[index+1])*height*.30,
  ];
  for(const [i,char] of Array.from(title).entries()){
    for(const strip of (font[char]??'').split(' ')){
      for(let j=2;j<strip.length;j+=2){
        const [u,v]=coordinate(strip,j-2,i),[a,b]=coordinate(strip,j,i);
        const thickness=height*.070/Math.max(.00001,Math.hypot(a-u,b-v));
        const m=(b-v)*thickness,n=(u-a)*thickness;
        const face=[[u+m,v+n],[a+m,b+n],[a-m,b-n],[u-m,v-n]];
        for(const side of [-1,1])for(const k of [0,1,2,0,2,3]){
          xyz.push(side*width*.5,face[k][1],center-side*(face[k][0]-center));
          normal.push(side,0,0);
        }
      }
    }
  }
  stamp(color,new Float32BufferAttribute(xyz,3),new Float32BufferAttribute(normal,3));
}

export function scars(k,from,to,y,high,width,color,num,seed){
  for(let i=0;i<num;i++){
    const u=(Math.sin((i+seed)*79.145)*58375.21)%1,v=(Math.sin((i+seed)*19.58)*15877.97)%1;
    const z=from+(to-from)*Math.abs(u),h=y+high*Math.abs(v),a=.0035+.0062*Math.abs(u-v)*.5;
    k.p(color,[[z,h],[z+a,h+.0014],[z+a*.70,h+.0027],[z-.002,h+.0010]],width);
  }
}

// A tube frame follows a bent centreline without a row of joints.
export function rod(stamp,points,color,radius,sides=8){
  const from=points.map(p=>new Vector3(...p)),up=new Vector3(1,0,0);
  const tangent=new Vector3(),cross=new Vector3(),normal=new Vector3(),point=new Vector3();
  const rings=from.map((center,i)=>{
    tangent.subVectors(from[Math.min(i+1,from.length-1)],from[Math.max(i-1,0)]).normalize();
    if(Math.abs(tangent.dot(up))>.93)normal.set(0,1,0);
    else normal.copy(up);
    cross.crossVectors(tangent,normal).normalize();
    normal.crossVectors(cross,tangent);
    return Array.from({length:sides},(_,j)=>{
      const a=j*TAU/sides;
      return point.copy(center).addScaledVector(normal,Math.cos(a)*radius)
        .addScaledVector(cross,Math.sin(a)*radius).toArray();
    });
  });
  for(let i=1;i<rings.length;i++)band(stamp,color,j=>rings[i-1][j],j=>rings[i][j],sides);
}

// Sections of a belt are bowed in depth, with capped rolled edges.
export function bowedLeather(stamp,sections,color,edge){
  const ring=([z,x,y,r,d],i)=>{
    const corners=[[d*.72,-r],[d,-r+.006],[d,r-.006],[d*.70,r],[-d*.70,r],[-d,r-.006],[-d,-r+.006],[-d*.72,-r]];
    return [x+corners[i][0],y+corners[i][1],z];
  };
  for(let i=1;i<sections.length;i++){
    band(stamp,i===1||i===sections.length-1?edge:color,j=>ring(sections[i-1],j),j=>ring(sections[i],j),8);
  }
}

export function maker(k,stamp,z,y,w,span,body,edge,heading,note){
  const frame=(a,b)=>[[z-a,y-b*.48],[z-a*.78,y-b],[z+a*.79,y-b],[z+a,y-b*.53],
    [z+a,y+b*.54],[z+a*.80,y+b],[z-a*.81,y+b],[z-a,y+b*.50]];
  k.p(black,frame(span,.022),w);
  k.p(edge,frame(span*.97,.021),w+.0025);
  k.p(body,frame(span*.91,.0178),w+.004);
  const print=(text,dy,size)=>legend(stamp,text,z-text.length*size*.29,y+dy,w+.005,size,0xd5c4a3);
  print(heading,.000,.0135);
  if(note)print(note,-.012,.0077);
  for(const q of [-1,1])screw(k,z+q*(span-.006),y-.005,w+.006,.0038,edge);
}