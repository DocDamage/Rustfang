// Two coordinated cuts per color story. Families index the construction / gesture libraries.
const lines=[
  ['Workwear','Foundry|Depot|Canvas|Copper|Switchyard|Dockside|Service|Pioneer',
    'bb4924 293745 eca826 687551 205f67 c6a377 814939 53434a','343d40 54412d','f4cd59 f1edcf',
    'safety bib canvas herringbone','boxy vest relaxed anorak',[12,13,17,19],[26,15,14,22]],
  ['Coast','Cabana|Tide|Lagoon|Marina|Salt|Reef|Sail|Dune',
    '378aab f9cb79 0e796d f29782 2e5978 8dceb6 e3dabc c65742','ecdbbf 264761','fbe9c8 9b3742',
    'sail blossom bands wave','relaxed fitted vest boxy',[11,2,3,9],[8,9,3,30]],
  ['Heritage','Tweed|Briar|Dales|Manor|Market|Moss|Heather|Cider',
    '82452f 545345 844052 a48554 363c49 27634b 695b74 be823b','392d31 555139','c6aa75 f8dfbd',
    'herringbone windowpane diamonds plaid','tapered vest fitted boxy',[8,7,4,21],[21,31,4,13]],
  ['Sport','Relay|Sprint|Rally|Track|Circuit|Sideline|Regatta|Derby',
    '2454ae 2c9185 e93e44 e99528 572979 1e303f a33464 4dbbdd','222b39 f0e7da','fff5cf caff48',
    'relay slash racing chevron','fitted anorak tapered vest',[0,1,14,16],[17,9,6,27]],
  ['Festival','Lantern|Orbit|Confetti|Prism|Mirage|Firework|Solstice|Parade',
    '8332af e44589 0e968d fd8847 a32e4c 4953b9 2d5376 cb8837','40274b 203b50','f9d849 76fcde',
    'blossom ikat stars ripple','vest relaxed boxy fitted',[10,9,2,22],[7,18,19,29]],
  ['Formal','Opera|Regent|Waltz|Gala|Ballroom|Premiere|Soirée|Ballad',
    '272733 552842 2c405a 841e39 495153 224d4c e5d9bf 4f4270','211d26 3d3346','d6a654 f8eee4',
    'tux windowpane lapels pinstripe','tapered fitted vest relaxed',[7,4,11,18],[5,14,25,10]],
  ['Winter','Alpine|Polar|Glacier|Flurry|Ice rink|Sleet|Tundra|Aurora',
    '1a4369 e1ebe8 599cba bb2b3c 2e6f75 644f63 d08f44 444053','293245 474042','d9f3fa f6985b',
    'baffle plaid nordic quilt','puffer anorak quilted boxy',[5,6,15,20],[1,12,16,31]],
  ['Retro','Jukebox|Drive-in|Vinyl|Roller|Polaroid|Diner|Royale|Arcade hall',
    'cb5533 458c87 dcac37 88395c f4898c 84b1bc 704735 5c517c','513c33 27415d','f1ce85 fceace',
    'ripple slash dots ikat','boxy tapered relaxed fitted',[13,8,10,23],[0,11,20,28]],
];
const cuts={boxy:'Jacket',vest:'Vest',relaxed:'Shirt',anorak:'Anorak',tapered:'Blazer',fitted:'Slim',
  puffer:'Puffer',quilted:'Parka'};
export const houses=lines.map(line=>line[0]);
export const expandedStyles=lines.flatMap(([,names,colors,bases,accents,prints,shapes,hats,actions],j)=>
  Array.from({length:16},(_,i)=>{
    const n=i%8, reverse=i>=8, cut=shapes.split(' ')[(n+Number(reverse))%4];
    const main=colors.split(' ')[n], base=bases.split(' ')[n%2], trim=accents.split(' ')[(n>>1)%2];
    return [names.split('|')[n]+' '+cuts[cut],reverse?base:main,reverse?main:base,trim,
      prints.split(' ')[(i+Math.floor(i/4))%4],'g'+(100+hats[i%4]*10+(i+j)%10),
      'a'+(100+actions[(n+j)%4]*8+(Math.floor(i/4)+j+n)%8),cut];
  }));
