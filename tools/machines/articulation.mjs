// Car-space mounting points in metres, XYZ with +Z forward. The three paired
// rows become shoulders, forearm weapons and hip skirts. The centre unit is a crest.
// Pitch stows a long blade along the roof, frame or tail. Angles are radians.
const layout={
 hellblock:[[.86,1.02,1.48],[1.03,.51,1.64],[.9,.95,-1.88],[0,1.21,-2.2],1],
 sawtooth:[[.37,1.04,.42],[.71,.84,-.44],[.25,.96,-.78],[-.47,1.14,-.72],.78],
 pallbearer:[[.68,1.62,-1.52],[.84,1.06,-.4],[.76,1.62,-.89],[0,1.66,-1.88],.95],
 gallows:[[.87,1.23,1.73],[1.02,1.16,-1.85],[.9,1.2,-.39],[0,2.15,.64],1.04],
 guttermaw:[[.97,1.92,.18],[1.11,.82,1.43],[.9,1.99,-.43],[0,2.45,.94],1.05],
 greasetrap:[[1.05,2.71,1.81],[1.29,1.72,.75],[1.27,2.81,-1.02],[0,3.77,1.87],1.1],
 tombhaul:[[1.08,2.43,1.11],[.74,1.79,2.14],[.82,2.23,-.85],[0,2.48,-1.1],1.15],
 skidrift:[[.77,.82,1.24],[.55,.69,-.68],[.34,1.15,-1.28],[0,.83,1.18],.78],
 skyreaver:[[1.15,.86,-.37],[1.31,.78,-1.27],[.5,.97,-1.04],[0,1.12,-.91],.93],
 blacktop:[[.82,.84,-1.41],[.99,.48,.12],[.84,.98,-.62],[0,.83,-1.87],.91],
 machwraith:[[.49,.96,-.81],[.38,.87,.66],[.51,.88,-1],[0,1.29,-.39],.84],
 warbringer:[[1.01,.99,.81],[1.03,.94,-1.5],[.91,1.11,-.79],[0,1.72,-.11],1.12],
 earthmover:[[.86,1.47,-1.34],[.74,.78,2.03],[.86,1.28,-.71],[0,2.24,-.55],1.07],
 railreaper:[[.53,1.48,2.26],[.52,.72,2.26],[.65,1.43,-1.99],[0,1.48,1.95],.92],
 frostbite:[[.92,1.57,-.57],[.89,.75,1.75],[.61,1.61,-.88],[0,1.88,.57],1.02],
 backdraft:[[.88,1.93,1.76],[.99,1.36,-1.9],[.86,1.86,-.53],[0,2.17,1.51],1.04],
 skyhook:[[.86,1.29,.81],[.92,.98,-1.21],[.83,1.27,-1.03],[0,1.95,1.46],.94],
 undertow:[[1.07,.79,-.83],[.99,.74,1.29],[1.26,.75,.51],[0,1.07,1.39],1],
 lowblow:[[.88,.89,-1.73],[1,.56,.33],[.96,.87,-.38],[0,.94,-1.88],.87],
 graveworm:[[.96,1.4,-.64],[.78,1.11,1.39],[.92,1.5,-.83],[0,1.93,.25],1.07],
 'iron-tithe':[[1.02,1.85,.89],[1.19,1.48,-1.61],[.94,2,-.66],[0,2.14,.88],1.13],
 prismwrit:[[.78,1.34,-.43],[.88,.85,.28],[.56,1.3,-.92],[0,1.53,.77],.88],
 till:[[.76,2.42,.33],[.87,1.12,-.59],[.72,1.94,.32],[0,2.61,.17],.88],
};
export function articulated(id,alt,rig){
 const [cap,tool,skirt,crest,scale]=layout[id], out=[];
 const add=(role,side,car,bone,bot,delay,cr=[0,0,0],br=[0,0,0])=>{
  const suffix=side>0?'L':side<0?'R':'';
  const pose=(v,r)=>({p:[(side||1)*v[0],v[1],v[2]],r:[r[0],(side||1)*r[1],(side||1)*r[2]]});
  out.push({name:'folio'+role+suffix,role,scale,side,car:pose(car,cr),bone,bot:pose(bot,br),delay,shape:[]});
 };
 const fast=['skidrift','skyreaver','machwraith','sawtooth','prismwrit'].includes(id);
 const long=['pallbearer','blacktop','railreaper','till'].includes(id);
 for(const s of [1,-1]){
  const side=s===1?'L':'R',arm=rig.arms[side];
  const offset=(id==='sawtooth'&&s<0)?.24:0;
  const shift=v=>[v[0]+offset,v[1],v[2]];
  add('Mantle',s,shift(cap),'chest',[Math.abs(arm.shoulder[0])+.07,arm.shoulder[1]+.24*scale,arm.shoulder[2]],.12,
     [fast?-.09:0,fast?.19:0,fast?.08:-.05],[.04,-.04,.04]);
  add('Weapon',s,shift(tool),'foreArm'+side,[.30*scale,-arm.fore*(id==="guttermaw"?.16:.42),.09],.21,
    [fast?-.1:0,0,0],[id==='guttermaw'?.87:1.33,.14,-.04]);
  add('Skirt',s,shift(skirt),'pelvis',[rig.hipJoint[0]+(id==="machwraith"?.045:.2)*scale,.13,.07],.16,
    [id==='blacktop'?1.26:id==='railreaper'?.87:id==='pallbearer'?.66:long?-.04:fast?
      2.00:1.42,0,.07],[.05,.02,long?.24:.34]);
 }
 add('Crest',0,crest,'head',[0,.26*scale,.03],.26,[fast?-.35:0,0,0]);
 if(id==='warbringer')out.at(-1).turret=true;
 return out;
}
