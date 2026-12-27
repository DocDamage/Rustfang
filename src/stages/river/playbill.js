import {ALBUMS} from '../../config/albums.js';
const night='Midnight Velocity',sky='Astral Horizons',crown='Draconic Dominion';
const bills=[
 ['MOHEGAN SUN','Wolf Den','Sable & the Sparks',night,7,128,'snap mirror break spin','guitar'],
 ['MOHEGAN SUN ARENA','Mohegan Sun Arena','Signal Parade',sky,3,120,'spin glide mirror swell','dance'],
 ['FOXWOODS','Great Cedar','The Copper Keys',night,2,125.5,'sway fan turn sail','jazz'],
 ['PREMIER THEATER','Premier Theater','Emberlight',crown,11,135,'fan spin sail kick','dance'],
 ['PEOPLESBANK ARENA','PeoplesBank Arena','Northbound Static',night,11,134.4,'cruise cross kick snap','guitar'],
 ['XFINITY THEATRE','Xfinity Theatre','Open Circuit',night,15,130,'turn break glide fan','guitar'],
 ['THE BUSHNELL','The Bushnell','Gilded Steps',crown,4,138,'veil turn swell bow','dance'],
 ['THE WEBSTER','The Webster','Dead Channel',night,20,150,'kick cross snap break','guitar'],
 ['INFINITY HALL','Infinity Music Hall','Orbit Quartet',sky,13,126,'sail sway veil glide','jazz'],
 ['HARTFORD STAGE','Hartford Stage','The Looking Glass',sky,8,140,'mirror tick turn fall','dance'],
 ['TOTAL MORTGAGE ARENA','Total Mortgage Arena','Harbor Voltage',night,4,123,'twist fan spin snap','guitar'],
 ['HARTFORD HEALTHCARE AMPHITHEATER','Hartford HealthCare Amphitheater','Soundside Sundown',sky,17,124,'glide swell spin mirror','dance'],
 ['THE KLEIN','The Klein','The Gold Thread',crown,17,124,'sail veil bow sway','jazz'],
 ['PARK CITY MUSIC HALL','Park City Music Hall','Black Rock Social',night,10,120,'snap sway cruise twist','jazz']
];
export const playbill=new Map(bills.map(([key,venue,artist,album,id,bpm,steps,style],index)=>{
 const [song,path]=ALBUMS[album][id-1];
 return [key,{venue,artist,album,song,path,bpm,steps:steps.split(' '),style,index}];
}));
export function performance(a,time,session){
 if(session?.show&&session.room===a)return session.show;
 const bill=playbill.get(a.destination.title);
 return {...bill,beat:time*bill.bpm/60%32};
}
