// An inline player for one card at a time. The original illustration stays available offline.
const LessonPlayer=(()=>{
 function mount({box,g,auto,button,exit,lines,progress,fallback}){
  const frame=box.querySelector('.lessonArt'),canvas=frame.querySelector('canvas');
  const video=document.createElement('video');
  video.playsInline=true;video.setAttribute('webkit-playsinline','');
  video.disablePictureInPicture=true;video.preload='auto';
  video.setAttribute('aria-label',g.name+' tutorial');
  const silent=!!S.mute||!S.music||!S.fx;
  video.defaultMuted=auto||silent;video.muted=video.defaultMuted;
  video.volume=Math.min(1,Math.min(S.music,S.fx)/100);
  const make=(title)=>{
   const b=document.createElement('button');b.className='puff';b.textContent=title;exit.before(b);return b;
  };
  const sound=make('Sound'),tips=make('Steps');
  sound.disabled=silent;
  let cue=-2;
  let stopped=false,finished=false,held=false,resume=false,duck=false,last=-1,stall=0,watch;
  function sync(){
   if(stopped)return;
   const audible=!video.paused&&!video.muted&&!video.ended;
   if(duck!==audible){duck=audible;Snd.still(duck)}
   sound.textContent=video.muted?'Sound':'Mute';
   sound.setAttribute('aria-label',video.muted?'Turn on tutorial sound':'Mute tutorial sound');
   button.textContent=video.ended?'Replay':video.paused?'Play':'Pause';
  }
  function unmount(){
   if(stopped)return;
   stopped=true;clearInterval(watch);document.removeEventListener('visibilitychange',visibility);
   video.pause();video.removeAttribute('src');video.load();video.remove();
   if(duck)Snd.still(false);
   tips.remove();sound.remove();canvas.hidden=false;
   box.classList.remove('filmActive','showSteps');button.onclick=null;
  }
  function fail(){
   if(stopped)return;
   unmount();fallback();
  }
  function play(){
   if(stopped||held)return;
   if(document.hidden){resume=true;return}
   stall=0;
   video.play().catch(err=>{
    if(stopped||err.name==='AbortError')return;
    if(!video.muted&&err.name==='NotAllowedError'){video.muted=true;play();return}
    if(auto||err.name!=='NotAllowedError')fail();
    else hold(true);
   });
  }
  function suspend(v){
   if(stopped)return;
   if(v){resume=resume||(!video.paused&&!held);video.pause()}
   else if(resume&&!document.hidden){resume=false;play()}
  }
  function visibility(){suspend(document.hidden||box.hidden)}
  function hold(v){
   held=v;resume=false;
   if(v)video.pause();else play();
   sync();
  }
  function read(v){
   box.classList.toggle('showSteps',v);tips.textContent=v?'Video':'Steps';
   hold(v);
  }
  tips.onclick=()=>read(!box.classList.contains('showSteps'));
  button.onclick=()=>{
   if(box.classList.contains('showSteps')){read(false);return}
   if(video.ended){video.currentTime=0;hold(false);return}
   hold(!video.paused);
  };
  sound.onclick=()=>{
   if(silent)return;
   video.muted=!video.muted;
   if(!held&&video.paused&&!video.ended)play();
   sync();
  };
  video.addEventListener('ended',()=>{finished=true;sync()});
  for(const event of ['play','pause','volumechange','playing'])video.addEventListener(event,sync);
  video.addEventListener('error',fail);
  video.addEventListener('timeupdate',()=>{
   if(stopped)return;
   const t=video.currentTime;
   const i=t>=12?-1:g.id==='rope'?(t<3?0:t<5?1:2):Math.max(0,Math.min(2,Math.floor((t*12-17)/38)));
   if(i!==cue){cue=i;lines.forEach((li,n)=>li.classList.toggle('lit',n===i))}
   progress.style.transform='scaleX('+Math.min(1,t/(video.duration||18))+')';
  });
  watch=setInterval(()=>{
   if(stopped||held||document.hidden||box.hidden||video.ended)return;
   if(video.currentTime===last){if(++stall>=10)fail()}
   else{stall=0;last=video.currentTime}
  },500);
  document.addEventListener('visibilitychange',visibility);
  frame.insertBefore(video,canvas);canvas.hidden=true;
  box.classList.add('filmActive');
  // Ask WebKit for a starting frame to avoid a stalled first byte range.
  video.src='tutorials/'+encodeURIComponent(g.id)+'.mp4?v=paper1#t=0.001';
  sync();play();
  return {unmount,suspend,get done(){return finished}};
 }
 return {mount};
})();
