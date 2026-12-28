// Each menu selection is a starting position in one continuous world. The first pair faces a landmark.
import { nearestOpen } from '../world/plan.js';

export const districts=[
  ['Chapel Park',[[968,726],[983,665],[948,619],[939,739],[996,752],[913,687]],[1002,715]],
  ['Edgewood Park',[[-3472,-1604],[-3490,-1636],[-3511,-1607],[-3505,-1562],[-3466,-1663],[-3461,-1623]],
    [-3508,-1650]],
  ['Wooster Street',[[-207,642],[-157,646],[-261,641],[-109,649],[-334,637],[-432,631]],[-177,644]],
  ['York Street',[[-1258,-260],[-1216,-336],[-1239,-295],[-1269,-240],[-1199,-366],[-1288,-206]],[-1234,-316]],
  ['Ella T. Grasso Boulevard',[[-2868.9,-1160.31],[-2896,-1087],[-2916,-1030],
    [-2883,-1122],[-2930,-991],[-2942,-960]],[-2915,-1031]],
  ['Boulevard Flea Market',[[-2516.75,1749],[-2500,1747],[-2471,1740],
    [-2452,1727],[-2537,1784],[-2563,1820]],[-2542.1,1791.55]],
  ['Campbell Avenue',[[-3699,1538],[-3699,1573],[-3710,1618],
    [-3662,1484],[-3619,1442],[-3746,1610]],[-3699.22,1573.49]],
  ['First Avenue',[[-3289.75,2518.51],[-3325,2487],[-3267,2539],
    [-3245,2560],[-3387,2429],[-3364,2450]],[-3244.62,2559.51]],
  ['West Haven Pharmacy',[[-3414,3243],[-3391,3220],[-3365,3257],
    [-3421,3208],[-3424,3246],[-3380,3217]],[-3418,3257]],
  ['University of New Haven',[[-3949,1811],[-3948,1847],[-3948,1884],
    [-3948,1917],[-3980,1823],[-3917,1792]],[-3948,1872]],
  ['DellaCamera Stadium',[[-4412.8,1375.3],[-4406.5,1394.3],[-4418.3,1419.2],
    [-4382.2,1407.4],[-4394.1,1432.3],[-4387.8,1451.3]],[-4400.3,1413.3]],
  ['Yale New Haven Hospital',[[-1691,468.6],[-1684,514],[-1665,480],[-1641,433],
    [-1716,555],[-1770,580]],[-1715,480]],
  ['Saint Raphael Campus',[[-2369,-271],[-2420,-286],[-2300,-250],[-2240,-198],
    [-2491,-308],[-2393,-149]],[-2379,-240]],
  ['Yale Psychiatric Hospital',[[-1508,761],[-1491,781],[-1469,809],[-1530,733],
    [-1569,749],[-1552,740]],[-1521,775]],
  ['Temple Medical Center',[[-1159,477],[-1142,444],[-1120,407],[-1182,514],[-1201,553],[-1137,487]],[-1210,500]],
  ['Sargent Drive Primary Care',[[-570,1839],[-597,1881],[-615,1907],[-557,1790],
    [-656,1969],[-528,1690]],[-609,1770]],
  ['One Long Wharf',[[-1194,2109],[-1206,2137],[-1215,2090],[-1190,2060],
    [-1195,2168],[-1170,2114]],[-1231,2106]],
  ['Yale Physicians Building',[[-1762,701],[-1782,653],[-1789,637],[-1806,597],
    [-1739,755],[-1717,805]],[-1788,690]],
  ['Yale Health Center',[[-1063,-749],[-1000,-730],[-1028,-730],[-1135,-765],
    [-1164,-772],[-1188,-777]],[-1062,-791]],
  ['Woodward Avenue',[[1726,2048],[1714,2090],[1737,2017],[1690,2179],
    [1681,2214],[1753,1963]],[1698.47,2148.54]],
  ['Townsend Avenue',[[1875,2102],[1870,2129],[1860,2186],[1852,2233],
    [1884,2053],[1896,1929]],[1852.3,2232.8]],
  ['Ferry Street Bridge',[[1790,655],[1771,619],[1755,584],[1866,810],
    [1881,841],[1898,873]],[1831.4,739.3]],
  ['I-95 North',[[-4066.08,3342.45],[-4039.27,3327.94],[-4012.47,3313.43],
    [-3985.66,3298.92],[-4092.88,3356.97],[-4119.71,3371.44]],[-3958.85,3284.41]],
  ['Newhallville',[[-1701,-2730],[-1701,-2775],[-1700,-2820],[-1701,-2865],[-1701,-2930],[-1701,-2960]],[-1701,-2790]],
  ['Dixwell Avenue',[[-1699,-1680],[-1697,-1730],[-1693,-1770],[-1690,-1815],[-1687,-1850],[-1682,-1910]],[-1688,
    -1800]],
  ['Whalley Avenue',[[-1955,-726],[-1995,-747],[-2041,-768],[-2110,-802],[-2165,-827],[-2220,-852]],[-2041,-768]],
  ['Lighthouse Point Park',[[955,6530],[975,6505],[1010,6470],[1028,6455],[1046,6480],[1010,6535]],[911,6628]],
  ['Fort Nathan Hale',[[955,4197],[983,4215],[1000,4228],[1030,4210],[1030,4185],[1053,4230]],[757,4242]],
  ['Pardee Seawall',[[1587,4990],[1608,5020],[1627,5050],[1644,5085],[1663,5115],[1680,5145]],[1618,5086]],
  ['West Haven Beach',[[-1459,4959],[-1504,5090],[-1537,5155],[-1654,5267],[-1749,5358],[-1845,5404]],[-1700,5300]],
  ['Savin Rock',[[-3435,5869],[-3483,5910],[-3545,5958],[-3606,5999],[-3658,6034],[-3702,6063]],[-3477,5966]],
  ['Park Street',[[-3029,5350],[-2626,5300],[-2594,5297],[-2404,5276],[-2244,5228],[-2097,5184]],[-2389,5273]],
  ['Benham Hill Road',[[-5745,6440],[-5759,6463],[-5779,6508],[-5818,6605],[-6019,7081],[-6090,7201]],[-5664,6415]],
  ['Ocean Avenue',[[-4176,6787],[-4441,6982],[-4683,7308],[-4808,7675],[-5002,8027],[-5185,8201]],[-4683,7308]],
  ['Boston Post Road - Orange',[[-7706,5106],[-7790,5194],[-7878,5286],[-8009,5419],[-8109,5526],[-8191,5611]],
    [-8191,5611]],
  ['Oyster River Shore',[[-5998,8035],[-5934,8030],[-5829,8047],[-5790,8060],[-5745,8072],[-5700,8085]],[-6020,8024]],
  ['I-95 South',[[1906.05,2156.15],[1875.99,2150.01],[1845.93,2143.87],
    [1815.91,2137.54],[1936.12,2162.29],[1966.18,2168.43]],[1785.95,2130.93]],
];
export function neighborhoodStarts(p,entry){
  for(const [name,points,[tx,tz]] of districts){
    if(!p.geo.south&&name==='Ella T. Grasso Boulevard')break;
    if(!p.geo.campus&&name==='University of New Haven')break;
    if(!p.geo.medical&&name==='Yale New Haven Hospital')break;
    if(!p.geo.east&&name==='Woodward Avenue')break;
    if(!p.geo.interstate&&name==='I-95 North')break;
    if(['Newhallville','Dixwell Avenue','Whalley Avenue'].includes(name)&&!p.geo.north)continue;
    if(['Lighthouse Point Park','Fort Nathan Hale','Pardee Seawall'].includes(name)&&!p.geo.point)continue;
    if(name==='Edgewood Park'&&!p.geo.west)continue;
    if(['West Haven Beach','Savin Rock','Park Street','Benham Hill Road','Ocean Avenue','Boston Post Road - Orange',
      'Oyster River Shore'].includes(name)&&!p.geo.wh)continue;
    const starts=points.map(([a,b],i)=>{
      const point=nearestOpen(p,a,b,2.5,30);
      if(!point)throw Error('Blocked start at '+name);
      const [x,z]=point;
      const [u,v]=i?points[0]:[tx,tz];
      return [x,z,Math.atan2(u-x,v-z)];
    });
    p.districts.push({name,x:tx,z:tz});
    if(p.name==='Elm City Armageddon')p.plan.startDistricts.push(starts);
    for(const [a,b] of starts){
      const pt=nearestOpen(p,a+(tx-a)*.4,b+(tz-b)*.4,1.5,16);
      if(pt)p.pickups.push(pt);
    }
    if(entry===name){
      const positions=starts.map(([x,z,yaw])=>({x,z,yaw,y:p.colliders.land.heightAt(x,z)}));
      p.name=name;
      p.plan={starts,startDistricts:[starts]};
      p.spawn=positions[0];
      p.homes=positions.slice(1,4).map(s=>({...s,spar:''}));
    }
  }
}

// Crown maxima include branches over the road. They cannot double as physical trunks in traffic lanes.
export function clearStreets(p){
  p.yorkWays=p.geo.osm.features.filter(f=>f.tags.name==='York Street'&&f.tags.highway&&f.geometry);
  const segments=[];
  for(const path of [...p.wooster,...p.yorkWays.map(w=>w.geometry)]){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z;
      segments.push({x,z,dx,dz,sq:dx*dx+dz*dz||1});
    }
  }
  return (x,z)=>{
    if(!(x>=-1820&&x<=-1120&&z>=-500&&z<608||x>=-485&&x<=365&&z>616&&z<685))return false;
    for(const s of segments){
      const u=x-s.x,v=z-s.z,t=Math.min(1,Math.max(0,(u*s.dx+v*s.dz)/s.sq));
      if((u-s.dx*t)**2+(v-s.dz*t)**2<4.72**2)return true;
    }
    return false;
  };
}
