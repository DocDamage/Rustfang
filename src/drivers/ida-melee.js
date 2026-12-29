// Ceremony and salvage on the same three grips.
import {BoxGeometry} from 'three';
import {aged, bevel, black, brass, cable, crest, edge, fastener, foldedBox, iron,
  lathe, ox, shades, splitPin, steel, wax} from './ida-metal.js';

function medallion(k,z,y,r,w,alt){
  const count=alt?12:9;
  const leaf=Array.from({length:2*count},(_,i)=>{
    const a=Math.PI*i/count,spread=r*(i%2?.59:1);
    return [z+spread*Math.cos(a),y+spread*Math.sin(a)];
  });
  k.p(aged,leaf,w);
  k.p(alt?edge:brass,leaf.map(([u,v])=>[z+.89*(u-z),y+.89*(v-y)]),w+.003);
  k.disc(black,z,y,r*.56,w+.004);
  k.disc(brass,z,y,r*.52,w+.006);
  k.disc(alt?ox:iron,z,y,r*.43,w+.007);
  crest(k,z,y,w+.010,r*.37,alt);
}

export function gauntlet(k,stamp,alt){
  const {p,shaft,wire}=k,color=shades(alt);
  const shell=alt?[[-.115,.005],[-.079,.062],[-.015,.083],[.073,.091],[.124,.074],
    [.145,.032],[.120,.017],[.067,.012],[-.028,.011],[-.086,-.017]]:
    [[-.119,.003],[-.090,.047],[-.051,.067],[.041,.081],[.107,.069],
      [.133,.041],[.111,.018],[.059,.012],[-.014,.003],[-.089,-.018]];
  bevel(stamp,shell,alt?.106:.101,[iron,color.body,ox]);
  p(black,foldedBox(.034,.036,.063,.033),alt?.112:.103);
  p(color.clay,foldedBox(.032,.038,.054,.032),alt?.117:.107);
  for(let i=0;i<4;i++){
    const z=-.044+i*.046,r=.0165+.002*Math.cos(i*1.55);
    const rise=(alt?.096:.084)+.006*Math.sin(i*1.7);
    wire(black,[[z-.019,.046],[z-.021,rise-.013],[z-.011,rise+.011],[z+.011,rise+.014],
      [z+.021,rise+.002],[z+.021,.049]],alt?.007:.006);
    k.disc(ox,z,rise-.001,r,alt?.116:.107);
    p(brass,[[z-.018,rise-.009],[z-.014,rise+.012],[z+.012,rise+.013],[z+.019,rise+.002],
      [z+.013,rise-.010]],alt?.119:.110);
    fastener(k,z,rise-.003,alt?.121:.113,.0047);
  }
  const disk=alt?.057:.047;
  medallion(k,.015,.048,disk,alt?.120:.110,alt);
  shaft(black,-.122,-.095,.028);
  shaft(ox,-.098,-.077,.0282);
  for(const side of [-1,1]){
    const x=side*.036;
    cable(stamp,[[x,.002,-.114],[x*1.29,.025,-.094],[x*1.42,.057,-.066],[x*1.44,.057,.097],
      [x*1.35,.034,.131],[x*.86,.005,.143]],.0054,alt?aged:iron);
    cable(stamp,[[x*.92,.014,-.112],[x*.76,.009,-.126],[x*.64,-.011,-.126]],.0052,black);
  }
  fastener(k,-.084,.040,.113,.006);
  fastener(k,.110,.042,.113,.007);
  if(alt){
    bevel(stamp,foldedBox(.107,.028,.027,.012),.125,[iron,black,aged]);
    p(0x443932,foldedBox(.107,.028,.024,.0095),.127);
    const tassel=[[-.112,-.004],[-.136,-.013],[-.147,-.040],[-.141,-.061]];
    for(let i=0;i<4;i++)wire(i===2?brass:ox,tassel.map(([z,y],j)=>[z+.0014*i*j,y-i*.0023]),.0018);
    k.loop(brass,-.117,-.014,.012,.0035);
  }
}

export function saber(k,stamp,alt){
  const {p,shaft,wire}=k;
  const upper=alt?.781:.735;
  const curve=Array.from({length:37},(_,i)=>{
    const t=i/36;
    return [.158+t*(upper-.158),-.028+.014*Math.sin(t*2.5)+(.149-.055*!alt)*t**2.9];
  });
  const spine=curve.slice(0,-1).map(([z,y],i)=>{
    const u=i/36;
    return [z,y+.052*(1-u**2.2)+.005*Math.sin(u*3.1)];
  }).reverse();
  const point=[upper+.009,curve.at(-1)[1]+.027];
  const shape=[...curve,point,...spine];
  p(iron,shape,alt?.024:.020);
  const polish=curve.slice(0,-1).map(([z,y],i)=>[z+.0007,y+.007*(1-i/38)]).reverse();
  p(edge,[...curve,point,...polish],alt?.0259:.0219);
  p(steel,[...spine,point,...spine.slice().reverse().map(([z,y],i)=>[z,y-.010*(1-i/40)])],alt?.026:.022);
  const fuller=curve.slice(7,31).map(([z,y],i)=>[z,y+.031*(1-.007*i)]);
  wire(black,fuller,.0019);
  wire(steel,fuller.map(([z,y])=>[z+.002,y+.002]),.0011);
  shaft(brass,.160,.203,.028);
  shaft(iron,.183,.240,.024);
  p(aged,foldedBox(.236,.003,.044,.027),.050);
  crest(k,.229,.006,.053,.020,alt);
  fastener(k,.266,.009,.054,.0049);
  const guard=alt?[[.155,.046],[.152,.077],[.143,.084],[.116,.075],[.098,.049],
    [.069,-.009],[.036,-.041],[-.025,-.055],[-.095,-.046],[-.125,-.025],[-.138,-.001]]:
    [[.166,.041],[.169,.068],[.153,.081],[.130,.077],[.120,.050],[.128,.009],
      [.138,-.035],[.124,-.057],[.103,-.053],[.096,-.039]];
  wire(aged,guard,alt?.012:.010);
  wire(brass,guard.slice(1,-1),alt?.0095:.007);
  for(const side of [-1,1]){
    const x=side*.024;
    const scrolled=alt?[[x,.001,.155],[x*1.3,.035,.143],[x*1.56,.064,.121],[x*1.52,.071,.108],
      [x*1.27,.068,.106],[x,.055,.122]]:
      [[x,-.042,.127],[x*1.20,-.048,.119],[x*1.37,-.034,.113],[x*1.22,-.018,.122],[x,-.019,.134]];
    cable(stamp,scrolled,.0053,edge);
  }
  if(alt){
    k.loop(aged,-.143,-.020,.014,.0036);
    for(let j=0;j<6;j++){
      const u=(j-2.5)*.004;
      wire(j%2?wax:ox,[[-.147,-.032],[-.155,-.060],[-.165+u,-.094],[-.176+u,-.128-.004*j]],.0015);
    }
  }
}

function shoe(stamp,x,z,a,alt,i){
  const theta=a+i*.0037,thickness=alt?.048:.041,r=alt?.090:.085;
  const metal=shades(alt).body;
  for(const [w,h,l,d,col] of [
    [thickness,.013,.034,0,black],[thickness-.005,.009,.027,.008,metal],[thickness-.010,.004,.019,.014,steel],
  ]){
    const box=new BoxGeometry(w,h,l);
    box.translate(x,r+d,0).rotateX(theta).translate(0,0,z);
    const face=box.toNonIndexed();
    stamp(col,face.attributes.position,face.attributes.normal);
    face.dispose();
    box.dispose();
  }
}

function drum(stamp,x,z,alt){
  const r=alt?.093:.087,w=alt?.045:.041;
  const h=x-w*.5,end=x+w*.5;
  lathe(stamp,[[h-.005,.026],[h-.005,.050,aged],[h,.081,black],[h+.006,r,steel],
    [h+.013,r*.95,black],[end-.013,r*.95,black],[end-.007,r,iron],[end,.081,steel],
    [end+.003,.052,black],[end+.006,.026,aged]],(y,u,across)=>[across,y,z+u]);
  for(let j=0;j<16;j++){
    const a=j*2*Math.PI/16+(alt?.157:.062);
    shoe(stamp,x,z,a,alt,j);
    const yy=.053*Math.cos(a),zz=z+.053*Math.sin(a),side=Math.sign(x);
    cable(stamp,[[x+side*.021,yy,zz],[x+side*.025,yy,zz]],.00445,aged);
  }
}

export function hammer(k,stamp,alt){
  const {p,shaft,wire}=k;
  const z=alt?.394:.379,span=alt?.082:.072;
  shaft(iron,.162,.265,.023);
  shaft(brass,.187,.220,.027);
  shaft(black,.214,.246,.028);
  shaft(alt?aged:iron,.250,z,.032);
  bevel(stamp,foldedBox(z-.017,0,.049,.036),alt?.076:.064,[iron,black,steel]);
  p(aged,foldedBox(z-.016,0,.026,.028),alt?.081:.069);
  crest(k,z-.018,0,alt?.083:.071,.022,alt);
  for(const side of [-1,1]){
    const x=side*span;
    const brace=alt?[[side*.014,0,.249],[side*.041,.013,.306],[side*.064,.019,.328],[x,0,z]]:
      [[side*.014,0,.249],[side*.029,-.014,.303],[side*.049,-.018,.334],[x,0,z]];
    cable(stamp,brace,[.015,.018,.013,.018],alt?brass:iron);
    drum(stamp,x,z,alt);
  }
  splitPin(stamp,[-span-.033,0,z],[span+.035,0,z],.019,steel);
  for(const x of [-span-.033,span+.033]){
    const s=Math.sign(x);
    cable(stamp,[[x-s*.004,0,z],[x+s*.0016,0,z]],.0202,aged);
  }
  wire(brass,[[.252,-.024],[.282,-.029],[.308,-.032]],.0032);
  fastener(k,z-.030,.021,alt?.083:.071,.0055);
}
