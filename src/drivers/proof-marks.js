import {Float32BufferAttribute} from 'three';

// The engraving is cut into the vertex batch in the same local coordinates as the casting.
// A miniature single-line machinist's alphabet. Each digit pair is a pen position on a 4 by 6 grid.
const letters={
 A:'000516364540 0343',B:'00063645443303 3342413000',C:'4536160501103041',D:'00063645413000',
 E:'46060040 0323',F:'460600 0333',G:'45361605011030414323',H:'0006 4046 0343',I:'0646 2620 0040',
 J:'0646413001',K:'0006 460340',L:'060040',M:'0006234640',N:'00064046',O:'100105163645413010',
 P:'0006464303',Q:'0006464000 2240',R:'0006464303 2340',S:'460603434000',T:'0646 2620',
 U:'060110304146',V:'062046',W:'0600234046',X:'0640 0046',Y:'062346 2320',Z:'06460040',
 0:'0006464000 0145',1:'052620 0040',2:'064643030040',3:'06464000 1343',4:'060343 3630',
 5:'460603434000',6:'460600404303',7:'064610',8:'0006464000 0343',9:'004046060343',
 '-':'0343','/':'0046','.':'1011',
};
const records={
 hellblock:'RND 09',sawtooth:'PIER 07',pallbearer:'RIP',gallows:'PAST DUE',guttermaw:'OUTFALL',
 greasetrap:'HOT',tombhaul:'NO COUNT',skidrift:'APEX',skyreaver:'FL 320',blacktop:'WET',
 machwraith:'M 2.1',warbringer:'UNIT 04',earthmover:'LOAD 8T',railreaper:'TRACK 06',
 frostbite:'-42 C',backdraft:'CO 17',skyhook:'SWL 4T',undertow:'DEPTH 90',lowblow:'128 BPM',
 graveworm:'SHAFT 3','iron-tithe':'DUE 30',prismwrit:'REV 08',till:'ADMIT 1',
};
function inscription(stamp){
  const xyz=[],normals=[];
  function line(col,x,u,v,a,b,w){
    const r=.5*w/Math.max(.000001,Math.hypot(a-u,b-v)),m=(v-b)*r,n=(a-u)*r;
    const pts=[[u+m,v+n],[u-m,v-n],[a-m,b-n],[a+m,b+n]];
    for(const sign of [-1,1])for(const j of [0,1,2,0,2,3]){
      xyz.push(sign*x,pts[j][1],col-sign*(pts[j][0]-col));
      normals.push(sign,0,0);
    }
  }
  function text(str,z,y,x,size){
    const s=size/6,center=z+str.length*3*s;
    for(const [j,ch] of Array.from(str).entries()){
      for(const run of (letters[ch]??'').split(' ')){
        for(let i=2;i<run.length;i+=2){
          const point=k=>[z+(Number(run[k])+6*j)*s,y+Number(run[k+1])*s];
          line(center,x,...point(i-2),...point(i),s*.73);
        }
      }
    }
  }
  function print(col){
    if(xyz.length)stamp(col,new Float32BufferAttribute(xyz,3),new Float32BufferAttribute(normals,3));
    xyz.length=0;normals.length=0;
  }
  return {line,text,print};
}
export function proofMarks(d,index,gun,stamp){
  const {line,text,print}=inscription(stamp);
  const initials=d.name.toUpperCase().split(' ').map(w=>w[0]).join('').slice(0,3);
  const lot=Array.from(d.id).reduce((h,l)=>(h*31+l.charCodeAt(0))%10000,17);
  const serial=initials+'-'+String(lot).padStart(4,'0')+'/'+(index+1);
  const note=records[d.id]??'RF '+initials;
  if(d.id==='railreaper'&&index<3){
    const locations=gun?[[-.062,.054,.0356],[.016,.062,.0450],[.017,d.alt?.107:.097,.0542]]:
      [[.264,-.008,.0258],[d.alt?.291:.325,-.002,.0295],[.338,-.015,.0259]];
    const [z,y,x]=locations[index];
    text(note,z,y,x,.0048);
    text(serial,z+.004,y-.0062,x,.0037);
    print(0xb9ae9c);
    return;
  }
  if(d.id==='earthmover'&&gun&&index<3){
    const [z,y,x]=[[.030,.069,.04401],[.039,.067,.05003],[.024,.062,.05075]][index];
    text(serial,z,y,x,.0059);
    text(note,z+.009,y-.010,x,.0049);
    print(0xcfb58c);
    return;
  }
  if(d.id==='warbringer'&&index<3){
    const places=gun?[[d.alt?-.053:-.038,.042,.0354],[.069,.052,d.alt?.0478:.0419],[.070,.055,.0479]]:
      [d.alt?[.087,.029,.0637]:[.031,.031,.0557],[.214,-.015,.0278],[.350,-.008,d.alt?.041:.035]];
    const [z,y,x]=places[index];
    text(note,z,y,x,.0048);
    text(serial,z+.004,y-.006,x,.0035);
    print(0xb9aa8e);
    return;
  }
  if(d.id==='blacktop'&&index<3){
    const marks=gun?[[.021,.070,.0259],[.052,.055,.0369],[.017,.065,.0333]]:
      [[.423,-.075,.0171],[.275,-.006,.0136],[.220,-.014,.0337]];
    const [z,y,x]=marks[index];
    text(serial,z,y,x,.0047);
    text(note,z+.008,y-.007,x,.0038);
    print(gun?0xcab699:0xb2ab9e);
    return;
  }
  if(!gun){
    for(let j=0;j<16;j++){
      const z=-.109+j*.0138;
      line(z,.0258,z-.002,.004,z+.002,.001,.0009);
    }
    print(0xad9165);
    if(index<3&&/Sword|Saber|Foil|Knife|Pike|Lance|Pen|Blade|Cutter|Rule|Baton/.test(d.items[index+3])){
      text(serial,.222,-.014,.0061,.006);
      text(note,.224,-.023,.0061,.0048);
      print(0x272729);
    }
    return;
  }
  const n=index%3;
  if(!n){
    text(serial,.021,.056,.02166,.0065);
    text(note,.027,.071,.02312,.0055);
    print(0xaaa69b);
  }else if(d.id==='machwraith'&&index===1){
    text(d.alt?'ECHO N-02':'ECHO M-02',-.005,.062,.04491,.0071);
    text(serial,.001,.052,.04506,.0053);
    print(0xd6bf9d);
  }else{
    text(serial,.025,.069,.02961,.0076);
    print(0x28292b);
    text(note,.024,.051,.02811,.0064);
    print(0xbbafa1);
  }
  // Individual turns of the grip screws, a witness mark, and the stitched edge of the grip panel.
  for(const [z,y,angle] of [[-.024,.003,.47],[-.042,-.083,-.66]]){
    const a=Math.cos(angle)*.0032,b=Math.sin(angle)*.0032;
    line(z,.02544,z-a,y-b,z+a,y+b,.0012);
  }
  for(let j=0;j<13;j++){
    const z=-.04-j*.0017,y=-.012-j*.006;
    line(z,.02411,z,y,z-.00085,y-.0039,.00089);
  }
  print(0x98836a);
  if(!n&&d.id==='undertow'&&index<3){
    for(let j=0;j<19;j++){
      const t=.1+j*.165,c=Math.cos(t),s=Math.sin(t),r=j%3?.0115:.009;
      line(.114,.02357,.114+r*c,.02+r*s,.114+.014*c,.02+.014*s,.00075);
    }
    print(0x202124);
  }
  const customDial=index<3&&(d.id==='skidrift'||d.id==='tombhaul');
  if(n===1&&(index<3||d.alt)&&!customDial){
    for(let j=0;j<24;j++){
      const t=j*Math.PI/12,c=Math.cos(t),s=Math.sin(t),r=j%3?.0095:.007;
      line(.038,.0356,.038+r*c,.165+r*s,.038+.0116*c,.165+.0116*s,.00055);
    }
    print(0x15181b);
  }
}
