// One mipmapped sheet per room. Local handbills, backbar menu, photo strip,
// letterpress tickets and service labels all share a single draw.
import {BufferGeometry,Float32BufferAttribute,CanvasTexture,SRGBColorSpace,Mesh,MeshBasicMaterial} from 'three';
import {sequence} from './club-stories.js';
const ink='#21152b',paper='#ffdda3',red='#b92842',pi=Math.PI;
const swatches=['#c53834','#4a8391','#d09f36','#b94866','#4d728a','#c45633','#677446'];
const rects=[[0,0,384,512],[384,0,384,512],[768,0,384,512],[1152,0,384,512],
 [0,512,768,256],[768,512,384,256],[1152,512,384,256],
 [0,768,512,256],[512,768,512,256],[1024,768,256,256],[1280,768,256,256]];
function press(story){
 const {title,town,year,seed,shows,drink}=story,rand=sequence(seed*751);
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=1024;
 const p=canvas.getContext('2d'),tone=swatches[seed%7];
 function pen(c){p.fillStyle=c;p.strokeStyle=c;}
 function rect(x,y,w,h,c){pen(c);p.fillRect(x,y,w,h);}
 function dot(x,y,r,c){pen(c);p.beginPath();p.arc(x,y,r,0,2*pi);p.fill();}
 function text(s,x,y,w,h,c=paper,font='bold',family='sans-serif'){
  pen(c);p.font=font+' '+h+'px '+family;p.textAlign='center';p.textBaseline='middle';
  p.fillText(s,x,y,w);
 }
 function star(x,y,r,c){
  pen(c);p.beginPath();
  for(let i=0;i<10;i++){
   const a=i*pi/5,v=i%2?r*.42:r;
   p.lineTo(x+v*Math.sin(a),y-v*Math.cos(a));
  }
  p.closePath();p.fill();
 }
 function fan(x,y,r,n,c){
  p.save();p.translate(x,y);
  for(let i=0;i<n;i++){
   p.rotate(2*pi/n);p.beginPath();p.moveTo(0,0);p.arc(0,0,r,0,pi/n);p.closePath();pen(c);p.fill();
  }
  p.restore();
 }
 function plate(k,bg,paint){
  const [x,y,w,h]=rects[k];
  p.save();p.translate(x,y);p.beginPath();p.rect(0,0,w,h);p.clip();rect(0,0,w,h,bg);
  paint();
  // Paper folds, torn corners, sun fade, watermarks and print dropout.
  const shade=p.createRadialGradient(w*.48,h*.3,15,w*.5,h*.52,w*.76);
  shade.addColorStop(0,'#ffd3a315');shade.addColorStop(1,'#160916aa');
  rect(0,0,w,h,shade);
  for(let n=0;n<470;n++){
   const X=rand()*w,Y=rand()*h;
   rect(X,Y,1+rand()**6*18,.5+rand()*1.7,n%2?'#edcc9454':'#26131b45');
  }
  if(k<3||k===4||k===7){
   for(let i=0;i<3;i++){
    rect(w*.51+i*2,0,1.7,h,i===1?'#ffffdd37':'#2b19152c');
    rect(0,h*.56+i*2,w,1.6,i===1?'#ffffdd37':'#2b19152c');
   }
   for(let i=0;i<100;i++)rect(rand()*w,h-rand()*8,2+rand()*11,8,'#e0c696');
   for(let i=0;i<4;i++)dot(rand()*w,rand()*h,rand()*30,'#52281722');
  }
  p.restore();
 }
 for(let j=0;j<3;j++)plate(j,j===1?ink:paper,()=>{
  const c=swatches[(seed+2*j)%7],date=year+[0,8,19][j];
  if(!j){
   rect(12,12,360,488,c);fan(192,224,174,24,paper);
   dot(192,224,135,ink);
   if(story.relic==='clock'||story.relic==='port'){
    dot(192,224,123,paper);dot(192,224,112,c);
    for(let n=0;n<12;n++)dot(192+90*Math.cos(n*pi/6),224+90*Math.sin(n*pi/6),7,ink);
    p.save();p.translate(192,224);p.rotate(.6);rect(-5,-86,10,87,ink);p.rotate(-1.4);rect(-6,-69,12,70,ink);p.restore();
   }else if(story.relic==='pool'){
    for(const [x,y,col] of [[192,154,paper],[139,249,c],[245,249,paper]]){
     dot(x,y,52,col);dot(x,y,31,ink);text('8',x,y,30,44);
    }
   }else if(story.relic==='vinyl'||story.relic==='radio'){
    for(let n=0;n<12;n++)dot(192,224,127-n*7,n%2?ink:'#68403a');
    dot(192,224,54,c);dot(192,224,12,paper);
   }else if(story.relic==='disco'||story.relic==='mirror'){
    for(let n=-5;n<=5;n++)for(let j=-5;j<=5;j++)
     if(n*n+j*j<29)rect(182+n*21,214+j*21,18,18,(n+j)%2?paper:c);
   }else{star(192,224,123,c);star(192,224,97,paper);}
   text('★   '+town.toUpperCase()+'   ★',192,46,322,29);
   rect(0,186,384,78,ink);rect(0,189,384,3,paper);rect(0,256,384,3,paper);
   text(title.toUpperCase(),192,224,358,54,paper,'900');
   rect(0,352,384,160,paper);
   text(shows[j],192,394,355,59,red,'bold italic','serif');
   text('SAT  •  OCT 12     /     '+date,192,455,326,29,ink);
   rect(24,480,336,4,ink);
  }else if(j===1){
   // Screen-printed profile with a hoop and feathered headpiece.
   dot(192,229,153,c);
   for(let n=0;n<11;n++){
    p.save();p.translate(183,188);p.rotate(n*.24-1.92);
    p.beginPath();p.ellipse(0,-77,11,76,0,0,pi*2);pen(n%2?paper:'#db8e4f');p.fill();p.restore();
   }
   const path=(d,col)=>{pen(col);p.fill(new Path2D(d));};
   path('M64 361 Q154 333 137 282 Q83 166 192 151 Q259 138 264 227 L283 250 L262 254 L252 290 ' +
     'Q249 301 217 296 Q207 333 304 363Z',paper);
   path('M67 358 Q167 307 92 256 C45 135 248 106 266 198 Q208 169 189 261 Q179 322 139 359Z',ink);
   path('M213 214 Q242 222 260 202 Q252 222 243 222Z',ink);
   path('M238 269 L266 264 L260 277Z',red);
   dot(169,268,22,paper);dot(169,268,17,ink);star(168,290,12,paper);
   text(title,192,42,349,42,paper,'bold italic','serif');
   rect(0,346,384,107,c);text(shows[j].toUpperCase(),192,397,358,53);
   text('ONE NIGHT ONLY   •   '+date,192,478,352,26);
  }else{
   rect(11,11,362,490,ink);
   for(let i=0;i<29;i++){
    const v=60+Math.abs(Math.sin(i*.33))*123;
    rect(22+i*12,292-v,8,v,i%2?c:'#d04d48');
   }
   for(let r=100;r>0;r-=6)dot(192,201,r,r%12>5?'#3e303f':'#191422');
   dot(192,201,42,c);dot(192,201,8,paper);
   text('LIVE  AT  '+title.toUpperCase(),192,59,333,31);
   text(shows[j].toUpperCase(),192,350,338,54);
   rect(26,392,332,47,c);text('LATE SET    •    '+date,192,417,305,27);
   text(town,192,468,300,29,paper,'italic','serif');
  }
 });
 plate(3,'#162729',()=>{
  text('House List',192,64,332,55,paper,'italic bold','serif');
  rect(28,109,328,3,paper);
  for(const [i,s]of [drink,'Old Fashioned','Ginger Fizz','Cherry Cola','Coffee'].entries()){
   text(s,152,157+i*58,249,31,i?paper:'#ff9f78','italic','serif');
   text([12,10,7,4,3][i],322,157+i*58,51,28);
  }
  text('★    '+town+'    ★',192,462,308,26);
 });
 plate(4,tone,()=>{
  for(let k=0;k<3;k++)rect(0,12+k*7,768,3,paper);
  text(town.toUpperCase()+'    •    LATE SHOW',384,61,581,32);
  const face=['serif','sans-serif','monospace'][seed%3],weight=seed%2?'italic bold':'bold';
  text(title,386,143,668,109,ink,weight,face);
  text(title,382,139,668,109,paper,weight,face);
  for(let n=-3;n<=3;n++)star(384+62*n,221,14,paper);
 });
 plate(5,'#b57e46',()=>{
  rect(11,11,362,234,'#251a28');
  for(let i=0;i<9;i++){
   rect(i*48,20,4,216,'#754037');star(i*48,40,9,paper);
  }
  text(title,192,86,343,48,paper,'italic bold','serif');
  for(let n=0;n<4;n++){
   const x=64+n*85;
   dot(x,173-n%2*13,25,ink);dot(x-4,174-n%2*13,20,'#b28a68');
   dot(x,164-n%2*13,21,ink);dot(x+6,207,31,ink);
  }
  text('opening crew   /   ’'+String(year).slice(-2),189,224,326,28,paper,'italic','serif');
 });
 plate(6,'#122b3d',()=>{
  fan(192,127,216,16,tone);dot(192,129,113,ink);
  text('ON AIR',192,109,280,68);text(shows[1],192,172,314,37,'#80d8ca','italic bold','serif');
  for(let i=0;i<256;i+=5)rect(0,i,384,2,'#090a2299');
 });
 plate(7,paper,()=>{
  for(let i=0;i<2;i++){
   rect(10,i*123+10,490,113,i?('#c36c54'):'#c4ad6c');
   text('ADMIT ONE  /  '+shows[i].toUpperCase(),205,43+i*123,369,27,ink);
   text(title+'     '+(year+8*i),204,89+i*123,347,35,ink,'italic bold','serif');
   rect(404,i*123,3,128,ink);text('#'+(426+seed*3+i),453,63+i*123,79,29,red);
  }
 });
 plate(8,'#322027',()=>{
  rect(11,12,490,232,'#af8546');rect(17,18,478,220,'#38262b');
  text('★   STAFF PICK   ★',256,57,400,32);
  text(drink,256,128,427,68,paper,'italic bold','serif');
  text(title.toUpperCase(),256,201,348,32);
 });
 plate(9,'#1b1620',()=>{
  for(let j=0;j<12;j++)dot(128,128,116-j*6,j%2?'#291c2a':'#151523');
  dot(128,128,50,red);dot(128,128,7,paper);text('SIDE A',128,103,77,17);
 });
 plate(10,'#cfc6a2',()=>{
  text('SERVICE LOG',128,30,232,27,ink);rect(12,51,232,4,red);
  for(let j=0;j<5;j++){
   text(['Lamp','Socket','Fuse','Drive','Lens'][j]+'   '+(year+j*6),116,74+j*37,190,24,ink,'italic','serif');
   rect(19,88+j*37,220,2,ink);
  }
 });
 const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
 return map;
}

// A single indexed mesh preserves UVs through the existing wall-cut pass.
export function printRack(story){
 const positions=[],indices=[],uv=[];
 function art(k,x,y,z,w,h,yaw=0,roll=0,pitch=0){
  const [X,Y,W,H]=rects[k],base=positions.length/3;
  for(const [a,b]of [[0,0],[1,0],[1,1],[0,1]]){
   const u=(a-.5)*w,v=(b-.5)*h;
   const U=u*Math.cos(roll)-v*Math.sin(roll),V=u*Math.sin(roll)+v*Math.cos(roll);
   positions.push(x+U*Math.cos(yaw)+V*Math.sin(pitch)*Math.sin(yaw),y+V*Math.cos(pitch),
    z-U*Math.sin(yaw)+V*Math.sin(pitch)*Math.cos(yaw));
   uv.push((X+2+a*(W-4))/1536,1-(Y+2+(1-b)*(H-4))/1024);
  }
  indices.push(base,base+1,base+2,base,base+2,base+3);
 }
 function bind(root){
  if(!indices.length)return;
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new Mesh(geo,new MeshBasicMaterial({map:press(story),color:0xdecab8}));
  mesh.name='House archive';root.add(mesh);
 }
 return {art,bind};
}
