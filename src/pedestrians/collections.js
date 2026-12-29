// Collection order and slot order are part of the persistent look ID.
import { houses } from './fashion.js';
import { activityList } from './routines.js';
import { gearList } from './gear-list.js';
export const collections=['Classic','Street','Outdoors','Nightlife',...houses];
export const pageSize=16;
export const pageOf=n=>Math.floor((n-1)/pageSize);
export const slotOf=n=>(n-1)%pageSize+1;
export const gearNames={
  none:'',phones:'Headphones',shades:'Sunglasses',beanie:'Beanie',pack:'Backpack',
  cap:'Ball cap',bucket:'Bucket hat',beret:'Beret',brim:'Wide brim',reverse:'Backwards cap',
  skate:'Skate pack',hike:'Hiking pack',
};
export const activities={
  phone:'Texting',cup:'Coffee',book:'Reading',camera:'Photography',paperbag:'Shopping',
  bouquet:'Flowers',popcorn:'Movie snack',map:'Finding the way',wave:'Greeting',wait:'Waiting',
  groove:'Dancing',scan:'Looking around',stretch:'Stretching',
};

for(const {key,name} of gearList)gearNames[key]=name;
for(const {key,name} of activityList)activities[key]=name;

// Top, bottom, accent, textile, accessory, activity and garment cut.
export const street=[
  ['Home team','a92438','182b46','ffefd4','varsity','cap','popcorn','boxy'],
  ['Half court','166064','202a3b','edaa31','chevron','reverse','phone','fitted'],
  ['Sidewalk','3e5187','c1a583','fae8cf','panels','none','paperbag','boxy'],
  ['Vinyl crate','28212e','493551','e47337','sunset','phones','groove','relaxed'],
  ['Rail yard','643d2a','334044','efca77','canvas','beanie','cup','boxy'],
  ['Record day','178c92','364463','e5ea99','wave','bucket','wave','relaxed'],
  ['Kickflip','faf1ce','543b39','dd4a33','split','reverse','scan','boxy'],
  ['Late class','364064','837664','ee9651','varsity','pack','book','fitted'],
  ['Speedway','e54631','2b2933','f1dd9a','sash','cap','stretch','fitted'],
  ['Arcade','734eb0','263566','53ddcb','pixels','none','phone','boxy'],
  ['Corner store','53794a','b49462','e0d9b5','yoke','bucket','paperbag','relaxed'],
  ['West end','2f344b','636069','e98588','pinstripe','none','cup','fitted'],
  ['Board park','e3932e','3c3139','3a4568','zigzag','reverse','groove','boxy'],
  ['City press','d7c8b7','373e45','b72f45','panels','cap','camera','relaxed'],
  ['Overpass','454458','23404b','f78346','flash','skate','wait','boxy'],
  ['Last stop','174769','54424f','b2dfd6','fade','beanie','phone','fitted'],
];
export const outdoors=[
  ['Trailhead','b95125','454834','e0bc6c','yoke','bucket','map','relaxed'],
  ['First frost','264366','3b4751','e1f3ee','quilt','beanie','cup','puffer'],
  ['Canyon','d9af70','774639','b43e2e','zigzag','brim','camera','boxy'],
  ['Wildflower','6c516c','496351','f9cdae','sprig','none','bouquet','fitted'],
  ['Rain shell','e9bc2d','243d53','ecf6c1','flash','bucket','scan','relaxed'],
  ['Deep woods','345846','443b2c','ac995a','camo','cap','map','boxy'],
  ['Ski lodge','803137','193450','f2e3cd','nordic','beanie','wave','puffer'],
  ['River bend','247894','afa388','94dbaf','wave','brim','camera','relaxed'],
  ['Base camp','c76132','37353c','526757','canvas','hike','stretch','boxy'],
  ['Juniper','286555','3d443e','bcd56e','panels','none','book','fitted'],
  ['Snow line','9dcbdf','49404a','3b438a','chevron','beanie','wait','puffer'],
  ['High desert','c29071','614c3b','ffe3ad','sunset','brim','scan','relaxed'],
  ['Ridgeline','563a67','333a48','ff9e42','quilt','hike','cup','puffer'],
  ['Orchard','698d53','82503e','e9d89c','sprig','bucket','paperbag','boxy'],
  ['Windbreaker','339a8e','2e425c','ec8470','split','cap','stretch','relaxed'],
  ['Pine valley','754128','293d42','eebd61','nordic','none','map','fitted'],
];
export const nightlife=[
  ['Velvet rope','781d42','241f30','efb368','lapels','none','bouquet','fitted'],
  ['Blue note','222852','343447','afcbe6','pinstripe','beret','cup','fitted'],
  ['Disco lights','5643a7','261e43','fc73af','pixels','none','groove','relaxed'],
  ['Closing time','312c36','352c2e','ce783d','canvas','brim','wait','boxy'],
  ['Film club','9d1e32','392634','ffe5a9','panels','beret','popcorn','fitted'],
  ['Laser show','293853','282740','28f0cf','flash','phones','groove','relaxed'],
  ['Gallery','ddd1b2','2c2e44','953e35','sash','none','camera','fitted'],
  ['Open mic','85469e','433450','f2b0be','fade','brim','wave','boxy'],
  ['Night garden','263c37','2d293a','e47885','sprig','beret','bouquet','relaxed'],
  ['Headliner','272333','312d36','efb854','stars','none','groove','boxy'],
  ['Sky lounge','286877','222c34','a1dfd4','lapels','brim','phone','fitted'],
  ['Last showing','31447e','64354a','d4aa6a','diamonds','none','popcorn','relaxed'],
  ['Neon alley','b4335f','3b2661','64d5ea','zigzag','reverse','camera','boxy'],
  ['Jazz café','825042','412535','e3c18c','diamonds','beret','book','fitted'],
  ['Midnight ferry','244065','323643','f16063','wave','none','scan','relaxed'],
  ['Encore','442235','201f2d','f6ca76','stars','cap','wave','fitted'],
];
