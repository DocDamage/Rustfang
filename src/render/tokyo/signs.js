// Local texture atlas, released with its geometry.
import {BufferGeometry,CanvasTexture,Float32BufferAttribute,Mesh,MeshBasicMaterial,SRGBColorSpace} from 'three';
const ads=['東京','ラーメン','鮨','ゲーム','珈琲','居酒屋','カラオケ','書店','楽器','電器','薬','焼肉','ホテル','市場','喫茶店','本屋'];
const colors=['#da293d','#244ab9','#007684','#fd7026','#522c74','#ea285b','#24544a','#352934'];
export function signs(){
  const positions=[],uv=[],labels=[];
  function board(points,seed,name){
    if(labels.length>=64)return;
    const i=labels.length;
    labels.push([name||ads[seed%16],colors[seed%8]]);
    const u=(i%8)/8,v=1-Math.floor(i/8)/8;
    // Reverse the face winding and horizontal UVs together for approaching traffic.
    for(const face of [[0,1,2,3],[1,0,3,2]])for(const j of [0,1,2,0,2,3]){
      positions.push(...points[face[j]]);
      uv.push(u+((j===1||j===2) ? .124 : .001),v-(j<2?.124:.001));
    }
  }
  function mesh(){
    if(!positions.length)return null;
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=768;
    const ctx=canvas.getContext('2d');ctx.scale(.75,.75);ctx.textAlign='center';ctx.textBaseline='middle';
    labels.forEach(([name,bg],i)=>{
      ctx.save();ctx.translate(i%8*64,Math.floor(i/8)*128);
      ctx.fillStyle=bg;ctx.fillRect(0,0,64,128);ctx.fillStyle='#fff2d4';
      ctx.strokeStyle='#ffdda9';ctx.lineWidth=2;ctx.strokeRect(4,4,56,120);
      const size=Math.min(43,Math.floor(110/name.length));
      ctx.font='900 '+size+'px "Noto Sans CJK JP", sans-serif';
      for(let k=0;k<name.length;k++)ctx.fillText(name[k],32,64+(k-(name.length-1)/2)*size);
      ctx.restore();
    });
    const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=4;
    const g=new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new Float32BufferAttribute(uv,2));
    return new Mesh(g,new MeshBasicMaterial({map}));
  }
  return {board,mesh};
}
