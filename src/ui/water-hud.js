import {describe} from './button-icon.js';
import {rides} from '../stages/coco/park.js';
export function waterHud(root,input){
 const panel=document.createElement('aside');panel.className='park-play';panel.hidden=true;root.append(panel);
 const add=t=>panel.appendChild(document.createElement(t));
 const title=add('header'),play=add('div'),help=add('footer');
 const key=k=>describe(input,'robot',k).text;
 return (world,playing)=>{
  const s=world.coco;
  panel.hidden=!playing||!s?.near;
  if(panel.hidden)return;
  const i=s.index,best=s.record[i],hit=key('horn');
  if(s.grill){
   title.textContent='COCO KEY   /   KEY WEST GRILL';
   play.textContent=s.cool?'Next meal in '+Math.ceil(s.cool)+' s':hit+'   Meal   •   Restore 25% armor';
   help.textContent='Complimentary with admission';return;
  }
  title.textContent='COCO KEY    /    '+rides[i].toUpperCase();
  if(!s.active){
   play.textContent=s.message||hit+'   Start'+(best?'     •     Best '+best.toFixed(2)+' s':'');
   help.textContent=s.lobby?key('taunt')+'   Next attraction   •   '+(i+1)+' / '+
     rides.length:'Choose any attraction at the entrance';
   return;
  }
  if(i===8){
   play.textContent=s.score+' hits    •    '+Math.ceil(15-s.time)+' s';
   help.textContent=hit+'   Hit on green    •    '+key('jump')+'   Exit';return;
  }
  if(i===6){
   play.textContent=(s.outdoor?'Outside':'Inside')+'    •    '+(s.splash?'Jets on':'Soak');
   help.textContent=hit+'   Jets   •   '+key('taunt')+'   Switch pools   •   '+key('jump')+'   Exit';return;
  }
  play.textContent=i<3?s.finish?'Splashdown!':Math.round(s.t*100)+'%    •    '+s.time.toFixed(2)+' s':
   i===3?'Laps   '+s.lap:i===4?'Bucket   '+s.score%4+' / 4':i===5?'Swim through the rings    '+s.score+' / 5':
    s.shot?'Pacific dusk':'Reef life';
  help.textContent=(i<4?'Hold '+hit+'   Accelerate':i===5?key('move')+'   Swim':
   hit+'   '+(i===4?'Pump water':'Change film'))+'      •      '+key('jump')+'   Return to deck';
 };
}
