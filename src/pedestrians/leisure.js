import { hand, tool, L, R } from '../render/crowd/pose.js';
import { activityList, routine } from './routines.js';

// Props use the same palm targets as the job animation system. Keep work poses, equipment,
// escape animations and anatomy close-ups completely independent of this pass.
export function leisure(p,activity,t) {
  if (activity?.startsWith('a')) return routine(p,activityList[+activity.slice(1)-100],t);
  const beat=Math.sin(t*2), slow=Math.sin(t*.95), glance=Math.cos(t*.65);
  p.sway=.016*slow;
  p.look=.14*glance;
  p.nod=.027*beat;
  p.out=.035;
  switch (activity) {
    case 'cup':
    case 'popcorn':
      hand(p,R,-.24,1.06+.028*beat,.36,.15);
      tool(p,activity,R,0,0,0,0,.02,.035);
      p.look=.37*glance;
      break;
    case 'phone':
      hand(p,L,.115,1.21+.025*slow,.38);
      hand(p,R,-.043+.025*beat,1.24,.40);
      tool(p,'phone',L,-.52,.12,0,-.052,.04,.023);
      p.look=.07;
      p.nod=.32+.028*beat;
      break;
    case 'paperbag':
      hand(p,L,.345,.76,.135+.045*beat);
      tool(p,'paperbag',L,0,.14,.045*beat);
      p.twist=-.08;
      break;
    case 'camera':
      hand(p,L,.09,1.26,.375);
      hand(p,R,-.09,1.26,.375);
      tool(p,'camera',L,0,0,0,-.09,.015,.055);
      p.look=.44*slow;
      p.twist=.09*slow;
      break;
    case 'book':
    case 'map': {
      const span=activity==='book'?.145:.226;
      hand(p,L,span,1.10,.38);
      hand(p,R,-span,1.10,.38);
      tool(p,activity,L,-.56,0,0,-span,.038,.052);
      p.look=.11*beat;
      p.nod=.31;
      break;
    }
    case 'bouquet':
      hand(p,R,-.245,1.06,.32);
      tool(p,'bouquet',R,.2,0,.34+.06*beat);
      p.tilt=.1*slow;
      break;
    case 'wave':
      hand(p,L,.46+.07*Math.sin(5*t),1.55+.026*beat,.19,.68);
      p.look=.21;
      p.tilt=.062*beat;
      break;
    case 'groove':
      p.twist=.19*beat;
      p.sway=.064*beat;
      p.nod=.095*Math.cos(t*4);
      p.armL=.28*beat;
      p.armR=-p.armL;
      p.elbowL=.75+.32*beat;
      p.elbowR=.75-.32*beat;
      p.out=.20;
      break;
    case 'wait':
      p.look=-.36+.19*slow;
      p.twist=.13;
      hand(p,L,.235,.98,.18,.56);
      break;
    case 'stretch':
      p.twist=.26*slow;
      p.look=.39*slow;
      p.out=.39+.20*beat;
      p.armR=p.armL=.38+.24*slow;
      break;
    case 'scan':
      p.look=.72*slow;
      p.twist=.19*slow;
      p.nod=-.14+.09*beat;
  }
  return p;
}
