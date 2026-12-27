// Two triangles traversing a shared edge in the same direction cannot
// form a sheet with a coherent back face. Propagate winding across manifold
// edges only. Do not pair arbitrary faces on a nonmanifold junction.
export function orientSheets(count,at,weld){
  const size=weld.length,edges=new Map(),links=new Map();
  function link(a,b,flip){
    if(!links.has(a))links.set(a,[]);
    links.get(a).push([b,flip]);
  }
  for(let i=0;i<count;i++){
    const a=weld[at(i)],b=weld[at(i%3===2?i-2:i+1)];
    if(a===b)continue;
    const k=Math.min(a,b)*size+Math.max(a,b);
    const old=edges.get(k);
    if(old===undefined)edges.set(k,i);
    else if(typeof old==="number"&&old>=0)edges.set(k,[old,i]);
    else edges.set(k,-1);
  }
  for(const pair of edges.values()){
    if(!Array.isArray(pair))continue;
    const [a,b]=pair,x=Math.floor(a/3),y=Math.floor(b/3);
    if(x===y)continue;
    const flip=Number(weld[at(a)]===weld[at(b)]);
    link(x,y,flip);link(y,x,flip);
  }
  const parity=new Int8Array(count/3).fill(-1);
  let changed=false;
  for(const seed of links.keys()){
    if(parity[seed]>=0)continue;
    parity[seed]=0;
    const group=[seed];
    let ones=0,conflict=false;
    for(const x of group){
      ones+=parity[x];
      for(const [y,flip] of links.get(x)){
        const expected=parity[x]^flip;
        if(parity[y]<0){parity[y]=expected;group.push(y);}
        else if(parity[y]!==expected)conflict=true;
      }
    }
    for(const x of group){
      parity[x]=conflict?0:parity[x]^Number(ones>group.length/2);
      if(parity[x])changed=true;
    }
  }
  if(!changed)return null;
  return Uint32Array.from({length:count},(_,i)=>
    at(parity[Math.floor(i/3)]===1&&i%3?i+(i%3===1?1:-1):i));
}
