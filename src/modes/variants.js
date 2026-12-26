// Cosmetics only: every variant retains its counterpart's mechanical balance and unlocks permanently.
import { CAST_VARIANTS } from './cast-variants.js';
export const BOSS_VARIANTS = [
  {id:'warbringer', name:'Siege Commander', color:0x8b3028, shade:0x392b26, edge:0xe1b34b,
    route:'Win Titan Hunt', events:['titan'], caption:'THE LAST REGIMENT'},
  {id:'tombhaul', name:'Bone Crusher', color:0xd3c1a0, shade:0x63332f, edge:0xf3d9b2,
    route:'Win Demolition Derby or Ring Out', events:['derby','ring'], caption:'NO GRAVE DEEP ENOUGH'},
  {id:'graveworm', name:'Burrow King', color:0x397b70, shade:0x493629, edge:0xd39a51,
    route:'Complete five procedural patrol contracts', events:[], caption:'THE GROUND HAS TEETH'},
  {id:'iron-tithe', name:'The Collector', color:0x59364d, shade:0x252329, edge:0xdac7a0,
    route:'Win the complete Boss Rush', events:['boss-rush'], caption:'EVERY DEBT COMES DUE'},
  {id:'prismwrit', name:'Prismatic Warden', color:0x484773, shade:0x222a43, edge:0x71dedf,
    route:'Win Death Race or Wreck Rally', events:['death-race','rally'], caption:'JUDGMENT THROUGH GLASS'},
  {id:'earthmover', name:'The Excavator', color:0xe1a331, shade:0x302c27, edge:0xf2d767,
    route:'Win Demolition Challenge', events:['demolition'], caption:'EVERYTHING MUST FALL'},
];
export const VARIANTS = [...BOSS_VARIANTS,...CAST_VARIANTS];
export { CAST_VARIANTS };
export const variantOf = id => VARIANTS.find(v=>v.id===id);
