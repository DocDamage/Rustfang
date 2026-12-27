// State Plane metres. Yaw points out of the public entrance. W and D are half extents.
export const places=[
 ['Groton • Submarine Force Museum',69251,-8954,Math.PI+.294,38,11,'museum','SUBMARINE FORCE MUSEUM'],
 ['Groton • Naval Submarine Base New London',69146,-9195,.36,45,30,'yard','SUBASE NEW LONDON'],
 ['Mohegan Sun',68778,-20523,.1,78,56,'sun','MOHEGAN SUN'],
 ['Mohegan Sun Arena',68936,-20462,-1.47,54,63,'arena','MOHEGAN SUN ARENA'],
 ['Foxwoods Resort Casino',79739,-18532,-1.108,93,54,'fox','FOXWOODS'],
 ['Foxwoods • Premier Theater',79548,-18951,Math.PI-.28,46,41,'theater','PREMIER THEATER'],
 ['Hartford • PeoplesBank Arena',19869,-51064,-.159,56,50,'arena','PEOPLESBANK ARENA'],
 ['Hartford • Xfinity Theatre',20514,-52341,Math.PI+.5,70,51,'shed','XFINITY THEATRE'],
 ['Hartford • The Bushnell',19595,-50429,-.277,42,35,'classic','THE BUSHNELL'],
 ['Hartford • The Webster',19357,-48383,1.46,17,10,'rock','THE WEBSTER'],
 ['Hartford • Infinity Music Hall',20363,-50451,-.20,17,15,'loft','INFINITY HALL'],
 ['Hartford • Hartford Stage',20087,-51104,-.038,25,14,'drama','HARTFORD STAGE'],
 ['Bridgeport • Total Mortgage Arena',-22861,14960,Math.PI+.259,57,56,'arena','TOTAL MORTGAGE ARENA'],
 ['Bridgeport • Hartford HealthCare Amphitheater',-22913,15103,.193,62,61,'tent','HARTFORD HEALTHCARE AMPHITHEATER'],
 ['Bridgeport • The Klein',-24138,14767,.098,14,33,'classic','THE KLEIN'],
 ['Bridgeport • Park City Music Hall',-26310,16781,.794,10,14,'club','PARK CITY MUSIC HALL']
].map(([name,x,z,yaw,W,D,kind,title])=>({name,x,z,yaw,W,D,kind,title,c:Math.cos(yaw),s:Math.sin(yaw)}));
export const lots=places.concat([
 [68728,-20646,88,54],[68930,-20600,92,57],[79778,-18419,78,50],[79659,-18651,80,76],
 [79477,-18936,55,72],[79601,-18750,62,99],[69800,-9750,650,590],[69040,-9680,370,520]
].map(([x,z,W,D])=>({x,z,W,D,c:1,s:0})));
export function edge(o,x,z){
 const u=x-o.x,v=z-o.z;
 return Math.max(Math.abs(u*o.c-v*o.s)-o.W,Math.abs(v*o.c+u*o.s)-o.D);
}
export function occupied(x,z,r=0){
 return lots.some(o=>Math.abs(x-o.x)<o.W+o.D+r&&Math.abs(z-o.z)<o.W+o.D+r&&edge(o,x,z)<r);
}
