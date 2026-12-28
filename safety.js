'use strict';
const PalSafety=(()=>{
 const {show,close,esc,field,val,say,q,after,rpc,errors}=PalSheet;
 const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
 let stopped=false,dev='',polling=false;
 function device(){if(!dev){dev=hex();try{const old=localStorage.getItem('cp_device_proof');if(/^[0-9a-f]{64}$/.test(old))dev=old;else localStorage.setItem('cp_device_proof',dev)}catch{}}return dev}
 async function gate(){
   if(stopped||polling||document.hidden)return;polling=true;
   try{const r=await Account.rpc('safety',{s:Account.session,act:'gate',x:{device:device()}});
   if(r.e==='network'){
     stopped=true;close();const h=document.getElementById('networkHold');h.hidden=false;
     h.innerHTML=`<section><strong>Network blocked</strong><p>Cloud Pals is unavailable on this connection${r.until?' until '+esc(new Date(r.until).toLocaleString()):''}.</p><button>Check again</button></section>`;h.querySelector('button').onclick=()=>location.reload()
   }}finally{polling=false}
 }
 function start(){gate();setInterval(gate,65000);document.addEventListener('visibilitychange',gate)}
 function allow(){show('Approve a device',btn=>'<p>Only enter a number shown on your own device. This lets it change your password.</p>'+field('pin','Six digits',6)+btn('Approve my device',async()=>{if(await rpc('safety','allow',{device:device(),pin:val('pin')}))show('Device approved',()=>'<p>Finish on the other device.</p>')},'green'));q('input').inputMode='numeric'}
 function recover(name,done){
   const ticket={device:device(),key:hex()},call=(a,x)=>rpc('safety',a,{...ticket,...x});
   const begin=()=>show('Find your account',btn=>field('name','Username',20,'text',name)+btn('Continue',()=>{name=val('name');if(!name)return say('Enter a username.');return challenge()},'green'));
   async function challenge(){
     const r=await call('puzzle',{name});if(!r)return;
     show('Human check',btn=>`<canvas width="94" height="28" aria-label="Five digits"></canvas>${field('digits','Type the five numbers',5)}${btn('New numbers',challenge)}${btn('Check',async()=>{
       const t=await call('solve',{id:r.id,digits:val('digits')});if(!t){if(q('canvas')){await challenge();say('Try again with the new numbers.')}return}ticket.id=t.id;choices()
     },'green')}`,begin);
     q('input').inputMode='numeric';const g=q('canvas').getContext('2d');g.fillStyle='#443228';for(let i=0;i<r.pic.length;i++)if(r.pic[i]==='1')g.fillRect(i%94,Math.floor(i/94),1,1)
   }
   function choices(){show('Forgot password',btn=>`<div class="psChoices">
     ${btn('Reset Password',async()=>{if(await call('staff'))wait()},'green')}<small>Ask staff for help on a device you used before.</small>
     ${btn('Enter The Code',()=>finish(true),'blue')}<small>Use your saved recovery code.</small>
     ${btn('Use another device',async()=>{const r=await call('pair');if(r)wait(r.pin)})}<small>Approve from a device that’s still signed in.</small></div>`,begin)}
   function wait(pin){
     show('Waiting for approval',()=>pin?`<strong>${esc(pin)}</strong><p>On your other device, open Settings → Account and choose Approve a device. Keep this number private.</p>`:'<p>Staff can now review your request. Keep this screen open. Requests expire in 12 minutes.</p>',begin);
     const check=async()=>{const r=await call('status');if(!r)return;
       if(r.stage==='ready')return finish(false);if(r.stage==='denied')return say('Request declined. Try your recovery code.');
       if(r.stage==='check')return verify();after(5000,check)};
     after(3000,check)
   }
   function verify(){show('One last check',btn=>`<p>Which pal did you last wear?</p><select name="pal" aria-label="Last pal"><option value="">Pick a pal</option>${ALL.filter(p=>p.kind==='pal').map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select>${btn('Confirm',async()=>{if(val('pal')&&await call('verify',{pal:val('pal')}))finish(false)},'green')}`,begin)}
   function finish(code){show('New password',btn=>(code?field('code','Recovery code',32):'')+field('pw','New password',80,'password')+field('again','Type it again',80,'password')+btn('Save password',async()=>{
     const p=q('[name=pw]').value,why=Account.passSays(p,name);if(why)return say(why);
     if(q('[name=again]').value!==p)return say('Passwords don’t match.');
     const r=await Account.recoverVerified(name,{...ticket,code:code?val('code'):null},p);
     if(!r.ok)return say(errors[r.e]||r.why||'Try again.');close();done(r)
   },'green'),code?choices:begin)}
   begin()
 }
 return{recover,start,allow,get stopped(){return stopped}};
})();
const SafetyDesk=(()=>{
 const {show,esc,field,val,say,q,rpc}=PalSheet,call=(a,x)=>Guard.pre?(say('Exit pretend mode first.'),null):rpc('safety',a,x);
 const row=s=>'<div class="psRow">'+s+'</div>',date=d=>d?esc(new Date(d).toLocaleString()):'Permanent';
 function home(){const owner=StaffAccess.role()==='owner';show('Player safety',btn=>btn('Recovery & logo requests',queue,'green')+(owner?btn('Network bans & history',history,'blue')+row(field('user','Player username')+btn('Find player',()=>lookup(val('user')))):'')+'<p>Approving recovery still requires a check on the original device.</p>')}
 async function queue(){const r=await call('queue');if(!r)return;
   const act=async(a,id)=>{if(await call(a,{id}))return queue()};
   show('Review requests',btn=>btn('Refresh',queue)+'<h3>Account recovery</h3>'+(r.requests.map(t=>row(`<span>${esc(t.n)}<small>Expires ${date(t.until)}</small></span>`+btn('Approve',()=>act('approve',t.id),'green')+btn('Decline',()=>act('deny',t.id)))).join('')||'<p>No requests.</p>')+'<h3>Logos</h3>'+(r.logos.map(t=>row(`<img alt="Submitted logo" src="${Logo.url(t.logo,144)}"><span>${esc(t.n)}</span>`+btn('Keep',()=>act('safe',t.id),'green')+btn('Replace',()=>act('replace',t.id)))).join('')||'<p>No logos waiting.</p>'),home)
 }
 async function history(){const r=await call('bans');if(!r)return;
   show('Network bans',btn=>(r.bans.map(t=>row(`<span>${esc(t.n)} · ${date(t.until)}<small>${esc(t.why)}</small></span>`+btn('Lift ban',()=>show('Lift this ban?',go=>go('Lift ban',async()=>{if(await call('lift',{id:t.id}))return history()},'green'),history)))).join('')||'<p>No active bans.</p>')+'<h3>Recent decisions</h3>'+r.audit.map(t=>row(`<span>${esc(t.action)} · ${esc(t.n)}<small>${date(t.at)} ${esc(t.why)}</small></span>`)).join(''),home)
 }
 async function lookup(name){const r=await call('lookup',{name});if(!r)return;
   const names={rename:'Change name',clear:'Reset progress',terminate:'Terminate account',ban:'Ban network'};
   const back=()=>lookup(r.n);
   show(r.n,btn=>row(field('next','New username',20,'text',r.idea)+btn('Shuffle',back)+btn('Change name',()=>confirmAction('rename',val('next')),'green'))+btn(names.clear,()=>confirmAction('clear'))+btn(names.terminate,()=>confirmAction('terminate'),'red')+(r.network?btn(names.ban,()=>confirmAction('ban'),'red'):'<p>No recent network available.</p>'),home);
   function confirmAction(act,next){
     const desc={rename:'New name — '+esc(next),clear:'Resets level, rank, match stats and tower times. Keeps cosmetics, club ownership and balances.',terminate:'Permanently closes access and removes the public profile. Ownership stays locked. This cannot be undone.',ban:'Blocks everyone sharing this public IP, including other households on a shared provider.'};
     show(names[act],btn=>`<b>${esc(r.n)}</b><p>${desc[act]}</p>${act==='ban'?'<select name="hours" aria-label="Duration"><option value="1">1 hour</option><option value="24">1 day</option><option value="168">7 days</option><option value="720">30 days</option><option value="0">Permanent</option></select><label><input type="checkbox" name="shared"> I understand this affects other players.</label>':''}${field('why','Reason',120)}${field('confirm','Type '+r.n+' to confirm')}${btn('Review',()=>{
       const details={id:r.id,name:r.n,new:next,why:val('why'),confirm:val('confirm'),hours:act==='ban'?+val('hours'):null,shared:!!q('[name=shared]')?.checked};
       if(details.confirm!==r.n||details.why.length<4||act==='ban'&&!details.shared)return say('Complete every field and check the name.');
       show('Final check',go=>`<p>${esc(r.n)} · ${desc[act]} ${act==='ban'?details.hours?details.hours+' hours':'Permanent':''}</p><p>${esc(details.why)}</p>${go(names[act],async()=>{if(await call(act,details)){home();say('Saved.')}} ,'red')}`,back)
     })}`,back)
   }
 }
 return{home};
})();