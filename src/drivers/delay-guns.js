// Railreaper's three ranged signatures carry their modeled aperture centers.
import {aged,bevel,boreTube,brass,cable,coal,edge,foldedBox,green,iron,lathe,livery,
  plateRibs,red,roundel,splitPin,stampScrew,steel} from './delay-metal.js';

export function clock(k,stamp,alt){
  const {p,shaft,wire}=k;
  const c=livery(alt);
  const shell=alt?[[-.064,.034],[-.052,.065],[-.027,.080],[.031,.064],[.090,.090],
    [.136,.095],[.150,.068],[.118,.041],[.052,.039],[.002,.023],[-.047,.023]]:
    [[-.071,.034],[-.052,.068],[-.019,.084],[.038,.085],[.091,.093],
      [.133,.081],[.153,.065],[.121,.041],[.049,.033],[-.047,.022]];
  bevel(stamp,shell,.059,[coal,c.body,0x514140]);
  const z=alt?.053:.060,y=alt?.069:.066,r=alt?.063:.048;
  const bezel=Array.from({length:32},(_,i)=>{
    const a=i*Math.PI/16,rr=(alt&&i%2?r*.92:r);
    return [z+rr*Math.sin(a),y+rr*Math.cos(a)];
  });
  bevel(stamp,bezel,alt?.084:.073,[c.panel,aged,brass]);
  roundel(k,z,y,alt?.086:.074,r*.93,alt);
  const bore=[0,.072,alt?.268:.220];
  boreTube(stamp,bore,alt?.024:.023,.113,alt);
  for(let i=0;i<3;i++){
    const h=.134+.021*i;
    shaft(i%2?brass:iron,h,h+.007,.0287,.072);
  }
  for(const q of [-1,1]){
    const x=q*.023;
    const trace=alt?[[x,.093,-.050],[x*1.2,.119,-.027],[x*1.25,.137,.026],[x,.137,.043]]:
      [[x,.077,-.054],[x*1.3,.095,-.036],[x*1.3,.104,-.014],[x,.100,.006]];
    cable(stamp,trace,.0033,brass);
    splitPin(stamp,[x,.077,-.053],[x*1.22,.077,-.053],.0065);
  }
  if(alt){
    bevel(stamp,[[.114,.026],[.136,.045],[.180,.052],[.207,.044],[.192,.013],
      [.139,.007]],.059,[c.panel,coal,aged]);
    shaft(iron,.177,.232,.0138,.033);
    shaft(brass,.208,.221,.015,.033);
    wire(coal,[[.005,.111],[.020,.148],[.044,.151],[.075,.125]],.0054);
    wire(brass,[[.011,.120],[.023,.147],[.043,.150]],.0032);
  }else{
    for(const q of [-1,1]){
      const x=q*.026;
      cable(stamp,[[x,.051,.111],[x*1.29,.049,.132],[x*1.20,.047,.152],[x*.89,.062,.172]],.0039,aged);
      splitPin(stamp,[x*.88,.051,.111],[x*1.29,.051,.111],.0064,brass);
      splitPin(stamp,[x*.77,.062,.172],[x*1.09,.062,.172],.0059,iron);
    }
  }
  p(coal,foldedBox(-.042,.054,.028,.014),.068);
  p(c.panel,foldedBox(-.042,.054,.026,.012),.070);
  stampScrew(k,-.055,.084,.068,.0059);
  return {bores:[bore]};
}

export function platform(k,stamp,alt){
  const {p,shaft,wire}=k,c=livery(alt);
  const battery=alt?[[.011,.023],[-.017,.048],[-.005,.089],[.017,.110],[.095,.102],
    [.123,.080],[.118,.038],[.082,.021]]:
    [[-.032,.023],[-.042,.061],[-.022,.082],[.074,.090],[.118,.069],[.124,.043],[.095,.026]];
  bevel(stamp,battery,alt?.086:.081,[coal,c.body,0x463a38]);
  p(iron,foldedBox(.059,.062,.052,.023),.083);
  p(c.panel,foldedBox(.059,.062,.047,.019),.086);
  p(coal,foldedBox(.036,.063,.022,.012),.089);
  plateRibs(k,.094,.062,.016,.090,aged);
  for(const side of [-1,1]){
    const x=side*(alt?.034:.035);
    const travel=alt?[[x,.042,.093],[x*1.22,.029,.157],[x*1.39,.070,.205],[x*1.15,.138,.240]]:
      [[x,.045,.087],[x*1.18,.033,.135],[x*1.41,.047,.195],[x*1.52,.074,.264]];
    cable(stamp,travel,[.011,.012,.0098,.0083],iron);
    const upper=alt?[[x*.94,.081,.087],[x*1.12,.073,.149],[x*1.22,.111,.196],[x*1.10,.140,.240]]:
      [[x*.94,.087,.081],[x*1.10,.081,.133],[x*1.28,.095,.194],[x*1.32,.105,.260]];
    cable(stamp,upper,[.0068,.0072,.0072,.0054],aged);
    for(let i=0;i<3;i++){
      cable(stamp,[[...travel[i]],[...upper[i]]],.0056,i%2?brass:coal);
    }
    splitPin(stamp,[x*.81,.052,.103],[x*1.39,.052,.103],.0069,brass);
  }
  const bores=alt?[[0,.043,.327],[0,.122,.355]]:[[-.033,.083,.349],[.033,.083,.349]];
  if(alt){
    const bracket=[[.186,.036],[.197,.118],[.224,.155],[.254,.157],[.268,.138],
      [.243,.115],[.231,.065],[.258,.039],[.251,.014],[.224,.009]];
    bevel(stamp,bracket,.059,[coal,c.panel,aged]);
    cable(stamp,[[0,.038,.085],[0,.019,.142],[0,.018,.218],[0,.046,.251]],.0086,coal);
    for(let i=0;i<3;i++)stampScrew(k,.217+i*.016,.081+.017*i,.032,.0043);
  }else{
    bevel(stamp,[[.094,.032],[.138,.052],[.204,.051],[.225,.012],[.211,-.005],[.145,.001]],
      .047,[coal,iron,aged]);
  }
  for(const [i,at] of bores.entries()){
    const [x,y,z]=at,r=alt?.027:.0257;
    boreTube(stamp,at,r,z-.096,alt);
    const lamp=i===0?0x964637:0x507d5e;
    lathe(stamp,[[z-.080,r*1.14],[z-.063,r*1.28,coal],[z-.046,r*1.33,iron],
      [z-.035,r*1.29,aged],[z-.033,r*1.257,lamp],[z-.018,r*1.247,lamp],
      [z-.016,r*1.19,brass],[z-.010,r*1.152,coal]],(u,v,h)=>[x+u,y+v,h],54);
    for(const q of [-1,1]){
      const root=alt?q*.022:x+q*.011;
      const rise=i===0?-.012:.010;
      const head=x+q*r*.90;
      cable(stamp,[[root,y+rise,z-.116],[root*1.10,y+rise*.72,z-.086],
        [head*1.08,y+rise*.71,z-.064],[head,y+rise*.67,z-.052]],.0032,brass);
      splitPin(stamp,[head*.94,y+rise*.63,z-.053],[head*1.13,y+rise*.67,z-.052],.0046,aged);
    }
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,u=x+r*1.26*Math.sin(a),v=y+r*1.26*Math.cos(a);
      cable(stamp,[[u,v,z-.031],[u,v,z-.020]],.00128,lamp);
    }
    for(let j=-2;j<=2;j++){
      const a=j*.39,s=Math.sin(a),c=Math.cos(a);
      cable(stamp,[[x+r*1.29*s,y+r*1.29*c,z-.047],[x+r*1.36*s,y+r*1.36*c,z-.023],
        [x+r*1.26*s,y+r*1.26*c,z-.009]],.00158,aged);
    }
  }
  for(const [z,y] of [[.006,.077],[.102,.052],[.052,.047]])stampScrew(k,z,y,.090);
  p(alt?green:red,foldedBox(.071,.070,.008,.006),.090);
  wire(aged,[[.005,.079],[.018,.117],[.058,.135],[.079,.096]],.0040);
  return {bores};
}

export function terminus(k,stamp,alt){
  const {p,shaft,wire}=k,c=livery(alt);
  const sill=alt?[[-.073,.031],[-.056,.066],[.194,.069],[.319,.041],[.326,.021],
    [.287,.000],[.064,.006],[-.022,.018]]:
    [[-.081,.029],[-.068,.071],[.225,.062],[.294,.034],[.290,.011],[.251,.003],[.051,.013]];
  bevel(stamp,sill,alt?.079:.073,[0x534847,c.body,coal]);
  const center=alt?.106:.097,bell=alt?.049:.044;
  lathe(stamp,[[-.067,0],[-.063,.026,coal],[-.048,.044,c.panel],[-.024,.047,aged],
    [.014,bell,c.body],[.041,bell,iron],[.052,bell*1.07,brass],[.066,bell*.99,c.body],
    [.121,bell*.99,c.body],[.139,bell*1.05,aged],[.151,bell,iron],[.209,bell*.98,c.body],
    [.238,bell*.88,steel],[.250,bell*.83,iron],[.265,bell*.70,aged],[.268,0,iron]],
  (x,y,z)=>[x,y+center,z],54);
  p(coal,foldedBox(.055,center,.054,.021),.103);
  p(c.panel,foldedBox(.055,center,.050,.016),.106);
  plateRibs(k,.083,center,.013,.108);
  for(const sign of [-1,1]){
    const x=sign*.038;
    const route=[[x,.063,-.033],[x*1.27,.047,.035],[x*1.15,.046,.139],[x,.061,.197],[x*.91,.072,.225]];
    cable(stamp,route,.0067,brass);
    splitPin(stamp,[x*.89,.048,.140],[x*1.33,.048,.140],.0065,iron);
  }
  const bores=alt?[[-.041,.075,.411],[0,.114,.423],[.041,.075,.411]]:
    [[-.038,.083,.449],[0,.080,.458],[.038,.083,.449]];
  for(const [i,at] of bores.entries()){
    const [x,y,z]=at;
    boreTube(stamp,at,i===1?.027:.0235,.211,alt);
    shaft(iron,.229,z-.064,.024,y,x);
    shaft(aged,z-.095,z-.074,.028,y,x);
    shaft(brass,z-.065,z-.057,.029,y,x);
  }
  for(const sign of [-1,1]){
    const z=sign===1?.192:.022,x=sign*.027;
    const rise=alt?.006:0;
    cable(stamp,[[x,.124+rise,z],[x,.156+rise,z+.018],[x*.97,.161+rise,z+.037],
      [x*.94,.137+rise,z+.058],[x*.87,.117+rise,z+.063]],.0048,coal);
    splitPin(stamp,[x,.123+rise,z],[x,.142+rise,z+.005],.0070,brass);
    splitPin(stamp,[x*.89,.123+rise,z+.062],[x*.95,.138+rise,z+.055],.0063,brass);
  }
  const chimney=alt?.134:.115;
  lathe(stamp,[[.120,.023],[.139,.025,c.panel],[.158,.016,coal],[.192,.018,iron],
    [.200,.025,coal],[.205,.023,brass],[.205,.015,aged],[.179,.014,coal],[.176,0,coal]],
  (x,y,z)=>[x,z,y+chimney]);
  if(alt){
    bevel(stamp,[[.244,.015],[.294,.023],[.365,.002],[.366,-.022],[.335,-.051],[.273,-.054],
      [.220,-.026]],.104,[iron,c.panel,aged]);
    p(coal,foldedBox(.301,-.018,.046,.017),.108);
    for(let i=0;i<5;i++)stampScrew(k,.267+i*.016,-.022,.111,.0039);
  }else{
    wire(iron,[[.164,.016],[.195,-.023],[.276,-.052],[.326,-.031],[.310,.025],[.285,.062]],.007);
    shaft(iron,.271,.298,.019,.059);
    for(const sign of [-1,1]){
      const x=sign*.050;
      cable(stamp,[[x,.065,.005],[x*1.06,.047,.047],[x*1.02,.048,.114],[x,.059,.154]],.0052,aged);
      splitPin(stamp,[x*.84,.058,.148],[x*1.13,.058,.148],.0082,brass);
    }
  }
  for(let j=0;j<7;j++){
    const side=j-3,scale=Math.abs(side)/3,x=side*(alt?.0161:.0137);
    cable(stamp,[[x*.73,.017,.211+scale*.036],[x,-.006,.257+scale*.034],
      [x*1.12,-.038,.303+scale*.019],[x*1.13,-.047,.315+scale*.020]],.0042,j%3?aged:brass);
  }
  for(const [z,y] of [[-.038,.100],[.031,.063],[.103,.106],[.230,.081]])stampScrew(k,z,y,.113,.0062);
  return {bores};
}
