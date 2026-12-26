// Shared campus millwork. Plan dimensions are wall centrelines. A floor also closes its own roof.
export const porcelain=0xf5f0dd,graphite=0x343740,alloy=0xadb6ba,oak=0xc28756,navy=0x073e83;
export const warm=0xfff7d8,blue=0x315c74,gold=0xf6b61b;

export function finishes(r){
  const {box,H,quad,illuminate}=r;
  function floor(a,b,c,d,col,ceiling=porcelain){
    box((a+c)/2,(b+d)/2,c-a,d-b,-.19,0,col);
    box((a+c)/2,(b+d)/2,c-a,d-b,H,H+.06,ceiling);
  }
  function wall(a,b,c,d,col=porcelain,base=graphite){
    const u=(a+c)/2,v=(b+d)/2,w=Math.abs(a-c)+.117,h=Math.abs(b-d)+.117;
    box(u,v,w,h,0,H,col,true);
    box(u,v,w+.031,h+.031,.001,.137,base);
    box(u,v,w+.02,h+.02,H-.07,H,base);
  }
  function portal(){
    for(const i of [-1,1]){
      const u=(r.throat+.051)*i;
      box(u,0,.102,.405,0,r.clear+.126,graphite);
      box(u,.209,.035,.021,0,r.clear+.088,alloy);
    }
    box(0,0,r.throat*2+.196,.417,r.clear,r.clear+.108,graphite);
    box(0,0,r.throat*2,.43,-.23,.013,alloy);
  }
  function strip(u,v,w,d,h=H-.059){
    box(u,v,w+.07,d+.07,h,h+.044,alloy);
    box(u,v,w,d,h-.014,h,warm);
    illuminate?.(u,v);
  }
  function slab(u,v,w,d,h,col){
    quad([[u-w/2,h,v-d/2],[u+w/2,h,v-d/2],[u+w/2,h,v+d/2],[u-w/2,h,v+d/2]],col);
  }
  function plank(u,v,w,d,col,start,end){
    box(u,v,w,d,start,end,col,true);
    box(u,v,w+.055,d+.055,end,end+.039,porcelain);
  }
  function lamp(x,z,rad=.18,h=2.38){
    r.post(x,z,.013,.013,h,H,graphite,6);
    r.post(x,z,rad,rad*.51,h-.165,h,alloy,12);
    r.post(x,z,rad*.91,rad*.91,h-.184,h-.162,warm,12);
    illuminate?.(x,z);
  }
  return {floor,wall,portal,strip,slab,plank,lamp};
}
