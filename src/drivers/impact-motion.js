// The Blender clip is a rest-space displacement. The skeleton still carries the cloth during the hit.
export function impactMotion(mesh,clip) {
  if (!clip) return null;
  const {step,samples}=clip;
  const mix=mesh.morphTargetInfluences;
  if (!(step>0&&Number.isFinite(step))||samples!==mix?.length||samples>8||samples<1) {
    throw Error('Invalid impact clip on '+mesh.name);
  }
  for (let i=0;i<samples;i++) {
    if (mesh.morphTargetDictionary['Impact'+i]!==i) throw Error('Unexpected impact key order');
  }
  let start=-Infinity,active=false;
  return (hit,now,reset)=>{
    if (reset) start=-Infinity;
    if (hit&&!active) start=now;
    active=hit;
    const frame=(now-start)/step;
    mix.fill(0);
    if (frame<0||frame>=samples+1) return;
    // Implicit neutral keys before and after the sampled frames.
    const at=Math.floor(frame),alpha=frame-at;
    if (at>0) mix[at-1]=1-alpha;
    if (at<samples) mix[at]=alpha;
  };
}
