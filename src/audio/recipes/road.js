// Original substitutes for an optional local installation. Keep every cue and engine layer playable.
import {ENGINES} from '../../config/sound.js';
import {createRng} from '../../core/rng.js';
import {sheet,hiss,tone,ring,crackle,endless,finish,RATE} from '../synth/kit.js';

function motor(key,stage,rng){
  const engine=ENGINES[key],rpm=engine.loops[stage]??engine.decel;
  const cylinders={truck:6,muscle_car:8,van:4,chopper:2}[key];
  const rate=rpm/120,cycles=Math.round(rate*2),time=cycles/rate;
  const out=sheet(time+.32),coast=stage==='decel';
  hiss(out,rng,{time:time+.32,from:coast?760:360,beats:rate,curve:.04,gain:.11});
  // A four-stroke cycle spans two crank revolutions. Fold at a whole cycle for phase continuity.
  for(let i=0;i<out.length;i++){
    const phase=i/RATE*Math.PI*2*rate,fire=phase*cylinders+(key==='chopper'?.6:.09)*Math.sin(phase);
    const valve=Math.sin(fire)*.48+Math.sin(2*fire)*.23+Math.sin(3*fire)*.1;
    const rumble=Math.sin(phase*2)*.31+Math.sin(phase*4)*.15;
    out[i]+=Math.tanh((rumble+valve)*(coast?.79:1.67))*(.91+.09*Math.sin(phase));
  }
  if(coast)crackle(out,rng,{time,rate:6,pitch:[70,370],gain:.34});
  return endless(out,.32,.71);
}

const horns={car_horn_angry:415,motorbike_horn:519,ship_horn:89,truck_air_horn_01:153,bus_horn:264};
function ambience(name,rng){
  const time=2.75,out=sheet(time);
  const center={asphalt_roll_loop:243,metal_bridge_roll_loop:487,drift_loop:1750,muscle_car_supercharged_loop:624,
    car_fire_loop:270,night_street_loop:132,city_traffic_loop:221,rain_on_roof_loop:2920,ice_cream_van_loop:460}[name];
  hiss(out,rng,{from:center,time,curve:.04,beats:name.includes('bridge')?7:0});
  if(/drift|supercharged|ice_cream/.test(name))
    tone(out,{from:center,time,wave:'tri',wobble:[4,.06],gain:.52,curve:.07});
  if(/fire|rain|asphalt/.test(name))
    crackle(out,rng,{time,rate:name.includes('rain')?210:53,pitch:[center,center*2.4],gain:.47});
  if(name.includes('traffic'))tone(out,{from:189,to:92,time,wave:'saw',rise:.45,gain:.38});
  return endless(out,.5,.65);
}

export function roadSound(name){
  const rng=createRng([...name].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,17));
  const match=name.match(/^(truck|van|chopper|muscle_car)_(idle|low|mid|high|redline|decel)_loop$/);
  if(match)return motor(match[1],match[2],rng);
  if(name.endsWith('_loop'))return ambience(name,rng);
  const pitch=rng.range(.86,1.13);
  const time=/explosion|ship|long/.test(name)?1.65:/short|stick|beep|empty|body_hit/.test(name)?.29:.73;
  const out=sheet(time);
  if(horns[name]){
    const from=horns[name];
    for(const ratio of [1,1.23,2])tone(out,{time,from:from*ratio,wave:'saw',curve:.19,wobble:[7,.009]});
  }else if(/countdown|empty|ready|item_box|drift_bank|position_up/.test(name)){
    const from=/go|ready|up/.test(name)?977:494;
    tone(out,{time,from,to:name.includes('item')?1290:from,detune:.004,wave:'tri'});
    ring(out,{modes:[[from*2,.35,.12],[from*3,.18,.24]]});
  }else if(/brake|skid|squeal|scrape/.test(name)){
    hiss(out,rng,{time,from:1570*pitch,to:630,beats:19,curve:.55});
    tone(out,{time,from:1250*pitch,to:734*pitch,wobble:[17,.057],curve:.49,wave:'tri'});
  }else if(/turbo|boost|near_miss/.test(name)){
    hiss(out,rng,{time,from:230,to:3450*pitch,rise:.28,width:.53});
    tone(out,{time,from:140,to:name.includes('turbo')?2100:480,rise:.25,gain:.29});
  }else if(/backfire|explosion|anti_lag/.test(name)){
    tone(out,{time,from:168*pitch,to:32,bend:.23});
    hiss(out,rng,{time,from:3100,to:76,bend:.19,width:.6});
    crackle(out,rng,{time,rate:53,rateTo:3,pitch:[169,1900],gain:.63});
  }else if(/shatter|headlight|debris/.test(name)){
    hiss(out,rng,{time:.12,from:4300,to:1040});
    crackle(out,rng,{time,rate:240,rateTo:8,pitch:[901,6440],grit:.23,length:.052});
  }else{
    const low=/hit|crash|land|suspension/.test(name),hz=(low?108:367)*pitch;
    const count=/wrench|hubcap/.test(name)?9:/door|gear|hood/.test(name)?2:1;
    for(let i=0;i<count;i++){
      const at=i*time/(count+1);
      ring(out,{at,modes:[[hz,.9,.23],[hz*2.31,.5,.17],[hz*5.9,.21,.13]]});
      hiss(out,rng,{at,from:low?397:2150,to:112,time:.18});
    }
    if(/crash|fender|fence|bins/.test(name))crackle(out,rng,{time,rate:110,rateTo:12,pitch:[141,1937]});
  }
  return finish(out,.82);
}
