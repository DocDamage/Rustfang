// Broadcast camera. The field is cached once per match in its own local frame.
export const ink='#0d1a2b',paper='#fff9e6',gold='#ffda50',sky='#38ccfa',fire='#ff6946';
export function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
export function line(c,x,y,X,Y,width,color=paper){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
export function ring(c,x,y,r,color,width=0,from=0,to=Math.PI*2){
 c.beginPath();c.arc(x,y,r,from,to);
 if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke();}
 else{c.fillStyle=color;c.fill();}
}
export function label(c,text,x,y,size,color=paper,align='center',max=1200){
 c.font='900 '+size+'px Arial,sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
 c.fillText(text,x,y,max);
}
export function frame(m){
 const k=m.kind,hoops=k==='basketball',court=k==='tennis'||k==='pickleball',diamond=!!m.bags;
 const s=hoops?34:court?455/m.h:diamond?840/m.h:k==='football'?16.4:15;
 const sy=hoops?18.3:court?237/m.h:diamond?580/m.h:9.8;
 const pad=diamond?400:280,mid=Math.round(m.h*sy)+pad;
 return {s,sy,mid,hoops,court,diamond};
}
function audience(c,x,z,w,h,seed){
 const colors=['#323d61','#d36c51','#9cb6dc','#e2cab6','#588cc2','#d6a827','#1d304a'];
 box(c,x,z,w,h,'#192a40');
 for(let j=0;j<h-12;j+=20){
  box(c,x,z+j,w,3,'#465574');
  for(let i=10;i<w-7;i+=15){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const n=seed>>>8;
   if(i%177<22||n%10<2)continue;
   const X=x+i,Y=z+j;
   box(c,X-6,Y+6,12,10,colors[n%7]);ring(c,X,Y+6,4,['#be8058','#e9b68a','#90553f'][n%3]);
   ring(c,X,Y+4,4,colors[(n>>4)%7],0,Math.PI,Math.PI*2);
   box(c,X-7,Y+14,14,4,'#213753');
  }
 }
}
function boards(c,x,z,w,h){
 box(c,x,z,w,h,ink);box(c,x,z,w,3,'#648098');
 for(let i=0;i<Math.floor(w/162);i++){
  const X=x+i*162;
  line(c,X,z,X,z+h,2,'#435371');
  label(c,['R U S T F A N G','◆  CITY  SERIES','⚡  OVERDRIVE'][i%3],X+81,z+h*.54,13,i%2?gold:paper);
 }
}
function paintLines(c,m){
 const w=m.w,h=m.h,k=m.kind;
 const rect=(x,y,W,H,l=.1)=>{c.lineWidth=l;c.strokeStyle=paper;c.strokeRect(x,y,W,H);};
 const color=m.site.color?'#'+m.site.color.toString(16).padStart(6,'0'):'#145f63';
 const hoops=k==='basketball',court=k==='tennis'||k==='pickleball',diamond=!!m.bags;
 const accent=hoops?color:court?'#134d51':'#267452';
 box(c,-w-6,-h-5,2*w+12,2*h+10,accent);
 if(!court&&!hoops){
  for(let i=0;i<24;i++)box(c,-w,-h+h*i/12,w*2,h/12+.02,i%2?'#398953':'#42975a');
  if(diamond){
   c.beginPath();c.arc(0,0,h,-Math.PI*.75,-Math.PI*.25);c.lineTo(0,0);c.closePath();
   c.fillStyle='#52a466';c.fill();c.save();c.clip();
   for(let j=0;j<26;j+=2)box(c,-w,-j*h/26-h/26,w*2,h/26,'#469659');
   c.restore();
   c.beginPath();c.arc(0,0,h,-Math.PI*.75,-Math.PI*.25);c.strokeStyle='#b48255';c.lineWidth=h*.047;c.stroke();
   c.beginPath();c.arc(0,0,h*1.03,-Math.PI*.75,-Math.PI*.25);c.strokeStyle='#173450';c.lineWidth=h*.022;c.stroke();
   const r=m.bags[1].x,clay='#cd8957';
   ring(c,0,-r,1.4*r,clay);
   c.save();c.translate(0,-r);c.rotate(.785398);
   box(c,-r*.64,-r*.64,1.28*r,1.28*r,'#498f50');
   c.restore();
   for(const side of [-1,1]){
    line(c,0,0,side*h*.74,-h*.74,.3);
    rect(side*1.3-.64,-1.2,1.28,2.4,.14);
   }
   ring(c,0,-r,2.55,clay);box(c,-.66,-r-.12,1.32,.24,paper);
   for(const b of m.bags.slice(0,4)){
    c.save();c.translate(b.x,b.y);c.rotate(.785398);
    box(c,-.67,-.67,1.34,1.34,paper);c.restore();
   }
   label(c,m.site.title.toUpperCase(),0,-h*.86,h*.05,'#d4ecc7','center',h*.72);return;
  }
 }
 if(hoops){
  box(c,-w,-h,2*w,2*h,m.site.style==='rucker'?'#389372':'#be8957');
  for(let i=0;i<38;i++)box(c,-w+2*w*i/38,-h,w/38,2*h,'#ffecb511');
  for(let i=0;i<2;i++){
   box(c,-2.46,-h,4.92,5.8,'#b74630');rect(-2.46,-h,4.92,5.8);
   ring(c,0,-h+5.8,1.8,paper,.09);
   ring(c,0,-h+.44,6.75,paper,.105,0,Math.PI);
   for(const d of [-1,1]){
    line(c,d*6.75,-h,d*6.75,-h+.44,.1);
    for(let j=0;j<4;j++)line(c,d*2.46,-h+1.3+j,d*2.78,-h+1.3+j,.12);
   }
   c.rotate(Math.PI);
  }
  ring(c,0,0,2.48,color);ring(c,0,0,2.46,paper,.1);ring(c,0,0,2.11,paper,.055);
  label(c,m.site.style==='rucker'?'155':'RF',0,.08,1.75);
  for(const d of [-1,1])line(c,d*2.5,0,d*w,0,.09);
 }else if(court){
  const pickle=k==='pickleball',v=pickle?2.13:6.4;
  box(c,-w,-h,2*w,2*h,'#236eb0');
  if(pickle)box(c,-w,-v,w*2,v*2,'#40958a');
  else{rect(-4.115,-h,8.23,2*h,.064);rect(-4.115,-v,8.23,v*2,.064);}
  if(pickle)rect(-w,-v,w*2,v*2,.052);
  for(const d of [-1,1])line(c,0,d*v,0,pickle?d*h:0,.068);
 }else if(k==='soccer'){
  line(c,-w,0,w,0,.21);ring(c,0,0,9.15,paper,.18);ring(c,0,0,.37,paper);
  for(let i=0;i<2;i++){
   ring(c,0,-h+11,9.15,paper,.19,.66,Math.PI-.66);ring(c,0,-h+11,.32,paper);
   rect(-20.16,-h,40.32,16.5,.19);rect(-9.16,-h,18.32,5.5,.19);
   c.rotate(Math.PI);
  }
 }else{
  for(const d of [-1,1]){
   box(c,-w,d*45.72,2*w,d*9.144,d===1?'#174a81':'#ad4134');
   label(c,d===1?'H O M E':'A W A Y',0,d*50.3,5.8);
  }
  for(let j=-50;j<=50;j++){
   const v=j*.9144;
   if(j%5===0)line(c,-w,v,w,v,.17);
   for(const d of [-1,1]){
    line(c,d*6.1,v,d*6.78,v,.16);
    if(j%10===0&&Math.abs(j)<50)label(c,50-Math.abs(j),d*17,v-1.6,2.7);
   }
  }
 }
 rect(-w,-h,w*2,h*2,court?.077:hoops?.11:.23);
}
export function pitch(m,a){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 const {s,sy,mid,diamond}=a;
 canvas.width=1920;canvas.height=mid*2;
 const W=m.w*s,H=m.h*sy,X=960;
 const edge=W+(diamond?25:64);
 audience(c,0,0,1920,canvas.height,131);
 box(c,X-edge-16,mid-H-82,edge*2+32,2*H+164,'#101e30');
 c.save();c.beginPath();c.rect(X-edge,mid-H-68,edge*2,2*H+136);c.clip();
 c.translate(X,mid);c.scale(s,sy);paintLines(c,m);c.restore();
 for(const d of [-1,1]){
  const x=X+d*(edge+42);
  box(c,x-21,mid-H-66,42,H*2+134,'#172b42');
  box(c,x-20,mid-H-66,40,6,d<0?sky:fire);
  c.save();c.translate(x,mid);c.rotate(-d*Math.PI/2);
  label(c,m.site.title.toUpperCase(),0,0,21,paper,'center',H*1.7);c.restore();
  for(let j=-2;j<=2;j++){
   const y=mid+j*H*.39;
   box(c,x+62*d-19,y-30,38,60,'#20324a');
   for(let k=0;k<6;k++)box(c,x+62*d-16,y-27+k*10,32,3,'#6c7a90');
  }
 }
 boards(c,X-edge,mid-H-94,2*edge,26);boards(c,X-edge,mid+H+68,2*edge,26);
 return canvas;
}
