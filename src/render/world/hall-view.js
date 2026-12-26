// Public exhibition interpretation: translucent-looking marble grille, glass book tower and display furniture.
import { drawBlock, framed } from '../arena/boxes.js';
import { TILE } from '../arena/arena-atlas.js';
export function hallMesh(q,s){
  const {walls,furniture}=s.hall;
  for(const wall of walls){
    drawBlock(q,wall,{hex:0xd5c4a5,top:0x80796d,size:3,tile:'panel',band:false});
    const at=framed(wall),n=Math.max(1,Math.round(wall.hz*2/3.2));
    const rows=Math.max(1,Math.round((wall.y1-wall.y0)/3.2));
    for(const side of [-1,1])for(let r=0;r<rows;r++)for(let c=0;c<n;c++){
      const lo=-wall.hz+2*wall.hz*c/n,hi=-wall.hz+2*wall.hz*(c+1)/n;
      const y=wall.y0+(wall.y1-wall.y0)*r/rows,u=wall.y0+(wall.y1-wall.y0)*(r+1)/rows;
      q.quad([at(side*(wall.hx+.025),y+.12,lo+.12),at(side*(wall.hx+.025),y+.12,hi-.12),
        at(side*(wall.hx+.025),u-.12,hi-.12),at(side*(wall.hx+.025),u-.12,lo+.12)],0xe1c99c,{uv:TILE.panel});
    }
  }
  for(const spec of furniture){
    drawBlock(q,spec,{hex:spec.kind==='books'?0x52636a:0x6c5243,top:0xc6ae89,band:false,size:2});
    const at=framed(spec);
    for(const side of [-1,1]){
      const x=side*(spec.hx+.03);
      for(let y=spec.y0+.2;y<spec.y1-.35;y+=.68){
        q.quad([at(x,y,-spec.hz),at(x,y,spec.hz),at(x,y+.09,spec.hz),at(x,y+.09,-spec.hz)],0xb39164);
        for(let z=-spec.hz+.1;z<spec.hz-.2;z+=.22){
          const c=[0x8e553e,0x737650,0xc0a87b,0x4d626a][Math.abs(Math.floor(z*19+y*13))%4];
          q.quad([at(x+side*.02,y+.1,z),at(x+side*.02,y+.1,z+.17),
            at(x+side*.02,y+.59,z+.17),at(x+side*.02,y+.59,z)],c);
        }
      }
    }
  }
}
