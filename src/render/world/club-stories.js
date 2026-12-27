// Fictional bills, house specials and keepsakes. Years are prop dates, never opening dates.
// Keys match the marquees. Case distinguishes Times Square from the Las Vegas room.
const bills=[
 ['CENTERFOLDS','Berlin Turnpike',1983,'Cruise Night','The Tailfins','Chrome & Roses','High Octane','radio'],
 ['MR. HAPPY’S','Brass City',1988,'Mirror Ball','Crystal Flash','Electric Heat','Brass Monkey','disco'],
 ['RUBY’S II','Black Rock',1986,'Eight Ball','The Railbirds','Double Trouble','Corner Pocket','pool'],
 ['SCORES','Clock Works',1979,'Shift Change','Clock Out','Overtime','Timekeeper','clock'],
 ['KEEPERS','Milford',1991,'Night Watch','The Low Tide','Last Ferry','Sea Glass','port'],
 ['MYSTIQUE','Bridgeport',1989,'Black Magic','Smoke Show','The Illusion','Blue Velvet','mirror'],
 ['ZEBRA CLUB','Bridgeport',1982,'Wild Stripes','Wild at Heart','Jungle Fever','Zig Zag','disco'],
 ['NIKITA’S','Bridgeport',1984,'Red Satin','Winter Ball','Fire & Ice','Ruby Slipper','vinyl'],
 ['BISHOPS CORNER','Bridgeport',1981,'King Me','Queen of Clubs','Checkmate','Night Knight','radio'],
 ['PLEASANT MOMENTS','Bridgeport',1987,'Slow Dance','Two Hearts','Sweet Talk','First Kiss','mirror'],
 ['RUMOURS','Stratford',1990,'Hush Hush','The Backbeat','Side B','Grapevine','vinyl'],
 ['GIN DEE’S','West Haven',1985,'Boardwalk','Harbor Lights','Beach Party','West Shore','port'],
 ['GALLERY','Stamford',1993,'Opening Night','Polaroid','After Images','Silver Print','tv'],
 ['CITY LIGHTS','Yonkers Ave',1986,'Night Train','Hudson Beat','Uptown Nights','Skyline','tv'],
 ['DIAMOND','Hunts Point',1991,'Cut Glass','Purple Rainfall','Ice House','Gem Cutter','mirror'],
 ['STARLETS','Woodside',1994,'Star Search','Queens Revue','Hot Plate','Rising Star','radio'],
 ['SHOW PALACE','Long Island City',1981,'Curtain Call','Palace Lights','Encore','Red Carpet','vinyl'],
 ['SAPPHIRE','Broadway',1995,'Blue Hour','Extra Innings','The Headliner','Sky High','tv'],
 ['Rick’s','West 33rd St',1988,'Manhattan','Supper Club','Crystal Gala','Thirty Third','clock'],
 ['Velvet Ace','Vegas',1984,'Rack & Roll','The Hustlers','Double Down','High Roller','pool'],
 ['Pink Cadillac','Vegas',1982,'Tail Lights','The Cruisers','Desert Nights','Soft Top','radio'],
 ['Rouge','Vegas',1978,'Showtime','Scarlet Fever','Rose Parade','Red Silk','mirror'],
 ['The Blue Hour','Vegas',1989,'Midnight','Flashbulb','Last Dance','Blue Moon','disco'],
 ['Afterglow','Vegas',1992,'Daybreak','Sunrise Set','Tomorrow','Day Trip','tv'],
 ['Electric Rose','Vegas',1987,'High Voltage','Power Play','Neon Bloom','Third Rail','vinyl'],
 ['Boiler Room','Vegas',1983,'Steam Heat','Pressure Drop','Night Shift','Boilermaker','clock'],
 ['Spearmint Rhino','Vegas',1990,'Mint Condition','Wild Card','Lucky Seven','South Strip','disco'],
 ['Rhino Lounge','Vegas',1993,'The Hideaway','Desert Wind','Neon Oasis','Cactus Cooler','port'],
 ['Sapphire','Vegas',1994,'Stardust','Desert Blue','Full House','Blue Chip','tv'],
 ['Sapphire Nights','Vegas',1996,'Break Shot','Bank Night','Nine Lives','Lucky Break','pool']
];
export const stories=new Map(bills.map(([title,town,year,first,second,third,drink,relic],index)=>
 [title,{title,town,year,shows:[first,second,third],drink,relic,seed:index+1}]));

// Re-streaming a damaged room must not move any restorations or change its old playbills.
export function sequence(seed){
 let state=seed>>>0;
 return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
}
