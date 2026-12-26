// Vector lettering and pump markings, kept in the station's existing geometry batch.
const strokes={
  A:'062046 1444',B:'06003041423303 3344453606',C:'41100105163645',D:'06003041453606',
  E:'40000646 0333',F:'400006 0333',G:'411001051636454323',H:'0006 4046 0343',
  I:'1030 2026 1636',K:'0006 401336',L:'000646',M:'0600234046',N:'06004640',
  O:'100105163645413010',P:'06003041423303',R:'06003041423303 2346',
  S:'40100102133344453606',T:'0040 2026',U:'000516364540',V:'002640',W:'0016233640',
  X:'0046 4006',Y:'002340 2326',o:'120305163645433212',b:'0006 0312324345361605',
  i:'2226 2020',l:'2026',1:'112026 1636',2:'01103041420646',3:'00402334453606',
  4:'4046 001434',5:'4000033344453606',6:'40300205163645433303',7:'004016',
  8:'1001021344453616050433413010',9:'43331302011030414426',0:'100105163645413010',
};
export const white=0xf6f6ef,coal=0x182131,amber=0xffb421;
const red=0xd82433;
const colors={
  Mobil:[0x0876cf,white,0xdcd3bf],CITGO:[0x244baa,red,0xeee6dd],
  'BEST GAS':[0x1e4fa9,white,0xb49576],'FIRST FUEL':[0x155887,0xffbf24,0x9a6347],
  'XTRA FUELS':[0xc53132,0xffc31a,0xe6d5b5],SHELL:[0xe73524,0xffc913,0xd5cebc],
  'XPRESS FUEL':[0x147054,0xffcb30,0xcbc0a8],
};
export const palette=name=>colors[name];
export function label(q,at,text,center,y,width,height,color){
  const sx=width/(text.length*6),sy=height/6;
  for(let i=0;i<text.length;i++){
    const ch=text[i],ink=ch==='o'?red:color;
    if(ch===' ')continue;
    const dx=center-width/2+(i*6+1)*sx;
    for(const line of strokes[ch].split(' '))for(let j=2;j<line.length;j+=2){
      const a=dx+line[j-2]*sx,b=y+(3-line[j-1])*sy,c=dx+line[j]*sx,d=y+(3-line[j+1])*sy;
      const k=Math.min(sx,sy)*.56/(Math.hypot(c-a,d-b)||1),u=k*(c-a),v=k*(d-b);
      if(!u&&!v){
        q.quad([at(a-sx,b-sy),at(a+sx,b-sy),at(a+sx,b),at(a-sx,b)],ink);
        continue;
      }
      q.quad([at(a-u*.7+v,b-v*.7-u),at(c+u*.7+v,d+v*.7-u),at(c+u*.7-v,d+v*.7+u),
        at(a-u*.7-v,b-v*.7+u)],ink);
    }
  }
}

export function fascia(q,at,name,w,truck){
  const [main]=palette(name),x=w*.5;
  if(name==='CITGO'){
    q.quad([at(-x*.16,-.31),at(x,-.31),at(x,.31),at(x*.18,.31)],red);
    q.quad([at(-x*.16,-.31),at(x*.69,-.31),at(x*.45,.048),at(x*.35,.095)],0xe94219);
    label(q,at,name,-x*.59,0,2.56,.42,main);
  }else if(truck&&w>15){
    label(q,at,name,-x*.81,0,3.46,.36,white);
    label(q,at,'DIESEL',-x*.35,0,2.87,.34,white);
    label(q,at,'GAS',x*.39,0,1.43,.39,white);
  }else if(name==='SHELL'){
    label(q,at,'SHELL',x-1.91,0,2.26,.36,main);
    label(q,at,'V POWER',-x+2.35,0,3.28,.31,main);
  }else if(name!=='Mobil'){
    label(q,at,name,-x*.22,0,Math.min(w*.58,name.length*.44),.4,white);
  }
}

export function pylon(q,kit,f){
  const {sign:s,name}=f,{box,post,at}=kit,[main]=palette(name),h=s.base;
  post(0,0,.21,h-.32,h+4.8,white);
  post(0,0,.41,h-.21,h+.14,0x72767c);
  box(0,0,2.48,.43,h+4.66,h+7.98,white);
  box(0,0,2.29,.45,h+4.77,h+6.84,main);
  box(0,0,2.2,.46,h+4.86,h+6.69,coal);
  for(const side of [-1,1]){
    const face=(x,y)=>at(x*side,h+y,.252*side);
    label(q,face,name,0,7.39,2.06,name.length>6?.344:.566,main);
    // Display grades only. No time-dependent price information.
    label(q,face,'87   89   93',0,6.18,1.98,.27,0xff473d);
    label(q,face,'DIESEL',0,5.39,1.73,.293,0x3ce98d);
  }
}
