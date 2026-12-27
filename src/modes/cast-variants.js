// These alternates are tournament rewards for mastering their individual chassis.
// Each also has the general three-victory mastery route; the booth retains its story gate.
import { NIGHTMARES,NIGHTMARE_IDS } from '../config/nightmares.js';

const alt=(id,name,color,shade,edge,events,route,accent,detail)=>({
  id,name,color,shade,edge,events,route,accent,detail,wins:3,
});
export const CAST_VARIANTS=[
  alt('hellblock','Ash Marauder',0x3c3c43,0x241e20,0xd35d39,['derby'],'Win Demolition Derby',
    ['stripe'],'Charcoal muscle armor, rust-orange hood ribs and reinforced spoiler.'),
  alt('sawtooth','Reef Ripper',0x287567,0x253f3e,0xd0c18d,['rally'],'Win Wreck Rally',
    ['stripe','belly'],'Sea-green fairings, ivory shark fins and enlarged saw guard.'),
  alt('pallbearer','Black Requiem',0x372c45,0x1c2027,0xd3c7b3,['attrition'],'Win War of Attrition',
    ['plum','grape'],'Violet hearse panels, silver mourning rails and a larger funerary seal.'),
  alt('gallows','Chain Marshal',0x6d797b,0x333c42,0xe4a94c,['convoy'],'Win Convoy Assault',
    ['stripe','yellow'],'Slate recovery armor, amber reinforced gantry and tow yoke.'),
  alt('guttermaw','Sludge Baron',0x7a6440,0x363c2b,0xe3bf55,['salvage'],'Win Salvage Extraction',
    ['murk','duct'],'Ochre sweeper armor, deep olive hopper and reinforced sludge fins.'),
  alt('greasetrap','Inferno Chef',0x9b3231,0x40302d,0xe3b660,['stunts'],'Win Stunt Carnage',
    ['trim','mustard'],'Red enamel, brass stove grilles and riveted heat shields.'),
  alt('skidrift','Redline Phantom',0x292c43,0x1e202a,0xe76276,['drift'],'Win Drift Wars',
    ['spark','glare'],'Midnight trike body, coral helmet crest and enlarged tail fins.'),
  alt('skyreaver','Storm Kestrel',0x455b78,0x26333f,0xf3ad57,['vertical'],'Win Vertical Warfare',
    ['edge','warn'],'Blue-grey flight armor, gold canards and swept wing tips.'),
  alt('blacktop','Midnight Ronin',0x30383c,0x202629,0xb78255,['death-race'],'Win Death Race',
    ['bronze','bone'],'Graphite coupe, copper shutters and reinforced samurai armor.'),
  alt('machwraith','Neon Revenant',0x452b63,0x25223b,0x53e6c7,['overclock'],'Win Overclock',
    ['ink','cord'],'Amethyst jet-cycle, turquoise crests and turbine fins.'),
  alt('railreaper','Iron Express',0x52616c,0x333b42,0xe2c27b,['wanted'],'Win Most Wanted',
    ['trim','stripe'],'Steel-blue train plating, gold pilot guards and longer signal fins.'),
  alt('frostbite','Whiteout',0xc2d8da,0x37566a,0x759fb9,['survival'],'Win Survival World',
    ['edge','trim'],'Glacial white armor, blue ice crown and heavier snow wings.'),
  alt('backdraft','Crimson Rescue',0x732d28,0x333031,0xeac77e,['patrol'],'Complete the finite Patrol',
    ['trim','gold'],'Dark crimson fire engine, gold crest and ribbed shoulder shields.'),
  alt('skyhook','Atlas Rig',0xa67e32,0x393d42,0xd5d6c7,['conquest'],'Win Territory Conquest',
    ['trim','gold'],'Ochre crane, steel counterweights and bolted truss guards.'),
  alt('undertow','Abyss Corsair',0x28526a,0x212d37,0x71d2c6,['motorball'],'Win Motorball',
    ['edge','trim'],'Deep-sea hovercraft, turquoise bow blades and reinforced vanes.'),
  alt('lowblow','Velvet Viper',0x6e3459,0x312635,0xe2b989,['cage'],'Win Steel Cage',
    ['trim'],'Wine lowrider paint, champagne crown and extended hood trim.'),
  alt('till','Gilded House',0x214b40,0x33271f,0xf0c77c,['rumble'],'Win Robot Royal Rumble',
    ['trim','gold','lapel'],'Green-and-gold booth, ornate top hat, frieze and epaulets.'),
  alt('punchline','Funeral Funhouse',0x27252c,0x691c35,0xd9d1bd,['roulette'],'Win Transformation Roulette',
    ['trim'],'Black spiked hearse-roadster, jagged bone ruff, coffin shield and spiked bell mauls.'),
  alt('highwire','Death Trapeze',0x172337,0x744a9d,0xccd4da,['last-flip'],'Win Last Transformation',
    ['trim'],'Silver talon nose, one-eyed mask, trapeze wings with pendulum blades and a chain scythe.'),
  ...NIGHTMARE_IDS.map(id=>{
    const [name,color,shade,edge,event,route,detail]=NIGHTMARES[id].alt;
    return alt(id,name,color,shade,edge,[event],route,['trim'],detail);
  }),
];
// Short pages remain readable on handheld screens and controller-only menus.
export const CAST_VARIANT_GROUPS=[
  {id:'castOriginals',name:'Scrapyard originals',members:CAST_VARIANTS.slice(0,6)},
  {id:'castSpeed',name:'Speed and strike',members:CAST_VARIANTS.slice(6,11)},
  {id:'castSpecialists',name:'Utility and specialists',members:CAST_VARIANTS.slice(11,17)},
  {id:'castMidway',name:'The midway',members:CAST_VARIANTS.slice(17,19)},
  {id:'castNightmares',name:'Nightmares I',members:CAST_VARIANTS.slice(19,26)},
  {id:'castNightmares2',name:'Nightmares II',members:CAST_VARIANTS.slice(26)},
];
