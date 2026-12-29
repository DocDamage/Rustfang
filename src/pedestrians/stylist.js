import { colorEditor } from '../studio/editor.js';
import { humanParts, pick } from '../studio/palettes.js';
import { allowGear, customize } from './catalog.js';
import { gearNames, activities } from './collections.js';
import { gearList } from './gear-list.js';
import { activityList } from './routines.js';

function options(select,all,extras) {
  select.add(new Option('As styled',''));
  select.add(new Option('None','none'));
  let group;
  const add=(category,label,key)=>{
    if(group?.label!==category){
      group=document.createElement('optgroup');
      group.label=category;
      select.append(group);
    }
    group.append(new Option(label,key));
  };
  const extra=new Set(extras.map(e=>e.key));
  for(const [key,label] of Object.entries(all))if(label&&!extra.has(key))add('Classic',label,key);
  for(const {category,name,key} of extras)add(category,name,key);
}

export function stylist(current,edit) {
  const el=id=>document.getElementById(id);
  const gear=el('accessory'),action=el('routine'),roll=el('remix');
  options(gear,gearNames,gearList);
  options(action,activities,activityList);
  const apply=(colors,patch)=>edit(customize(current(),gear.value,action.value,colors),patch);
  const panel=colorEditor(el('color-toggle'),el('colors'),colors=>apply(colors));
  gear.onchange=()=>apply(current().colors,{gear:true});
  action.onchange=()=>apply(current().colors,{mode:action.value==='none'?'stand':'idle',focus:'body',paused:false});
  roll.onclick=()=>{
    gear.value=pick(gearList).key;
    action.value=pick(activityList).key;
    apply(current().colors,{gear:true,mode:'idle',focus:'body',paused:false});
  };
  return (look,fit)=>{
    gear.disabled=!fit||look.reserved||!!fit.info.equipment||!fit.head.safe;
    action.disabled=!fit||look.reserved||!!fit.info.equipment;
    roll.disabled=gear.disabled||action.disabled;
    for(const option of [...gear.options].slice(2,4))option.disabled=!allowGear(look,option.value);
    gear.value=look.gearChoice??'';
    action.value=look.actionChoice??'';
    const keys=['skin','hair','eyes','top','sleeve','pants','boots','trim'];
    if(fit?.gear!=='none')keys.push('gear');
    panel(look.id+'-'+look.number,fit?humanParts:null,look.colors,keys,
      'Use Face to check painted eyes and hair. Hats, glasses and masks may hide details. Save look keeps colors.');
  };
}
