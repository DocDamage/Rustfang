// One decoder per landmark, even across split views, streamed cells and damage rebuilds.
import { VideoTexture } from 'three';
import { horrorClips } from './vegas-horror.js';

function channel(title,clip,aspect,opening) {
  const builtIn=new URL('../../../assets/videos/vegas/'+clip+'.webm',import.meta.url).href;
  const uniforms={showFilm:{value:null},showCopies:{value:0}};
  let refs=0,phase='off',panorama=false,file=null,video=null,url=null,error='';
  let horror=null,rotate=false,misses=0;
  function nextClip(){
    stop();
    horror=(horror+1)%horrorClips.length;
    sync();
  }
  function layout(){
    if(!uniforms.showFilm.value)return;
    const ratio=video.videoWidth/video.videoHeight;
    uniforms.showCopies.value=panorama?1:Math.min(32,Math.max(1,Math.round(aspect/ratio)));
  }
  function stop(){
    if(!video)return;
    video.onloadeddata=video.onerror=video.onresize=video.onended=null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video=null;
    uniforms.showFilm.value?.dispose();
    uniforms.showFilm.value=null;
    uniforms.showCopies.value=0;
    if(url)URL.revokeObjectURL(url);
    url=null;
  }
  function sync(){
    if(!refs||!['playing','paused','photo'].includes(phase)){stop();return;}
    if(phase!=='playing'){video?.pause();return;}
    if(error||typeof document==='undefined')return;
    const v=video??document.createElement('video');
    if(video){
      if(v.paused)v.play().catch(fail);
      return;
    }
    video=v;
    v.muted=v.playsInline=true;
    v.loop=!rotate;
    if(rotate)v.onended=()=>{
      if(video!==v)return;
      misses=0;
      nextClip();
    };
    v.onloadeddata=()=>{
      if(video!==v||!v.videoWidth||!v.videoHeight)return fail();
      uniforms.showFilm.value=new VideoTexture(v);
      layout();
      v.onresize=layout;
    };
    function fail(){
      if(video!==v||phase!=='playing'&&!v.error)return;
      // Skip broken files, but never keep requesting an unavailable collection.
      if(rotate&&v.error&&++misses<horrorClips.length)return nextClip();
      error='Playback failed';
      stop(); // Keep the animated LED shader visible.
    }
    v.onerror=fail;
    v.src=file?URL.createObjectURL(file):horrorClips[horror]?.url??builtIn;
    if(file)url=v.src;
    v.play().catch(fail);
  }
  return {
    title,uniforms,
    get label(){return error||file?.name||horrorClips[horror]?.title||title;},
    get horrorMode(){return rotate?'all':horror;},
    showHorror(mode){
      if(mode===null)return this.select(null);
      stop();
      file=null;error='';misses=0;
      rotate=mode==='all';
      horror=rotate?opening:mode;
      sync();
    },
    get panorama(){return panorama;},
    toggle(){panorama=!panorama;layout();},
    select(next){
      stop();horror=null;rotate=false;misses=0;file=next;error='';sync();
    },
    enable(next){
      if(phase===next)return;
      phase=next;
      if(phase==='playing')error='';
      sync();
    },
    attach(material){
      refs++;sync();
      function release(){
        material.removeEventListener('dispose',release);
        // Replacements are attached in the same update. Don't restart the film on a breach.
        if(!--refs)queueMicrotask(sync);
      }
      material.addEventListener('dispose',release);
    },
  };
}

export const fremont=channel('New Haven flyover','flyover',12.5,0);
export const sphere=channel('Skidrift','skidrift',4,Math.floor(horrorClips.length/2));
export function vegasPlayback(phase){
  fremont.enable(phase);
  sphere.enable(phase);
}
