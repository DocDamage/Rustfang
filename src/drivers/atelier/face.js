import {features} from './features.js';
import {form,black,gold,white} from './forms.js';
import {haircut} from './hair.js';

export function driverHead(parent,d){
  const {hat:h,jaw,skin,eye,slant,iris,alt,aspect}=d;
  const size=d.height??(h==='pomp'?.379:h==='curls'?.36:.346);
  const lipstick=h==='curls'||h==='helmet'||h==='tails'||['rail','prism','moth','rescue'].includes(h);
  const lips=lipstick?0x92243e:0x67352e;
  const broad=h==='pomp'||h==='cap';
  const scar=0x903e35;
  form(parent,api=>{
    const {loft,patch,oval,line}=api;
    loft(skin,[[0,.061,.064,.266],[.039,jaw*.58,.149,.217],[.128,jaw,.26,.147],
      [.232,.312+(jaw-.2)*.34,.349,.078],[.342,.376,.415,.034],[.446,.391,.449,.003],
      [.574,.397,.456,0],[.717,.388,.414],[.831,.32,.359],[.925,.19,.232],[.97,0,0]],32);
    for(const q of [-1,1]){
      oval(skin,q*.387,.36,-.014,.077,.113,.061);
      oval(scar,q*.408,.363,.042,.033,.061,.015);
      if(h!=='cap'&&h!=='pomp'){
        oval(gold,q*.413,.277,.052,.032,.032,.023);
        if(h==='curls'||h==='quiff'||alt){
          const chain=Array.from({length:17},(_,i)=>{
            const a=i*Math.PI/8;
            return [q*(.428+.069*Math.sin(a)),.156+.115*Math.cos(a),.055,.014];
          });
          line(gold,chain);
        }
      }
      const z=x=>.456*Math.sqrt(Math.max(.01,1-(x/.4)**2));
      const pt=(x,y,pad=.007)=>[x*q,.438+y+(x-.177)*slant*3,z(x)+pad];
      const lid=(color,points,pad)=>line(color,points.map(([x,y,r])=>[...pt(x,y,pad),r]),.63);
      if(h==='helmet'&&q===(alt?1:-1)){
        oval(black,q*.182,.442,.394,.148,.108,.057);
        line(black,[[q*.357,.697,.247,.029],[q*.239,.513,.435,.027],[q*.072,.357,.46,.024],
          [-q*.27,.262,.321,.014]],.54);
        line(gold,[[q*.144,.488,.451,.004],[q*.212,.404,.452,.013]],.39);
        continue;
      }
      const arc=[[.055,-.015],[.096,eye*.57],[.17,eye*.83],[.253,eye*.6],[.31,eye*.18],
        [.25,-eye*.51],[.165,-eye*.72],[.098,-eye*.51]];
      for(let i=0;i<arc.length;i++)patch(white,[pt(.178,0),pt(...arc[i]),pt(...arc[(i+1)%arc.length])]);
      const x=.167*q,y=.44;
      oval(black,x,y,.422,eye*.595,eye*.776,.026,16);
      oval(iris,x,y-.008,.435,eye*.477,eye*.57,.018);
      oval(black,x,y+.008,.45,eye*.258,eye*.483,.012);
      oval(0xffffff,x-.016,y+eye*.33,.465,.013,.014,.007);
      oval(white,x+.018,y-eye*.36,.455,.006,.006,.004);
      lid(black,[[.042,-.024,.002],[.095,eye*.57,.013],[.167,eye*.82,.017],
        [.248,eye*.68,.022],[.308,eye*.27,.014],[.348,eye*.68,0]],.026);
      lid(black,[[.164,-eye*.75,0],[.25,-eye*.52,.008],[.31,eye*.17,.004]],.024);
      const rise=h==='cap'?.04:h==='helmet'?-.024:0;
      lid(black,[[.04,.072+rise,.004],[.092,.104+rise,broad?.039:.019],
        [.238,.147,broad?.032:.016],[.336,.116,0]],.024);
      if(h==='tails'||h==='curls'||h==='truss'){
        for(let i=0;i<3;i++)lid(black,[[.25+i*.018,.062-i*.009,.009],[.29+i*.019,.111-i*.018,0]],.029);
      }else{
        lid(lips,[[.113,-.061,0],[.209,-.09,.006],[.27,-.082,0]],.006);
        lid(lips,[[.279,-.048,0],[.329,-.086,.006]],.009);
      }
    }
    const tip=broad?.571:h==='quiff'?.556:.511;
    loft(skin,[[.25,.018,.018,.438],[.278,broad?.089:.055,.061,.444],
      [.309,broad?.07:.043,tip-.434,.434],[.423,.035,.047,.424],[.52,.011,.01,.427]],12);
    for(const q of [-1,1])line(lips,[[q*.012,.273,.503,0],[q*.044,.282,.49,.009],[q*.064,.288,.471,0]]);
    if(h==='pomp'||h==='tails'||h==='curls'||h==='till'||h==='fin'){
      const w=broad?.204:.145;
      patch(black,[[-w,.208,.38],[-.052,.181,.425],[.058,.184,.427],[w,.231,.38],
        [.081,.131,.407],[-.062,.126,.406]]);
      patch(white,[[-w*.87,.202,.39],[-.055,.178,.431],[.059,.181,.434],[w*.88,.219,.394],
        [.065,.153,.423],[-.062,.15,.424]]);
      if(broad)patch(gold,[[.04,.184,.437],[.073,.19,.436],[.07,.153,.434],[.043,.151,.433]]);
    }else{
      line(lips,[[-.137,.172,.392,.004],[-.041,.189,.426,.014],[.029,.188,.427,.013],
        [.141,h==='quiff'?.211:.176,.39,0]],.45);
    }
    line(lipstick?0xc34557:lips,[[-.092,.141,.4,0],[.009,.129,.419,lipstick?.018:.007],[.088,.145,.402,0]]);
    if(h==='pomp'||h==='helmet'||alt){
      const q=alt?-1:1;
      line(scar,[[q*.286,.627,.34,0],[q*.248,.546,.4,.014],[q*.251,.48,.39,.008],
        [q*.22,.361,.401,.011],[q*.168,.238,.398,0]],.67);
    }
    if(h==='truss'||h==='tails')for(let i=0;i<13;i++){
      const x=(i-6)*.039;
      oval(lips,x,.326+.023*Math.sin(i*7),.45-.63*x*x,.008,.006,.006,6);
    }
    if(h==='curls')oval(black,.209,.271,.377,.014,.014,.008);
    if(d.height)features(api,d);else haircut(api,d);
  },[size*aspect,size,size]);
}
