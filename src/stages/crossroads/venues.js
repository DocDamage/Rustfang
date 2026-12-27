import {nyClubs} from './ny-clubs.js';
// Centres in CT State Plane metres relative to Elm City. Heading faces the public street.
// Width and depth are gameplay dimensions. Historic spaces are labelled on the map.
export const venues=[
 ['Berlin Turnpike • Centerfolds (historic)',13562,-32408,-1.91,34,36,'CENTERFOLDS','island',0xff424f,0xffbb59],
 ["Waterbury • Mr. Happy’s",-10885,-30841,-.153,29,33,"MR. HAPPY’S",'glass',0xe92942,0x27e8ac],
 ['Bridgeport • Ruby’s II',-25789,16102,.939,32,33,"RUBY’S II",'twin',0xf01457,0xffbf66],
 ['New Haven • Scores (historic)',237,199,-.043,33,38,'SCORES','factory',0xef9d40,0x47cfff],
 ['Milford • Keepers',-8375,7900,-.45,28,31,'KEEPERS','runway',0xaa5bff,0xff618b],
 ['Bridgeport • Mystique',-23934,12365,-1.115,26,29,'MYSTIQUE','cabaret',0x7d64ff,0xec50dc],
 ['Bridgeport • Zebra Club',-23276,12134,-1.57,24,28,'ZEBRA CLUB','runway',0xede5cb,0xe84462],
 ['Bridgeport • Nikita’s',-24030,15014,-1.525,26,30,'NIKITA’S','island',0xfd6559,0xf6b17e],
 ['Bridgeport • Bishops Corner',-20400,12815,2.87,23,27,'BISHOPS CORNER','cabaret',0xff6844,0xfbc43d],
 ['Bridgeport • Pleasant Moments',-22845,13715,-.557,22,25,'PLEASANT MOMENTS','lounge',0xff589d,0x68dccc],
 ['Stratford • Rumours',-17972,12163,3.035,23,27,'RUMOURS','lounge',0x4cccae,0xe69462],
 ['West Haven • Gin Dee’s',-4629,111,.611,24,28,'GIN DEE’S','cabaret',0xde2e77,0x7592ff],
 ['Stamford • Gallery at Beamers (historic)',-53668,28692,1.8,30,34,'GALLERY','runway',0x38afff,0xfd74ce]
].map(([name,x,z,yaw,w,d,title,style,red,gold])=>({name,x,z,yaw,W:w/2,D:d/2,title,style,red,gold}));
export const clubStarts=venues.concat(nyClubs).map(o=>[o.name]);
