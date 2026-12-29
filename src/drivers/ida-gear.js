import {pistolGrip,handGrip} from './ida-metal.js';
import {armistice,rationTin,rollCall} from './ida-guns.js';
import {gauntlet,hammer,saber} from './ida-melee.js';

export function idaGear(driver,i,gun,k,stamp){
  if(gun){
    pistolGrip(k,stamp,driver.alt);
    return [rollCall,rationTin,armistice][i](k,stamp,driver.alt);
  }
  handGrip(k,driver.alt,i);
  [gauntlet,saber,hammer][i](k,stamp,driver.alt);
}
