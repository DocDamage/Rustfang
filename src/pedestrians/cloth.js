// Repaint fabric in the shared 512 x 256 atlas. Use local strip coordinates for seamless repeats.
// The head, hands and feet have no print or tint pass. Keep ink edges, skin and highlights.
import { joinStrips } from '../render/crowd/folk-layout.js';

const color = hex => [0,2,4].map(i=>parseInt(hex.slice(i,i+2),16));

// Return the accent fraction, including continuous dye gradients. u wraps at center front.
function motif(kind,u,v) {
  const x=Math.min(u,1-u);
  if (kind==='bands') return v>.32 && v<.37 || v>.4 && v<.42;
  if (kind==='racing') return Math.abs(u-.17)<.024 || Math.abs(u-.83)<.024;
  if (kind==='checks') return u*12%1<.14 || v*9%1<.12;
  if (kind==='dots') return (u*16%1-.5)**2+(v*11%1-.5)**2<.055;
  if (kind==='varsity') return v<.26 || v>.57 && v<.60 || v>.625 && v<.64;
  if (kind==='panels') return x>.17 && x<.33 || v<.26;
  if (kind==='yoke') return v<.37-.18*x;
  if (kind==='chevron') return Math.abs(v+.45*Math.min(x,.5-x)-.44)<.045;
  if (kind==='sash') return Math.abs(v+.19*Math.sin(u*6.283)-.42)<.046;
  if (kind==='split') return u>.5;
  if (kind==='fade') return sat((v-.23)*2);
  if (kind==='sunset') return sat(1-Math.abs(v-.4)*5)*(.72+.28*Math.cos(v*88));
  if (kind==='wave') return Math.cos(44*v+2*Math.sin(u*Math.PI*6))>.27;
  if (kind==='flash') return v>.36 && v<.405 || v>.46 && v<.475 || x>.22 && x<.27;
  if (kind==='canvas') return x<.017 || v>.31 && v<.46 && Math.abs(x-.11)<.05;
  if (kind==='lapels') return x>.013 && Math.abs(x-(.48-v)*.42)<.026;
  if (kind==='pinstripe') return u*20%1<.085;
  if (kind==='camo') return Math.sin(u*38+Math.sin(v*48)*2)+Math.cos(v*51+Math.sin(26*u)*3)>.59;
  if (kind==='pixels') return (Math.floor(u*18)*37+Math.floor(v*18)*13)%23<6;
  if (kind==='zigzag') return (v*7+Math.abs(u*8%1-.5))%1<.35;
  const a=Math.abs(u*12%1-.5), b=Math.abs(v*9%1-.5);
  if (kind==='safety') return Math.abs(x-.13)<.024 || Math.abs(v-.49)<.035;
  if (kind==='bib') return x<.14 && v>.31 || Math.abs(x-.11)<.019;
  if (kind==='herringbone') return (v*19+a)%1<.27?.75:0;
  if (kind==='windowpane') return u*6%1<.055 || v*5%1<.069;
  if (kind==='plaid') return .44*Number(a<.2)+.44*Number(b<.21);
  if (kind==='sail') return v>.3 && v*11%1<.47;
  if (kind==='blossom') return Math.hypot(a,b)<.22+.105*Math.cos(6*Math.atan2(a,b));
  if (kind==='relay') return x>.17 || Math.abs(v-.29-.54*x)<.025;
  if (kind==='slash') return Math.abs(v-.47+.35*Math.sin(u*6.283))<.107;
  if (kind==='ripple') return (v*9+.28*Math.sin(25.133*u))%1<.42;
  if (kind==='ikat') return Math.abs(a+b-.35)<.13 && u*72%1<.74;
  if (kind==='tux') return x<.54*(.51-v) || x<.012 && b<.16;
  if (kind==='baffle') return v*10%1<.11 || x<.016;
  if (kind==='diamonds') return a+b<.39;
  if (kind==='quilt') return Math.abs(a+b-.5)<.058?.63:0;
  if (kind==='stars') return a+b<.15 || a+b<.36 && a*b<.013;
  if (kind==='sprig') return Math.abs(a-b)<.095 && a+b<.55 || a<.045;
  if (kind==='nordic') return v>.27 && v<.5 && (a+b<.33 || v<.29 || v>.48);
  return 0;
}

const sat=n=>Math.min(1,Math.max(0,n));

// Keep the original limbs if either sheet looks short-sleeved or bare-legged.
// Warm fabric can trigger this too, so err on the side of keeping the actor's own paint.
function exposed(pixels,width,x,y) {
  const s=width/512;
  let warm=0, samples=0;
  for (let j=y;j<y+38;j+=2) for (let i=x;i<x+96;i+=4) {
    const k=4*(j*width+i)*s;
    const r=pixels[k],g=pixels[k+1],b=pixels[k+2];
    if (r>g+7 && g>b+3 && r-g>(g-b)*.94 && g>.45*r && b>.24*r) warm++;
    samples++;
  }
  return warm>samples*.24;
}

// Estimate the waist from the actual joint, since the trunk strip extends into the trousers.
function waistOf(source) {
  if (!source.info) return .74;
  if (source.info.coat) return 1;
  const hip=source.info.joints[0][1]+.085;
  const r=source.rows;
  for (let k=200;k<4800;k+=200) {
    if (r[k+1]>hip) continue;
    const above=r[k-199];
    const mix=sat((above-hip)/Math.max(.001,above-r[k+1]));
    return Math.min(.89,Math.max(.56,r[k-197]*(1-mix)+r[k+3]*mix));
  }
  return .74;
}

function fabric(buf, donor, width, box, dye, stripe, print, amount, pants, waist) {
  const [x,y,w,h,from,to]=box, scale=width/512;
  const cols=w*scale, rows=h*scale;
  for (let j=Math.ceil(rows*sat(from));j<rows*sat(to);j++) {
    const v=j/(rows-1);
    const fade=Math.min(1,(v-from)*22,Math.max(0,(to-v)*22));
    const lower=pants?sat((v-waist+.025)*20):0;
    for (let i=0;i<cols;i++) {
      const k=4*((y*scale+j)*width+x*scale+i);
      const r=donor[k], g=donor[k+1], b=donor[k+2];
      const light=.30*r+.59*g+.11*b;
      // Retain warm skin gradients, particularly on the upper arms of sleeveless outfits.
      const warm=sat((r-g)/15)*sat((g-b)/12)*sat((g-.46*r)/24)*sat((b-.31*r)/24);
      const mark=lower<.1 ? Number(motif(print,i/(cols-1),v)) : 0;
      const strength=amount*(1-warm*.94)*sat((light-21)/28)*sat((248-light)/20);
      const gain=.25+light/222;
      for (let c=0;c<3;c++) {
        const base=donor[k+c];
        const target=dye[c]+mark*(stripe[c]-dye[c]);
        const tint=lower?target*(1-lower)+pants[c]*lower:target;
        const ink=tint*gain + Math.max(0,light-152)*.42;
        buf[k+c]+=fade*(base+strength*(ink-base)-buf[k+c]);
      }
    }
  }
}

export function dress(look, {head,body}, width) {
  const pixels=new Uint8ClampedArray(head.pixels);
  if (!look.number) return pixels;
  const top=color(look.top), bottom=color(look.bottom), accent=color(look.accent);
  const amount=look.uniform ? .39 : look.open ? .47 : .84;
  fabric(pixels,body.pixels,width,[0,0,208,256,.15,1.05],top,accent,look.print,amount,bottom,waistOf(body));
  const bare=(x,y)=>exposed(head.pixels,width,x,y) || exposed(body.pixels,width,x,y);
  // Trunk and thigh strips overlap at the hips. Continue the waistband on both legs even
  // for shorts, then feather it out above the knee. A coat already covers the join.
  const shorts=bare(208,170) || bare(312,170);
  for (let side=0;!look.open && side<2;side++) {
    if (!bare(416,48+128*side)) {
      const contrast=['varsity','yoke','panels','relay','bib'].includes(look.print) ||
        look.print==='split' && side===0 || look.cut==='vest';
      const sleeve=contrast?accent:top;
      const detail=['varsity','chevron','flash'].includes(look.print)?'bands':'solid';
      fabric(pixels,body.pixels,width,[416,128*side,96,128,.02,.65],sleeve,contrast?top:accent,detail,amount);
    }
    const leg=208+104*side;
    if (!head.info?.coat) {
      const hem=shorts ? .36 : .77;
      fabric(pixels,body.pixels,width,[leg,84,104,172,-.05,hem],bottom,accent,'solid',amount);
    }
  }
  joinStrips(pixels,width);
  return pixels;
}
