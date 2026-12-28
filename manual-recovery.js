'use strict';
const ManualRecovery=(()=>{
 const {show,esc,field,val,q,rpc,say,after,errors}=PalSheet;
 const dates=t=>esc(new Date(t).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}));
 const box=body=>'<div class="recoveryNote">'+body+'</div>';
 const facts={recent:'Recent minigame',owned:'Studio style',joined:'Joining month',past:'Previous username',purchase:'Diamond purchase',accessory:'Owned accessory'};
 const labels={link:'Waiting for confirmation',review:'Waiting for the owner',hold:'Approved · safety hold',ready:'Temporary password issued'};
 const request=(action,x)=>rpc('safety',action,x);
 const confirm=(title,msg,label,run,back)=>show(title,b=>box(msg)+b(label,run,'red'),back);
 function flow({call,proof,remember,forget,begin,temporary,finish,question}){
  function form(back,kind='recent'){
   const itemQuestion=()=>{
     const paid=kind==='purchase';
     const items=ALL.filter(i=>!i.mk&&i.name&&(paid?i.how?.key==='dia':!['pal','eyes','outfit','color'].includes(i.kind)&&!/^[a-z]+0$/.test(i.id)));
     const options=items.map(i=>({id:paid?'item:'+i.id:i.id,name:i.name}));
     if(paid)for(const g of GAMES)options.push({id:'game:'+g.id,name:g.name});
     options.sort((a,b)=>a.name.localeCompare(b.name));
     return '<label>'+(paid?'A minigame or item bought with Diamonds':'An accessory you own')+'<select name="'+kind+'"><option value="">Choose one</option>'+options.map(i=>'<option value="'+esc(i.id)+'">'+esc(i.name)+'</option>').join('')+'</select></label>'
   };
   const detail=kind==='past'?field('past','Most recent previous username'):['purchase','accessory'].includes(kind)?itemQuestion():kind==='joined'?'<label>When did you join? <input type="month" placeholder="YYYY-MM" name="joined" autocomplete="off"></label>':question(kind);
   show('Manual recovery',b=>box('Confirm one detail about your account.')+
    '<div class="proofFields"><label>Account detail<select name="kind">'+Object.keys(facts).map(k=>'<option value="'+k+'" '+(kind===k?'selected':'')+'>'+facts[k]+'</option>').join('')+'</select></label>'+detail+'</div>'+
    '<p>Your answer stays private. Next, confirm ownership.</p>'+
    b('Check my answer',async()=>{
      const answer=val(kind);
      if(!answer||kind==='joined'&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(answer))return say('Choose an answer first.');
      const r=await call('submitReview',{kind,answer});
      if(r)status(r)
    },'green'),back);
   q('[name=kind]').onchange=e=>form(back,e.target.value)
  }
  async function refresh(act='reviewStatus'){
   const r=await call(act);
   if(r)status(r);
   else if(q('[role=status]')?.textContent===errors.expired)forget()
  }
  function status(r){
   if(r.until)remember(r.until);
   if(r.stage==='ready')return finish(false,'');
   if(!['link','review','hold'].includes(r.stage)){forget();begin();return say(errors.denied)}
   const link=r.stage==='link',hold=r.stage==='hold';
   const steps=['Account detail','Confirm','Review','Safety hold'];
   const at=link?1:hold?3:2;
   const note=link?'<b>Confirm on another device</b><p>On a browser you used before, open Forgot password → Confirm a request. Enter your username and the number below.</p>'+
     (r.pin?'<output class="onePass">'+esc(r.pin.slice(0,5))+' '+esc(r.pin.slice(5))+'</output>':'')+
     '<small>Or ask your recovery friend in person to open Settings → Account → Recovery & alerts. Never share this number with staff.</small>':
     hold?'<b>'+(r.available?'Ready to reset':'Approved by the owner')+'</b><p>'+(r.available?'Use your one-time password on this browser.':'Return here after '+dates(r.release_at)+'. Your password still works during the hold.')+'</p>':
     '<b>Ownership checks passed</b><p>The owner can now review your request. The safety hold after approval lasts '+(r.emailReview?'72':'24')+' hours.</p>';
   show(r.emailReview?'Last Resort Recovery':'Manual recovery',b=>'<div class="recoverySteps">'+steps.map((s,i)=>'<span class="'+(i===at?'here':i<at?'done':'')+'">'+s+'</span>').join('')+'</div>'+
     (link&&r.emailOption?b('Last Resort Recovery',()=>RecoveryMail.recover(()=>status(r),{call,proof,refresh:()=>refresh()}),'green')+'<small>No device or friend? Use a previously verified email.</small>':'')+
     box(note)+'<p>'+(hold?'Finish by '+dates(r.until):'Confirm and get owner approval by '+dates(r.deadline))+'</p>'+
     '<small>Keep this browser’s site data.</small><footer>'+
     (r.available?b('Get temporary password',async()=>{const c=await call('claimReview');if(c?.temporary){remember(c.until);temporary(c.temporary,c.until)}},'green'):'')+
     (link?b(r.pin?'Replace number':'Get number',()=>refresh('refreshLink'),'blue'):'')+
     b('Check status',()=>refresh())+
     b('Cancel request',()=>confirm('Cancel recovery?','Your current password will keep working.','Cancel request',async()=>{
       if(await call('cancelReview')){forget();begin();say('Request cancelled.')}
     },()=>status(r)),'red')+'</footer>');
   if(!r.available){
    const poll=async()=>{
     if(document.hidden)return after(15000,poll);
     const z=await call('reviewStatus');
     if(!z){if(q('[role=status]')?.textContent===errors.expired)forget();return}
     if(z.stage!==r.stage||z.available)return status(z);
     after(link?15000:60000,poll)
    };
    after(link?15000:60000,poll)
   }
  }
  return {form,status}
 }
 function link(device,back,friend=false,name=''){
  show('Confirm a request',b=>box(friend?'Only help a friend you have verified in person. This lets them request a new password.':'Only enter the number on your own reset screen. This browser must have signed in to that account before.')+
   '<div class="proofFields">'+field('name',friend?'Friend’s username':'Your username',20,'text',name)+
   '<label>10-digit request number<input name="pin" maxlength="12" autocomplete="off" inputmode="numeric"></label></div>'+
   (friend?field('password','Your own password',80,'password'):'')+
   b('Confirm request',async()=>{
     const pin=val('pin').replace(/\s/g,''),n=val('name');
     if(!n||!/^\d{10}$/.test(pin))return say('Enter the username and all ten digits.');
     const x={name:n,pin,device:device()};
     if(friend&&!await sign(x))return;
     if(await request(friend?'friendLink':'browserLink',x))show('Confirmed',()=>'<p>The owner can now review this request. Finish on the browser that started it.</p>')
   },'green'),back);
  const pw=q('[name=password]');if(pw)pw.autocomplete='current-password'
 }
 async function sign(x){
   const input=q('[name=password]');
   if(!input.value){say('Enter your own password.');return false}
   const v=PalSheet.version;
   x.old=await Account.pre(input.value);input.value='';return v===PalSheet.version
 }
 function chooseFriend(remove,back){
   show(remove?'Remove friend?':'Choose a recovery friend',b=>box(remove?'This removes the recovery link and cancels ongoing manual requests. You’ll still be friends.':'Choose someone you trust in real life. After 7 days they can confirm a reset request. Changing this choice cancels ongoing manual requests.')+
    '<div class="proofFields">'+(remove?'':field('friend','Friend’s username'))+field('password','Your password',80,'password')+'</div>'+
    b(remove?'Remove':'Save friend',async()=>{
     const x={name:remove?'':val('friend')};
     if(!remove&&!x.name)return say('Choose a friend first.');
     if(await sign(x)&&await request('saveFriend',x)){await back();say(remove?'Recovery friend removed.':'Recovery friend saved.')}
    },remove?'red':'green'),back);
   q('[name=password]').autocomplete='current-password';
   if(!remove){const input=q('[name=friend]'),target=document.createElement('div');input.closest('.proofFields').after(target);PlayerSearch.field(input,{invite:true,target})}
 }
 function alertBadge(id){
  let el=document.getElementById('recoveryAlert');
  if(!id){el?.remove();return}
  if(el)return;
  el=document.createElement('button');el.id='recoveryAlert';el.className='puff coral';el.textContent='Password reset · Review';
  el.onclick=()=>settings(PalSafety.device);document.getElementById('community').before(el)
 }
 async function settings(device){
   const back=()=>settings(device);
   show('Recovery & alerts',()=>'<p>Checking your account…</p>');
   const v=PalSheet.version,[r,c]=await Promise.all([request('mySafety'),RecoveryMail.config()]);if(!r||v!==PalSheet.version)return;
   if(!r.requests.length)alertBadge(null);
   const f=r.friend;
   show('Recovery & alerts',b=>r.requests.map(t=>box('<b>'+esc(labels[t.stage])+'</b><p>Started '+dates(t.at)+(t.release_at?' · Reset available '+dates(t.release_at):'')+'</p>'+
     '<small>If you didn’t start this, cancel it and change your password.</small>'+
     b('Cancel reset',()=>confirm('Stop this reset?','This stops the pending reset immediately.','Stop reset',async()=>{
       if(await request('stopRecovery',{id:t.id})){await back();say('Reset cancelled.')}
     },back),'red'))).join('')+
    (r.requests.length?'':'<p>No manual reset requests.</p>')+
    RecoveryMail.settings(c,b,back)+
    (r.protected?'':box('<b>Recovery friend</b><p>'+(f?esc(f.n)+' · '+(!f.valid?'Unavailable':Date.parse(f.from)>Date.now()?'Active from '+dates(f.from):'Active'):'Set up a trusted friend in case you lose your code and your old device.')+'</p>'+
      b(f?'Change friend':'Choose friend',()=>chooseFriend(false,back),'green')+
      (f?b('Remove',()=>chooseFriend(true,back),'red'):'')))+
    b('Help a friend',()=>link(device,back,true),'blue'))
 }
 async function desk(back){
   if(Guard.pre)return say('Exit pretend mode first.');
   const reload=()=>desk(back),r=await request('recoveryList');
   if(!r)return;
   const hours=t=>t.confirmed_by==='email'?72:24;
   const decide=(t,yes)=>confirm(yes?'Approve recovery?':'Stop recovery?',esc(t.n)+(yes?' must wait '+hours(t)+' hours. They can cancel on a signed-in device.':' will keep their existing password.'),yes?'Start '+hours(t)+'-hour hold':'Stop reset',async()=>{
     if(await request(yes?'release':'refuse',{id:t.id}))return reload()
   },reload);
   show('Manual requests',b=>b('Refresh',reload,'blue')+(r.list.map(t=>box('<b>'+esc(t.n)+'</b><p>'+esc(facts[t.evidence])+' verified · '+(t.confirmed_by==='email'?'Verified email · 72 hours':t.confirmed_by==='browser'?'Previous browser':'Recovery friend')+'</p>'+
     '<small>'+esc(labels[t.stage])+' · '+(t.release_at?'Release '+dates(t.release_at):'Review by '+dates(Date.parse(t.at)+86400000))+'</small>'+
     (t.stage==='review'?b('Approve',()=>decide(t,true),'green'):'')+b(t.stage==='review'?'Decline':'Stop reset',()=>decide(t,false),'red'))).join('')||'<p>No manual requests waiting.</p>'),back)
 }
 return {flow,link,settings,alertBadge,desk}
})();
