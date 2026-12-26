import { box, plate, rod, row, scaled } from '../parts/pieces.js';
import { CAST_VARIANT_PARTS } from './cast-variant-parts.js';
import { variantOf } from '../modes/variants.js';

const B = (size, at, turn) => box('bossEdge',size,at,{cut:.018, ...(turn && {turn})});
const crest = (size, at) => plate('bossEdge',[
  [-size,0],[-size*.65,size*.52],[0,size],[size*.65,size*.52],[size,0],
], [.09,.015,'z'],at);
const bolt = (at, r=.075) => rod('bossEdge',[r,r,.11,'y',6],at);
const rib = (size, at) => row(3,[size[0]*1.6,0,0],B(size,at));
const TWEAKS = {
  ...CAST_VARIANT_PARTS,
  warbringer: {
    glacis: [1.045,...rib([.18,.09,.55],[0,.15,0])],
    sodeL:[1.10,B([.10,.12,1.12],[-.49,.09,0])],
    sodeR:[1.10,B([.10,.12,1.12],[-.49,.09,0])],
    cannonBarrel:[1.025,rod('bossEdge',[.19,.19,.13,'z',12],[0,0,.64])],
    kabuto:[1.06,crest(.30,[0,.26,.12])],
  },
  tombhaul: {
    grille:[1.065], cabTuskL:[1.19],cabTuskR:[1.19],
    crashRailL:[1.08,...rib([.16,.13,.27],[0,.07,.49])],
    crashRailR:[1.08,...rib([.16,.13,.27],[0,.07,.49])],
    helmet:[1.045,crest(.22,[0,.23,.17])],headstoneL:[1.12],headstoneR:[1.12],
  },
  graveworm: {
    cutterGuardL:[1.10],cutterGuardR:[1.10],rotor:[1.05],
    pauldronL:[1.07,...row(3,[0,0,.33],bolt([0,.25,0],.09))],
    pauldronR:[1.07,...row(3,[0,0,.33],bolt([0,.25,0],.09))],maedate:[1.13],
  },
  'iron-tithe': {
    strongboxL:[1.075],strongboxR:[1.075],keystone:[1.09],
    crescent:[1.12],shoulderShutterL:[1.09],shoulderShutterR:[1.09],
  },
  prismwrit: {
    lens:[1.08],shatteredCrown:[1.14],scale8L:[1.09],scale8R:[1.09],
  },
  earthmover: {
    shovelShield:[1.08],shovelEdge:[1.075],
    hazardBarL:[1.12],hazardBarR:[1.12],
    sodeL:[1.07,...rib([.17,.08,.10],[0,.31,.05])],
    sodeR:[1.07,...rib([.17,.08,.10],[0,.31,.05])],maedate:[1.12],
  },
};
export function variantLook(id, look) {
  const v=variantOf(id);
  if (!v) return look;
  const colors={...look.model.colors,bossEdge:{hex:v.edge,shine:.45,wear:.6,skin:'scuffs'}};
  const refinishes={body:v.color,shade:v.shade,trim:v.edge,gold:v.edge};
  for(const key of v.accent??[])refinishes[key]=v.edge;
  for(const [key,hex] of Object.entries(refinishes)) {
    if(colors[key]) colors[key]={...colors[key],hex};
  }
  const parts=look.model.parts.map(p=>{
    const tweak=TWEAKS[id][p.name];
    if(!tweak)return p;
    const [size,...extra]=tweak;
    // Refinish existing outer plating; retain the original part's pivot, bones and both animated poses.
    // Main body panels keep their enamel; smaller trim pieces receive the alternate accent.
    const enamel=v.wins &&
      /^(hood|bonnet|roof|tank|hopper|nose|beak|cab|door|waistcoat|wing|snowWing|pod)/.test(p.name);
    const shape=scaled(size,p.shape).map((s,i)=>i===0&&!enamel?{...s,color:'bossEdge'}:s);
    return {...p,shape:[...shape,...extra]};
  });
  return {...look,model:{...look.model,colors,parts}};
}
