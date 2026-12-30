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
  let clipURL=null,ready=false,loadTimer;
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
   stopped=true;clearTimeout(loadTimer);clearInterval(watch);controller.abort();stopSource();mix=null;
   document.removeEventListener('visibilitychange',visibility);
   window.removeEventListener('soundlevels',levels);
   video.pause();video.removeAttribute('src');video.load();video.remove();
   if(clipURL)URL.revokeObjectURL(clipURL);
   if(duck)Snd.still(false);
   caption.remove();tips.remove();canvas.hidden=false;
   box.classList.remove('filmActive','showSteps');button.onclick=null;
  }
  function fail(){
   if(stopped)return;
   unmount();fallback();
  }
  function play(){
   if(stopped||held||!ready)return;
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
   if(!ready||stopped||held||document.hidden||box.hidden||video.ended)return;
   if(video.currentTime===last){if(++stall>=10)fail()}
   else{stall=0;last=video.currentTime}
  },500);
  document.addEventListener('visibilitychange',visibility);
  frame.insertBefore(video,canvas);canvas.hidden=true;
  box.classList.add('filmActive');
  // Pages can answer Safari's two-byte probe with a full 200 instead of 206.
  // Each clip is < 2.5 MB. Cache one complete file in WebKit's local media loader.
  const path='tutorials/'+encodeURIComponent(g.id)+'.mp4?v=paper1';
  const apple=/iP(hone|od|ad)/.test(navigator.userAgent)||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||
    /AppleWebKit/.test(navigator.userAgent)&&!/(Chrome|Chromium|Android)/.test(navigator.userAgent);
  function start(url){
   if(stopped)return;
   clearTimeout(loadTimer);ready=true;
   video.src=url;levels();play()
  }
  if(apple){
   loadTimer=setTimeout(fail,22000);
   fetch(path,{signal:controller.signal}).then(async response=>{
    if(!response.ok)throw Error('Lesson unavailable');
    const blob=await response.blob();
    if(stopped)return;
    if(!blob.size)throw Error('Empty lesson');
    clipURL=URL.createObjectURL(blob.slice(0,blob.size,'video/mp4'));
    start(clipURL)
   }).catch(()=>{if(!stopped)start(path)})
  }else start(path);
  return {unmount,suspend,get done(){return finished}};
 }
 return {mount};
})();

// A single continuous take, rendered by the same camera, actors and physics as
// the game. Never replace a running match, a multiplayer scene or its clock.
const LessonStage=(()=>{
 function mount({box,g,lines,progress,exit,button,film,restore}){
  const gl=Gfx.gl,canvas=box.querySelector('.lessonArt canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  const deck=g.id==='climb30',team=TGAMES.includes(g);
  const caption=document.createElement('div');caption.className='lessonCaption';
  const switcher=document.createElement('button'),pause=document.createElement('button');
  switcher.className=pause.className='puff';switcher.textContent='Video';
  pause.textContent='Pause';exit.before(pause,switcher);
  canvas.after(caption);box.classList.add('filmActive','lessonStage');
  let animation=0,stopped=false,held=false,previous=0,elapsed=0,tower=null;
  let width,height,lastCue=-1,started=false;
  const fit=()=>{
   width=Math.min(720,scW(),scH()*16/9);
   height=width*9/16
  };
  const rect={gbox:()=>({width,height,left:0,bottom:scH()})};
  function end(){
   if(tower){tower.release();tower=null}
   if(started&&Game.demo&&(Game.W.G===g||!Game.scene))Game.stop();
   started=false;
   gl.setScissorTest(false);gl.setViewport(0,0,scW(),scH())
  }
  function unmount(){
   if(stopped)return;
   stopped=true;cancelAnimationFrame(animation);end();
   switcher.remove();pause.remove();caption.remove();button.hidden=true;
   box.classList.remove('filmActive','lessonStage');
   for(const line of lines)line.classList.remove('lit');
   if(restore)restore()
  }
  function movie(){if(!stopped){unmount();film()}}
  function reset(){
   end();elapsed=previous=0;lastCue=-1;held=false;
   pause.textContent='Pause';pause.hidden=false;button.hidden=true;
   if(deck)tower=Tower.lesson();
   else{
    const count=team?Math.max(2,g.size[0]):Math.min(g.n||6,6);
    const players=cast(count,'solo',g).map((p,i)=>({...p,grade:.88,side:0,you:i===0}));
    players[0].look=look();
    started=true;
    Game.start({demo:true,mode:team?'teamLesson':'solo',seed:48679,map:0,rounds:[g.id],players,rect})
   }
  }
  function frame(now){
   if(stopped)return;
   if(!canvas.isConnected){unmount();return}
   if(document.hidden||box.hidden||held){previous=0;animation=requestAnimationFrame(frame);return}
   try{
    const dt=previous?Math.min(.075,(now-previous)/1000):1/60;
    previous=now;fit();elapsed+=dt;
    if(tower)tower.render(gl,elapsed,width,height);
    else{
     if(!Game.demo||Game.W.G!==g){movie();return}
     Game.frame(dt,dt)
    }
    const src=gl.domElement,r=gl.getPixelRatio(),h=Math.floor(height*r);
    ctx.drawImage(src,0,src.height-h,Math.floor(width*r),h,0,0,canvas.width,canvas.height);
    const cue=Math.min(2,Math.floor(elapsed/5));
    if(cue!==lastCue){
     lastCue=cue;caption.textContent=lines[cue].textContent;
     lines.forEach((li,i)=>li.classList.toggle('lit',i===cue))
    }
    progress.style.transform='scaleX('+Math.min(1,elapsed/15)+')';
    if(elapsed>=15||(!tower&&Game.W.phase!=='run')){
     pause.hidden=true;button.hidden=false;return
    }
    animation=requestAnimationFrame(frame)
   }catch(error){console.warn('3D lesson unavailable',error);movie()}
  }
  button.onclick=()=>{try{reset();animation=requestAnimationFrame(frame)}catch{movie()}};
  pause.onclick=()=>{held=!held;pause.textContent=held?'Resume':'Pause';previous=0};
  switcher.onclick=movie;
  try{reset();animation=requestAnimationFrame(frame)}catch(error){
   console.warn('3D lesson unavailable',error);unmount();return null
  }
  return {unmount}
 }
 return {mount}
})();
