// Room-space grain stays attached to surviving panels after a wall is cut.
export const patina=`
 uniform float vintage;
 uniform float rugEnd;
 float fleck(vec2 a){
   vec3 b=fract(a.xyx*vec3(.1031,.11369,.13787));
   b+=dot(b,b.yzx+19.19);
   return fract((b.x+b.y)*b.z);
 }
 float stain(vec2 a){
   vec2 f=fract(a),i=floor(a);
   f=f*f*(3.-2.*f);
   return mix(mix(fleck(i),fleck(i+vec2(1,0)),f.x),
              mix(fleck(i+vec2(0,1)),fleck(i+1.),f.x),f.y);
 }
 vec3 wear(vec3 color){
   if(vintage<.5)return color;
   vec2 v=abs(n.y)>.62?p.xz:vec2(abs(n.x)>.62?p.z:p.x,p.y);
   vec2 q=v+vec2(vintage*7.4,vintage*3.2);
   float grit=fleck(floor(q*92.)),cloud=stain(q*2.7);
   float fade=1.-smoothstep(10.,46.,length(eye));
   float grain=stain(q*vec2(3.,58.));
   color*=.72+.31*cloud+fade*(grit-.5)*.21;
   if(n.y>.55&&p.y<.061){
     // Old parquet. Traffic has taken the gloss off the centre aisle.
     vec2 tile=vec2(v.x*2.,v.y*.49);
     tile.y+=.34*floor(tile.x);
     vec2 gap=abs(fract(tile)-.5);
     float plank=fleck(floor(tile)+vintage);
     color*=.66+.41*plank+.32*grain;
     color*=1.-fade*.52*smoothstep(.475,.5,max(gap.x,gap.y));
     float dx=abs(v.x),age=stain(q*vec2(4.,1.1));
     float trail=1.-smoothstep(.15,1.66,dx+age*.38);
     if(dx<2.35&&v.y>rugEnd&&v.y<extent.y-.12){
       // Faded woven runner. Break the repeat at the two stitched edges.
       vec2 cell=abs(fract(v*vec2(1.18,.87))-.5);
       float d=cell.x+cell.y;
       float brocade=(1.-smoothstep(.013,.052,abs(d-.38)))*.52+step(d,.105);
       if(dx>1.92)brocade=.46+.39*cos(v.y*17.);
       if(abs(dx-1.92)<.042||abs(dx-2.24)<.042||v.y<rugEnd+.07)brocade=1.;
       float bare=clamp(.73*trail+.62*cloud+.47*age-.64,.0,1.);
       vec3 dye=mix(vec3(.29,.021,.035),rose*.27,.54);
       vec3 weave=mix(dye,vec3(.61,.35,.12),brocade*(1.-bare*.84));
       color=mix(color,weave*(.54+color*1.45)*(.56+grain*.38+grit*.24),.95-bare*.46);
       color+=vec3(.06,.039,.023)*bare;
     }
     float skirting=min(extent.x-dx,extent.y-abs(v.y));
     color*=.39+.61*smoothstep(.0,1.28,skirting);
   }else if(n.y>.58&&p.y>.7&&p.y<1.48){
     // Finish worn through to the base along the bar rail.
     float scratch=smoothstep(.72,.97,grain+grit*.08)*fade;
     color=color*(.68+grain*.5)+vec3(.092,.056,.026)*scratch;
   }else if(abs(n.y)<.5){
     float rub=1.-smoothstep(.04,.46,abs(p.y-1.23+cloud*.18));
     color*=.46+.54*smoothstep(.02,.79,p.y);
     color+=vec3(.082,.04,.015)*smoothstep(.6,.91,grain+cloud*.21)*rub;
     if(p.y>3.)color*=.81+.19*stain(q*vec2(12.,.78));
   }
   return color;
 }
`;
