import { FIGHTERS } from '../config/fighters.js';
import { variantOf } from '../modes/variants.js';
import { fallen, nightRows } from './nightmares.js';

// Body breadth, leg length, face, stride frequency, striking plane and headpiece.
const rows = [
 ['hellblock','Sal Bellows','49 · human boxer',1.36,.92,0xba6746,1,0,'pomp',
  'Bell Ringer|Cutman|Ringside Special|Piston Mitt|Title Belt|Corner Iron'],
 ['sawtooth','Vivi Gnash','28 · shark mutant',.78,1.1,0x75a9ab,1.33,1,'fin',
  'Chum Gun|Reef Spray|Jawbreaker|Saw Spur|Fin Knife|Chain Flail'],
 ['pallbearer','Silas Wake','76 · revenant',.72,1.23,0xb6b3aa,.83,2,'veil',
  'Last Word|Wake Call|Six Feet|Casket Key|Grave Spade|Lily Scythe'],
 ['gallows','Hank Hitch','55 · human repo man',1.14,1,0x88533c,.94,3,'cap',
  'Repo Ratchet|Yard Dog|Late Fee|Tow Hook|Yoke Bar|Axle Wrench'],
 ['guttermaw','Muck Mulligan','34 · sewer toad',1.45,.74,0x8da641,1.13,4,'toad',
  'Drain Snake|Silt Spitter|Overflow|Bristle Club|Grate Rake|Gum Scraper'],
 ['greasetrap','Gino Gristle','43 · boar chef',1.52,.8,0xdd897e,.91,5,'chef',
  'Order Up|Gravy Boat|Deep Fryer|Meat Press|Flat Top|Bone Cleaver'],
 ['tombhaul','Bubba Crypt','38 · ogre wrestler',1.48,.98,0x9883ba,.78,0,'horn',
  'Grave Pop|Mud Shower|Big Air|Tire Maul|Crypt Club|Crowd Pleaser'],
 ['skidrift','Nell Switch','24 · human stunt rider',.81,1.08,0x8b4638,1.4,1,'tails',
  'Hairpin|Apex Burst|Tail Slide|Split Baton|Curb Blade|Spin Staff'],
 ['skyreaver','Major Kite','46 · kestrel pilot',.96,1.12,0xba8053,1.08,2,'beak',
  'Gust|Flak Choir|Dive Bell|Talon|Wing Spar|Air Brake'],
 ['blacktop','Leon Lacquer','57 · human road artist',1.04,.96,0x693e34,1.03,3,'quiff',
  'Pinstripe|Tar Storm|Wet Paint|Kerb Cutter|Striper Sword|Road Roller'],
 ['machwraith','Jet Hollow','31 · spectral racer',.75,1.19,0x54b8a6,1.52,4,'flare',
  'Contrail|Echo Swarm|Afterburn|Ghost Foil|Mach Rod|Turbine Claw'],
 ['warbringer','Ida Barrage','68 · human commander',1.32,.86,0xb68061,.82,5,'helmet',
  'Roll Call|Ration Tin|Armistice|Medal Knuckles|Parade Saber|Track Hammer'],
 ['earthmover','Gus Grade','63 · stone mutant',1.51,.83,0xab8162,.73,2,'hardhat',
  'Surveyor|Gravel Pit|Bedrock|Bucket Fist|Breaker Bar|Pile Driver'],
 ['railreaper','Della Delay','51 · clockwork conductor',.94,1.13,0xbd8054,1.14,3,'rail',
  'Punch Clock|Platform Six|Last Stop|Signal Wand|Rail Pike|Coupler'],
 ['frostbite','Una Still','72 · ice moth',.89,1.02,0x94cede,.89,1,'moth',
  'Sleet|Snow Blind|Polar Night|Ice Pick|Frost Fan|Glacier Axe'],
 ['backdraft','Rosa Cinder','39 · salamander rescuer',1.17,1.01,0xca5540,1.15,0,'rescue',
  'Siren|Fog Bank|Flashover|Halligan|Fire Bell|Roof Axe'],
 ['skyhook','Jo Rafter','30 · human rigger',.8,1.28,0xb6784f,1.05,4,'truss',
  'Plumb Line|Bolt Rain|Sky Lift|Snap Hook|Girder Sword|Winch Chain'],
 ['undertow','Pearl Brine','58 · anglerfish captain',1.23,.84,0x408e91,.88,5,'lure',
  'Sea Glass|Salt Spray|Depth Charge|Boat Hook|Coral Saw|Anchor'],
 ['lowblow','Mona Bounce','35 · human bandleader',1.12,.89,0x774436,1.29,1,'curls',
  'Backbeat|Snare Roll|Sub Drop|Mic Stand|Bass Mallet|Tempo Cane'],
 ['graveworm','Dot Below','84 · mole matriarch',1.34,.72,0x97725f,1.23,2,'drill',
  'Earth Ear|Cave In|Core Sample|Drill Claw|Root Pick|Fault Hammer'],
 ['iron-tithe','Otto Owe','66 · vault gargoyle',1.4,.91,0x847e78,.76,3,'vault',
  'Penny Pincher|Coin Spill|Foreclosure|Ledger Slab|Golden Rule|Vault Key'],
 ['prismwrit','Iris Errata','29 · glass oracle',.82,1.17,0x928ace,1.18,4,'prism',
  'Fine Print|Spectrum|Redaction|Glass Pen|Prism Lance|Mirror Edge'],
 ['till','Mister Till','Ageless · carnival host',.92,.82,0xe5ac6e,1.32,5,'top',
  'Admit One|Confetti Debt|House Cut|Ticket Punch|Velvet Cane|Prize Wheel'],
 ['punchline','Barnaby Boff','48 · prizefighting clown',1.33,.87,0xf0dcc8,1.02,0,'clown',
  'Horn Blaster|Seltzer|Cross Blaster|Boxing Gloves|Spring Gauntlet|Accordion Maul'],
 ['highwire','Colette Volant','32 · harlequin aerialist',.79,1.25,0xe9d8c4,1.21,3,'harlequin',
  'Tumbler|Ring Toss|Trapeze Bow|Crescent Hooks|Chain Sickle|Telescoping Scythe'],
 ...nightRows,
];
export const DRIVERS=Object.fromEntries(rows.map(([id,name,bio,width,legs,skin,pace,style,hat,items])=>
  [id,{id,name,bio,width,legs,skin,pace,style,hat,items:items.split('|'),color:FIGHTERS[id].signature}]));
/** The driver as named on either appearance. Only the Nightmares become somebody else. */
export function driverOf(id,alt){
  const d=DRIVERS[id];
  return alt?{...d,...fallen(id,d.items)}:d;
}
export function suit(id,alt){
  const d=driverOf(id,alt),v=variantOf(id);
  return {...d,alt,color:alt?v.color:d.color,trim:alt?v.edge:0xffdc96,coat:alt?v.shade:0x282332};
}
