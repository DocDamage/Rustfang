export const ink='#0d1a2b',paper='#fff9e6',gold='#ffda50',sky='#38ccfa',fire='#ff6946';
export function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
export function label(c,text,x,y,size,color=paper,align='center',max=1200){
 c.font='900 '+size+'px Arial,sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
 c.fillText(text,x,y,max);
}
function scoreboard(c,m,button,move){
 const k=m.kind,home=m.score[0],away=m.score[1],n=m.teams[0].length;
 box(c,18,16,487,62,ink);box(c,18,16,6,62,sky);box(c,499,16,6,62,fire);
 label(c,'HOME',39,47,19,sky,'left');label(c,home,132,47,34);
 label(c,'AWAY',480,47,19,fire,'right');label(c,away,388,47,34);
 box(c,163,26,196,42,'#24354c');
 label(c,m.final?'FINAL':m.period(),261,48,17,paper,'center',181);
 box(c,18,78,487,27,'#152437ed');
 label(c,k.toUpperCase()+'    /    '+n+' v '+n,35,92,14,paper,'left');
 label(c,m.final?m.note.toUpperCase():m.side?'AWAY BALL':'HOME BALL',488,92,14,m.side?fire:sky,'right');
 box(c,878,16,384,58,ink);box(c,878,16,384,3,gold);
 label(c,'R U S T F A N G     /     P A R K   S E R I E S',1070,34,12,gold);
 label(c,m.site.title.toUpperCase(),1070,55,20,paper,'center',361);
 if(m.flash>0||m.final){
  const t=m.note.toUpperCase();
  if(t){
   const y=m.final?304:77,w=m.final?420:384,center=m.final?640:1070;
   box(c,center-w/2,y,w,m.final?102:38,ink);
   box(c,center-w/2,y,w,3,gold);label(c,t,center,y+(m.final?35:21),m.final?30:18,gold,'center',w-16);
   if(m.final)label(c,home+'   —   '+away,640,y+75,32);
  }
 }
 box(c,18,660,1244,44,'#0a1427f5');box(c,18,660,5,44,gold);
 label(c,m.watching?'GRANDSTAND   '+(m.seat+1):(m.user.driver?.name||'YOU')+'    /    '+move,39,683,16,gold,'left',213);
 const help=m.final?button('taunt')+'   Play again':m.watching?
   button('horn')+'   Change view     •     Computer vs computer':m.help().replace('@',
   button('transform')).replace('#',button('shield')).replace('$',button('super'));
 label(c,help,653,682,19,paper,'center',791);
 label(c,button('jump')+'   Exit',1238,682,17,paper,'right');
}
export function teamScore(canvas,button,move){
 canvas.width=1280;canvas.height=720;
 const c=canvas.getContext('2d');
 let last='';
 return m=>{
  if(!m){last='';return;}
  const key=[m.site.title,m.side,m.period(),m.score[0],m.score[1],m.flash>0?m.note:'',m.final,m.loading,
   m.user.driver?.name,m.watching,m.seat,m.help(),move(),button('transform'),button('jump')].join('|');
  if(key===last)return;
  last=key;
  c.clearRect(0,0,1280,720);
  scoreboard(c,m,button,move());
  if(m.loading){
   box(c,426,310,428,52,ink);label(c,'Loading drivers…',640,336,22,gold);
  }
 };
}
