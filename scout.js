// Scout effects are cosmetic except for a single local solo block. Multiplayer
// identity comes from Net.card. Owning the seal never authorizes a command.
const Scout=(()=>{
 const art='pics/dot-seal.svg',seal='<img class="scSeal" alt="" src="'+art+'">';
 const settings={rainbow:true,flowers:true,cloud:false,shield:true,sniff:true};
 let prefs=null,lastMove=null;
 function options(){
  if(!prefs){
   prefs={...settings};
   try{
    const v=JSON.parse(Account.side('scout'));
    for(const k in settings)if(typeof v?.[k]==='boolean')prefs[k]=v[k]
   }catch{}
  }
  return prefs
 }
 function chirp(k){
  if(S.mute)return;
  const f={win:760,think:411,hello:640,shield:330,post:565,deliver:875,roll:270,enter:390}[k]||520;
  Snd.tone({f,mid:f*1.88,to:f*1.36,t:.16,v:.112});
  Snd.tone({f:f*1.32,to:f*.82,t:.12,at:.086,v:.065,type:'triangle'});
  Snd.voice('dot',k==='win'?'win':k==='scared'?'sad':k==='wow'?'bump':'hi',{v:.64,vx:''})
 }
 function tag(c){
  const cv=document.createElement('canvas');cv.width=420;cv.height=90;
  const ctx=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
  const s=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,fog:false}));
  s.scale.set(3,.64,1);s.renderOrder=9;s.frustumCulled=false;
  let frame=-1;
  s.flutter=(t,far)=>{
   const step=S.calm||far?0:Math.floor(t*9)%36;if(step===frame)return;frame=step;
   const q=.5+.48*Math.sin(step*Math.PI/18);
   ctx.clearRect(0,0,420,90);ctx.lineCap='round';
   const band=(color,w)=>{ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=w;ctx.moveTo(46,45);ctx.lineTo(374,45);ctx.stroke()};
   const grad=ctx.createLinearGradient(0,0,420,0);
   grad.addColorStop(0,'#ffa22c');grad.addColorStop(q,'#fff7b0');grad.addColorStop(1,'#ffb137');
   band('#854025',89);band(grad,81);band('#ff99bb',64);
   ctx.fillStyle='#592236';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 39px Fredoka,sans-serif';
   ctx.fillText('Dot · Cloud Scout',210,46,321);
   for(const x of [35,385]){ctx.fillStyle='#fff9dc';ctx.beginPath();for(let i=0;i<8;i++){
    const r=i%2?6:12+q*6;ctx.lineTo(x+Math.sin(i*Math.PI/4)*r,45+Math.cos(i*Math.PI/4)*r)
   }ctx.fill()}
   tex.needsUpdate=true
  };
  s.flutter(0);return s
 }
 function event(o,k,t,duration){
  if(o?.dot)o.dot.cue={k,t,duration}
 }
 function move(o,t,speed,local,house,ground=true){
  const d=o.dot;if(!d)return;
  const config=local?options():settings;
  d.home=false;
  d.ride=house&&(local?config.cloud:d.remoteRide);
  const e=d.cue,u=e?(t-e.t)/e.duration:0;
  d.action=e&&u>=0&&u<1?e.k:'';d.u=d.action?u:0;
  if(!d.action)d.cue=null;
  DotModel.prints(o,t,speed>.18&&ground&&o.root.visible,config.rainbow,config.flowers)
 }
 function home(o,active,win){
  if(!o?.dot)return;
  const elapsed=lastMove?(performance.now()-lastMove.time)/3500:1;
  if(lastMove&&active&&isDot()&&elapsed<1){
   o.dot.home=false;o.dot.action=lastMove.move;o.dot.u=elapsed;return
  }
  o.dot.home=active;o.dot.action=win?'win':'';o.dot.u=win?(performance.now()%2200)/2200:0
 }
 function eligible(mode,mod,net,demo,resume,rounds,player){
  return mode==='solo'&&!mod&&!net&&!demo&&!resume&&rounds.length===1&&
    !['isle','tut','myrace'].includes(rounds[0])&&player.you&&player.o.dot&&isDot()&&options().shield
 }
 function block(c,w){
  if(!c.shellReady||!c.o?.dot||!isDot()||c!==w.me||w.phase!=='run')return false;
  c.shellReady=false;c.safe=.72;
  event(c.o,'shield',w.clock,.85);w.puff(c.x,c.y+.62,c.z,7,true);
  chirp('shield');toast(tr('Shield used'));return true
 }
 // Render the real rig with the game's portrait renderer. No new WebGL context
 // per preview. Stop when the containing sheet closes or changes.
 function stage(canvas,action,loop=false){
  if(!gl||!Lobby.shooter){canvas.replaceWith(Object.assign(new Image(),{src:art,alt:'Dot',width:72}));return}
  const sc=new T.Scene(),cam=new T.OrthographicCamera(-4.6,4.6,2.05,-2.05,.1,32);
  Lobby.lights(sc);cam.position.set(0,2.35,10);cam.lookAt(0,1.49,0);
  const o=Pals.make({pal:'dot'});sc.add(o.root);
  const duo=action==='croaks'||action==='duet',frog=duo?Frog.make(Frog.outfit()):null;
  if(frog){sc.add(frog.root);frog.root.scale.setScalar(.81);frog.root.position.x=1.75}
  const ctx=canvas.getContext('2d');let last=-100;const start=performance.now();
  function done(){Pals.free(o.root);if(frog)Pals.free(frog.root)}
  function tick(now){
   if(!canvas.isConnected||open!=='scout'&&open!=='gifts'||canvas.stopScout)return done();
   if(document.hidden||now-last<42){requestAnimationFrame(tick);return}
   last=now;const t=(now-start)/1000;
   const u=S.calm?.5:loop?t%4/4:Math.min(1,t/3.2);
   const d=o.dot;d.u=u;d.action=duo?(action==='duet'?'win':'hello'):action;
   d.ride=action==='ride';
   o.root.position.x=duo?-1.64:action==='deliver'?-2.6+Math.min(1,u*2)*2:action==='roll'?u*5-2.5:0;
   o.root.rotation.y=-.12;
   if(frog){
    Frog.pose(frog,action==='duet'?'dance':'cheer',S.calm?1:t);
    frog.root.rotation.y=-.36;frog.root.position.y=S.calm?0:Math.abs(Math.sin(t*5))*.22
   }
   Pals.sway(o,t,.1,0);
   const renderer=Lobby.shooter(canvas.width,canvas.height);renderer.setClearColor(0,0);
   renderer.render(sc,cam);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(renderer.domElement,0,0);
   if(S.calm||!loop&&u>=1)return done();
   requestAnimationFrame(tick)
  }
  tick(start)
 }
 const canvas='<canvas class="scStage" width="540" height="240" aria-hidden="true"></canvas>';
 function delivery(B){
  const el=document.createElement('div');el.className='scDelivery';el.innerHTML=canvas;
  B.querySelector('.gopen').prepend(el);stage(el.firstChild,'deliver');chirp('deliver')
 }
 const tr=k=>ScoutWords.text(k);
 const powerKeys=['rainbow','flowers','cloud','shield','sniff'];
 const moves=['hello','sleep','wow','happy','win','think','scared','bug','roll','croaks','duet','deliver'];
 const rpc=(act,x={})=>Account.rpc('scout',{s:Account.session,act,x});
 function panel(B,F,title){
  const dot=isDot(),user=Account.session;
  title(tr(dot?'Scout Panel':'Expeditions'));
  B.innerHTML='<div class="scPage"><div class="scHunt" aria-live="polite"></div><div class="scTools"></div></div>';
  const root=B.firstChild,box=root.firstChild,tools=root.lastChild;
  const active=()=>root.isConnected&&open==='scout'&&Account.session===user;
  const button=(k,text,cls='')=>'<button type="button" class="puff '+cls+'" data-go="'+k+'">'+text+'</button>';
  const hero=(title,copy,cta='')=>'<div class="scHero">'+seal+'<div><b>'+title+'</b><small>'+copy+'</small></div>'+cta+'</div>';
  if(!user){box.innerHTML=hero('Dot',tr('Sign in'));return}
  let state=null,busy=false;
  async function update(act,x){
   if(busy||!active())return;busy=true;
   box.setAttribute('aria-busy','true');
   const r=await rpc(act,x);
   if(!active())return;
   busy=false;box.removeAttribute('aria-busy');
   if(r.e){
    if(r.e==='expired')return update('read');
    if(act==='read')box.innerHTML=hero('Dot',tr('Try later'),button('read',tr('Refresh')));
    else toast(tr(r.e==='slow'?'Try later':'Unavailable'));
    return
   }
   if(act==='find'&&r.active&&!r.found&&r.step===state.step&&r.step<3){
    Snd.play('no');box.querySelector('.scClue').textContent=tr('Try again')+' '+tr('clue'+r.item);return
   }
   state=r;render();
   if(r.gift){chirp('win');News.mine()}
   else if(r.found||act==='start')chirp('think')
   if(act==='start'||r.found)box.scrollIntoView({block:'nearest'})
  }
  function render(){
   const r=state;
   if(!r.active){
    box.innerHTML=hero(tr('Expeditions'),tr('Brief'),dot?button('confirm',tr('Start'),'mint'):button('read',tr('Refresh')));return
   }
   if(r.step===3){
    box.innerHTML=hero(tr('Complete'),tr('Reward'),button('gift',tr('Gifts'),'mint'));return
   }
   const hours=Math.max(1,Math.ceil((Date.parse(r.ends)-Account.now())/36e5));
   box.innerHTML='<div class="scHead">'+seal+'<div><small>'+tr('Expeditions')+' · '+(r.step+1)+' / 3 · '+hours+' h</small><b class="scClue">'+tr('clue'+r.item)+'</b></div>'+
    (dot&&options().sniff?button('sniff','<span class="scEyes"></span>'+tr('sniff')):'')+'</div>'+ScoutMap.field(r.id,r.step)+'<small class="scPrize">'+tr('Brief')+'</small>';
  }
  box.onclick=e=>{
   const b=e.target.closest('button');if(!b||busy||!active())return;
   const k=b.dataset.go;
   if(k==='confirm'){box.innerHTML=hero(tr('Start'),tr('Confirm'),button('start',tr('Go'),'mint')+button('cancel',tr('Cancel')));return}
   if(k==='cancel'){render();return}
   if(k==='gift'){b.disabled=true;News.mine().then(()=>{if(active())into('gifts')});return}
   if(k==='start'||k==='read'){update(k);return}
   if(k==='sniff'&&dot&&options().sniff){
    chirp('think');preview('sniff');const item=box.querySelector('[data-find="'+state.item+'"]');
    item?.classList.add('lit');b.classList.add('lit');return
   }
   if(b.dataset.find!==undefined)update('find',{id:state.id,step:state.step,item:+b.dataset.find})
  };
  box.innerHTML=hero('Dot','…');update('read');
  if(!dot)return;
  const config=options();
  tools.innerHTML='<div class="scStudio"><div class="scTheatre">'+canvas+'<strong></strong></div><div class="scMoves">'+moves.map(k=>button(k,tr(k))).join('')+'</div></div>'+
   '<h3>'+tr('Powers')+'</h3><div class="scOptions">'+powerKeys.map(k=>'<button class="puff" data-power="'+k+'" aria-pressed="'+config[k]+'"><b>'+tr(k)+'</b><small>'+tr(k+'Tip')+'</small></button>').join('')+'</div>'+
   '<h3>Cloud HQ · '+tr('Post')+'</h3><div class="scPost"><select aria-label="'+tr('Post')+'">'+[1,2,5,11,15].map(k=>'<option value="'+k+'">'+PalLanguage.t(House.NEWS[k])+'</option>').join('')+'</select>'+button('post',tr('Post'),'mint')+'</div>';
  const theatre=tools.querySelector('.scTheatre');
  function preview(k){
   theatre.innerHTML=canvas+'<strong>'+tr(k)+'</strong>';stage(theatre.firstChild,k,true);
   for(const b of tools.querySelectorAll('.scMoves button'))b.setAttribute('aria-pressed',b.dataset.go===k)
  }
  preview('hello');
  tools.onclick=async e=>{
   const b=e.target.closest('button');if(!b||!active()||!isDot())return;
   const key=b.dataset.power,k=b.dataset.go;
   if(key){
    config[key]=!config[key];Account.side('scout',JSON.stringify(config));b.setAttribute('aria-pressed',config[key]);
    if(key==='sniff'&&state)render();
    if(key==='cloud')preview(config.cloud?'ride':'hello');
    Snd.play('tap');return
   }
   if(k==='post'){
    b.disabled=true;
    const r=await rpc('post',{k:+tools.querySelector('select').value});
    if(!active())return;b.disabled=false;
    toast(tr(r.ok?'Posted':r.e==='slow'?'Try later':'Unavailable'));
    if(r.ok)chirp('post');return
   }
   if(moves.includes(k)){
    preview(k);chirp(k);theatre.scrollIntoView({block:'nearest'});
    lastMove={move:k==='croaks'?'hello':k==='duet'?'win':k,time:performance.now()}
   }
  }
 }
 return {tag,options,move,event,eligible,block,home,delivery,panel,tr,chirp}
})();
