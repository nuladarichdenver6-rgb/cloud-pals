// Survival Tower — distances are in world units, simulation runs at 120 Hz.
const Tower=(()=>{
 const T=THREE,step=1/120,rise=2.05;
 const zones=[
  ['Daisy Hill','#a8e6fe','#72d19d','#fff2a9'],
  ['Sorbet Pier','#ffcbd6','#ea8699','#fff0ca'],
  ['Glacier Bell','#adcefb','#69cfe6','#e3ffff'],
  ['Peach Sunset','#ffc396','#ec8568','#ffde74'],
  ['Moonlit Spires','#7779c7','#a698ff','#ffec98']
 ];
 const layout=['......','.m..s.','m.cs..','sc.mm.','msc.s.'];
 const format=ms=>Math.floor(ms/60000)+':'+(Math.floor(ms/1000)%60+'').padStart(2,'0')+'.'+String(Math.floor(ms/10)%100).padStart(2,'0');
 const zone=i=>Math.floor(Math.max(i-1,0)/6);
 function course(){
  return Array.from({length:31},(_,i)=>{
   const z=zone(i),h=i*rise,q=i%6,base=[0,-2.86,.36,3.48,.16,-3.22][q]*(z%2?-1:1);
   return {i,z,h,base,x:base,w:q?3.25-.26*z:4.3,kind:i?layout[z][(i-1)%6]:'.',fall:0}
  })
 }
 function shift(p,t){
  p.x=p.base+(p.kind==='m'?Math.sin(1.65*t+p.i)*(.48+.09*p.z):0);
  if(p.kind==='s'){
   p.angle=.99*Math.sin((1.8+p.z*.24)*t+p.i);
   p.hx=p.x+Math.sin(p.angle)*1.78;p.hy=p.h+2.4-Math.cos(p.angle)*1.78
  }
 }
 function reset(a){
  a.peak=a.check;a.hit=0;a.x=a.vx=a.vy=0;a.y=a.check*rise;a.on=a.check;a.safe=1;a.grace=.1;a.buffer=0;
  for(const p of a.path)p.fall=0
 }
 function physics(a,dir){
  a.time+=step;a.safe-=step;a.buffer-=step;
  const low=Math.max(0,Math.floor(a.y/rise)-4),high=Math.min(30,low+10);
  for(let i=low;i<=high;i++){
   const p=a.path[i],old=p.x;shift(p,a.time);
   if(p.fall&&a.time-p.fall>3.1)p.fall=0;
   if(a.on===i){
    a.x+=p.x-old;
    if(Math.abs(a.x-p.x)>p.w/2+.085||p.fall&&a.time-p.fall>.88)a.on=-1
   }
   if(p.kind==='s'&&a.safe<=0&&Math.hypot(a.x-p.hx,a.y+.53-p.hy)<.59){
    a.safe=1.08;a.on=-1;a.grace=0;a.vx=a.x<p.hx?-8:8;a.vy=3;a.hit=.27;a.sound('bonk')
   }
  }
  if(a.on>=0)a.grace=.098;else a.grace-=step;
  if(a.grace>0&&a.buffer>0){a.vy=9.55;a.grace=a.buffer=0;a.on=-1;a.sound('jump')}
  a.hit-=step;
  if(a.hit<=0)a.vx+=(dir*6.6-a.vx)*(dir?.23:.29);
  a.x=Math.max(-5.9,Math.min(5.9,a.x+a.vx*step));
  const y=a.y;
  if(a.on<0){
   a.vy-=18*step;a.y+=a.vy*step;
   if(a.vy<0)for(let i=high;i>=low;i--){
    const p=a.path[i];
    if(y<p.h||a.y>p.h||Math.abs(a.x-p.x)>p.w/2+.085||p.fall&&a.time-p.fall>.88)continue;
    a.peak=Math.max(a.peak,i);a.on=i;a.vy=0;a.y=p.h;
    if(p.kind==='c'&&!p.fall)p.fall=a.time;
    if(i>a.best){
     a.best=i;a.sound(i%6?'tap':'ding');
     if(i%6===0){a.check=i;a.split(i)}
    }
    break
   }
  }
  if(a.y<Math.max(a.check*rise-.9,a.peak*rise-6)){reset(a);a.sound('close')}
 }
 let run=null;
 const calls=(a,act,floor=0,ms=0)=>Account.rpc('tower',{s:a.session,act,token:a.token||null,floor_no:floor,elapsed:ms},true);
 function ranks(a,r){
  if(a!==run)return;
  a.board=r?.top||[];
  if(r?.best)a.record=r.best;
  const el=$('towerBoard');
  if(!el)return;
  el.textContent='';
  if(!a.board.length){el.textContent=r?.top?'Be the first to finish!':'Sign in online for the leaderboard.';return}
  a.board.forEach(([name,ms],i)=>{
   const row=document.createElement('div'),time=document.createElement('b');
   row.textContent=(i+1)+'. '+name;time.textContent=format(ms);row.appendChild(time);el.appendChild(row)
  })
 }
 function open(){
  if(view!=='spec'||run)return;
  go('tower');$('hero').style.zIndex=2;
  const a=run={time:0,best:0,check:0,buffer:0,hit:0,path:course(),sound:k=>Snd.play(k,{round:'climb30',v:.65}),keys:new Set(),session:Account.online&&!Guard.pre?Account.session:'',record:S.towerBest||0,acc:0,cy:2.4,screen:'intro',clock:0};
  reset(a);build(a);panel(a);
  if(a.session)calls(a,'board').then(r=>ranks(a,r)).catch(()=>ranks(a,null))
 }
 function panel(a){
  const e=$('towerUi'),won=a.best===30;
  e.innerHTML=`<button class="puff twExit" id="twExit">Back</button>
   <section class="twSheet"><div><h2>${won?'Summit reached!':'Survival Tower'}</h2>
   <p>${won?format(a.ms)+(a.pb?' · Personal best!':''):'Jump up 30 floors. Land on a flag every six floors to save your spot.'}</p>
   <small>${won?'Best time · '+format(a.record):'Striped ledges move. Pink cracks give way. Dodge the swinging bells!'}</small>
   <div class="climbActions"><button id="twLesson" class="puff">How to play</button><button id="twStart" class="puff">${won?'Climb again':'Start climbing'}</button></div></div>
   <div><h3>Fastest climbs</h3><div id="towerBoard"></div><small id="twStatus">${a.record?'Best · '+format(a.record):''}</small></div></section>`;
  $('twExit').onclick=leave;$('twStart').onclick=()=>begin(a);$('twLesson').onclick=()=>Lessons.climb();
  if(a.board)ranks(a,{top:a.board});else $('towerBoard').textContent=a.session?'Checking times…':'Sign in online for the leaderboard.';
  if(won)$('twStatus').textContent=a.status||'Checking time…'
 }
 function leave(){
  if(!run)return;
  Snd.warmGame(null);
  const a=run;run=null;a.keys.clear();Pals.free(a.scene);
  $('towerUi').innerHTML='';Modes.open()
 }
 function begin(a){
  if(run!==a||a.screen==='waiting')return;
  Snd.warmGame('climb30');
  a.screen='waiting';a.keys.clear();a.token=null;a.ms=0;a.time=0;a.best=a.check=a.hit=a.acc=0;a.cy=2.4;a.status='';reset(a);
  if(a.party){a.scene.remove(a.party);Pals.free(a.party);a.party=null}
  $('towerUi').innerHTML=`<div class="twBar"><button class="puff" id="twExit">Back</button><b id="twFloor"></b><b id="twTime"></b></div>
  <div class="twKeys"><button data-key="l" aria-label="Left">❮</button><button data-key="r" aria-label="Right">❯</button><button data-key="j">Jump</button></div>`;
  $('twExit').onclick=leave;
  for(const b of $('towerUi').querySelectorAll('[data-key]')){
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(a,b.dataset.key)};
   b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>a.keys.delete(b.dataset.key)
  }
  $('twFloor').textContent='Ready…';
  const start=r=>{
   if(run!==a||a.screen!=='waiting')return;
   a.token=r?.token;a.screen='race';a.start=performance.now();a.chain=Promise.resolve();a.hud=-1;a.tick=-1;
   a.split=i=>{
    const elapsed=Math.round(performance.now()-a.start);
    if(i===30){
     a.ms=elapsed;a.pb=!a.record||a.ms<a.record;
     if(a.pb){a.record=S.towerBest=a.ms;keep()}
     a.screen='won';a.end=a.clock;a.keys.clear();a.sound('win');$('towerUi').innerHTML='';
     a.party=Pals.group(0,30*rise,0,a.scene);a.style=PalStudio.get(a.look,4)||PalStudio.rows[4][4];
    }
    if(!a.token){a.status='Local time only';return}
    a.chain=a.chain.then(async()=>{
     if(!a.token||run!==a||Account.session!==a.session)return;
     const r=await calls(a,'split',i,elapsed);
     if(!r?.ok)throw Error('unranked');
     if(i===30){
      a.status='Time recorded';ranks(a,r);
      if(run===a&&$('twStatus'))$('twStatus').textContent=a.status
     }
    }).catch(()=>{a.token=null;a.status='Local time only';if(run===a&&$('twStatus'))$('twStatus').textContent=a.status})
   }
  };
  if(a.session)Promise.race([calls(a,'start'),new Promise(resolve=>setTimeout(resolve,3800))]).then(start,()=>start());else start()
 }
 function press(a,k){if(k==='j'&&!a.keys.has(k))a.buffer=.15;a.keys.add(k)}
 for(const event of ['keydown','keyup'])addEventListener(event,e=>{
  if(!run)return;
  if(e.key==='Escape'){leave();return}
  const k=({ArrowLeft:'l',KeyA:'l',KeyD:'r',ArrowRight:'r',ArrowUp:'j',KeyW:'j',Space:'j'})[e.code];
  if(!k||run.screen!=='race')return;
  e.preventDefault();if(event==='keyup')run.keys.delete(k);else if(!e.repeat)press(run,k)
 });
 addEventListener('blur',()=>run?.keys.clear());
 function build(a){
  const scene=a.scene=new T.Scene();scene.background=new T.Color();
  a.cam=new T.OrthographicCamera(-10,10,5,-5,.1,90);
  scene.add(new T.HemisphereLight(0xfffaff,0xffddca,1.15));
  const sun=new T.DirectionalLight(0xfff3da,1.06);sun.position.set(3,8,6);scene.add(sun);
  a.look=look();a.pal=Pals.make(a.look);scene.add(a.pal.root);
  const mats=new Map(),box=new T.BoxGeometry(1,1,1),ring=new T.CylinderGeometry(1,1,1,18),orb=new T.SphereGeometry(1,12,8);
  function mesh(g,c,x,y,z,u,v,w,parent){
   if(!mats.has(c))mats.set(c,Pals.mat(c));
   const m=Pals.add(g,mats.get(c),x,y,z,parent);m.scale.set(u,v,w);return m
  }
  for(const p of a.path){
   const [,sky,body,edge]=zones[p.z],g=p.g=Pals.group(p.x,p.h,0,scene);
   mesh(ring,body,0,-.265,0,p.w*.48,.39,.75,g);
   mesh(ring,p.kind==='c'?'#ff8490':edge,0,-.085,0,p.w/2,.17,.8,g);
   if(p.kind==='m')for(const q of [-1,0,1])mesh(box,'#fffef4',q*.46,-.205,.738,.17,.32,.045,g).rotation.z=-.49;
   if(p.kind==='c')for(const q of [-1,1])mesh(box,'#ad3549',q*.088,-.22,.764,.072,.39,.04,g).rotation.z=-q*.47;
   if(p.kind==='s'){
    const j=p.j=Pals.group(0,2.4,.35,g);
    mesh(box,'#995449',0,-.89,0,.064,1.78,.08,j);
    mesh(orb,'#eb5062',0,-1.78,0,.4,.42,.4,j);
    mesh(ring,'#ffdc62',0,-1.91,0,.43,.11,.43,j)
   }
   if(p.i%6===0){
    mesh(ring,'#ac6c48',-1.72,.77,-.4,.048,1.65,.048,g);
    mesh(box,'#fa717a',-1.3,1.3,-.4,.84,.53,.08,g);
    mesh(orb,'#ffed90',-1.3,1.3,-.33,.16,.16,.05,g)
   }
  }
  // Scenery loops with altitude. Its draw count is independent of the floor count.
  a.bg=[];
  for(let i=0;i<10;i++){
   const q=i%2?-1:1,g=Pals.group(q*(5.2+(i*7)%5),0,-3-i%3,scene);a.bg.push(g);
   for(const j of [-1,0,1])mesh(orb,'#fff9ee',j*1.11,j===0?.33:0,0,1.32,j===0?1.16:.74,1,g);
   const ornament=mesh(orb,zones[Math.floor(i/2)][3],0,1.83,0,.63,.63,.63,g);
   if(i<2)for(let j=0;j<5;j++)mesh(orb,'#ff95b8',Math.sin(j*1.257)*.59,1.83+Math.cos(j*1.257)*.59,0,.37,.37,.24,g);
   else if(i<4)mesh(ring,'#df9963',0,1.14,0,.1,1.44,.1,g);
   else if(i<6)ornament.scale.y=1.35;
   else if(i>=8)mesh(ring,'#fff4b2',0,1.8,0,1.05,.07,1.05,g).rotation.z=.42
  }
 }
 function frame(dt){
  const a=run;if(!a)return;dt=Math.min(.1,dt);a.clock+=dt;
  const {scene,cam,pal:o}=a;
  if(a.screen==='race'){
   const dir=+a.keys.has('r')-a.keys.has('l');
   a.acc+=dt;while(a.acc>=step&&a.screen==='race'){physics(a,dir);a.acc-=step}
   const tick=Math.floor((performance.now()-a.start)/100);
   if(a.screen==='race'){
    if(a.hud!==a.best){a.hud=a.best;$('twFloor').textContent=zones[zone(Math.min(30,a.best+1))][0]+' · '+a.best+'/30'}
    if(tick!==a.tick){a.tick=tick;$('twTime').textContent=format(tick*100).slice(0,-1)}
   }
  }
  const win=a.screen==='won',u=win?a.clock-a.end:0;
  const z=zone(Math.min(30,a.best+1));
  scene.background.lerp(Pals.col(zones[z][1]),a.clock<.1?1:Math.min(1,dt*3));
  a.cy+=(a.y+1.98-a.cy)*(1-Math.exp(-dt*7));
  for(const p of a.path){
   p.g.visible=Math.abs(p.h-a.cy)<8;if(!p.g.visible)continue;
   const d=p.fall?a.time-p.fall:0;
   p.g.position.set(p.x+(d>0&&!S.calm?.055*Math.sin(a.time*48):0),p.h-Math.max(0,d-.88)*11,0);
   if(p.j)p.j.rotation.z=p.angle||0;
   if(win&&p.i<30)p.g.visible=false
  }
  a.bg.forEach((g,i)=>{g.position.y=2+i*3.52+Math.floor((a.cy*.76-i*3.52+15)/35.2)*35.2+a.cy*.24;g.visible=Math.abs(g.position.y-a.cy)<8});
  idle(o,a.clock);o.root.scale.multiplyScalar(.43);o.root.position.set(a.x,a.y,.1);o.root.rotation.y=a.vx*.147;
  o.legs[0].rotation.x=Math.sin(a.clock*17)*a.vx*.13;o.legs[1].rotation.x=-o.legs[0].rotation.x;
  if(a.on<0){o.arms[0].rotation.z=-1.78;o.arms[1].rotation.z=1.78}
  o.root.visible=a.hit<=0||S.calm||Math.sin(a.clock*46)>0;
  let zoom=1;
  if(win){
   const k=S.calm?1:Math.min(1,u/1.45);
   zoom=1+k*1.56;o.root.position.x=a.x*(1-k)-.43*k;o.root.rotation.y=S.calm?0:Math.PI*2*k;
   o.arms[0].rotation.z=-2.35;o.arms[1].rotation.z=2.35;SkyFX.cheer(o,a.style,u);
   SkyFX.celebration(a.party,a.style,u);a.party.position.x=.52;
   if(u>3.4){a.screen='results';panel(a)}
  }
  Pals.sway(o,a.clock,Math.min(1,Math.abs(a.vx)/5),a.vy);
  const aspect=scW()/scH(),height=Math.max(5.28,7.5/aspect)/zoom;
  cam.left=-(cam.right=height*aspect);cam.bottom=-(cam.top=height);
  const y=win?a.y+.95:a.cy;cam.position.set(0,y+1.4,19);cam.lookAt(0,y,0);cam.updateProjectionMatrix();
  gl.setScissorTest(false);gl.setViewport(0,0,scW(),scH());gl.render(scene,cam)
 }
 let picture;
 function card(){
  if(picture)return picture;
  const e=document.createElement('canvas');e.width=420;e.height=240;
  const c=e.getContext('2d'),sky=c.createLinearGradient(0,0,0,240);
  sky.addColorStop(0,'#9795ed');sky.addColorStop(1,'#86e1ff');c.fillStyle=sky;c.fillRect(0,0,420,240);
  const circle=(x,y,r,h,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill()};
  for(const [x,y] of [[44,115],[340,166],[407,42]])for(const q of [-1,1,0])circle(x+q*43,y,52,q?19:35,'#ebfaff');
  for(let i=0;i<4;i++){
   const x=54+i*98,y=208-i*44;
   circle(x,y+9,59,17,zones[i][2]);circle(x,y,59,15,zones[i][3]);
   if(i===3){
    c.fillStyle='#754637';c.fillRect(x-4,y-63,6,63);c.fillStyle='#ff797b';c.fillRect(x+2,y-62,45,28);circle(x+22,y-48,7,7,'#ffef85')
   }
  }
  c.drawImage(PalStudio.icon(15),85,51,112,112);c.drawImage(PalStudio.icon(3),197,14,75,75);
  return picture=e.toDataURL()
 }
 // Demonstrate the actual first checkpoint without opening a scored run.
 function lesson(){
  const a={path:course()};build(a);
  const {cam,scene,pal}=a;
  scene.background.copy(Pals.col(zones[0][1]));
  cam.top=4;cam.bottom=-4;cam.left=-64/9;cam.right=64/9;cam.updateProjectionMatrix();
  function render(gl,t,w,h){
   const beat=Math.min(6,t/2.23),i=Math.min(5,Math.floor(beat));
   const u=Math.min(1,Math.max(0,(beat-i-.24)/.69)),lift=u*(1-u)*4;
   const p=a.path[i],next=a.path[i+1],x=p.x+(next.x-p.x)*u,y=p.h+rise*u+lift*1.8;
   const cy=1.9+rise*beat;
   for(const step of a.path)step.g.visible=Math.abs(step.h-cy)<6;
   idle(pal,t);pal.root.scale.multiplyScalar(.43);pal.root.position.set(x,y,.1);
   pal.root.rotation.y=Math.sign(next.x-p.x)*lift*.86;
   pal.arms[0].rotation.z-=1.26*lift;pal.arms[1].rotation.z+=1.26*lift;
   pal.legs[0].rotation.x-=lift*.82;pal.legs[1].rotation.x+=lift*.65;
   pal.head.rotation.x-=lift*.14;Pals.sway(pal,t,lift,6*(1-2*u)*lift);
   cam.position.set(.68*Math.sin(t*.34),cy+2.5,19);cam.lookAt(0,cy,0);
   gl.setScissor(0,0,w,h);gl.setViewport(0,0,w,h);gl.setScissorTest(true);
   gl.render(scene,cam);gl.setScissorTest(false)
  }
  return {render,release:()=>Pals.free(scene)}
 }
 return {open,frame,leave,card,lesson}
})();
