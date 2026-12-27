// Quarter-metre tyre tracks on the oval. Other dirt surfaces use local contact only.
export const WIDTH=768, SCALE=4, CELLS=WIDTH*SCALE;
export const isDirt=place=>!!place.show&&!place.show.rome;
export function terrainContact(world,f,dt){
  const a=world.air,b=f.body,land=world.colliders.land;
  const oval=isDirt(world.place);
  const dirt=oval||land?.surfaceAt?.(b.x,b.z)==='dirt'||land?.coverAt?.(b.x,b.z)===1;
  if(!dirt)return;
  const speed=Math.hypot(b.vx,b.vz);
  const load=Math.min(1.5,Math.max(.65,b.radius*.7));
  const wet=Math.min(1,a.soil+.09*a.water);
  b.mud=wet;
  const sin=Math.sin(f.yaw),cos=Math.cos(f.yaw);
  const slip=Math.abs(b.vx*cos-b.vz*sin);
  let groove=0;
  if(oval){
    const track=world.ruts??=new Uint8Array(CELLS*CELLS);
    const steps=Math.max(1,Math.ceil(speed*dt*SCALE*1.25));
    for(const side of [-1,1]){
      for(let n=0;n<steps;n++){
        const back=dt*n/steps;
        const x=Math.floor((b.x-b.vx*back+side*cos*.91+WIDTH/2)*SCALE);
        const z=Math.floor((b.z-b.vz*back-side*sin*.91+WIDTH/2)*SCALE);
        if(x<1||z<1||x>=CELLS-1||z>=CELLS-1)continue;
        const k=x+CELLS*z;
        if(!n)groove+=track[k]/510;
        if(speed<.25)continue;
        const churn=Math.min(1,(speed+slip*2)*dt*SCALE/steps);
        const cut=Math.ceil((38+wet*196)*load*churn);
        track[k]=Math.min(255,track[k]+cut);
        const cross=Math.abs(sin)>.707?CELLS:1;
        for(const i of [k-cross,k+cross])track[i]=Math.min(255,track[i]+cut*.37);
      }
    }
  }
  b.sink=Math.min(.16,load*(.014+.083*wet)+groove*.05);
  b.soilGrip=Math.max(.27,.87-.48*wet-.1*groove);
  b.rolling=(.45+wet*2.4+groove*.8)*load;
}
