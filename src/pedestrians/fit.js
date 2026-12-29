// A sheet can paint part of the chin on the collar. Preserve the complete anatomical rig,
// including attachments, and transfer only fabric between compatible models.
import { POINTS } from '../render/crowd/folk-layout.js';

const HEAD = 24 * 25;
const START = HEAD * 8;
const END = START * 2;
const extremes = (x, lo, hi) => !Number.isFinite(x) || x < lo || x > hi;

export function measure({ rows, info }) {
  if (rows.length !== POINTS*8 || info.joints.length !== 11 || info.hands.length !== 2 || info.feet.length !== 2) {
    throw new Error('Unexpected rig layout');
  }
  if (![...info.joints,...info.hands,...info.feet].every(v => v.length===3 && v.every(Number.isFinite))) {
    throw new Error('Invalid attachment');
  }
  let top=-Infinity, low=Infinity, left=Infinity, right=-Infinity, back=Infinity, front=-Infinity;
  for (let i=START;i<END;i+=8) {
    const x=rows[i], y=rows[i+1], z=rows[i+2];
    top=Math.max(top,y);
    low=Math.min(low,y);
    left=Math.min(left,x);
    right=Math.max(right,x);
    front=Math.max(front,z);
    back=Math.min(back,z);
  }
  const h=top-low, w=right-left, d=front-back;
  const safe=!extremes(h,.18,.4) && !extremes(w,.12,.31) && !extremes(d,.12,.38);
  return { top, low, h, w, d, x:(right+left)/2, z:(front+back)/2, front, safe };
}

export function fitting(look, original, peer) {
  const a=original.head, b=peer?.head;
  let reason='';
  if (look.donor) {
    if (!peer) reason='Alternate unavailable or flagged';
    else if (original.info.equipment || peer.info.equipment) reason='Keep fitted equipment';
    else if (original.info.coat!==peer.info.coat) reason='Keep original hem';
    else if (!a.safe || !b.safe || extremes(a.h/b.h,.88,1.13) || extremes(a.w/b.w,.79,1.25)
      || extremes(a.d/b.d,.78,1.26) || extremes(original.info.tall/peer.info.tall,.91,1.1)) {
      reason='Keep original neck fit';
    }
  }
  const use=look.donor && !reason;
  const head=use && look.swap==='head' ? peer : original;
  const body=use && look.swap==='outfit' ? peer : original;
  const gear=head.head.safe && !head.info.equipment ? look.gear : 'none';
  const cut=head.info.equipment ? 'original' : look.cut??'original';
  const activity=head.info.equipment ? '' : look.activity??'';
  return { body, head, gear, reason, cut, activity };
}

// Change only the fabric around the torso. Scale each ring about its own center and taper
// the adjustment away before the collar, shoulder sockets and hips.
function tailor(rows,cut) {
  const ease={fitted:-.058,relaxed:.075,boxy:.12,puffer:.155,vest:.08,tapered:.083,anorak:.094,quilted:.13}[cut];
  if (!ease) return;
  for (let ring=0;ring<24;ring++) {
    const start=ring*200, v=rows[start+3];
    if (v<=.22 || v>=.72) continue;
    let x=0,z=0;
    for (let i=start;i<start+192;i+=8) {
      x+=rows[i]/24;
      z+=rows[i+2]/24;
    }
    const edge=Math.min(1,(v-.22)*10,(.72-v)*8);
    const shaping={puffer:.85+.15*Math.cos(v*52),vest:1.4-v,tapered:2-4.15*v,
      anorak:.14+1.8*v,quilted:.78+.22*Math.cos(v*86)};
    const amount=edge*ease*(shaping[cut]??1);
    for (let i=start;i<start+200;i+=8) {
      rows[i]+=(rows[i]-x)*amount;
      rows[i+2]+=(rows[i+2]-z)*amount*1.25;
    }
  }
}

export function fitMesh(look, fit) {
  const info=structuredClone(fit.head.info);
  const rows=fit.head.rows.slice();
  // Fitted devices have real wheel radii and handle heights. Never rescale those actors separately.
  if (!info.equipment && look.number && look.id!=='rf330d') {
    const scale=[look.width,look.height,Math.sqrt(look.width)];
    for (let i=0;i<rows.length;i+=8) for (let j=0;j<3;j++) rows[i+j]*=scale[j];
    for (const v of [...info.joints,...info.hands,...info.feet]) for (let j=0;j<3;j++) v[j]*=scale[j];
    info.tall*=scale[1];
    info.hem*=scale[1];
    info.wide*=scale[0];
    info.deep*=scale[2];
    tailor(rows,fit.cut);
  }
  return { info, rows };
}
