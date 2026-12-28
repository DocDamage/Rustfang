import {relic} from './relic.js';
const rot=0x662035,gum=0xd55860,iv=0xffdd95,tar=0x201323,ooze=0xbad84d;
export function grotesque(d,o,r,c,t){
  const {hat:h,skin:s,trim:b,alt}=d;
  const dribble=(x,y,z,len,col)=>{
    t(col,x,y-len*.46,z,.038,len,.036,0,3.14);
    o(col,x,y-len,z,.043,.061,.044);
  };
  function boils(x,y,z,col){
    for(let j=0;j<5;j++){
      const u=x+.057*Math.cos(j*2.4),v=y+.046*Math.sin(j*2.4),size=.088-j*.011;
      o(col,u,v,z,size,size,size);o(iv,u-.006,v+.008,z+size*.44,size*.41,size*.32,.015);
    }
  }
  function eye(x,y,z,size){
    o(rot,x,y,z,size*1.2,size*1.14,size);o(iv,x,y,z+.029,size,size,size);
    o(ooze,x+.01,y,z+size*.51,size*.67,size*.62,.055);
    o(tar,x+.025,y,z+size*.62,size*.19,size*.47,.037);
    o(0xffffff,x+.015,y+.024,z+size*.68,.026,.03,.02);
  }
  if(alt){
    const low=['toad','lure','tails','beak','vault','horn','prism'].includes(h);
    relic(d,o,r,c,t,low?-.265:0,low?.174:h==='chef'?.615:.469,low?.24:.319,low?.119:.145);
    // Pierced ear and a stapled graft below the reward crest.
    for(let j=0;j<3;j++)c(b,.308,.175-j*.043,.036,.068,.022,.068,0,1.57);
    r(rot,.192,.169,.289,.038,.197,.026,-.6);
    for(let j=-1;j<=1;j++)r(iv,.192+j*.027,.169+j*.042,.309,.089,.017,.027,-.6);
  }
  if(['fin','lure','toad'].includes(h)){
    const toad=h==='toad';
    o(rot,0,.026,.324,.562,.257,.179);
    o(tar,0,.036,.364,.514,.223,.157);
    for(const q of [-1,1]){
      o(gum,q*.132,-.039,.405,.292,.076,.089,q*.32);
      for(let i=0;i<5;i++){
        const x=q*(.024+.048*i),z=.451-.003*i*i;
        if(!toad)t(iv,x,.095+.004*i,z,.049,.164-.013*i,.046,q*.14,3.14);
        if(i!==2)t(i===3?b:iv,x,-.037+.005*i*i,z,.046,.07+i*.012,.044,-q*.21);
      }
      if(h==='fin')for(let i=0;i<3;i++)
        o(rot,q*(.236+i*.026),.154,.203-i*.036,.024,.151,.044,-q*.34);
      if(toad){eye(q*.137,.406,.258,.191);boils(q*.304,.14,.175,0x537b36);}
    }
    if(toad){
      o(0xcbad56,0,-.149,.251,.563,.321,.351);
      for(let i=-1;i<=1;i++)o(0xab7439,0,-.17+i*.046,.424,.357,.013,.026);
      o(gum,.098,-.04,.49,.293,.114,.109,-.49);o(gum,.215,-.126,.49,.104,.189,.115,.32);
    }
    if(h==='lure')for(let j=0;j<3;j++)eye(-.196+j*.087,.35+j*.037,.212,.099);
    dribble(-.14,-.04,.474,.154,ooze);dribble(-.091,-.06,.454,.076,ooze);
  }else if(h==='chef'||h==='drill'){
    o(rot,0,.17,.409,.328,.171,.156);o(gum,0,.18,.448,.316,.152,.116);
    for(const q of [-1,1]){
      o(tar,q*.066,.173,.502,.072,.087,.025,-q*.21);
      t(iv,q*.187,.072,.379,.093,q<0?.24:.157,.094,-q*.28);
    }
    boils(-.108,.222,.481,rot);dribble(.063,.152,.519,.135,ooze);
    if(h==='chef')for(let j=0;j<4;j++)o(rot,-.14+j*.035,.636-j*.054,.238,.051,.097,.042,.43);
  }else{
    if(['pomp','veil','horn','hardhat','truss','beak','vault'].includes(h)){
      eye(-.118,.251,.293,h==='veil'?.219:.173);dribble(-.13,.178,.343,.096,rot);
    }
    if(['quiff','cap','helmet','top','rail','curls'].includes(h))boils(.209,.134,.283,rot);
    if(h==='moth'||h==='prism'||h==='flare'||h==='rescue'){
      for(let j=-2;j<=2;j++)dribble(j*.061,.038,.384,.14+.065*Math.cos(j*2),j%2?b:iv);
    }else if(h!=='beak'){
      o(rot,-.024,.017,.352,.362,.098,.054,.079);
      for(let j=-3;j<=3;j++)if(j!==1)
        r(j===-2?0xd39837:iv,j*.046,.039+.01*Math.sin(j*4),.384,.037,.051+j*.005,.027,j*.13);
      dribble(.099,.017,.383,.085,ooze);
    }
  }
}
