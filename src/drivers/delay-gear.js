import {clock,platform,terminus} from './delay-guns.js';
import {coupler,pike,wand} from './delay-tools.js';
import {holder} from './delay-metal.js';

export function delayGear(driver,slot,gun,k,stamp){
  holder(k,stamp,driver.alt,gun,slot);
  const tool=(gun?[clock,platform,terminus]:[wand,pike,coupler])[slot];
  return tool(k,stamp,driver.alt);
}
