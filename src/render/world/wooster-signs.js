// Lettering on the two faces of each sign is ordered separately so it reads on either approach.
import { CanvasTexture,DoubleSide,Mesh,MeshLambertMaterial,SRGBColorSpace } from 'three';
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { inked } from '../ink/shared.js';
import { elevation } from './stonework.js';

function paint(c,id){
  const red='#ac1922',paper='#fff6d9',black='#291e2c',script='italic bold',serif='serif';
  function block(color,x=0,y=0,w=768,h=512){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function type(text,y,h,w,color,weight='bold',family='sans-serif'){
    c.save();c.font=weight+' '+h+'px '+family;c.fillStyle=color;
    c.textAlign='center';c.translate(384,y);c.scale(w/c.measureText(text).width,1);
    c.fillText(text,0,0);c.restore();
  }
  if(id==='zeneli'){
    block('#202e3d');
    c.lineJoin='round';c.lineWidth=19;c.strokeStyle=paper;c.fillStyle='#ddb355';
    c.font='bold 284px sans-serif';c.textAlign='center';
    c.save();c.translate(381,301);c.scale(.607,1);c.fillText('ZENELI',0,0);c.restore();
    block('#151e2c',0,332,768,8);
    type('pizzeria   e   cucina   napoletana',455,97,708,paper,'bold');
  }else if(id==='crest'){
    block('#202e3d');c.lineJoin='round';c.lineCap='round';
    const stroke=(color,points)=>{
      c.strokeStyle=color;c.lineWidth=23;c.beginPath();
      for(const p of points)c.lineTo(...p);
      c.stroke();
    };
    stroke('#145942',[[96,394],[355,329],[671,398]]);
    stroke(paper,[[37,379],[285,209],[371,226],[447,167],[529,238],[729,377]]);
    for(const [x,y,d] of [[216,106,-23],[311,64,-14],[429,46,12],[538,86,26]]){
      stroke('#bb2928',[[x,y+49],[x+d,y]]);
    }
  }else if(id==='canopy'){
    block('#171b27');type('ZENELI',427,476,533,'#f4bf59');
  }else if(id==='number'){
    block('#171b27');type('138',432,474,327,paper);
  }else if(id==='pepe'){
    block(paper);
    for(let x=0;x<768;x+=12)block('#e9e0cd',x,0,1,512);
    type('Frank',112,121,497,black,script,serif);
    type('PEPE',277,213,710,black,'900',serif);
    type('P I Z Z E R I A',354,85,599,red);
    type('NAPOLETANA',436,90,688,red);
    type('•   1925   •',494,59,261,black,'bold',serif);
  }else if(id==='italy'){
    block(paper);block('#0a5d48',0,0,768,156);block('#9d2032',0,355,768,157);
    type('WOOSTER STREET',85,56,694,paper,'bold',serif);
    type('Little Italy',447,61,627,paper,script,serif);
    c.lineWidth=11;c.strokeStyle='#0a5d48';
    c.beginPath();c.ellipse(384,256,212,115,0,0,2*Math.PI);c.stroke();
    block('#0a5d48',360,239,48,99);
    for(const [x,y,r] of [[304,221,74],[476,228,67],[389,201,87]]){
      c.fillStyle='#0a5d48';c.beginPath();c.ellipse(x,y,r,r*.558,0,0,2*Math.PI);c.fill();
    }
  }else if(id==='sally'){
    block(paper);block('#421e23',0,429,768,83);
    c.save();c.translate(-2,57);c.rotate(-.135);
    type("Sally’s",240,280,691,red,script,serif);
    c.restore();
    type('A P I Z Z A',390,122,609,'#25553f');
    type('R E S T A U R A N T',492,64,677,paper);
  }else if(id==='spot'){
    block('#aa242e');
    for(let x=0;x<768;x+=4)block('#b73139',x,0,1,512);
    type('THE  ORIGINAL',128,69,308,paper,'bold',serif);
    type('FRANK PEPE',267,169,664,paper,'bold',serif);
    type('PIZZERIA NAPOLETANA',367,100,627,paper,'bold',serif);
    type('EST. 1925',450,58,209,paper,'bold',serif);
  }else if(id==='valance'){
    block('#761327');type('– THE SPOT –',432,459,658,paper,script,serif);
  }else{
    block('#252938');
    c.shadowColor='#ff2912';c.shadowBlur=28;
    type("Sally’s",259,249,591,'#ff9774',script,serif);
    type(id==='neon'?'P I Z Z E R I A':'A P I Z Z A',421,145,612,'#ffad82','normal');
  }
}
function panels(rows,s){
  const {A,B,shop}=s.wooster,{at}=elevation(null,A,B),y=s.base;
  function blade(u,w,b,t,d,e){
    for(const side of [-1,1]){
      const pt=(v,r)=>at(u+side*w,y+v,r),l=side===1?d:e,h=side===1?e:d;
      rows.push([shop,[pt(b,l),pt(b,h),pt(t,h),pt(t,l)]]);
    }
  }
  if(shop==='zeneli'){
    const panel=(id,u,w,b,t,d,e=d)=>{
      const p=(x,v,r)=>at(u+x,y+v,r);
      rows.push([id,[p(w,b,d),p(-w,b,d),p(-w,t,e),p(w,t,e)]]);
    };
    panel('zeneli',-1.246,1.667,2.85,3.951,.323);
    panel('crest',1.63,1.078,3.116,4.011,.269);
    panel('canopy',1.63,1.141,2.57,3.081,1.689,.236);
    panel('number',1.63,.395,2.369,2.551,1.702);
  }
  if(shop==='pepe'){
    blade(-1.045,.119,3.974,5.485,.498,2.225);
    const {x,y,z}=s.wooster.lamp;
    for(const side of [1,-1]){
      const l=side>0?.11:.979,h=side>0?.979:.11;
      const p=(u,v)=>[x+u,y+v,z+side*.013];
      rows.push(['italy',[p(l,2.032),p(h,2.032),p(h,3.496),p(l,3.496)]]);
    }
  }
  if(shop==='sally'){
    blade(3.31,.132,3.284,4.958,.423,2.067);
    for(const u of [4.1,-.18]){
      const pt=(x,v)=>at(u+x,y+v,.143);
      rows.push([u>0?'window':'neon',[pt(1,1.237),pt(-1,1.237),pt(-1,2.196),pt(1,2.196)]]);
    }
  }
  if(shop==='spot'){
    const top=u=>at(u,s.roof-.418,.179),bottom=u=>at(u,y+2.399,1.317),edge=u=>at(u,y+2.189,1.332);
    rows.push(['spot',[bottom(-2.725),bottom(-6.331),top(-6.331),top(-2.725)]]);
    rows.push(['valance',[edge(-3.609),edge(-5.447),at(-5.447,y+2.376,1.332),at(-3.609,y+2.376,1.332)]]);
  }
}
export function woosterSigns(structures){
  const rows=[];
  for(const s of structures)if(s.wooster)panels(rows,s);
  if(!rows.length)return null;
  const ids=[...new Set(rows.map(([id])=>id))],n=ids.length,q=createMeshBuilder();
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=512*n;
  const c=canvas.getContext('2d');
  for(const [i,id] of ids.entries()){
    c.save();c.translate(0,512*i);paint(c,id);c.restore();
  }
  for(const [id,corners] of rows){
    const i=ids.indexOf(id);
    q.quad(corners,0xffffff,{uv:[.004,1-(i+.994)/n,.996,1-(i+.006)/n]});
  }
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=8;
  return new Mesh(q.build(),inked(new MeshLambertMaterial({map,side:DoubleSide}),{lift:.94,line:.12}));
}
