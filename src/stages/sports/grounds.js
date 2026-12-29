// Coordinates are in the native NYC and Elm City metre grids. Approach endpoints
// are projections onto the shipped street centrelines. The final park drives are
// gameplay paths, not surveyed public roads. The outward gate is +V unless side is set.
const types={
 basketball:[10,17,0x176a71],tennis:[10,18,0x275499],soccer:[32,49,0x246450],
 baseball:[45,45,0x126356],football:[29,58,0x223978],softball:[34,34,0x96354c],
};
function ground([name,sport,x,z,street,X,Z,side=0,style='',tint]){
 const [w,d,color]=types[sport],major=['bronx','queens'].includes(style),arena=style==='ashe';
 const yaw=Math.atan2(X-x,Z-z)-side*Math.PI/2;
 return {name,title:name.split(' · ').at(-1),sport,x,z,yaw,street,X,Z,side,style,color:tint??color,
  w:major?72:w,d:major?72:d,outer:major?105:arena?69:0,major,arena};
}
export const newYork=[
 ['Harlem · Holcombe Rucker Park','basketball',4105,-7948,'Frederick Douglass Boulevard',
   4070,-7968,-1,'rucker',0x166e58],
 ['Bronx · Yankee Stadium','baseball',4934,-7931,'East 161st Street',4872,-7830,0,'bronx',0x192e51],
 ['Bronx · Macombs Dam Park','baseball',4854,-7657,'River Avenue',4934,-7622,0,'heritage'],
 ['Queens · Citi Field','baseball',11763,108,'Seaver Way',11893,55,1,'queens',0x164379],
 ['Queens · Arthur Ashe Stadium','tennis',11663,892,'Meridian Road',11620,792,0,'ashe'],
 ['Greenwich Village · West Fourth Street Courts','basketball',-1337,2970,'6th Avenue',-1358,2958,-1,'cage',0x344657],
 ['Central Park · North Meadow','softball',2210,-3899,'102nd Street Crossing',2253,-3975]
].map(ground);
export const connecticut=[
 ['New Haven · Scantlebury Park','basketball',-1171,-914,'Ashmun Street',-1215,-906,-1,'',0x79353a],
 ['New Haven · Blake Field','baseball',734,-1076,'Mechanic Street',636,-1113],
 ['New Haven · East Shore Park','soccer',1220,3280,'Woodward Avenue',1359,3335,1],
 ['New Haven · De Gale Field','softball',-1992,-1308,'County Street',-1938,-1327],
 ['New Haven · Wilbur Cross Athletic Complex','football',814,-1495,'Mitchell Drive',734,-1464,-1,'track',0x8d3030],
 ['West Haven · Quigley Memorial Stadium','baseball',-3423,1669,'Front Avenue',-3343,1638,0,'quigley'],
 ['Waterbury · Fulton Park','basketball',-10286,-29404,'Lenox Street',-10248,-29409,1,'',0x345289],
 ['Meriden · Hubbard Park','tennis',6868,-26640,'Notch Road',6836,-26671],
 ['Bridgeport · Seaside Park','soccer',-23424,16284,'Soundview Drive',-23410,16355,1]
].map(ground);

export function at(a,u,v){
 const c=Math.cos(a.yaw),s=Math.sin(a.yaw);
 return [a.x+c*u+s*v,a.z-s*u+c*v];
}
export function local(a,x,z){
 const c=Math.cos(a.yaw),s=Math.sin(a.yaw);
 return [(x-a.x)*c-(z-a.z)*s,(x-a.x)*s+(z-a.z)*c];
}
// Link pre-existing surveyed fixtures without placing a second set of goals.
export function originals(p){
 const out=[];
 function add(title,sport,a,extra={}){
  out.push({title,sport,x:a.x,z:a.z,yaw:a.yaw,...extra});
 }
 function plate(title,sport,a,turn){
  add(title,sport,a,{yaw:a.yaw+turn,plate:0});
 }
 if(p.chapelPark){
  const a=p.chapelPark.court;
  for(const u of [-9.12,9.12]){
   const [x,z]=at(a,u,0);
   add('Chapel Park '+(u<0?'West':'East'),'basketball',{x,z,yaw:a.yaw},{rim:11.65});
  }
  plate('Chapel Park','baseball',p.chapelPark.plate,3*Math.PI/4);
 }
 const items=p.edgewood?.parts??[];
 const pairs=kind=>items.filter(o=>o.kind===kind);
 for(const kind of ['goal','basket']){
  const ends=pairs(kind);
  for(let i=0;i<ends.length;i+=2){
   const a=ends[i],b=ends[i+1],l=Math.hypot(a.x-b.x,a.z-b.z)/2;
   add('Edgewood Park '+(i/2+1),kind==='goal'?'soccer':'basketball',
    {x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw:a.yaw},{rim:l-2.31,goal:l,...(kind==='goal'?{pitchWidth:24.5}:{})});
  }
 }
 // Pickleball is served from the open end. The other baseline is right against the fence.
 pairs('court').forEach((a,i)=>add('Edgewood Park • Court '+(i+1),...a.w<7?
  ['pickleball',a,{yaw:a.yaw+Math.PI}]:['tennis',a]));
 if(p.regional)add('Yale Bowl','football',{x:-3823,z:-517,yaw:-.64},{goal:59,bar:4.3});
 if(p.zolad)add('Kathy Zolad Stadium','soccer',p.zolad,{yaw:p.zolad.yaw+Math.PI/2,goal:50.35});
 const s=p.unhSports;
 if(s){
  add('DellaCamera Stadium','football',s.football,{goal:55});
  plate('Vieira Field','baseball',s.baseball,-3*Math.PI/4);
  plate('New Haven Softball Field','softball',s.softball,3*Math.PI/4);
  s.nets.forEach((a,i)=>add('UNH • Court '+(i+1),'tennis',a));
 }
 return out;
}
