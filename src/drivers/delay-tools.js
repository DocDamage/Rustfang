// The signal lantern, rail-shaped pike and coupling handles attach to existing tool sockets.
import {aged,bevel,brass,cable,coal,edge,foldedBox,green,iron,lathe,livery,
  red,splitPin,stampScrew,steel} from './delay-metal.js';

export function wand(k,stamp,alt){
  const {p,shaft,wire}=k,c=livery(alt);
  const z=alt?.464:.443;
  shaft(iron,.163,z-.070,.0225);
  shaft(c.body,.184,z-.079,.0232);
  for(const h of [.192,.243,.324,z-.074]){
    shaft(aged,h-.008,h+.006,.026);
    shaft(brass,h-.004,h+.004,.0275);
  }
  p(aged,foldedBox(.282,-.008,.026,.0115),.049);
  p(coal,foldedBox(.282,-.008,.024,.010),.051);
  const base=alt?[[z-.076,-.040],[z-.052,-.068],[z+.044,-.068],[z+.083,-.032],
    [z+.083,.034],[z+.043,.066],[z-.050,.064],[z-.075,.043]]:
    [[z-.074,-.038],[z-.049,-.057],[z+.050,-.057],[z+.074,-.034],
      [z+.073,.034],[z+.046,.067],[z-.048,.056],[z-.073,.041]];
  bevel(stamp,base,alt?.087:.074,[iron,c.body,brass]);
  const r=alt?.044:.039,top=alt?.049:.0370;
  for(const i of [-1,1]){
    const x=i*top,shade=i>0?0x52795a:0x9d4036;
    lathe(stamp,[[Math.abs(x)-.015,r*.89],[Math.abs(x)-.005,r,coal],[Math.abs(x)+.004,r*1.06,brass],
      [Math.abs(x)+.007,r*.92,iron],[Math.abs(x)+.007,r*.79,shade],[Math.abs(x)+.013,r*.46,shade],
      [Math.abs(x)+.014,0,shade]],(u,v,h)=>[i*h,v,z+u],54);
    for(let j=-3;j<=3;j++){
      const s=j/3,h=r*.56*Math.sqrt(1-s*s*.75),u=z+s*r*.59;
      cable(stamp,[[x*1.21,-h,u],[x*1.25,0,u],[x*1.21,h,u]],.00145,i>0?green:red);
    }
    const bars=alt?[-.58,.0,.58]:[-.51,.50];
    for(const t of bars){
      const y=t*r;
      cable(stamp,[[x*.92,y,z-.045],[x*1.27,y,z-.031],[x*1.31,y,z+.023],[x*.95,y,z+.045]],
        .0025,aged);
    }
  }
  const hook=alt?[[z-.019,.062],[z-.013,.086],[z+.001,.101],[z+.031,.103],[z+.057,.075],[z+.056,.041]]:
    [[z-.034,.050],[z-.022,.075],[z-.010,.087],[z+.024,.086],[z+.049,.059],[z+.048,.035]];
  wire(iron,hook,alt?.0059:.0048);
  wire(brass,hook.slice(1,-1),.0032);
  for(const [u,y] of [[z-.055,.027],[z+.057,-.027],[z-.045,-.044]])stampScrew(k,u,y,alt?.038:.040,.0042);
  if(alt){
    const canopy=[[z-.114,.038],[z-.076,.086],[z-.015,.106],[z+.052,.094],
      [z+.103,.057],[z+.093,.039],[z+.039,.071],[z-.023,.074],[z-.080,.043]];
    bevel(stamp,canopy,.163,[aged,iron,brass]);
    for(const sign of [-1,1]){
      const x=sign*.064;
      for(let j=0;j<3;j++){
        cable(stamp,[[x,.079-j*.009,z-.035],[x*1.20,.068-j*.010,z+.023],
          [x*1.23,.054-j*.009,z+.065]],.00275,brass);
      }
      splitPin(stamp,[x*.74,.040,z-.054],[x*1.19,.052,z-.053],.0073,aged);
    }
  }else{
    const tab=[[z-.024,-.051],[z-.016,-.079],[z+.009,-.085],[z+.012,-.065]];
    wire(brass,tab,.0041);
    p(c.panel,[[z-.012,-.080],[z+.002,-.148],[z+.021,-.134],[z+.012,-.073]],.018);
    for(const sign of [-1,1]){
      const x=sign*.031;
      cable(stamp,[[x,.043,z-.065],[x*1.46,.061,z-.027],[x*1.48,.057,z+.033],
        [x*.97,.037,z+.064]],.0048,brass);
      splitPin(stamp,[x*1.19,.043,z-.050],[x*1.46,.043,z-.050],.0048,iron);
    }
  }
}

export function pike(k,stamp,alt){
  const {p,shaft,wire}=k,c=livery(alt);
  shaft(iron,.159,alt?.506:.466,alt?.0214:.0254);
  shaft(c.body,.174,alt?.424:.398,alt?.0232:.0264);
  for(const z of [.200,.285,.367,.432]){
    shaft(aged,z-.010,z+.009,.0281);
    shaft(brass,z-.005,z+.003,.0295);
  }
  const blade=alt?[[.375,-.021],[.449,-.057],[.560,-.018],[.621,.009],[.588,-.009],
    [.739,.096],[.708,.045],[.565,-.048],[.501,-.091],[.458,-.110],[.487,-.052],[.376,-.034]]:
    [[.366,-.023],[.437,-.065],[.508,-.052],[.607,-.009],[.665,.018],
      [.698,.088],[.614,.040],[.524,.041],[.456,.011],[.371,.007]];
  bevel(stamp,blade,alt?.041:.034,[iron,steel,edge]);
  const layer=alt?[[.431,-.023],[.518,-.040],[.602,-.004],[.706,.071],[.657,.021],
    [.575,-.037],[.519,-.066],[.462,-.064],[.445,-.035]]:
    [[.422,-.032],[.483,-.043],[.552,-.027],[.656,.035],[.605,.018],[.541,-.014],[.469,-.022]];
  p(alt?c.panel:0x626263,layer,alt?.043:.036);
  for(const z of [.431,.474,.518])stampScrew(k,z,-.030,alt?.045:.038,.006);
  wire(aged,[[.391,.000],[.422,.009],[.479,.009],[.524,.025]],.0035);
  const mark=alt?.309:.343;
  p(aged,foldedBox(mark,-.002,.024,.011),.0559);
  p(coal,foldedBox(mark,-.002,.022,.009),.0581);
  if(alt){
    const fork=[[.346,-.007],[.397,-.024],[.480,-.021],[.511,.013],[.486,.046],
      [.452,.051],[.416,.017],[.361,.022]];
    bevel(stamp,fork,.066,[iron,aged,brass]);
    stampScrew(k,.472,.020,.0345,.0089);
    for(const i of [-1,1]){
      const x=i*.018;
      cable(stamp,[[x*.84,-.010,.393],[x*1.18,-.019,.422],[x*1.23,-.046,.457]],.0030,brass);
    }
  }else{
    p(aged,foldedBox(.372,-.005,.046,.012),.049);
    for(let i=0;i<4;i++)p(brass,foldedBox(.342+i*.019,-.005,.0023,.011),.051);
    shaft(iron,-.195,-.141,.0194);
    shaft(aged,-.201,-.190,.021);
    for(const sign of [-1,1]){
      const x=sign*.024;
      cable(stamp,[[x,.001,.307],[x*1.34,.002,.343],[x*1.28,.012,.404]],.0037,brass);
    }
  }
}

function coupling(k,stamp,z,sign,w,alt){
  const {p,shaft}=k,c=livery(alt);
  const s=sign;
  const body=alt?[[z-s*.063,-.025],[z+s*.013,-.081],[z+s*.060,-.072],[z+s*.096,-.041],
    [z+s*.085,-.018],[z+s*.043,-.030],[z+s*.034,.027],[z+s*.072,.039],[z+s*.093,.030],
    [z+s*.100,.058],[z+s*.057,.075],[z+s*.007,.067],[z-s*.061,.029]]:
    [[z-s*.058,-.033],[z+s*.024,-.083],[z+s*.081,-.063],[z+s*.100,-.023],[z+s*.068,-.034],
      [z+s*.049,-.015],[z+s*.049,.024],[z+s*.090,.027],[z+s*.097,.058],[z+s*.051,.082],
      [z-s*.032,.064],[z-s*.060,.035]];
  bevel(stamp,body,w,[iron,c.body,steel]);
  p(aged,foldedBox(z+s*.011,-.014,.028,.035),w+.002);
  p(c.panel,foldedBox(z+s*.011,-.014,.023,.031),w+.004);
  stampScrew(k,z+s*.001,.050,w+.005,.0081);
  stampScrew(k,z+s*.011,-.054,w+.005,.0074);
  shaft(brass,z-.026,z+.018,.0297,-.008);
  for(const i of [-1,1]){
    const x=i*w*.49;
    const channel=[[x,-.040,z-s*.027],[x*1.10,-.061,z+s*.029],[x,-.054,z+s*.058]];
    cable(stamp,channel,.0049,coal);
    splitPin(stamp,[x*.88,-.037,z-s*.026],[x*1.12,-.038,z-s*.026],.0075,brass);
  }
}

export function coupler(k,stamp,alt){
  const {p,shaft}=k;
  shaft(iron,.170,alt?.410:.489,alt?.0261:.0231);
  shaft(livery(alt).body,.182,alt?.395:.456,alt?.0278:.0241);
  for(const z of [.195,.271,.356,.430]){
    shaft(aged,z-.010,z+.010,.0288);
    shaft(brass,z-.005,z+.002,.0307);
  }
  if(alt){
    coupling(k,stamp,.434,1,.097,true);
    coupling(k,stamp,-.176,-1,.081,true);
    for(const sign of [-1,1]){
      const x=sign*.032;
      cable(stamp,[[x*.84,.016,.284],[x*1.30,.018,.351],[x*1.38,.021,.420],[x,.042,.443]],.0053,iron);
      splitPin(stamp,[x,.018,.337],[x*1.39,.018,.339],.0074,brass);
    }
  }else{
    coupling(k,stamp,.493,1,.111,false);
    shaft(iron,-.214,-.138,.0337,.005);
    shaft(aged,-.212,-.200,.0374,.005);
    p(aged,[[.397,.008],[.447,.018],[.481,.055],[.452,.067],[.421,.033],[.398,.027]],.067);
    stampScrew(k,.439,.030,.069,.0063);
  }
  p(brass,foldedBox(.353,-.017,.027,.012),.050);
  p(coal,foldedBox(.353,-.017,.023,.009),.051);
}
