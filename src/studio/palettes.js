// Color ramps run from shade to light. Keys stay stable in links and saved reviews.
export const humanParts={
  skin:'Skin',hair:'Hair',eyes:'Eyes',top:'Top',sleeve:'Sleeves',hands:'Gloves / hands',
  pants:'Trousers',boots:'Shoes',gear:'Accessory',trim:'Accent',
};
const tones={
  Neutral:'321f1c 604034 b77958 eeb693 fde6ce',
  Golden:'39211a 794726 b97441 e7ae68 fbe3b3',
  Cool:'301e25 644038 ad6961 e3a39a fddfdd',
  Olive:'30221c 65503a a87b50 dbaa76 f3e4bd',
  Peach:'432620 894939 ca7b55 f3b68d ffe8d4',
  Umber:'20161a 432622 744332 9e6750 c79476',
  Bronze:'331e1b 6a3522 a75a32 cb7d46 edb478',
  Rose:'452424 814339 c17a69 eeaea1 ffe4d9',
};
const hair={
  Espresso:'12101b 251918 422322 684235 9b6645',Blonde:'775133 a97843 d6ae6f f2d592 fff1cb',
  Auburn:'2d141d 682721 a43a1c d26d32 eea666',Ash:'171821 36343c 797070 b5aea4 f1ece4',
  Pastel:'e692a9 ffd3ac c4f2df 93cfea d89dfe',Electric:'126ced 28edcf f8ff41 ff5531 ec00aa',
  Midnight:'0d0b13 201736 563990 223065 097786',Forest:'112518 145440 1f918a 6fc153 dbef82',
};
const eyes={
  Brown:'271613 53271b 81452a a96830 d3a063',Hazel:'4a311d 795923 958333 8a9a45 c7bc69',
  Ocean:'1a284e 224789 246fad 52afce a9e1f5',Jade:'103433 176451 418956 7bbd7d bdd589',
  Slate:'252735 434e5b 707e88 a4b7be d7e8ed',Gem:'7b1942 a83bea 4363fb 04c78a ffaa03',
};
const dyes={
  Motor:'1d1d2b 9b1f33 eb5030 f7ab33 ffe4af',Pacific:'13233c 275a87 2797aa 7adaca f2f9cb',
  Neon:'6922ac ea2f92 ff4626 ffee34 48e689',Metal:'131622 353942 6c787d b6c1bf f2ede6',
  Earth:'3b2421 925035 c5894b 788553 263f38',Candy:'573767 a95dc2 f091ad f8dcae b9eaea',
  Royal:'241a37 354899 794179 e3ae45 f6e1ac',Ice:'10162d 155596 3a9bf1 89cdfe f7fafc',
  Flora:'401932 b52a65 e37f67 b5c53e 397362',Fuel:'171d1d 52632b cddd36 e49716 e6dbbc',
};
export function rgb(s) {
  const n=parseInt(s,16);
  return [n>>16,(n>>8)&255,n&255];
}
function expand(table) {
  return Object.entries(table).map(([name,line])=>{
    const stops=line.split(' ').map(rgb);
    const colors=Array.from({length:12},(_,i)=>{
      const x=i*4/11, k=Math.min(3,Math.floor(x));
      return stops[k].map((a,j)=>Math.round(a+(stops[k+1][j]-a)*(x-k)).toString(16).padStart(2,'0')).join('');
    });
    return {name,colors};
  });
}
const sets={skin:expand(tones),hair:expand(hair),eyes:expand(eyes),other:expand(dyes)};
export const ramps=k=>sets[k]??sets.other;
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export const encode=colors=>Object.keys(colors).sort().map(k=>k+'-'+colors[k]).join('.');
export function decode(text,parts) {
  const colors={};
  if(!text)return colors;
  for(const token of text.split('.')){
    const [name,value,rest]=token.split('-');
    if(rest!==undefined||!Object.hasOwn(parts,name)||!(/^[a-f0-9]{6}$/.test(value)))return null;
    colors[name]=value;
  }
  return colors;
}
// Iris calibration stored as three bytes in the look. Zero size disables the mask.
export const irisDefault='808080';
export function irisOffset(value=irisDefault) {
  const [x,y,r]=rgb(value);
  return [(x-128)/128,(y-128)/128,r/128];
}
