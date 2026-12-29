// An inline player for one card at a time. The original illustration stays available offline.
const LessonPlayer=(()=>{
 // All films use one of these five mixes. Only fetch the matching AAC copy
 // if the browser allows inline video but blocks its embedded sound.
 const mixes=[
  'rope',
  'belly,bpop,bubble,carry,climb30,copycat,cups,dash,fishing,floorm,helper,hide,hoops,icicle,jelly,karts,king,kites,lake,laundry,memory,oddone,picture,snails,sumo,sushi,tfruit,trains,tramp,tug,twotwo,wall,windup',
  'bigball,blanket,blend,boss,bubbles,cannons,carts,chimney,coins,crown,doors,flip,flume,forts,giant,gifts,lava,magnet,marble,maze,mole,pinball,pizzas,potato,quiz,ropes,says,sharks,spot,tcoins,tower,umbrella',
  'balloons,bigpal,bowling,brooms,buttons,chairs,cookie,domino,eggs,glide,mazekeys,mixlab,napgiant,paint,paintway,pgolf,plates,popcorn,relay,revenge,roll,shush,slide,snowman,soccer,soup,starfall,tboss,tiles,toast,toybox,tricks',
  'bees,bigsmall,boat,bugs,clock,cupcake,deliver,escroom,fruit,golf,guide,jigsaw,lifts,mail,nightl,noodle,pearls,penguin,pies,pillow,pipes,planes,rockets,shadow,signal,sled,sling,stack,tdash,tied,vacuum'
 ].map(ids=>new Set(ids.split(',')));
 function mount({box,g,auto,button,exit,lines,progress,fallback}){
  const frame=box.querySelector('.lessonArt'),canvas=frame.querySelector('canvas');
  const video=document.createElement('video');
  video.playsInline=true;video.setAttribute('webkit-playsinline','');
  video.disablePictureInPicture=true;video.preload='auto';
  video.setAttribute('aria-label',PalLanguage.t(g.name)+' · '+PalLanguage.t('How to play'));
  video.controls=false;
  const tips=document.createElement('button');
  tips.className='puff';tips.textContent='Steps';exit.before(tips);
  // Offer the same three translated beats alongside the original movie on
  // small screens, driven by the existing timeupdate event.
  const caption=document.createElement('div');
  caption.className='lessonCaption';caption.hidden=true;frame.append(caption);
  let stopped=false,finished=false,held=false,resume=false,duck=false,last=-1,stall=0,watch;
  let cue=-2,blocked=false,mix=null,loading=false,source=null,waitingAt=null;
  const controller=new AbortController();
  const volume=()=>S.mute?0:Math.min(S.music,S.fx)/100;
  function stopSource(){
   if(source)source.stop();
   source=null
  }
  async function loadMix(){
   const n=mixes.findIndex(ids=>ids.has(g.id));
   if(loading||n<0)return;
   loading=true;
   try{
    mix=await Snd.loadClip('tutorials/track'+n+'.m4a?v=1',controller.signal);
    if(!stopped&&mix)sync()
   }catch{} // A missing alternate mix must not prevent the lesson from finishing.
  }
  function sync(){
   if(stopped)return;
   const running=!held&&waitingAt===null&&!document.hidden&&!box.hidden&&!video.paused&&!video.ended&&!video.seeking;
   const level=volume();
   if(blocked&&running&&level){
    if(!mix)loadMix();
    if(source&&Math.abs(source.time-video.currentTime)>.18)stopSource();
    if(!source&&mix)source=Snd.filmSource(mix,video.currentTime,level)
   }else stopSource();
   const audible=running&&level>0&&(!video.muted||!!source);
   if(duck!==audible){duck=audible;Snd.still(duck)}
  }
  function levels(){
   if(stopped)return;
   stopSource();
   video.volume=volume();
   video.muted=blocked||!volume();
   sync()
  }
  function unmount(){
   if(stopped)return;
   stopped=true;clearInterval(watch);controller.abort();stopSource();mix=null;
   document.removeEventListener('visibilitychange',visibility);
   window.removeEventListener('soundlevels',levels);
   video.pause();video.removeAttribute('src');video.load();video.remove();
   if(duck)Snd.still(false);
   caption.remove();tips.remove();canvas.hidden=false;
   box.classList.remove('filmActive','showSteps');button.onclick=null;
  }
  function fail(){
   if(stopped)return;
   unmount();fallback();
  }
  function play(){
   if(stopped||held)return;
   if(document.hidden||box.hidden){resume=true;return}
   stall=0;
   video.play().catch(err=>{
    if(stopped||held||err.name==='AbortError')return;
    if(!video.muted&&err.name==='NotAllowedError'){
     blocked=true;video.muted=true;play();loadMix();return
    }
    fail()
   })
  }
  function suspend(v){
   if(stopped)return;
   if(v){resume=resume||(!video.ended&&!held);video.pause();sync()}
   else if(resume&&!document.hidden&&!box.hidden){resume=false;play()}
  }
  function visibility(){suspend(document.hidden||box.hidden)}
  tips.onclick=()=>{
   held=box.classList.toggle('showSteps');
   tips.textContent=held?'Video':'Steps';
   if(held){video.pause();sync()}
   else if(!video.ended)play()
  };
  button.onclick=()=>{
   held=false;finished=false;button.hidden=true;tips.textContent='Steps';
   box.classList.remove('showSteps');video.currentTime=0;play()
  };
  video.addEventListener('ended',()=>{finished=true;button.hidden=auto;sync()});
  video.addEventListener('waiting',()=>{waitingAt=video.currentTime;sync()});
  video.addEventListener('playing',()=>{waitingAt=null;sync()});
  for(const event of ['pause','volumechange','seeking','seeked'])video.addEventListener(event,sync);
  video.addEventListener('error',fail);
  window.addEventListener('soundlevels',levels);
  video.addEventListener('timeupdate',()=>{
   if(stopped)return;
   const t=video.currentTime;
   // WebKit can resume advancing without a second playing event.
   if(waitingAt!==null&&t!==waitingAt&&video.readyState>=2&&!video.seeking){
    waitingAt=null;sync()
   }else if(blocked)sync();
   const i=t>=12?-1:g.id==='rope'?(t<3?0:t<5?1:2):Math.max(0,Math.min(2,Math.floor((t*12-17)/38)));
   if(i!==cue){
    cue=i;lines.forEach((li,n)=>li.classList.toggle('lit',n===i));
    caption.hidden=i<0;
    caption.textContent=i<0?'':lines[i].textContent
   }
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
  levels();play();
  return {unmount,suspend,get done(){return finished}};
 }
 return {mount};
})();
