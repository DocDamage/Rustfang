// A look is an address into the existing library. Never copy an RFP into the source tree.
import { FOLK, firstOf, roleIndex, roleOf, TRADES } from '../config/folk.js';
import { luck } from '../crowd/cast.js';
import { expandedStyles } from './fashion.js';
import { gearNames, activities } from './collections.js';
import { decode, encode, humanParts } from '../studio/palettes.js';
import { collections, pageOf, pageSize, slotOf, street, outdoors, nightlife } from './collections.js';

export const sources = FOLK.slice(0, firstOf(TRADES));
const index = new Map(sources.map((name, i) => [name, i]));
export const styles = [
  // label, jacket, trousers, accent, print, accessory
  ['Pit lane', 'dc492d', '303748', 'ffcb4d', 'racing', 'phones'],
  ['Harbor', '21878c', 'd8b88c', 'f4ead3', 'bands', 'none'],
  ['After hours', '50407a', '282134', 'd399ec', 'solid', 'shades'],
  ['High noon', 'e6a031', '38475a', 'f6f2dc', 'checks', 'pack'],
  ['Evergreen', '447454', '473638', 'e8ad69', 'checks', 'beanie'],
  ['Daybreak', 'f8dfaf', '307590', 'cd4e33', 'bands', 'phones'],
  ['Night bus', '263845', '944545', 'f4c83d', 'racing', 'none'],
  ['Boardwalk', 'db6e91', 'ece3c1', '765784', 'dots', 'shades'],
  ['Cobalt', '3759a1', 'b49471', 'f8d665', 'solid', 'pack'],
  ['Overcast', '86929c', '343348', 'dbfbf3', 'bands', 'beanie'],
  ['Raspberry', '95304b', '282037', 'f3a388', 'checks', 'none'],
  ['Sea glass', '70c4a0', '386466', 'fff2ca', 'dots', 'phones'],
  ['Lemon drop', 'd6cf52', '564057', '382b40', 'racing', 'shades'],
  ['Blue hour', '6c9ecb', '394065', 'fbceb9', 'checks', 'pack'],
  ['Espresso', '784633', 'd4b186', 'ffbf45', 'solid', 'beanie'],
  ['Monochrome', '393745', '777480', 'eee5d4', 'bands', 'none'],
  ...street, ...outdoors, ...nightlife, ...expandedStyles,
];
export const total = sources.length * styles.length;
const fixed = new Set(['rf171d','rf175a','rf281d','rf320a','rf330d','rf335a','rf360c']);
const protectedRole = /officer|marshal|guard|security|military|soldier|army|police|swat|firefighter|paramedic/i;
const exposed = /swim|beach|lifeguard|waterpark|sunbath|surfer|dancer|diver|wrestler|bodybuilder/i;
const moods = ['Easygoing','Restless','Watchful','Confident','Reserved','Curious'];
const names = ('Alex Ari Blair Cam Casey Charlie Chris Dani Devon Drew Ellis Emery Frankie Hayden Jamie Jo ' +
  'Jordan Jules Kai Kit Lee Lou Max Morgan Nico Parker Quinn Rae Reese Remy Riley Robin Sam Sasha Sky Terry')
  .split(' ');
const family = ('Acosta Bell Brooks Carter Chen Cruz Diaz Ellis Evans Ford Grant Hall Hart Hill Ito James Jordan ' +
  'Kim King Lane Lee Liu Lopez Mason Morgan Ortiz Park Patel Price Reed Rivera Rossi Scott Shah Silva Tran').split(' ');

export function peerOf(id) {
  const who = index.get(id);
  if (who === undefined) return null;
  const role = roleIndex(who);
  const first = firstOf(role);
  if (roleOf(who).count !== 4 || (role >= 213 && role <= 217)) return null;
  // Turnarounds A/C and B/D are the two matching cuts of each four-person role.
  const other = sources[first + ((who - first + 2) % 4)];
  return fixed.has(id) || fixed.has(other) ? null : other;
}

export function recipe(id, number = 0) {
  const who = index.get(id);
  if (who === undefined || !Number.isInteger(number) || number < 0 || number > styles.length) {
    throw new RangeError('Unknown pedestrian or look');
  }
  const role = roleOf(who).name;
  const key = id + '-' + String(number).padStart(2,'0');
  // Preserve classic identities. Allocate a separate range for expanded wardrobes.
  const seed = number<=pageSize ? who*17+number : number<=64 ? 100000+who*100+number : 1000000+who*256+number;
  const pick = (list, salt) => list[Math.floor(luck(seed, salt) * list.length)];
  const common = { id, who, role, number, key, seed, name: pick(names, 18) + ' ' + pick(family, 41),
    mood: pick(moods, 22), cadence: .88 + luck(seed, 31) * .25 };
  if (!number) return { ...common, title:'Original', gear:'none', print:'original', height:1, width:1 };
  const [title, top, bottom, accent, print, gear, activity='', cut='original'] = styles[number-1];
  const uniform = protectedRole.test(role);
  const open = exposed.test(role);
  const slot=slotOf(number), collection=collections[pageOf(number)];
  const reserved=uniform || fixed.has(id) || roleOf(who).quiet;
  const donor = slot >= 5 && slot <= 12 && !open && !uniform ? peerOf(id) : null;
  const swap = !donor ? 'none' : slot <= 8 ? 'head' : 'outfit';
  return { ...common, title, donor, swap, top, bottom, accent, uniform, open, collection, reserved,
    cut: reserved || open ? 'original' : cut,
    activity: reserved ? '' : activity,
    gear: reserved || /Student|Tourist|Headphone/i.test(role) &&
      (gear==='phones'||gear==='shades') ? 'none' : gear,
    print: uniform || open ? 'solid' : print,
    height: .951 + .098 * luck(seed, 123), width: .913 + .174 * luck(seed, 128) };
}

export function allowGear(look,key) {
  return !(look.reserved || /Student|Tourist|Headphone/i.test(look.role) && ['phones','shades'].includes(key));
}
export function customize(base,gear='',action='',colors={}) {
  const l=recipe(base.id,base.number);
  const tint=encode(colors);
  if(!gear&&!action&&!tint)return l;
  if(!l.number || gear && (!allowGear(l,gear)||!Object.hasOwn(gearNames,gear)) ||
    action && (l.reserved || action!=='none'&&!Object.hasOwn(activities,action)))return null;
  return {...l,gear:gear||l.gear,activity:action==='none'?'':action||l.activity,
    gearChoice:gear,actionChoice:action,colors,key:l.key+'~'+gear+'~'+action+(tint?'~'+tint:'')};
}
export function parseKey(key) {
  const [id,g,a,t,extra]=String(key).toLowerCase().split('~');
  const match=/^([a-z0-9]{6})-(\d{2}|[1-9]\d{2})$/.exec(id);
  if(!match||!index.has(match[1])||+match[2]>styles.length||extra!==undefined)return null;
  const base=recipe(match[1],+match[2]);
  if(g===undefined)return base;
  const colors=decode(t,{...humanParts,iris:true});
  return a!==undefined&&colors?customize(base,g,a,colors):null;
}

export function* catalog() {
  for (const id of sources) for (let i=1; i<=styles.length; i++) yield recipe(id, i);
}

// Future spawners can sample a look without advancing the combat RNG or changing the street population.
export function selectLook(id, seed, excluded = new Set()) {
  const start = Math.floor(luck(index.get(id), seed) * styles.length);
  if (excluded.has(id)) return null;
  for (let i=0; i<styles.length; i++) {
    const look = recipe(id, (start + i) % styles.length + 1);
    if (!excluded.has(look.key) && !excluded.has(look.donor)) return look;
  }
  return null;
}
