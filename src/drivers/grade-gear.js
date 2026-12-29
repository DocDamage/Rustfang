// Quarry salvage. Aperture centers are in the unposed gun mesh.
import {amber,brass,bucket,coat,coal,deep,edge,fastener,leather,mesh,ochre,profile,rolled,steel,tar}
  from './grade-forms.js';
import {gradeTools} from './grade-tools.js';

function nozzle(k,stamp,x,y,z,r,color){
  const n=28;
  const stations=[[z-.086,r*.65],[z-.071,r*.81,tar],[z-.056,r*.94,color],[z-.036,r*.95,steel],
    [z-.031,r*1.075,coal],[z-.017,r*1.087,steel],[z,r*1.015,edge],[z+.001,r*.83,edge],
    [z-.003,r*.73,deep],[z-.026,r*.70,tar],[z-.052,r*.56,coal],[z-.069,.00002,deep]];
  const sample=(r,z,i)=>{
    const a=i*2*Math.PI/n;
    const rr=r*(1+.013*Math.sin(a*7)+.008*Math.sin(a*11));
    return [x+rr*Math.cos(a),y+rr*Math.sin(a),z];
  };
  for(let j=1;j<stations.length;j++){
    const [za,ra]=stations[j-1],[zb,rb,col]=stations[j],faces=[];
    for(let i=0;i<n;i++)faces.push([sample(ra,za,i),sample(ra,za,i+1),sample(rb,zb,i+1),sample(rb,zb,i)]);
    mesh(stamp,col,faces);
  }
  k.shaft(amber,z-.054,z-.050,r*.17,y-r*.32,x);
  return [x,y,z+.001];
}

function handle(k,alt,slot){
  const casing=[coal,steel,coal][slot],panel=[leather,0x38362e,alt?0x594530:0x524934][slot];
  k.p(tar,[[-.093,.070],[-.072,.027],[-.093,-.095],[-.067,-.117],[-.007,-.107],
    [.009,-.089],[.028,-.017],[.095,.039],[.074,.069]],.048);
  k.p(panel,[[-.057,.018],[-.064,-.011],[-.076,-.095],[-.017,-.100],[.002,-.083],[.013,-.007]],.052);
  k.wire(steel,[[.012,-.019],[.027,-.034],[.069,-.032],[.087,-.012],[.097,.043]],.0061);
  k.p(edge,[[.058,.029],[.074,.022],[.070,-.008],[.057,-.026],[.049,-.023],[.060,-.006]],.033);
  k.p(brass,[[.065,.020],[.070,.018],[.066,-.008],[.057,-.021],[.053,-.021],[.062,-.006]],.0351);
  fastener(k,.063,.022,.0052,.035);
  for(let i=0;i<11;i++){
    const y=-.008-i*.0075,z=-.059-i*.001,diagonal=[.0035,.022,-.013][slot];
    k.p(i%3===0?casing:tar,[[z,y],[z+.051,y+diagonal],[z+.052,y+diagonal+.003],[z,y+.003]],.0535);
  }
  fastener(k,-.022,.009,.0064,.052);
  fastener(k,-.046,-.081,.0066,.052);
  if(slot===1||alt)profile(k,slot===1?coat(alt):brass,-.039,-.101,.044,.011,.057);
  if(slot===2)k.p(brass,[[-.080,-.075],[-.063,-.037],[-.057,-.041],[-.064,-.074]],.055);
}

function rail(k,alt,z,y,far,w){
  k.p(tar,[[z,y],[z+.035,y+.025],[far-.037,y+.031],[far,y+.008],[far-.022,y-.012],[z+.015,y-.013]],w);
  k.p(coat(alt),[[z+.036,y+.023],[far-.037,y+.029],[far-.022,y+.016],[z+.036,y+.008]],w+.0041);
  for(let x=z+.062;x<far-.049;x+=.028)fastener(k,x,y+.019,.0047,w+.0042);
}

function scopeRim(k,stamp,z,side,r){
  const height=.167,steps=[[0,r],[.005,r*.96],[.006,r*.72],[.002,r*.66],[-.007,r*.66]];
  const n=24;
  const p=([length,r],i)=>[r*Math.cos(i*2*Math.PI/n),height+r*Math.sin(i*2*Math.PI/n),z+length*side];
  for(let j=1;j<steps.length;j++){
    const q=[];
    for(let i=0;i<n;i++){
      const face=[p(steps[j-1],i),p(steps[j-1],i+1),p(steps[j],i+1),p(steps[j],i)];
      q.push(side>0?face:face.reverse());
    }
    mesh(stamp,j===2?edge:j===1?brass:deep,q);
  }
  const lens=z-.007*side;
  k.shaft(0x50615a,lens-.001,lens+.0015,r*.64,height);
  k.shaft(0x6d7869,lens-.0005,lens+.0021,r*.13,height+r*.22,-r*.26);
}

function surveyor(k,alt,stamp){
  const y=.093,z=alt?.406:.351,r=alt?.053:.047;
  const base=alt?brass:steel;
  k.p(base,[[-.071,.048],[-.063,.089],[.027,.113],[.104,.093],[.169,.094],[.217,.063],
    [.177,.041],[.085,.024],[.017,.036],[-.053,.032]],.075);
  profile(k,coal,.048,.073,.097,.031,.079);
  rolled(k,alt,.064,.065,.055,.019,.081);
  profile(k,brass,.144,.088,.087,.019,.074);
  k.disc(deep,.172,.101,.030,.086);
  k.disc(brass,.172,.101,.0274,.091);
  k.disc(tar,.172,.101,.0201,.093);
  for(let i=0;i<14;i++){
    const a=.53+i*.39,c=Math.cos(a),s=Math.sin(a),x=.172+.0165*c,y=.101+.0165*s;
    k.p(i%3===0?edge:brass,[[x-.001,y],[x+.004*c-.001,y+.004*s],
      [x+.004*c+.001,y+.004*s+.0018],[x+.001,y+.0018]],.0953);
  }
  k.p(amber,[[.171,.102],[.181,.098],[.174,.107],[.171,.106]],.096);
  k.shaft(steel,.107,z-.038,.0325,y);
  k.shaft(brass,.154,.177,.037,y);
  const foot=z-.183;
  if(alt){
    surveyFrame(k,stamp,z,y);
    for(const side of [-1,1])k.shaft(steel,.182,z-.082,.0081,.112,side*.049);
    profile(k,edge,.206,.073,.048,.017,.090);
    k.p(coat(alt),[[foot-.035,.057],[foot-.021,.112],[z-.093,.161],[z-.088,.146],
      [foot+.011,.097],[foot-.006,.061]],.073);
  }else{
    for(const x of [.073,.206])profile(k,steel,x,.116,.024,.039,.057);
    k.shaft(brass,-.036,.288,.022,.167);
    k.shaft(edge,-.036,-.015,.027,.167);
    k.shaft(steel,.249,.301,.034,.167);
    scopeRim(k,stamp,-.038,-1,.027);
    scopeRim(k,stamp,.301,1,.034);
    for(let i=0;i<7;i++)k.shaft(i%2?brass:coal,.225+i*.010,.231+i*.010,.0295,.167);
    k.shaft(brass,.202,z-.105,.0227,y);
  }
  fastener(k,foot-.002,.075,.0094,.074);
  return [nozzle(k,stamp,0,y,z,r,coat(alt))];
}

function surveyFrame(k,stamp,z,y){
  const frame=[[.105,-.084],[-.107,-.062],[.008,.130]].map(([x,dy])=>[x,dy+y]);
  const front=z-.041,back=z-.132;
  const rim=frame.map(([x,h])=>[x*.69,h*.69+y*.31]);
  const faces=[];
  for(let i=0;i<frame.length;i++){
    const j=(i+1)%frame.length;
    const at=(p,z)=>[p[0],p[1],z];
    faces.push([at(frame[i],front),at(frame[j],front),at(rim[j],front),at(rim[i],front)]);
    faces.push([at(frame[j],front),at(frame[i],front),at(frame[i],back),at(frame[j],back)]);
    faces.push([at(rim[i],front),at(rim[j],front),at(rim[j],back),at(rim[i],back)]);
  }
  mesh(stamp,coat(true),faces);
  for(const [x,y] of frame){
    k.shaft(steel,back-.014,front+.011,.0162,y,x);
    k.shaft(brass,front+.011,front+.016,.0131,y,x);
  }
}

function gravel(k,alt,stamp){
  const z=alt?.497:.454;
  k.p(alt?coat(alt):coal,[[-.095,.079],[-.073,.100],[.039,.108],[.177,.113],[.242,.082],[.248,.032],
    [.183,.017],[.082,.033],[-.059,.031]],.088);
  profile(k,alt?steel:ochre,.100,.075,.123,.029,.091);
  rolled(k,alt,.073,.062,.061,.019,.093);
  k.wire(steel,[[.126,.110],[.142,.142],[.179,.155],[.246,.153],[.276,.132],[.286,.109]],.0067);
  k.p(coat(alt),[[.151,.143],[.177,.160],[.235,.159],[.251,.148],[.180,.149]],.035);
  profile(k,coal,.208,.102,.061,.021,.098);
  for(let i=0;i<4;i++){
    const loc=.166+.026*i;
    profile(k,brass,loc,.104,.010,.012,.100);
    profile(k,i%3===0?amber:ochre,loc+.001,.104,.006,.008,.101);
  }
  k.shaft(tar,.168,z-.062,.044,.073);
  k.shaft(steel,.236,z-.089,.052,.073);
  for(const side of [-1,1]){
    const x=side*(alt?.067:.052);
    k.shaft(deep,.128,z-.103,.0204,.065,x);
    k.shaft(ochre,.211,z-.137,.0232,.065,x);
    k.shaft(edge,z-.145,z-.095,.0124,.065,x);
    k.shaft(steel,z-.106,z-.088,.0162,.065,x);
  }
  k.wire(deep,[[.107,.084],[.129,.130],[.159,.136],[.184,.118],[.212,.068]],.0048);
  for(const loc of [.143,z-.107])fastener(k,loc,.066,.0105,alt?.155:.123);
  if(alt){
    k.p(coat(true),[[.133,.032],[.147,.008],[.196,-.023],[.246,-.020],[.267,.045],
      [.235,.055],[.207,.039]],.122);
    rolled(k,true,.194,.005,.041,.016,.124);
  }else profile(k,steel,.207,.118,.065,.015,.091);
  bucket(k,stamp,z-.056,alt);
  const pts=alt?[[-.036,.051,z-.048],[.036,.051,z-.048]]:[[0,.058,z-.046]];
  return pts.map(([x,y,z])=>nozzle(k,stamp,x,y,z,alt?.021:.032,coat(alt)));
}

function bedrock(k,alt,stamp){
  const z=alt?.514:.461,r=.039,spread=alt?.0675:.0535;
  k.p(alt?0x665340:steel,[[-.108,.056],[-.078,.089],[.030,.093],[.157,.102],[.228,.091],[.277,.048],
    [.234,.016],[.073,.025],[-.074,.031]],.089);
  profile(k,coal,.090,.071,.129,.026,.093);
  rolled(k,alt,.066,.058,.081,.021,.094);
  k.p(steel,[[.086,.082],[.107,.118],[.138,.125],[.207,.121],[.233,.106],[.263,.104],
    [.271,.079],[.235,.072],[.161,.072],[.112,.069]],.106);
  profile(k,coal,.167,.099,.051,.016,.11);
  for(let i=0;i<5;i++){
    const x=.132+i*.0182;
    k.p(brass,[[x-.004,.091],[x+.004,.091],[x+.011,.105],[x+.005,.108]],.1124);
  }
  rail(k,alt,.158,.122,.361,.062);
  profile(k,alt?ochre:steel,.182,.027,.083,.030,alt?.129:.113);
  profile(k,coal,.166,.031,.051,.019,alt?.134:.118);
  for(let i=0;i<5;i++)profile(k,i%3===0?edge:brass,.134+i*.019,.028,.006,.014,alt?.135:.120);
  for(const side of [-1,1])k.shaft(alt?brass:steel,.241,z-.073,.0118,.045,side*(alt?.079:.062));
  if(alt){
    k.p(coat(true),[[-.213,.065],[-.188,.105],[-.089,.109],[-.053,.072],
      [-.064,.037],[-.143,.022],[-.193,.031]],.116);
    for(const p of [-.184,-.148,-.108])fastener(k,p,.067,.0094,.118);
  }
  profile(k,coat(alt),z-.129,.077,.112,alt?.091:.073,spread*3.23);
  profile(k,steel,z-.112,.077,.101,alt?.083:.067,spread*3.35);
  for(const a of [-1,1]){
    profile(k,coal,z-.073,.077+a*.041,.038,.012,spread*3.37);
    fastener(k,z-.093,.077+a*.041,.0077,spread*3.39);
    for(const d of [-.009,.017])profile(k,brass,z-.043+d,.077+a*.043,.0042,.0082,spread*3.392);
  }
  const barrels=[[-spread,.074,z],[0,.077+(alt?.038:0),z+(alt?.032:0)],[spread,.074,z]];
  return barrels.map(([x,y,z])=>nozzle(k,stamp,x,y,z,r,coat(alt)));
}

export function gradeGear(d,i,gun,k,stamp){
  if(gun){
    handle(k,d.alt,i);
    return {bores:[surveyor,gravel,bedrock][i](k,d.alt,stamp),axis:[0,0,1]};
  }
  gradeTools[i](k,d.alt,stamp);
}
