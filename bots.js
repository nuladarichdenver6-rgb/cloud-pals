// Each game's own bot still decides the objective. This layer controls how a
// bot notices changes, uses its stick, and adjusts after a mistake.
const BotPlay=(()=>{
 const styles=[
  // risk, patience, spacing, preferred category
  [.82,.34,.37,'Race'],[.25,.82,.95,'Survive'],[.92,.23,.25,'Arena'],
  [.55,.62,.83,'Team'],[.44,.88,.64,'Brain'],[.68,.29,.53,'Quick'],[.5,.7,.65,'Skill']
 ];
 const lanes=new Set(['dash','tdash','relay','doors','myrace','noodle']);
 const spacing=new Set(['paint','coins','tcoins','snowman','mole','gifts','starfall','eggs','mail','chairs','soccer','deliver','pizzas']);
 const drivers=new Set(['karts','sled','flume','bpop','carts','planes','glide','belly','boat','marble']);
 const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
 // Independent stream. Sampling a different number of steering corrections
 // must not change the next obstacle, pickup, or teammate's random sequence.
 function sample(p){
  let a=p.seed;a^=a<<13;a^=a>>>17;a^=a<<5;p.seed=a>>>0;
  return p.seed/4294967296
 }
 function begin(c,W,slot){
  let id=Math.imul(slot+1,0x9e3779b1);
  const name=c.name||'';
  for(let i=0;i<name.length;i++)id=Math.imul(id^name.charCodeAt(i),16777619);
  id=(id^(id>>>16))>>>0;
  const [risk,wait,space,favorite]=styles[id%styles.length],g=W.G;
  const level=bound(c.sk??.5,0,1),race=lanes.has(g.id),drive=drivers.has(g.id);
  const p=c.pilot={keys:!!(id&256),risk,wait,space,level,seed:(id^W.seed)||1,side:id&128?1:-1,
   race,drive,spread:race||spacing.has(g.id),quick:g.cat==='Survive'||g.cat==='Skill'||!!g.ride,
   read:.095+.112*(1-level)+.064*wait,aim:((id>>>10)%101-50)*.00055,
   x:0,z:0,lean:0,offset:0,tempo:1,next:0,scan:0,evade:0,
   lastX:c.x,lastZ:c.z,hurt:false,focus:0,hesitate:0,wallAt:0};
  c.skill=bound(c.skill+(favorite===g.cat?.044:-.007),.52,.985);
  c.lag=p.read*(.75+sample(p)*.95);
  c.lane=bound(c.lane*.67+p.side*(.13+space*.17),-1,1);
  p.scan=sample(p)*.12;p.social=6+sample(p)*22;
  p.chatty=(id>>>20)%5===0;p.wallAt=0;
  p.focus=1+sample(p)*3;
  c.esc=c.avo=c.ws=null;c.wt=c.avt=c.aw=c.at0=c.turns=0;
  c.ax=c.q0=undefined;c.bad=null;c.escT=-10;
  return p
 }
 // Look at the projected paths of nearby runners, not their private targets.
 // A faster runner passes on one side and keeps that choice for the whole pass.
 function pass(c,p,W,x,z){
  let best=3.1,veer=0;
  for(const e of W.players){
   if(e===c||e.done||e.out||e.tw||Math.abs(e.y-c.y)>1.1)continue;
   const dx=e.x-c.x,dz=e.z-c.z,d=dx*x+dz*z;
   if(d<.12||d>=best||dx*dx+dz*dz>10)continue;
   const across=(dx+e.vx*.14)*z-(dz+e.vz*.14)*x;
   if(Math.abs(across)>1.14)continue;
   best=d;
   if(!p.evade)p.passSide=Math.abs(across)<.2?p.side:across>0?-1:1;
   p.evade=.38;
   veer=p.passSide*(1-Math.abs(across)/1.14)*(1-d/3.3)*(.21+.44*p.space)
  }
  p.offset=veer
 }
 // Choose a lane at a junction and stick to it through the obstacle.
 function lane(c,W,width){
  const p=c.pilot;
  let choice=0,best=Infinity;
  for(let i=-1;i<=1;i++){
   const x=i*width;
   let cost=Math.abs(x-c.x)*.28+Math.abs(i-c.lane)*.56+sample(p)*1.6;
   for(const e of W.players){
    if(e===c||e.done||e.out||Math.abs(e.z-c.z)>6)continue;
    if(Math.abs(e.x+e.vx*.16-x)<1.15)cost+=p.space
   }
   if(cost<best){choice=i;best=cost}
  }
  return choice
 }
 function steer(c,p,W,o,dt,floorOk){
  const length=Math.sqrt(o.x*o.x+o.z*o.z);
  if(c.stun>0||c.dive>0){
   p.hurt=true;p.x=p.z=p.offset=0;
   const k=c.pace/Math.max(1,length);o.x*=k;o.z*=k;return
  }
  if(p.hurt||Math.abs(c.x-p.lastX)>4||Math.abs(c.z-p.lastZ)>4){
   p.hurt=false;p.focus=2.6;p.lean=p.offset=p.hesitate=p.x=p.z=0;
   p.scan=0;p.next=0;p.tempo=1
  }
  p.lastX=c.x;p.lastZ=c.z;
  if(length<.001){p.x=p.z=p.offset=0;return}
  const x=o.x/length,z=o.z/length;
  const clear=c.on&&!c.esc&&!c.wt&&!o.jump&&!o.dive;
  const precise=p.quick||c.esc||c.wt||!c.on||o.jump||o.dive||length<.69;
  p.evade=Math.max(0,p.evade-dt);
  if((p.next-=dt)<=0){
   p.next=p.read*(.9+sample(p)*.65);
   p.lean=(sample(p)-.5)*(.025+.12*(1-p.level))*(p.drive?.38:1);
   p.tempo=.97+.03*sample(p);
   // Keep a steady stride between decisions.
  }
  if(clear&&p.spread&&(p.scan-=dt)<=0){
   p.scan=.09+.06*sample(p);
   pass(c,p,W,x,z)
  }
  const near=c.gt===W.clock&&(c.gx-c.x)**2+(c.gz-c.z)**2<2.25;
  let turn=precise||near?0:p.lean+p.offset;
  if(turn&&p.race){
   if(!p.groundAt||W.time>=p.groundAt||p.gx*x+p.gz*z<.94){
    p.safeLine=floorOk(c,x+z*turn,z-x*turn,1.15);
    p.groundAt=W.time+.065;p.gx=x;p.gz=z
   }
   if(!p.safeLine)turn=0
  }
  // Smooth shallow turns. Release immediately when stopping, diving, lining
  // up a jump or reacting to a hazard. Never exceed the normal stick radius.
  let gain=precise||near?1:Math.min(1,dt*(p.drive?20:13+10*p.level+4*p.risk));
  const sprint=p.race&&Math.abs(c.z-(W.rev?0:W.finishZ))<7;
  let tx=x+z*turn,tz=z-x*turn;
  // Keyboard players commit to a direction for a short beat on open ground.
  // Keep analog aim for obstacles, ledges, driving and close-range actions.
  if(!precise&&!near&&!p.drive&&clear&&!sprint){
   if(p.keys){
    const rising=Math.abs(tx)>.42,forward=Math.abs(tz)>.42;
    const k=rising&&forward?.70710678:1;
    const ax=rising?Math.sign(tx)*k:0,az=forward?Math.sign(tz)*k:0;
    if(p.keyUntil>W.time&&p.kx*tx+p.kz*tz>.97){
     tx=p.kx;tz=p.kz
    }else if(ax*x+az*z>.975&&(!p.race||floorOk(c,ax,az,1.25))){
     p.kx=tx=ax;p.kz=tz=az;p.keyUntil=W.time+p.read*.56
    }
    gain=Math.min(1,dt*39)
   }else{
    gain=1-Math.exp(-dt*(15+9*p.level));
    if(p.x*x+p.z*z<.3)gain=1
   }
  }
  if(!p.x&&!p.z)gain=1;
  p.x+=(tx-p.x)*gain;p.z+=(tz-p.z)*gain;
  // A runner copies a take-off only on the same lane and a safe landing.
  if(p.race&&clear&&c.cool<=0&&W.time>1&&W.time>=(p.observeAt||0)){
   p.observeAt=W.time+.095;
   const lead=W.players.find(e=>{
    if(e===c||(!e.you&&!e.net)||e.out||e.done||e.stun)return false;
    const a=e.x-c.x,b=e.z-c.z,d=a*x+b*z;
    return d>.32&&d<2.3&&Math.abs(a*z-b*x)<.86&&Math.abs(e.y-c.y)<1.45&&(e.vy>3||e.dive>0)
   });
   if(lead&&floorOk(c,x,z,3.1)&&sample(p)<.42+.33*p.level){
    if(lead.vy>3)o.jump=true;
    else if(sprint&&lead.dive>0)o.dive=true;
    p.observeAt=W.time+.8
   }
  }
  const pace=precise||near?c.pace:sprint?1:Math.min(1,c.pace*(p.tempo+.042*p.risk));
  const scale=Math.min(1,length)*pace/Math.max(1,Math.sqrt(p.x*p.x+p.z*p.z));
  o.x=p.x*scale;o.z=p.z*scale
 }
 return {begin,steer,sample,lane}
})();

// Anticipate the next crossing from the motion already observed. These
// controllers use the same press handlers as a tap on the jump button.
const BotTiming=(()=>{
 const jitter=p=>(BotPlay.sample(p)+BotPlay.sample(p)-1)*(.055+.135*(1-p.level))+p.aim;
 function clock(c,dt,o,W){
  const s=W.s,q=c.s,p=c.pilot;
  if(s.st!=='go'||q.hit!==undefined)return;
  const angle=this.off(s.th-s.tg);
  if(q.round!==s.go){
   q.round=s.go;q.angle=angle;q.due=0;q.speed=0;
   q.waitTurn=BotPlay.sample(p)<p.wait*.46;q.bias=jitter(p);
   return
  }
  const speed=this.off(angle-q.angle)/dt;
  q.speed+=(speed-q.speed)*Math.min(1,dt*26);
  if(q.angle*angle<=0&&Math.abs(angle)<1)q.waitTurn=false;
  q.angle=angle;
  if(q.waitTurn||s.t<p.read)return;
  if(!q.due&&Math.abs(q.speed)>.1){
   const t=-angle/q.speed;
   if(t>=0&&t<.18)q.due=s.t+t+q.bias
  }
  if(q.due&&s.t>=q.due)this.press(c,W)
 }
 function stack(c,dt,o,W){
  const q=c.s,t=W.s.tw[q.slot],p=c.pilot;
  if(!t||t.done||t.wait>0)return;
  const gap=t.l[t.n-1].x-this.sw(t,W.M);
  if(q.at2===undefined){
   q.at2=0;q.bias=jitter(p)*.92;q.prev=gap;q.scan=p.read*(1+p.wait);
   q.skip=BotPlay.sample(p)<.35*p.wait
  }
  const v=(q.prev-gap)/dt;
  if(gap*q.prev<=0)q.skip=false;
  q.prev=gap;
  if(!q.at2&&t.t>=q.scan&&!q.skip){
   const lead=Math.abs(v)>.1?gap/v:1;
   if((lead>=0&&lead<.125)||Math.abs(gap)<.05)q.at2=t.t+Math.max(0,Math.min(.12,lead)+q.bias);
   else if(t.t>3.6)q.at2=t.t
  }
  if(q.at2&&t.t>=q.at2)this.press(c,W)
 }
 return {clock,stack}
})();

// Board decisions are made at reading/tapping speed, never at render speed.
// No score writes: a choice must pass the board's own input and timer rules.
const BotBoard=(()=>{
 const {sample}=BotPlay;
 const take=(l,p)=>l[Math.floor(sample(p)*l.length)];
 function memory(g,W,q,p){
  const unseen=[],free=[],pairs=new Map(),first=q.o[0];
  for(let i=0;i<q.u.length;i++){
   if(q.u[i]||i===first)continue;
   free.push(i);
   const face=p.faces[i];
   if(face===undefined){unseen.push(i);continue}
   if(first!==undefined&&face===p.faces[first])return i;
   if(first===undefined&&pairs.has(face))return pairs.get(face);
   pairs.set(face,i)
  }
  return take(unseen.length?unseen:free,p)
 }
 function spot(g,W,q,p){
  const b=W.s.B[q.n%12],list=[];
  for(let i=0;i<b.it.length;i++){
   if(q.fd.includes(i))continue;
   const x=b.it[i],y=b.o[i];
   if(y.no||x.k!==y.k||x.a!==y.a||x.f!==y.f||x.r!==y.r)list.push(i)
  }
  return take(list,p)
 }
 function oddone(g,W,q,p){
  const l=W.s.B[q.n%60].l,seen=new Map();
  for(let i=0;i<l.length;i++){
   const a=l[i],key=[a.k,a.a,a.f,a.z].join('/');
   seen.set(key,seen.has(key)?-1:i)
  }
  for(const i of seen.values())if(i>=0)return i
 }
 // Match the displayed colour and drop count to a recipe once per board.
 const recipes=new Map();
 function mixlab(g,W,q,p){
  const target=W.s.B[q.n%30].a,n=target.reduce((a,b)=>a+b,0);
  const paint=g.col(target),key=n+'-'+paint;
  if(!recipes.has(key)){
   for(let r=0;r<=n;r++)for(let y=0;y<=n-r;y++)for(let b=0;b<=n-r-y;b++){
    const a=[r,y,b,n-r-y-b];
    if(g.col(a)===paint)recipes.set(key,a)
   }
  }
  const recipe=recipes.get(key);
  if(!recipe)return 0;
  for(let i=0;i<4;i++)if(q.m[i]<recipe[i])return i
 }
 // Trace a path through the visible pipe shapes, starting at the inlet.
 // Use only the two end rows, never the generator's path. Cache the plan
 // for players on the same board and rotate just one tile at a time.
 const routes=new WeakMap();
 function trace(g,b){
  const plan=[],taken=new Uint8Array(b.m.length);
  let budget=1800;
  function walk(i,entry,exit,lo,hi){
   if(--budget<0||taken[i])return false;
   const x=i%b.w,y=Math.floor(i/b.w);
   taken[i]=1;
   const visible=g.tr(b.m[i],b.r[i]);
   for(let turn=0;turn<(b.fz[i]?1:4);turn++){
    const mask=g.tr(visible,turn);
    if(!(mask&(1<<entry)))continue;
    const dir=Math.log2(mask^(1<<entry)),nx=x+g.D4[dir][0],ny=y+g.D4[dir][1];
    if(ny<lo||ny>=hi||nx<0)continue;
    plan.push({i,mask});
    if(nx===b.w?ny===exit:walk(ny*b.w+nx,(dir+2)%4,exit,lo,hi))return true;
    plan.pop()
   }
   taken[i]=0;
   return false
  }
  const h=b.h/b.ways.length;
  b.ways.forEach(({a,b:exit},j)=>walk(a*b.w,3,exit,j*h,(j+1)*h));
  return plan
 }
 function pipes(g,W,q,p){
  const b=W.s.B[q.n%16];
  if(!routes.has(b))routes.set(b,trace(g,b));
  for(const {i,mask} of routes.get(b))if(g.tr(b.m[i],q.r[i])!==mask)return i
 }
 const choose={memory,spot,oddone,mixlab,pipes};
 function play(c,dt,o,W){
  const q=c.s,p=c.pilot,id=this.id;
  if(q.n===undefined)return;
  if(p.board!==q.n){
   p.board=q.n;p.delay=0;
   if(id==='memory'){
    p.faces=[];
    if(q.pk>0)for(let i=0;i<q.l.length;i++)if(sample(p)<.18+.58*p.level)p.faces[i]=q.l[i]
   }
  }
  if(q.pk>0||q.tu>0||q.lk>0||q.ok>0||q.sl>0||q.dn>0)return;
  if(id==='memory'&&q.sw&&p.switch!==q.sw){
   p.switch=q.sw;const [a,b]=q.sw;
   if(sample(p)<.4+.52*p.level)[p.faces[a],p.faces[b]]=[p.faces[b],p.faces[a]];
   else p.faces[a]=p.faces[b]=undefined
  }
  if(!p.delay){
   const [fast,slow]=this.need(W,q.n),effort=fast+(slow-fast)*(1-p.level);
   const taps=id==='memory'?4:id==='mixlab'?3:id==='pipes'?12+Math.min(q.n,4)*1.6:1;
   p.delay=Math.max(.19,effort/taps*(.68+sample(p)*.49+p.wait*.16))
  }
  if((p.delay-=dt)>0)return;
  p.delay=0;
  const hot=this.hot(W,q);
  let i=choose[id](this,W,q,p);
  if(id!=='memory'&&sample(p)<(.021+.15*(1-p.level))*(id==='pipes'?.32:1)){
   i=Math.floor(sample(p)*(id==='mixlab'?(W.M.k===1?4:3):hot.length))
  }
  if(!hot[i])return;
  const [x,y,w,h]=hot[i];
  this.tap(c,W,x+w*.5,y+h*.5);
  if(id==='memory')p.faces[i]=q.l[i]
 }
 return {play}
})();
