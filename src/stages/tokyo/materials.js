// Relative game behaviour. Grain controls the anisotropy of the fracture.
export const materials={
  concrete:{yield:.92,grain:1,rough:.18,capacity:1,color:0xa89d94,edge:0x544b49},
  brick:{yield:1.12,grain:.87,rough:.26,capacity:.85,color:0xa9593a,edge:0x632b25},
  glass:{yield:1.35,grain:1.12,rough:.38,capacity:.52,color:0x9adeec,edge:0x2c667f},
  wood:{yield:1.16,grain:1.65,rough:.32,capacity:.7,color:0xc58246,edge:0x603319},
  steel:{yield:.68,grain:.78,rough:.26,capacity:1.38,color:0x8397ad,edge:0x384051}
};
export function substance(o){
  return materials[o.material]??(o.suspended?materials.steel:materials.concrete);
}
export function breakable(o){
  return !!(o.bore||o.tower||o.mark||o.post||o.panel||o.a&&!o.bore||o.interior||o.tubeFace||o.stock||o.storeys);
}
export function fatigue(o,power){
  if(!breakable(o))return power;
  // A local impact removes material first. Gross overloads can still crush
  // a member in a single hit. Accumulated stress weakens surviving ligaments.
  if(power>=o.ruin.strength)return power;
  const remaining=Math.max(0,o.ruin.health-o.ruin.strength*.06);
  return Math.min(remaining,power*.235/substance(o).capacity);
}

// Shared panel coordinates keep collision feedback aligned with visible panes.
export function glazing(o,a){
  const {host,level}=o,L=a.hz,divider=o.interior==='divider';
  if(host.storeys.core||level.label.startsWith('B')||a.maxY-a.minY<1.65||L<.68||
    host.use==='industrial'||divider&&o.material!=='glass')return;
  if(host.okadaya&&!divider){
    const front=o.edge===1||o.edge===2,ground=level.n===1;
    const b=level.y+(ground?.13:front?1.04:2.13);
    return [ground?-L+.35:front?-L+.28:-L*.54,ground?L-.35:front?L*.27:L*.54,
      b,ground?a.maxY-.37:b+(front?2.55:.42)];
  }
  return [-L,L,level.y+(host.observation||o.material==='glass'?.34:.78),level.top-.29];
}
export function impactMaterial(o,cut,u,v){
  if(o.interior==='wall'||o.interior==='divider'){
    const pane=glazing(o,cut.s);
    if(pane&&u>pane[0]&&u<pane[1]&&v+cut.mid>pane[2]&&v+cut.mid<pane[3])return 'glass';
  }
  return o.material;
}
