'use strict';
const PalSafety=(()=>{
 const {show,close,esc,field,val,say,q,after,rpc,errors}=PalSheet;
 const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
 let stopped=false,dev='',polling=false,rerun=false;
 function device(){if(!dev){dev=hex();try{const old=localStorage.getItem('cp_device_proof');if(/^[0-9a-f]{64}$/.test(old))dev=old;else localStorage.setItem('cp_device_proof',dev)}catch{}}return dev}
 async function gate(){
   if(stopped||document.hidden)return;
   if(polling){rerun=true;return}polling=true;
   try{const r=await Account.rpc('safety',{s:Account.session,act:'gate',x:{device:device()}});
   if(!r.e)ManualRecovery.alertBadge(r.valid?r.alert:null);
   if(r.e==='network'){
     stopped=true;close();const h=document.getElementById('networkHold');h.hidden=false;
     h.innerHTML=`<section><strong>Network blocked</strong><p>Cloud Pals is unavailable on this connection${r.until?' until '+esc(new Date(r.until).toLocaleString()):''}.</p><button>Check again</button></section>`;h.querySelector('button').onclick=()=>location.reload()
   }}finally{polling=false;if(rerun){rerun=false;gate()}}
 }
 function start(){gate();setInterval(gate,65000);document.addEventListener('visibilitychange',gate)}
 function allow(){show('Approve a device',btn=>'<p>Only enter a number shown on your own device. This lets it change your password.</p>'+field('pin','Six digits',6)+btn('Approve my device',async()=>{if(await rpc('safety','allow',{device:device(),pin:val('pin')}))show('Device approved',()=>'<p>Finish on the other device.</p>')},'green'));q('input').inputMode='numeric'}
 // Offline human checks stay in this browser. Only the saved code proves ownership.
 function devicePuzzle(){
   const bytes=crypto.getRandomValues(new Uint8Array(8));
   const digits=Array.from(bytes.slice(0,5),n=>2+n%8).join('');
   const count=2+bytes[5]%4,big=1+bytes[6]%4,square=1+bytes[7]%4;
   function paint(g,i){
     if(!i){g.font='bold 21px sans-serif';g.textAlign='center';g.fillText(digits,47,22);return}
     const n=i===1?count:4;
     for(let k=1;k<=n;k++){
       const x=47+(k-(n+1)/2)*(i===1?17:23);
       if(i===3&&k===square)g.fillRect(x-8,6,16,16);
       else{g.beginPath();g.arc(x,14,i===3?8:i===2&&k===big?10:5,0,2*Math.PI);g.fill()}
     }
   }
   return{paint,matches:answer=>answer===digits+count+big+square}
 }
 const pendingKey='cp_reset_request';
 function pending(){
   try{
     const p=JSON.parse(localStorage.getItem(pendingKey));
     if(p&&typeof p.name==='string'&&p.name.length<=20&&/^[a-f0-9-]{36}$/.test(p.id)&&/^[a-f0-9]{64}$/.test(p.key)&&p.expiry>Date.now())return p;
     localStorage.removeItem(pendingKey)
   }catch{}
 }
 function resume(done){
   const p=pending();
   if(p&&!Account.me&&!stopped)recover(p.name,done,p)
 }
 function recover(name,done,prior){
   const ticket={device:device(),key:prior?prior.key:hex()},call=(a,x)=>rpc('safety',a,{...ticket,...x});
   function forget(){try{if(pending()?.id===ticket.id)localStorage.removeItem(pendingKey)}catch{}}
   function remember(until){
     try{
       const expiry=Date.parse(until);
       if(!Number.isFinite(expiry))return false;
       localStorage.setItem(pendingKey,JSON.stringify({name,id:ticket.id,key:ticket.key,expiry}));
       return pending()?.id===ticket.id
     }catch{return false}
   }
   let local=false,direct=false;
   const manual=ManualRecovery.flow({call,proof:()=>({key:ticket.key,device:ticket.device}),remember,forget,begin,temporary,finish,question});
   function begin(){
     const saved=pending();
     show('Find your account',btn=>(saved?btn('Resume request',()=>resume(done),'blue'):'')+field('name','Username',20,'text',name)+btn('Continue',()=>{
       name=val('name');if(!name)return say('Enter a username.');
       if(!Account.hasDeviceAccount(name))return startChecks(false);
       show('Choose your account',b=>`<p>There’s a save for <b>${esc(name)}</b> in this browser.</p>
        <footer>${b('Reset Password',()=>startChecks(true),'green')}${b('Use online account',()=>startChecks(false),'blue')}</footer>
        <small>Reset this device-only save with its recovery code. Choose online only for a separate cloud account.</small>`,begin)
     },'green')+btn('Confirm a request',()=>ManualRecovery.link(device,begin,false,val('name')),'blue')+'<small>Use this browser to confirm a reset started on another device.</small>')
   }
   function startChecks(onDevice){
     local=onDevice;direct=false;delete ticket.id;return challenge()
   }
   async function challenge(retry=false){
     const r=local?devicePuzzle():await call('puzzle',{name});if(!r)return;
     if(!local&&(!Array.isArray(r.pics)||r.pics.length!==4))return say('Refresh Cloud Pals and try again.');
     const prompts=['Type the five numbers','How many dots do you see?','Which dot is biggest?','Where is the square?'];
     const answers=[];
     function page(i){
       const title='Human check · '+(i+1)+' of 4';
       const next=async answer=>{
         answers[i]=answer;
         if(i<3)return page(i+1);
         if(local)return r.matches(answers.join(''))?finish(true):challenge(true);
         const version=PalSheet.version;
         const t=await call('solve',{id:r.id,digits:answers.join('')});
         if(version!==PalSheet.version)return;
         if(!t){if(q('[role=status]').textContent===errors.puzzle)await challenge(true);return}
         ticket.id=t.id;direct=!!t.direct;choices()
       };
       show(title,btn=>`<div class="proofCard"><b>${prompts[i]}</b>
        <canvas width="94" height="28" aria-label="${prompts[i]}"></canvas>
        ${i>1?'<div class="proofIndex" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>4</span></div>':''}
        <footer>${i?[1,2,3,4].map(n=>{const v=i===1?n+1:n;return btn(String(v),()=>next(v),'green')}).join(''):
          '<input name="digits" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Five digits">'+btn('Next',()=>/^[0-9]{5}$/.test(val('digits'))?next(val('digits')):say('Enter all five digits.'),'green')}
          ${btn('New set',()=>challenge())}</footer></div>`,i?()=>page(i-1):begin);
       const g=q('canvas').getContext('2d');g.fillStyle=i?'#226aa2':'#443228';
       if(local)return r.paint(g,i);
       const pic=r.pics[i];
       for(let p=0;p<pic.length;p++)if(pic[p]==='1')g.fillRect(p%94,Math.floor(p/94),1,1)
     }
     page(0);if(retry)say('That set didn’t match or expired. Try this one.')
   }
   function choices(){
     show('Forgot Password',btn=>`<div class="psChoices">
       ${btn('Reset Password',direct?()=>finish(true):resetOptions,'green')}
       ${btn('Enter Recovery Code',()=>finish(true),'blue')}
       ${btn('Use Another Device',pairDevice)}
       ${direct?'<small>Protected accounts need a code or a signed-in device.</small>':''}
     </div>`,begin)
   }
   function resetOptions(){
     show('Reset Password',btn=>`<div class="psChoices">
       <b>${esc(name)}</b>
       ${btn('Request Password Reset',requestReset,'green')}
       <small>Ask staff to review your request.</small>
       ${btn('I Lost My Recovery Code',()=>manual.form(resetOptions),'blue')}
       <small>Verify your account another way.</small>
     </div>`,choices)
   }
   async function requestReset(){
     const r=await call('staff');
     if(r)wait('',r.code,remember(r.until))
   }
   async function pairDevice(){
     const r=await call('pair');
     if(r)wait(r.pin)
   }
   function wait(pin,code,stored=false){
     show('Waiting for approval',()=>pin?`<strong>${esc(pin)}</strong><p>Open Settings → Account → Approve a device on your signed-in device. Keep this number private.</p>`:
       `<b>Checking the request for ${esc(name)}</b><p>${stored?'Return to this browser to finish.':'Keep this screen open.'}${prior?'':' Requests last 12 minutes from the human check.'}</p>
       <small>${prior?'Checking your latest status…':code?'After approval, verify your account here.':'We’ll check your past play or your saved recovery code.'}</small>`,begin);
     const check=async()=>{
       if(document.hidden){after(2000,check);return}
       const v=PalSheet.version,r=await call('status');
       if(v!==PalSheet.version)return;
       if(!r){
         if(q('[role=status]').textContent===errors.down)after(5000,check);
         else if(q('[role=status]').textContent===errors.expired)forget();
         return
       }
       if(r.manual)return manual.status(r);
       if(r.stage==='ready')return pin?finish(false):finish(false,'');
       if(r.stage==='check')return prove(r);
       if(r.stage==='waiting'||r.stage==='pair')return after(5000,check);
       forget();say(r.stage==='denied'?errors.denied:errors.expired)
     };
     after(prior?10:2500,check)
   }
   const labels={recent:'One minigame in your last three matches',owned:'A style you own',outfit:'Your last outfit',hat:'Your last hat',pal:'Your last pal'};
   function question(k){
     const pool=k==='recent'?GAMES:k==='owned'?[...PalStudio.catalog.values()]:ALL.filter(x=>x.kind===k&&!x.mk);
     const opts=pool.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');
     return `<label>${labels[k]}<select name="${k}"><option value="">Choose one</option>${opts}</select></label>`
   }
   function prove(r,useCode=r.code){
     const prompts=Array.isArray(r.prompts)?r.prompts.filter(k=>Object.hasOwn(labels,k)):[];
     useCode=useCode||prompts.length!==2;
     show('Confirm ownership',btn=>`<b>Reset approved for ${esc(name)}</b>
       <div class="proofFields">${useCode?field('code','Saved recovery code',32):prompts.map(question).join('')}</div>
       <footer>${!useCode?btn('Use my code',()=>prove(r,true),'blue'):!r.code&&prompts.length===2?btn('Answer questions',()=>prove(r,false),'blue'):''}
       ${useCode?btn('I Lost My Recovery Code',()=>manual.form(()=>prove(r,true))):''}
       ${btn('Confirm',async()=>{
         const answers=Object.fromEntries((useCode?['code']:prompts).map(k=>[k,val(k)]));
         if(Object.values(answers).some(a=>!a))return say(useCode?'Enter your recovery code.':'Choose both answers.');
         const res=await call('verify',answers);
         if(res?.temporary){remember(res.until);temporary(res.temporary,res.until)}
         else if(res?.ok)finish(false);
         else if(q('[role=status]')?.textContent===errors.denied)forget()
       },'green')}</footer>`,begin)
   }
   function temporary(password,until){
     let revealed=false;
     show('Temporary password',btn=>`<b>${esc(name)}</b><p>Only this browser can use it. Keep it private.</p>
       <output class="onePass" aria-live="polite">••••  ••••  ••••  ••••</output>
       <footer>${btn('Reveal',()=>{revealed=!revealed;q('.onePass').textContent=revealed?password:'••••  ••••  ••••  ••••';q('footer button').textContent=revealed?'Hide':'Reveal'})}
       ${btn('Copy',async()=>{try{await navigator.clipboard.writeText(password);say('Copied. Keep it private.')}catch{say('Reveal it and hold to copy.')}},'blue')}
       ${btn('Use & change password',()=>finish(false,password),'green')}</footer>
       <small>Shown once. Expires at ${esc(new Date(until).toLocaleTimeString())}.</small>`);
     after(Math.max(1,Date.parse(until)-Date.now()),()=>{forget();begin();say(errors.expired)})
   }
   function finish(code,temporary){
     const staff=temporary!==undefined;
     show('New password',btn=>(local?'<small>Device-only save · Enter the code you saved in this browser.</small>':staff&&temporary?'<small>Temporary password ready. Choose a permanent one.</small>':'')+
     (staff&&!temporary?field('temporary','Temporary password',32,'password'):'')+(code?field('code','Recovery code',32):'')+
     '<div class="proofFields">'+field('pw','New password',80,'password')+field('again','Type it again',80,'password')+'</div>'+btn('Save password',async()=>{
     const one=staff?(temporary||val('temporary')):null;
     if(staff&&!one)return say('Enter your temporary password.');
     const p=q('[name=pw]').value,why=Account.passSays(p,name);if(why)return say(why);
     if(q('[name=again]').value!==p)return say('Passwords don’t match.');
     if(one&&p.toUpperCase().replace(/[^A-Z0-9]/g,'')===one.toUpperCase().replace(/[^A-Z0-9]/g,''))return say('Choose a different permanent password.');
     const saved=code?val('code'):null;
     if(code&&!saved)return say('Enter your recovery code.');
     const panel=PalSheet.version;
     say('Saving your password…');
     const r=local?await Account.recoverDevice(name,saved,p):await Account.recoverVerified(name,{...ticket,code:saved,temporary:one},p);
     if(panel!==PalSheet.version)return;
     if(!r.ok)return say(r.wait?'Try again in '+r.wait+' seconds.':r.e==='wrong'&&code?'Check your recovery code and try again.':errors[r.e]||r.why||'Try again.');
     forget();close();done(r);
     if(r.signedIn===false){
       const help=document.querySelector('#gbody p');
       if(help)help.textContent='Password changed. Save your new recovery code. Free some browser storage and sign in with the new password.'
     }
   },'green'),code&&!local?choices:begin)}
   if(prior){ticket.id=prior.id;wait('',false,true)}else begin()
 }
 return{recover,resume,start,gate,allow,device,get stopped(){return stopped}};
})();
const SafetyDesk=(()=>{
 const {show,esc,field,val,say,q,rpc}=PalSheet,call=(a,x)=>Guard.pre?(say('Exit pretend mode first.'),null):rpc('safety',a,x);
 const row=s=>'<div class="psRow">'+s+'</div>',date=d=>d?esc(new Date(d).toLocaleString()):'Permanent';
 function home(){const owner=StaffAccess.role()==='owner';show('Player safety',btn=>btn('Recovery & logo requests',queue,'green')+(owner?btn('Manual requests',()=>ManualRecovery.desk(home),'blue')+btn('Recovery email setup',()=>RecoveryMail.owner(home))+btn('Network bans & history',history,'blue')+row(field('user','Player username')+btn('Find player',()=>lookup(val('user')))):'')+'<p>Approval still requires proof of ownership. Manual recovery needs owner review.</p>');if(owner)PlayerSearch.field(q('[name=user]'),{pick:lookup})}
 async function queue(){const r=await call('queue');if(!r)return;
   const act=async(a,id)=>{if(await call(a,{id}))return queue()};
   show('Review requests',btn=>btn('Refresh',queue)+'<h3>Account recovery</h3>'+(r.requests.map(t=>row(`<span>${esc(t.n)}<small>${t.known?'Recognized browser':'New browser · code or manual review'}</small><small>Expires ${date(t.until)}</small></span>`+btn('Approve',()=>act('approve',t.id),'green')+btn('Decline',()=>act('deny',t.id)))).join('')||'<p>No requests.</p>')+'<h3>Logos</h3>'+(r.logos.map(t=>row(`<img alt="Submitted logo" src="${Logo.url(t.logo,144)}"><span>${esc(t.n)}</span>`+btn('Keep',()=>act('safe',t.id),'green')+btn('Replace',()=>act('replace',t.id)))).join('')||'<p>No logos waiting.</p>'),home)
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