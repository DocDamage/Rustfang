// Compound curves on the cutting edges, with separate grind lines on each face.
function arc(a,b,c,n=12){
  return Array.from({length:n+1},(_,i)=>{
    const t=i/n,s=1-t;
    return a.map((v,j)=>s*s*v+2*s*t*b[j]+t*t*c[j]);
  });
}
export function edge(name,k,n){
  const {p,disc,sphere,wire,loop,shaft,ink,a,b,metal,ivory}=k;
  const z=[.51,.715,.643][n],wood=0x593825,scale=0x343637;
  const blade=/Sword|Saber|Foil|Knife|Pike|Lance|Pen|Blade|Cutter|Rule|Baton/.test(name);
  function pin(u,v,w,r=.01){
    disc(ink,u,v,r*1.25,w);disc(metal,u,v,r,w+.002);disc(0x171616,u,v,r*.47,w+.003);
  }
  if(blade){
    const knife=/Knife|Cutter|Pen/.test(name),saber=/Saber|Foil/.test(name);
    const end=knife?.632:1.035,h=saber?.142:knife?.045:.059;
    const back=arc([.133,.038],[end*.79,.022],[end,h]);
    const edge=arc([end,h],[end*.95,-.062],[end*.66,-.051]);
    p(metal,[...back,...edge.slice(1),[.21,-.047],[.189,-.031],[.129,-.03]],.012);
    p(ivory,[[.218,-.047],...edge.slice().reverse(),...arc([end,h],[end*.92,-.038],[end*.65,-.028]).slice(1),
      [.21,-.029]],.013);
    p(scale,[[.198,.011],[end*.68,.008],[end*.85,h*.43],[end*.69,.02],[.206,.024]],.014);
    p(ink,[[.128,-.074],[.153,-.089],[.176,-.061],[.161,.065],[.137,.079],[.121,.055]],.039);
    shaft(b,.124,.144,.042);
    if(saber)wire(b,arc([-.12,-.004],[.056,-.193],[.148,-.065]),.008);
    if(knife)for(let j=0;j<7;j++){
      const u=.215+j*.017;p(ink,[[u,.038],[u+.005,.021],[u+.009,.038]],.014);
    }
    pin(.155,.009,.042,.006);
    return;
  }
  const mitt=/Mitt|Fist|Knuckles|Punch/.test(name);
  const chain=/Flail|Chain/.test(name);
  const end=mitt?.25:chain?.217:z;
  shaft(metal,.09,end,.019);
  shaft(k.style==='gothic'?wood:scale,.142,end-.048,.022);
  for(const u of [.145,end-.071,end-.055])shaft(metal,u,u+.013,.024);
  if(name==='Pipe'){
    wire(metal,arc([z-.025,0],[z+.064,0],[z+.064,.071]),.026);
    wire(metal,[[z+.064,.062],[z+.064,.16]],.026);
    for(let j=0;j<5;j++)wire(ink,[[z+.064,.121+j*.007],[z+.064,.124+j*.007]],.028);
    wire(0x080809,[[z+.064,.16],[z+.064,.164]],.018);
  }else if(name==='Street Sign'){
    const oct=r=>Array.from({length:8},(_,j)=>[z+r*Math.cos(j*.7854+.393),r*Math.sin(j*.7854+.393)]);
    p(ivory,oct(.237),.012);p(0x802e26,oct(.216),.014);
    p(ivory,[[.56,.026],[.73,.026],[.73,.087],[.86,0],[.73,-.087],[.73,-.026],[.56,-.026]],.015);
    for(const u of [-.169,.169])pin(z,u,.021,.008);
  }else if(name==='Crowbar'){
    wire(a,[[.178,0],...arc([.662,0],[.805,0],[.754,.127]),[.716,.166]],.022);
    p(ivory,[[.738,.169],[.586,.136],[.69,.127],[.731,.12]],.05);
  }else if(/Hook|Pick|Scythe|Talon|Wrench|Halligan|Coupler/.test(name)){
    const long=/Scythe/.test(name),h=long?.504:.248,tip=[long?z-.425:z-.193,h];
    const sweep=arc([z+.057,-.036],[z+.12,h+.025],tip,18);
    const grind=arc(tip,[z+.027,h*.82],[z-.046,.018],18);
    p(metal,[[z-.072,-.043],...sweep,...grind.slice(1)],long?.024:.043);
    p(ivory,[...grind,...arc([z-.018,.018],[z+.074,h*.88],tip,18).slice(0,-1)],long?.026:.045);
    if(!long)p(metal,[[z-.116,h-.003],[z-.21,h+.006],[z-.253,h-.069],[z-.153,h-.025]],.041);
    shaft(ink,z-.103,z+.025,.033);shaft(metal,z-.086,z-.071,.035);pin(z-.019,0,.069);
  }else if(mitt){
    // The leather is stretched over a four-finger cage and reinforced along the wrist.
    shaft(scale,.113,.248,.064);shaft(wood,.157,.229,.069);
    for(let i=0;i<4;i++){
      const v=i*.043-.065,u=.345-.016*Math.abs(i-1.5);
      sphere(0x582f25,u,v,.106);
      disc(metal,u+.034,v,.022,.146);
      pin(u+.032,v,.149,.008);
    }
    p(0x682e23,[[.181,-.052],[.254,-.098],[.349,-.077],[.366,.062],[.254,.104],[.203,.067]],.125);
    for(let j=0;j<10;j++)disc(0xa4845f,.217+j*.013,.061,.002,.128);
    for(const q of [-1,1]){
      shaft(ink,.087,.231,.018,.009,.062*q);shaft(ivory,.216,.312,.012,.009,.062*q);
      shaft(metal,.202,.221,.023,.009,.062*q);
    }
    pin(.283,.012,.157,.02);
  }else if(/Flail|Chain|Wheel|Saw|Roller|Tire|Spur|Turbine|Spin/.test(name)){
    if(chain)for(let j=0;j<7;j++)loop(metal,.216+j*.049,0,.033,.007);
    const teeth=Array.from({length:56},(_,i)=>{
      const t=i*Math.PI/28,r=i%2?.161:.183;return [z+r*Math.cos(t),r*Math.sin(t)];
    });
    p(metal,teeth,.016);disc(scale,z,0,.141,.019);disc(metal,z,0,.11,.021);
    for(let j=0;j<8;j++)disc(ink,z+.081*Math.cos(j*.785),.081*Math.sin(j*.785),.016,.023);
    pin(z,0,.058,.026);
  }else if(/Axe|Cleaver|Spade|Scraper|Slab|Flat Top|Edge|Belt|Fan|Press/.test(name)){
    const axe=/Axe|Fan/.test(name),v=axe?.196:.133;
    const curve=arc([z+.103,v],[z-.031,v+.049],[z-.189,v-.015]);
    p(metal,[[z-.062,-.086],[z+.047,-.086],...curve,[z-.085,.081],[z-.041,.036]],.037);
    p(ivory,[...curve,[z-.143,v-.053],...arc([z-.128,v-.05],[z-.026,v-.007],[z+.092,v-.052])],.039);
    p(scale,[[z-.083,.039],[z-.082,-.084],[z+.053,-.088],[z+.073,.061],[z-.052,.068]],.052);
    for(const y of [-.042,.03])pin(z-.013,y,.056);
  }else if(/Key|Rake|Anchor|Claw/.test(name)){
    for(const q of [-1,1]){
      wire(metal,arc([z+.013,0],[z+.02,.13*q],[z-.113,.207*q]),.018);
      p(metal,[[z-.188,.241*q],[z-.057,.214*q],[z-.13,.137*q]],.032);
    }
    loop(metal,z+.034,0,.045,.011);shaft(scale,z-.095,z+.018,.031);pin(z-.043,0,.067);
  }else if(/Bell|Mic|Wand|Cane|Staff|Rod/.test(name)){
    shaft(ink,z-.108,z+.071,.037);sphere(metal,z+.064,0,.133);
    for(let j=0;j<5;j++)shaft(scale,z+.021+j*.017,z+.025+j*.017,.067);
    shaft(b,z-.051,z-.038,.041);
  }else{
    p(scale,[[z-.097,.143],[z-.058,0],[z-.094,-.143],[z+.092,-.143],[z+.061,.013],[z+.091,.143]],.105);
    for(const q of [-1,1]){
      wire(metal,[[z,.084*q],[z,.153*q]],.08);
      wire(ink,[[z,.123*q],[z,.132*q]],.082);
    }
    shaft(wood,z-.142,z+.084,.033);pin(z,0,.113,.017);
  }
}
