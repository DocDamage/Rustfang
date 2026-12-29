import {ALBUMS} from '../../config/albums.js';
import {actOf} from '../../config/musicians.js';
const night='Midnight Velocity',sky='Astral Horizons',crown='Draconic Dominion';
// The third column is an act from config/musicians.js.
const bills=[
 ['MOHEGAN SUN','Wolf Den','briar-county',night,7,128,'snap mirror break spin','guitar'],
 ['MOHEGAN SUN ARENA','Mohegan Sun Arena','prism-crush',sky,3,120,'spin glide mirror swell','dance'],
 ['FOXWOODS','Great Cedar','gilt-signal',night,2,125.5,'sway fan turn sail','jazz'],
 ['PREMIER THEATER','Premier Theater','iron-vesper',crown,11,135,'fan spin sail kick','guitar'],
 ['PEOPLESBANK ARENA','PeoplesBank Arena','axle-choir',night,11,134.4,'cruise cross kick snap','guitar'],
 ['XFINITY THEATRE','Xfinity Theatre','curb-voltage',night,15,130,'turn break glide fan','guitar'],
 ['THE BUSHNELL','The Bushnell','last-rites-fm',crown,4,138,'veil turn swell bow','dance'],
 ['THE WEBSTER','The Webster','fog-index',night,20,150,'kick cross snap break','guitar'],
 ['INFINITY HALL','Infinity Music Hall','cherry-toll',sky,13,126,'sail sway veil glide','jazz'],
 ['HARTFORD STAGE','Hartford Stage','indigo-quill',sky,8,140,'mirror tick turn fall','dance'],
 ['TOTAL MORTGAGE ARENA','Total Mortgage Arena','sugar-circuit',night,4,123,'twist fan spin snap','guitar'],
 ['HARTFORD HEALTHCARE AMPHITHEATER','Hartford HealthCare Amphitheater','sol-de-cobre',
   sky,17,124,'glide swell spin mirror','dance'],
 ['THE KLEIN','The Klein','velvet-venom',crown,17,124,'sail veil bow sway','jazz'],
 ['PARK CITY MUSIC HALL','Park City Music Hall','mile-marker',night,10,120,'snap sway cruise twist','jazz']
];
// Two of the houses share their stage: every other visit it belongs to one of these.
const guests=new Map([
 ['XFINITY THEATRE',{act:'gravel-jack',bpm:70,steps:['sway','cruise','sway','bow'],style:'guitar'}],
 ['MOHEGAN SUN ARENA',{act:'mothbyte',bpm:128,steps:['tick','cross','tick','snap'],style:'dance'}]
]);
export const playbill=new Map(bills.map(([key,venue,booked,album,id,bpm,steps,style],index)=>{
 const [song,path]=ALBUMS[album][id-1];
 const act=actOf(booked);
 return [key,{venue,artist:act?.name??booked,act:act?.id,album,song,path,bpm,steps:steps.split(' '),style,index}];
}));
/** Who plays at `title` on somebody's visit number `visit`, counted from nought. */
export function billFor(title,visit){
 const bill=playbill.get(title),guest=visit%2?guests.get(title):null;
 return guest?{...bill,...guest,artist:actOf(guest.act).name}:bill;
}
export function performance(a,time,session){
 if(session?.show&&session.room===a)return session.show;
 const bill=session?.room===a&&session.bill||playbill.get(a.destination.title);
 return {...bill,beat:time*bill.bpm/60%32};
}
