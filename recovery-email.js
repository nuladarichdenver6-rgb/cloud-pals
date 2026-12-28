'use strict';
// Keep the Auth session in memory only and close it after the one protected RPC.
const RecoveryMail=(()=>{
 const {show,say,field,esc,q,val,close,errors}=PalSheet;
 errors.mail='Check the address you linked before this request.';
 const started=x=>Account.rpc('safety',{s:Account.session,act:'mailStart',x});
 const error=r=>say(r.e==='mail'?'Use the address you verified before this request.':errors[r.e]||'Try again later.');
 const config=()=>started({purpose:'config'});
 const titles={test:'Test email delivery',link:'Add recovery email',remove:'Remove recovery email',pause:'Pause email setup',recover:'Last Resort Recovery'};
 const notes={
  test:'Use an inbox you control outside the Supabase team. Entering the delivered code enables email setup for players.',
  link:'Use an inbox you can keep. Ask a parent first if you’re under 13. Staff won’t see your address.',
  remove:'This stops pending email resets. Your player account and progress stay the same.',
  pause:'New email links will be paused. Players with linked addresses can still recover their accounts.',
  recover:'Enter the email you verified before losing access. The owner reviews your request, then a 72-hour safety hold begins.'
 };
 function setup(purpose,back,flow){
  const recover=purpose==='recover',send=recover||purpose==='link'||purpose==='test';
  show(titles[purpose],b=>'<div class="recoveryNote">'+notes[purpose]+'</div>'+
    '<div class="proofFields">'+(send?field('email','Email address',254,'email'):'')+
    (recover?'':field('current','Your game password',80,'password'))+'</div>'+
    b(send?'Send email code':purpose==='pause'?'Pause setup':'Remove email',async()=>{
     const version=PalSheet.version,x={purpose};
     if(send){
       x.email=val('email').toLowerCase();
       if(!x.email||!q('[name=email]').checkValidity()||!x.email.includes('.'))return say('Enter a valid email address.')
     }
     if(!recover){
       const pw=q('[name=current]');
       if(!pw.value)return say('Enter your game password.');
       x.old=await Account.pre(pw.value);pw.value='';
       if(version!==PalSheet.version)return
     }
     say(send?'Preparing your code…':'Saving…');
     const r=recover?await flow.call('mailStart',x):await started(x);
     if(!r||version!==PalSheet.version)return;
     if(r.e)return error(r);
     if(!send){if(r.ok)return back();return say('Please try again.')}
     if(!r.challenge)return say('Email setup is unavailable.');
     const result=await Account.mail('send',{email:x.email,create_user:!recover});
     if(version!==PalSheet.version)return;
     if(result.e)return say(result.e==='slow'?'Wait a minute before requesting another code.':purpose==='test'?'Delivery failed. Check the SMTP sender and email limits in Supabase.':'Couldn’t send a code. Check the address or try again later.');
     verify(purpose,back,flow,x.email,r.challenge)
    },send?'green':'red'),back);
  const pw=q('[name=current]');if(pw)pw.autocomplete='current-password';
  const em=q('[name=email]');if(em)em.autocomplete='email'
 }
 function verify(purpose,back,flow,email,challenge){
  const recover=purpose==='recover';
  show('Check your inbox',b=>'<p>Enter the code sent to <b class="mailAddress">'+esc(email)+'</b> within 10 minutes.</p>'+
    '<label>Email code<input name="otp" type="text" maxlength="10" inputmode="numeric" autocomplete="one-time-code"></label>'+
    '<small>Keep it private. Staff will never ask for this code.</small>'+
    b(purpose==='test'?'Verify and enable':'Verify email',async()=>{
     const input=q('[name=otp]'),token=input.value.trim(),v=PalSheet.version;
     if(!/^\d{6,10}$/.test(token))return say('Enter the digits in the email.');
     say('Checking the code…');input.value='';
     const a=await Account.mail('verify',{email,token,type:'email'});
     if(!a.access_token){if(v===PalSheet.version)say(a.e==='slow'?'Please wait before trying again.':'Check your email code or request a new one.');return}
     try{
       if(v!==PalSheet.version)return;
       const x=recover?flow.proof():{};
       const result=await Account.mail('confirm',{challenge,s:recover?null:Account.session,x},a.access_token);
       if(v!==PalSheet.version)return;
       if(!result.ok)return say('Couldn’t verify this request. Go back and request a new code.');
       if(recover)return flow.refresh();
       show(purpose==='test'?'Email setup enabled':'Email verified',btn=>'<p>'+(purpose==='test'?'Players can now link a recovery email.':'You can use this email for Last Resort Recovery.')+'</p>'+btn('Done',back||close,'green'))
     }finally{void Account.mail('logout',{},a.access_token)}
    },'green')+b('Request a new code',()=>setup(purpose,back,flow))+
    (purpose==='test'?'<small>Got a link? Put {{ .Token }} in the Confirm signup and Magic Link email templates.</small>':''),back)
 }
 async function owner(back){
  if(Guard.pre)return say('Exit pretend mode first.');
  const v=PalSheet.version,c=await config();
  if(v!==PalSheet.version)return;
  if(!c.owner)return error(c);
  const reload=()=>owner(back);
  show('Recovery email setup',b=>'<div class="recoveryNote"><b>'+(c.enabled?'Players can add an email':'Setup paused')+'</b>'+
   '<p>In Supabase Auth, configure a custom SMTP sender. Include {{ .Token }} in both Confirm signup and Magic Link templates.</p></div>'+
   b('Test delivery',()=>setup('test',reload),'green')+(c.enabled?b('Pause new links',()=>setup('pause',reload),'red'):''),back)
 }
 function settings(c,b,back){
  if(c?.linked)return '<div class="recoveryNote"><b>Recovery email</b><p>'+(c.valid?'Verified':'Remove and verify a new address.')+'</p>'+b('Remove email',()=>setup('remove',back))+'</div>';
  return c?.enabled&&c.eligible?b('Add recovery email',()=>setup('link',back),'blue'):''
 }
 async function signup(host){
   if(!Account.online)return;
   const c=await config();
   if(!host.isConnected||!c.enabled||!c.eligible||c.linked)return;
   const b=document.createElement('button');b.type='button';b.className='link';b.textContent='Add recovery email (optional)';
   b.onclick=()=>setup('link',()=>{close();b.remove();signup(host)});host.append(b)
 }
 return {signup,settings,owner,config,recover:(back,flow)=>setup('recover',back,flow)}
})();
