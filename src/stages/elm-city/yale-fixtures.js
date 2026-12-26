// Footprints also drive the placement and rotation of each mesh. Face the door at angle zero.
const quarter=Math.PI/2;
export function hospitalFixtures(r){
  const boxes=[];
  const put=(style,u,v,w,d,h,a=0)=>boxes.push([u,v,w,d,0,h,a,style]);
  const run=(style,side,v,width,depth,h)=>put(style,side*(r.R-depth*.5-.1),v,width,depth,h,-side*quarter);
  function chairs(s,v,n){for(let j=0;j<n;j++)run('chair',s,v+j*.94,.84,.83,.92);}
  function tree(u,v){put('tree',u,v,.71,.71,.72);}
  switch(r.id){
    case 'yale-atrium':
      run('information',1,8.81,6.4,3.08,1.16);
      run('gifts',-1,7.42,7.5,1.67,2.68);
      run('cafe',-1,20.32,10.4,3.82,1.5);
      run('cafeteria',1,24.43,8.12,3,1.26);
      chairs(1,13.45,5);
      for(const s of [-1,1]){
        for(const v of [5.4,14.4,26.4])put('silver',s*4.88,v,.85,.85,r.H);
        tree(s*7.85,28);
      }
      for(const v of [17.3,20.4,23.5])put('table',-4.42,v,1.68,1.65,.84);
      break;
    case 'yale-childrens':
      run('admitting',-1,10.57,6.61,2.65,1.17);
      run('train',1,10.94,6.24,1.13,2.82);
      chairs(1,4,3);chairs(1,15.65,6);chairs(-1,16.21,4);
      tree(-5.8,4.64);tree(-5.8,21.55);
      break;
    case 'yale-smilow':
      run('smilow',1,9.68,8.1,3.12,1.15);
      run('boutique',-1,18.14,7.86,1.53,2.68);
      run('resources',1,19.24,6.6,2.16,1.12);
      put('sculpture',-4.64,8.46,1.95,1.95,3.1,.34);
      chairs(-1,5,7);chairs(1,14.56,2);
      for(const u of [-6.8,6.8])tree(u,23.9);
      for(const v of [5.6,14.44,22.4])put('maple',4.88,v,.76,.76,r.H);
      break;
    case 'yale-crossing':
      put('fountain',0,16,5.62,5.62,.84);
      for(const u of [-10,10]){
        for(const v of [4,18])put('fig',u,v,1.78,1.78,.64);
        for(const v of [8.3,11.9])put('table',u,v,2.41,2.12,.84);
        for(const v of [6.2,12.6,21])put('silver',u*.65,v,.85,.85,r.court);
      }
      break;
    case 'yale-raphael':
      run('gifts',-1,10.69,5.93,1.16,2.75);
      run('raphael',1,9.76,6.65,2.65,1.17);
      chairs(-1,3.44,4);
      tree(-5.86,6.63);tree(6.36,4.02);
      put('rotunda',-4.52,6.14,2.31,2.31,1.12);
      break;
    case 'yale-verdi':
      put('pharmacy',-12.6,1.15,7.95,2.1,1.14,Math.PI);
      put('cafe',-26.3,6.19,9.68,2.56,1.46);
      put('cafeteria',-38.19,1.41,8.15,2.56,1.31,Math.PI);
      put('lifts',-14,7.15,6.23,.68,2.84);
      put('lifts',11.7,7.15,6.23,.68,2.84);
      put('chapel',18.1,.27,5.68,.34,2.98,Math.PI);
      for(const u of [-44,-41,-34,-18,5,23,26,29])put('chair',u,7,.86,.85,.97);
      for(const u of [-45,19,31])tree(u,1.66);
      break;
  }
  return boxes;
}
