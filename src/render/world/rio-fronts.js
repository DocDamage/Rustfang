// Small enamel signs share the wall batch and its destruction owner.
const glyph={
 A:[2,5,7,5,5],B:[6,5,6,5,6],C:[7,4,4,4,7],D:[6,5,5,5,6],E:[7,4,6,4,7],F:[7,4,6,4,4],
 G:[7,4,5,5,7],H:[5,5,7,5,5],I:[7,2,2,2,7],J:[1,1,1,5,7],L:[4,4,4,4,7],M:[5,7,7,5,5],
 N:[5,7,7,7,5],O:[7,5,5,5,7],P:[7,5,7,4,4],R:[6,5,6,5,5],S:[7,4,7,1,7],T:[7,2,2,2,2],
 U:[5,5,5,5,7],V:[5,5,5,5,2],Z:[7,1,2,4,7]
};
const names=['BAR','CAFE','PIZZA','FRUTA','LOJA','MERCADO','BOTECO','SUCO','PADARIA'];
const cream=0xffefc5,iron=0x263b43;
export function enamel(panel,u,y,w,sign,key){
  const text=names[key%names.length],step=Math.min(.092,(w-.12)/(4*text.length)),start=u-sign*(text.length*4-1)*step*.5;
  for(let j=0;j<text.length;j++)for(let i=0;i<5;i++)for(let k=0;k<3;k++){
    if(!(glyph[text[j]][i]&(4>>k)))continue;
    const x=start+sign*(4*j+k)*step;
    panel(x,x+step,y+(.99-i)*step,y+(2-i)*step,.136,cream);
  }
}
export function details(q,panel,pt,m,y,w,key){
  if(key%3===0){
    // Wall mounted compressor, louvres and conduit.
    const l=m-.39,r=m+.39;
    panel(l,r,y,y+.43,.36,0xcfcfc4);
    for(let j=0;j<4;j++)panel(l+.06,r-.22,y+.055+j*.09,y+.09+j*.09,.38,iron);
    q.quad([pt(l,y+.43),pt(r,y+.43),pt(r,y+.43,.36),pt(l,y+.43,.36)],cream);
    for(const u of [l,r])q.quad([pt(u,y),pt(u,y+.43),pt(u,y+.43,.36),pt(u,y,.36)],0xa5adb0);
    panel(r,r+.05,y-.45,y+.21,.115,cream);
  }else if(key%3===1){
    const l=m-w*.28,r=m+w*.28;
    panel(l,r,y,y+.18,.31,0xb44e30);
    for(let k=0;k<6;k++){
      const x=l+(r-l)*(k+.5)/6;
      q.quad([pt(x-.05,y+.12,.27),pt(x+.05,y+.12,.27),pt(x+.15,y+.32+k%2*.16,.35),pt(x-.12,
        y+.42,.36)],k%2?0x367349:0x87a53b);
    }
  }
}
