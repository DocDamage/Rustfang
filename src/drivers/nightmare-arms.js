// The Nightmares' weapons. Each pair has one weapon from its sheet, drawn here piece by piece, and a set of guns and
// hand weapons cut from the same stuff. Grips are at the origin; barrels, shafts and blades run along +Z.
import {bench,iron,steel,brass,gold,cream,bone,red,wood,navy,blue,glass,plum,mould} from './nightmare-arms/bench.js';
import {kits,lockerArm,lockerGun} from './nightmare-arms/locker.js';
import {longArms} from './nightmare-arms/longarms.js';
import {whistleMaul,furnaceBell,daisyFoil,briarShears,capstanFist,abyssAnchor,spoolLance,gallowsHook,velvetMic,
  bansheeHorn,beaconCollar,jawTrap} from './nightmare-arms/heirlooms.js';
import {honeyDipper,hiveFlail,vesperCane,wingGuillotine,stormYoke,spinebreaker,lensRifle,
  vitreousFang} from './nightmare-arms/relics.js';

// Which piece each pair draws from its sheet, plain and fallen, and where in the locker it hangs.
const sheets={
  whistlestop:{arm:[2,whistleMaul(false),furnaceBell(false)]},
    'whistlestop-ii':{arm:[2,whistleMaul(true),furnaceBell(true)]},
  mayfly:{arm:[1,daisyFoil(2),briarShears(0)]},'mayfly-ii':{arm:[1,daisyFoil(3),briarShears(.03)]},
  'dock-brawler':{arm:[2,capstanFist,abyssAnchor]},'tall-order':{arm:[1,spoolLance,gallowsHook]},
  'blue-note':{arm:[0,velvetMic,null],gun:[2,null,bansheeHorn]},
  'scent-trail':{arm:[0,beaconCollar(false),jawTrap(red)]},ranger:{arm:[0,beaconCollar(true),jawTrap(0x5d2230)]},
  'honey-run':{arm:[2,honeyDipper(0x3f62a0),hiveFlail(0x3f62a0)]},
    bramble:{arm:[2,honeyDipper(0x5c7a44),hiveFlail(0x5c7a44)]},
  vesper:{arm:[1,vesperCane,wingGuillotine]},prometheus:{arm:[1,stormYoke,spinebreaker]},
  'baker-street':{gun:[1,lensRifle,null],arm:[1,null,vitreousFang]},
};
// What the lower halves of the sheets do to everything else: tarnish, soot, thorns.
const tarnish={[cream]:0x8f8068,[gold]:0x9a7430,[brass]:0x6f5228,[red]:0x571c22,[navy]:0x23262f,[wood]:0x3f2c22,
  [mould]:plum,[steel]:0x6d6a70,[glass]:0x7da28a,[0xd6991f]:bone,[0xc8641e]:bone,[0x565a3a]:0x3c3a2c};
/** Draws signature item `i` (0..2) for a Nightmare; false for everybody else and for the shared street set. */
export function nightTool(id,i,gun,alt,o,r,c,t,fitted){
  if(!kits[id]||i>2)return false;
  const [at,plain,worse]=sheets[id][gun?'gun':'arm']??[],own=at===i&&(alt?worse:plain);
  const form=!gun&&i===1&&!own&&longArms[id];
  const tint=pen=>(color,...rest)=>pen(tarnish[color]??color,...rest);
  const k=bench(...(alt&&!own&&!form?[o,r,c,t].map(tint):[o,r,c,t]));
  if(gun&&fitted)k.grip=()=>{};
  if(own){own(k);return true;}
  if(form){form(k,alt);return true;}
  if(at===i&&plain)plain(k);
  else (gun?lockerGun:lockerArm)(k,i,kits[id]);
  if(alt){
    const rootX=gun?.03:.015,rootY=gun?.05:.012;
    for(let j=0;j<4;j++)for(const q of [-1,1])
      k.spike(iron,[q*rootX,rootY,.14+j*.075],[q*.075,.12,.17+j*.075],.034);
  }
  return true;
}
