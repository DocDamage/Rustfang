// Measured envelopes, with shop-specific profiles drawn in local coordinates facing the street.
import { ShapeUtils,Vector2 } from 'three';
import { column,elevation } from './stonework.js';
export { woosterSigns } from './wooster-signs.js';

const iron=0x302832,cream=0xe5c598,wine=0x70292b,pine=0x126154;
function casing(f,u,r,b,t,detail,lintel=0x7d4832){
  const {box,rect}=f;
  box(u,r,b,t,.085,iron);
  rect(u-r+.07,u+r-.07,b+.09,t-.08,.092,0x527180);
  if(!detail)return;
  const m=(t+b)/2;
  rect(u-r+.08,u+r-.08,m,t-.1,.10,0x9faeab);
  rect(u-r+.08,u+r-.08,m-.046,m+.034,.11,iron);
  rect(u-r+.1,u-r+.16,m+.07,t-.14,.12,cream);
  box(u,r+.09,b-.09,b+.01,.168,0xc69971);
  box(u,r+.095,t,t+.135,.12,lintel);
}
function glass(q,f,u,r,b,t,detail,door=false){
  const {box,rect,at}=f;
  box(u,r,b,t,.099,iron);
  const l=u-r+.07,h=u+r-.07,y=door?b+.42:b+.055;
  rect(l,h,y,t-.065,.115,0x33414d);
  if(!detail)return;
  rect(l,h,y,y+.19,.128,0x252530);
  q.quad([at(l,y+.22,.13),at(h,t-.14,.13),at(h,t-.06,.13),at(l,t-.06,.13)],0x445969);
  rect(l,h,t-.19,t-.09,.133,0xba8853);
  for(let i=0;i<3;i++){
    const p=l+(h-l)*(i+.5)/3;
    rect(p-.04,p+.04,t-.21,t-.12,.135,0xffe29e);
  }
  if(door){
    box(u+r-.12,.023,b+.77,b+1.16,.19,0xd6ac64,.12);
    rect(l,h,b+.065,y-.08,.115,0x594037);
  }else box(u,r+.055,b-.075,b,.2,cream);
}
function awning(q,f,u,r,b,t,d,color,edge,detail){
  const {at,box}=f,l=u-r,h=u+r;
  q.quad([at(h,b,d),at(l,b,d),at(l,t,.11),at(h,t,.11)],color);
  box(u,r,b-.2,b,d+.01,edge,d-.06);
  box(u,r,t-.055,t+.04,.15,iron);
  for(const v of [l,h]){
    q.quad([at(v,b,d),at(v,b-.05,d),at(v,b-.05,0),at(v,b,0)],iron);
    q.quad([at(v,b,d),at(v,b-.04,d),at(v,t-.04,.11),at(v,t,.11)],iron);
  }
  if(!detail)return;
  for(let v=l+.82;v<h;v+=.82){
    q.quad([at(v,b,d+.012),at(v-.019,b,d+.012),at(v-.019,t,.122),at(v,t,.122)],edge);
  }
}
function courses(f,b,t,a,c){
  const {l,rect}=f;
  // Alternating stretcher bond with broken highlights on individual bricks.
  for(let j=0;b+.119<t;j++,b+=.119){
    for(let i=0,u=-l/2+(j%2)*.167;u+.334<l/2;u+=.334,i++){
      const k=(37*i+59*j+i*j)%17;
      if(k>4)continue;
      rect(u,u+.32,b,b+.106,.016,k%2?c:a);
    }
  }
}
function lamp(q,{x,y,z},detail){
  const bronze=0x235346;
  const rows=[[-.23,.11,.21,.21,iron],[.11,.54,.168,.12,bronze],[.54,3.62,.077,.054,bronze],
    [3.62,3.8,.09,.149,iron],[3.8,4.24,.147,.246,0xffe7a6],[4.24,4.33,.285,.227,bronze],
    [4.33,4.47,.219,.052,iron],[4.47,4.56,.055,.038,bronze]];
  for(const [b,t,r,R,c] of rows)column(q,x,z,r,R,y+b,y+t,c,8);
  if(!detail)return;
  for(const h of [2.019,3.478]){
    const p=(u,v)=>[x+u,y+h+v,z];
    q.quad([p(0,0),p(1.04,0),p(1.04,.04),p(0,.04)],bronze);
  }
  for(const h of [.17,.514,.595,3.55,3.67])column(q,x,z,.128,.128,y+h,y+h+.054,iron);
  for(let i=0;i<8;i++){
    const pt=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)],a=i*Math.PI/4;
    q.quad([pt(a-.081,.152,3.8),pt(a+.081,.152,3.8),pt(a+.05,.246,4.24),pt(a-.05,.246,4.24)],iron);
  }
}
function pepe(q,f,y,t,detail){
  const {box,rect,at,l}=f,r=l/2;
  if(detail)courses(f,y+3.94,t,0xd6834b,0xaa5334);
  box(0,r,y-.35,y+3.37,.066,0xd8b774);
  box(0,r+.04,y+3.37,y+3.97,.13,0xe8bd6a);
  for(const h of [3.32,3.91])box(0,r+.055,y+h,y+h+.105,.22,wine);
  box(-3.52,3.17,y+7.23,t-.15,.065,0x9e442e);
  box(-3.52,3.17,y+7.05,y+7.24,.226,wine);
  for(const u of [5.1,2.69,.43,-2.06,-4.72]){
    casing(f,u,.545,y+4.17,y+6.22,detail);
    if(u>0)casing(f,u,.545,y+7.02,y+8.9,detail);
  }
  for(const u of [-4.28,-3.17,-2.06])casing(f,u,.552,y+7.48,t-.52,detail,wine);
  box(0,r,t-.31,t-.14,.26,wine);
  box(0,r+.055,t-.14,t,.38,0xca7043);
  if(detail)for(let i=0;i<8;i++){
    const u=6.32-i*.915;
    box(u,.085,t-.74,t-.25,.235,wine);
    box(u,.115,t-.55,t-.29,.32,0xa4482e);
  }
  for(const u of [5.56,4.3,3.03,1.01,-.26,-3.79,-5.08])glass(q,f,u,.592,y+.83,y+2.42,detail);
  for(const u of [-1.32,-1.88,-2.44])glass(q,f,u,.213,y+1.1,y+2.28,detail);
  for(const u of [1.99,-6.1])glass(q,f,u,.435,y+.01,y+2.42,detail,true);
  for(const u of [1.99,-6.1]){
    box(u,.622,y-.22,y+.012,.638,0xa4846e);
    box(u,.716,y-.37,y-.118,.906,0x9d795f);
  }
  awning(q,f,2.48,4.14,y+2.66,y+3.3,1.55,pine,0x10483c,detail);
  awning(q,f,-4.19,2.44,y+2.66,y+3.3,1.55,0x126856,0x10483c,detail);
  box(-1.045,.112,y+3.92,y+5.53,2.26,cream,.47);
  for(const h of [3.9,5.51])box(-1.045,.144,y+h,y+h+.06,2.29,iron,.44);
  for(const h of [4.17,5.21])box(-1.045,.036,y+h,y+h+.065,.56,iron);
  if(!detail)return;
  // Suspended steel rods and the original upper-floor escape over the left awning.
  for(const u of [-2.62,.41]){
    q.quad([at(-1.045,y+5.55,2.11),at(-1.045,y+5.58,2.11),at(u,y+6.48,.08),at(u,y+6.45,.08)],iron);
  }
  box(2.45,1.19,y+6.83,y+6.96,.91,iron);
  box(2.45,1.19,y+7.72,y+7.77,.92,iron,.88);
  for(let i=0;i<13;i++)box(1.29+.193*i,.013,y+6.96,y+7.72,.92,iron,.88);
  for(const u of [1.33,1.93]){
    q.quad([at(u,y+6.97,.85),at(u+.045,y+6.97,.85),at(u-.56,y+4,.85),at(u-.605,y+4,.85)],iron);
  }
  for(let i=0;i<11;i++)box(1.62-.054*i,.323,y+6.78-.263*i,y+6.81-.263*i,.88,iron,.82);
}
function sally(q,f,y,t,detail){
  const {box,rect,at,l}=f,r=l/2;
  if(detail)courses(f,y+3.94,t,0x824937,0xae664b);
  for(const u of [5.24,3.53,1.82,.11,-1.6,-3.31,-5.02]){
    for(const h of [4.44,7.7])casing(f,u,.521,y+h,y+h+2.12,detail,0x753b2f);
  }
  box(0,r,t-.6,t-.21,.18,0x562c29);
  box(0,r+.04,t-.21,t,.31,0xa55a3b);
  box(1.96,4.41,y-.32,y+3.98,.077,0xe4cda4);
  box(1.96,4.45,y+3.93,y+4.09,.208,0xc29c77);
  box(-4.39,1.93,y+3.59,y+4.1,.204,wine);
  box(-4.39,1.96,y+3.98,y+4.1,.29,iron);
  glass(q,f,-3.37,.58,y+.19,y+3.49,detail,true);
  glass(q,f,-5.27,.66,y+.75,y+3.49,detail);
  const u=1.96;
  box(u,3.57,y+.04,y+3.22,.12,iron);
  for(const v of [u+2.14,u-2.14]){
    rect(v-1.34,v+1.34,y+.17,y+1.03,.129,0x493533);
    rect(v-1.34,v+1.34,y+1.09,y+2.23,.13,0x27323e);
    if(detail){
      box(v,1.36,y+1,y+1.06,.18,iron,.13);
      box(v,1.36,y+2.25,y+2.34,.19,iron,.13);
    }
  }
  rect(u-.669,u+.669,y+.052,y+2.29,.14,0x502d24);
  if(detail){
    for(let j=0;j<10;j++){
      const b=y+.055+.218*j;
      for(const side of [-1,1]){
        q.quad([at(u,b,.152),at(u+.64*side,b+.27,.152),at(u+.64*side,b+.32,.152),at(u,b+.05,.152)],0x78422e);
      }
    }
    for(let j=0;j<11;j++)box(u,3.54,y+2.32+j*.08,y+2.36+j*.08,.185,0x58473e,.125);
    box(u,1.02,y-.026,y+.055,.72,0x9e5939);
  }
  box(3.31,.125,y+3.22,y+5.02,2.12,iron,.36);
  for(const h of [3.46,4.79])box(3.31,.04,y+h,y+h+.085,.444,iron);
}
function spot(q,f,y,t,detail){
  const {box,l,rect}=f,u=.2,steel=0xb8c6c7;
  if(detail)courses(f,y-.22,t,0xc47246,0x934433);
  // The city sketch shows an eight-foot-deep glass entry projecting into the parking court.
  // Its opening is widened for vehicles. The red awning shades a separate picture window.
  box(0,l/2,y-1.1,t,.002,0xb35833,-.324);
  box(u,2.658,t-.08,t+.245,.105,0xb35833,-.23);
  box(u,2.737,t+.245,t+.326,.162,cream,-.26);
  for(const x of [-4.494,4.658])box(x,1.909,t-.07,t+.014,.132,cream,-.21);
  glass(q,f,-4.528,1.397,y+.93,y+2.408,detail);
  for(const x of [-2.323,3.083,5.179]){
    glass(q,f,x,.449,y+.975,y+2.518,detail);
    f.arch(x,.468,y+2.352,y+2.626,.123,iron);
    f.arch(x,.393,y+2.357,y+2.551,.133,0x34404c);
    rect(x-.436,x+.436,y+2.35,y+2.404,.148,iron);
  }
  awning(q,f,-4.528,1.822,y+2.38,t-.367,1.31,0xb33636,0x811a25,detail);
  const d=2.438;
  box(u,1.534,y+2.995,y+3.048,d,wine);
  box(u,1.534,y+2.471,y+2.991,d-.022,0x304554,d-.064);
  box(u,.034,y+2.471,y+2.991,d+.011,steel,d-.056);
  for(const h of [2.415,2.968])box(u,1.554,y+h,y+h+.077,d+.027,steel,d-.059);
  for(const a of [-1.49,1.49]){
    box(u+a,.04,y-.23,y+.644,d,0x8d4730);
    box(u+a,.046,y+.644,y+2.996,d,0x3d5361);
    for(const h of [.62,2.415,2.968])box(u+a,.061,y+h,y+h+.079,d+.023,steel);
    for(const e of [.146,1.236,d])box(u+a,.053,y+.613,y+3.042,e+.023,steel,e-.057);
  }
}
function zeneli(q,f,y,t,detail,patio){
  const {box,rect,at,l}=f,r=l/2,navy=0x243342,brass=0xc69d58,cedar=0x975538;
  box(0,r,y+4.01,t-.18,.057,0xccc6b9);
  if(detail)for(let h=y+4.24;h<t-.26;h+=.211)rect(-r,r,h,h+.024,.068,0x988d84);
  box(0,r+.05,t-.257,t,.246,0xf2ead9);
  for(const u of [-5.31,-3.67,-.85,.85,3.67,5.31]){
    casing(f,u,.558,y+4.67,y+6.33,detail,0xeaddcb);
    casing(f,u,.558,y+6.9,y+8.43,detail,0xeaddcb);
  }
  box(0,r,y-.45,y+4.037,.247,navy);
  box(0,r+.038,y+4.037,y+4.153,.324,iron);
  box(0,r,y+2.81,y+2.873,.302,0x131e23);
  box(1.63,.859,y-.06,y+2.86,.263,0x182329);
  for(const u of [1.277,1.983]){
    box(u,.326,y-.02,y+2.72,.284,0x493632);
    rect(u-.286,u+.286,y+.38,y+2.43,.297,0x455467);
    box(1.63+(u-1.63)*.33,.022,y+.83,y+1.19,.383,brass,.298);
  }
  for(const [u,w] of [[-4.778,1.518],[-1.246,1.829],[4.484,1.809]]){
    box(u,w,y+.74,y+2.83,.295,brass,.244);
    box(u,w,y-.13,y+.688,.279,0x293e51,.245);
    for(let j=0;j<3;j++){
      const v=u+(j-1)*w*2/3,a=v-w/3+.02,b=v+w/3-.02;
      rect(a,b,y+.768,y+2.803,.311,0x293747);
      if(!detail)continue;
      q.quad([at(a,y+1.71,.321),at(b,y+1.38,.321),at(b,y+2.797,.321),at(a,y+2.797,.321)],0x546777);
      rect(a,b,y+2.52,y+2.597,.339,0xa77544);
      if(j!==1){
        const pt=(dx,h)=>at(v+dx,y+h,.354);
        q.quad([pt(-.149,2.256),pt(.149,2.256),pt(.064,2.439),pt(-.064,2.439)],0xbc4b29);
        rect(v-.104,v+.104,y+2.218,y+2.277,.361,0xffdb83);
        rect(v-.018,v+.018,y+2.432,y+2.797,.358,iron);
      }
      const boxes=u<0&&j===2?8:u>0&&j===0?6:j===1?0:3;
      for(let h=0;h<boxes;h++){
        const offset=.006*(h%2);
        rect(a+.028+offset,a+.34+offset,y+.811+.061*h,y+.861+.061*h,.35,0xdbd6c6);
      }
    }
  }
  awning(q,f,1.63,1.184,y+2.56,y+3.108,1.67,0x19202d,0x141825,detail);
  if(detail)for(const u of [-5.54,-3.74,-1.94,-.14,1.66,3.46,5.26]){
    box(u,.046,y+3.963,y+4.029,.524,iron,.21);
    const [x,,z]=at(u,0,.516);
    column(q,x,z,.106,.036,y+3.841,y+4.03,iron,7);
    column(q,x,z,.062,.079,y+3.812,y+3.846,0xffd593,7);
  }
  for(const {u,d,x,y:b,z,pot} of patio){
    if(pot){
      column(q,x,z,.215,.288,b-.075,b+.452,cedar);
      column(q,x,z,.313,.217,b+.442,b+1.419,0x245842);
      column(q,x,z,.237,.08,b+1.391,b+1.703,0x386849);
      if(detail)for(let k=0;k<8;k++){
        const u=.185*Math.cos(k*2.36),v=.185*Math.sin(k*2.36),h=b+.513+k*.091;
        column(q,x+u,z+v,.151,.067,h,h+.409,k%2?0x294d38:0x396147,6);
      }
      continue;
    }
    box(u,.36,b+.715,b+.79,d+.359,cedar,d-.359);
    column(q,x,z,.061,.047,b-.16,b+.73,iron);
    if(detail)for(const side of [-1,1]){
      const v=u+.659*side;
      box(v,.184,b+.407,b+.465,d+.209,iron,d-.209);
      box(v+side*.189,.026,b+.465,b+.853,d+.181,0x85715e,d-.181);
      for(const k of [-.136,.136])box(v+k,.022,b-.078,b+.412,d+.149,iron,d-.14);
    }
  }
}
export function woosterFront(q,s,detail){
  if(!s.wooster)return false;
  const {A,B,shop}=s.wooster,ring=s.polygons[0][0],t=s.roof,y=s.base;
  if(s.wooster.lamp)lamp(q,s.wooster.lamp,detail);
  const brick=shop==='zeneli'?0xbeb6a6:shop==='pepe'?0xc96e3f:shop==='spot'?0xb35833:0x99523c;
  const points=ring.slice(0,-1).map(([x,z])=>new Vector2(x,z));
  const roof=i=>[ring[i][0],t,ring[i][1]];
  for(const [a,b,c] of ShapeUtils.triangulateShape(points,[]))q.quad([roof(c),roof(b),roof(a),roof(a)],0x67575a);
  for(let i=1;i<ring.length;i++){
    const f=elevation(q,ring[i-1],ring[i]);
    f.rect(-f.l/2,f.l/2,y-1.5,t,0,brick);
    if(ring[i-1]===A||f.l<3)continue;
    f.box(0,f.l/2,t-.16,t,.145,0x824437);
    if(shop==='spot')continue;
    const n=Math.floor(f.l/3.15);
    for(let j=0;j<n;j++){
      const u=f.l*((j+.5)/n-.5);
      for(let b=y+1.01;b+1.86<t;b+=3.17)casing(f,u,.475,b,b+1.82,detail);
    }
  }
  ({pepe,spot,sally,zeneli})[shop](q,elevation(q,A,B),y,t,detail,s.wooster.patio);
  return true;
}
