'use strict';
const PalSocial=(()=>{
 const {esc,q,show,say,close,after}=PalSheet;
 const fields={clubs:'Clubs',medals:'Medals',friends:'Friends'};
 let banSession,until=0;
 function status(r){
   if(!Number.isFinite(r?.remaining))return;
   banSession=Account.session;until=Date.now()+r.remaining*1000
 }
 function suspended(){
   const n=until-Date.now();
   if(banSession!==Account.session||!(n>0))return '';
   return 'Chat suspended for '+(n>86400000?Math.ceil(n/86400000)+' days':n>3600000?Math.ceil(n/3600000)+' hr':Math.ceil(n/60000)+' min')+'.'
 }
 function blocked(){const s=suspended();if(s)toast(s);return !!s}
 async function call(act,x){
   const v=PalSheet.version,s=Account.session;
   const r=s?await Account.rpc('social',{s,act,x}):{e:'who'};
   if(PalSheet.version!==v)return;
   if(s!==Account.session){close();return}
   status(r);
   if(r.e||r.v!==1){
     say(suspended()||({private:'Keep contact details and links out of chat.',slow:'Give your friends a moment to reply.',who:'Sign in to use this feature.',no:'This is private or no longer available.',bad:'Try a shorter message.'})[r.e]||'This feature is unavailable right now.');
     return null
   }
   return r
 }
 const receipts=new Map();
 async function relay(act,x){
   const s=Account.session;
   if(!s||Talk.off()&&act!=='team_start')return;
   const r=await Account.rpc('social',{s,act,x},true);
   if(s!==Account.session)return;
   status(r);
   if(r.v===1)return r;
   if(act==='ticket')toast(suspended()||'Quick chat is unavailable. Try again shortly.')
 }
 async function verify(kind,id,sender,line,ticket){
   if(!id||typeof ticket!=='string'||ticket.length!==36||receipts.has(ticket))return false;
   receipts.set(ticket,true);
   if(receipts.size>256)receipts.delete(receipts.keys().next().value);
   return !!await relay('verify_ticket',{kind,id,sender,line,ticket})&&!Talk.off()&&!Talk.muted(sender)
 }
 const ticket=async(kind,id,line)=>(await relay('ticket',{kind,id,line}))?.ticket;
 const team=(id,players)=>relay('team_start',{id,players});
 const enabled=()=>S.typedChat===true&&(!Parent.on||S.par?.typed===true);
 async function toggle(){
   const session=Account.session;
   if(Parent.on){toast('A grown-up can set typed chat in Parent settings.');return false}
   if(!enabled()&&(Talk.off()||!window.confirm('Enable typing? Others in the room can read your messages for up to 7 days. Reports may be kept for 30 days. Keep personal details private. If you are under 13, ask a parent first.')))return false;
   S.typedChat=!enabled();keep();
   const r=await Account.push();
   if(!r.ok||session!==Account.session){toast('Reconnect to sync your chat settings.');return false}
   return true
 }
 function chat(kind,id,title,back,quick){
   if(Talk.off()||!id||kind==='team'||Game.on&&!Game.demo)return;
   if(Game.on&&!Game.demo)Game.resetControls();
   if(!enabled())return show('Typed chat',btn=>'<p>Quick messages are still available. Keep your name, school and contact details private.</p>'+
    (Parent.on?'<p>A grown-up can enable typed chat in Parent settings.</p>':btn('Enable typing',async()=>{if(await toggle())chat(kind,id,title,back,quick)},'green')),back);
   const session=Account.session;
   const presets=quick||(['club','party'].includes(kind)?{
    read:()=>({lines:Talk.recent(kind,id)}),send:async l=>await Talk.say(kind,l)?{lines:Talk.recent(kind,id)}:null
   }:null);
   show(title,btn=>'<div class="psLog skyLog" role="log">Connecting…</div>'+
    '<form class="skySend"><input maxlength="160" name="words" autocomplete="off" aria-label="Message" placeholder="Write a message…" disabled enterkeyhint="send"><button class="green" disabled>Send</button></form>'+
    (presets?'<div class="psQuick"><select aria-label="Quick message">'+[...Talk.LINES].filter(([i])=>i>=0&&i<48).map(([i,t])=>'<option value="'+i+'">'+esc(t)+'</option>').join('')+'</select>'+btn('Send quick',()=>sendQuick())+(presets.members?btn('Members',presets.members):'')+'</div>':'')+
    '<footer>'+btn('Refresh',()=>pending?undefined:refresh())+btn('Chat rules',()=>say('Keep personal details private. Swearing gets masked. After 3 warnings, chat suspensions start at 10 minutes.'))+'</footer>',back,'conversation');
   const log=q('.skyLog'),form=q('.skySend'),input=form.elements.words,send=form.querySelector('button');
   let serial=0,pending=false,last='',draft='',key='',wasSuspended=false;
   const active=()=>enabled()&&form.isConnected&&session===Account.session&&!Talk.off()&&
     (kind!=='team'||Party.match?.id===id)&&(kind!=='party'||Net.D.party?.id===id);
   // Both message transports feed a single log. Preserve arrival order on polls.
   let sequence=0,phrases=presets?.initial||[],typed=[];
   const arrival=new Map();
   async function sendQuick(){
    if(pending||!active()||blocked())return;
    pending=true;
    try{
     const r=await presets.send(+q('.psQuick select').value);
     if(!active())return;
     if(r?.lines){phrases=r.lines;display(typed)}else say('Could not send right now.')
    }finally{pending=false}
   }
   function display(lines){
     typed=lines;
     const combined=[...phrases.map(m=>({...m,quick:true,text:Talk.LINES.get(+m.l)})).filter(m=>m.text),...lines];
     const seen=new Set();
     for(const m of combined){
      const key=(m.quick?'q':'t')+m.id;seen.add(key);
      if(!arrival.has(key))arrival.set(key,++sequence)
     }
     for(const k of arrival.keys())if(!seen.has(k))arrival.delete(k);
     const when=m=>arrival.get((m.quick?'q':'t')+m.id);
     const html=combined.sort((a,b)=>when(a)-when(b)).slice(-60).filter(m=>!Talk.muted(m.player)).map(m=>
       '<p class="'+(m.mine?'mine':'')+(m.n==='Dot'?' scChat':'')+'"><b>'+esc(m.n)+'</b> '+esc(m.text)+
       (m.mine||m.quick?'':' <button type="button" data-report="'+esc(m.id)+'" aria-label="Report message by '+esc(m.n)+'">Report</button>')+'</p>').join('')||'<p>Say hello!</p>';
     if(html!==last){
       const bottom=!last||log.scrollHeight-log.scrollTop-log.clientHeight<50;
       last=html;log.innerHTML=html;if(bottom)log.scrollTop=log.scrollHeight
     }
   }
   log.onclick=async e=>{
     const b=e.target.closest('[data-report]');if(!b||!active())return;
     if(!b.dataset.sure){b.textContent='Confirm report';b.dataset.sure='1';return}
     b.disabled=true;
     if(await call('text_report',{kind,id,message:b.dataset.report}))say('Sent for review.');
     else b.disabled=false
   };
   async function refresh(text){
     if(!form.isConnected)return;
     if(!active())return close();
     const n=++serial;
     const r=await call(text?'text_send':'text_read',{kind,id,...(text?{text,key}:{})});
     if(n!==serial||!form.isConnected)return;
     if(!active())return close();
     if(!Array.isArray(r?.lines)){
       log.textContent='Chat unavailable';last='';
       if(text)await refresh();else input.disabled=send.disabled=true;
       return
     }
     if(presets&&!text){
      const next=await presets.read();
      if(n!==serial||!active())return;
      if(next?.lines)phrases=next.lines
     }
     display(r.lines);
     if(text&&r.sent){input.value='';key=draft=''}
     if(suspended()||r.warning)say(suspended()||('Warning '+r.warning+' of 3. Please use kind words.'));
     if(wasSuspended&&!suspended())say('You can chat again.');
     input.disabled=send.disabled=wasSuspended=!!suspended();
     after(4200,poll)
   }
   function poll(){if(document.hidden||pending)after(4200,poll);else refresh()}
   form.onsubmit=async e=>{
     e.preventDefault();const text=input.value.trim();
     if(!text||pending||!active()||input.disabled)return;
     if(!key||draft!==text){draft=text;key=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('')}
     pending=true;send.disabled=true;input.readOnly=true;say('');
     try{await refresh(text)}finally{pending=false;input.readOnly=false;send.disabled=input.disabled}
   };
   return refresh()
 }
 function badges(p,awards=[]){
   const picks=[
     [p.ms2?.dev,'Developer','shield','#b9e8ff'],[p.ms2?.v||p.pn?.includes('creator'),'Creator','photo','#ffc9dc'],
     [p.pn?.includes('helper'),'Helper','sound','#a6ead9'],[p.lv>=25,'Veteran','crown','#ffe2a0'],
     [p.w>=10,'10 wins','badge','#cbdefe'],[p.w>=100,'Champion','star','#fee288']
   ];
   const seal=awards?.find(News.isSeal);
   const emblem=seal?'<span style="background:#ffe4aa"><img alt="" src="'+News.pic(seal)+'">'+esc(seal.n)+'</span>':'';
   return seal||picks.some(x=>x[0])?'<div class="skyAwards">'+emblem+picks.filter(x=>x[0]).map(([,name,icon,c])=>
     '<span style="background:'+c+'"><img alt="" src="'+Icons.get(icon)+'">'+name+'</span>').join('')+'</div>':''
 }
 function directory(c,name){return !!name.trim()||!PlayerSearch.decorated(c)&&!/^cloud\s*hq$/i.test(String(c.n).trim())}
 function profile(p,tab='medals'){
   if(!Net.D.friends.some(f=>f.id===p.id))return;
   show(p.n,btn=>badges(p,p.bd)+'<footer>'+Object.entries(fields).map(([k,t])=>btn(t,()=>profile(p,k),k===tab?'blue':'')).join('')+'</footer><div class="skyProfile">Loading…</div>',null,'directory');
   const el=q('.skyProfile');
   return call('profile_public',{id:p.id}).then(r=>{
     if(!el.isConnected)return;
     if(!Net.D.friends.some(f=>f.id===p.id))return close();
     const list=r?.[tab];
     const known=tab==='medals'?Marks.chips(p)+(p.bd||[]).filter(b=>!News.isSeal(b)).map(b=>'<b>'+esc(b.n)+'</b>').join(''):'';
     el.innerHTML='<div class="psChips">'+known+(Array.isArray(list)?list.slice(0,100).map(t=>'<b>'+esc(t)+'</b>').join(''):'')+'</div>'+(!r||known||list?.length?'':'<p>Nothing shared here yet.</p>')
   })
 }
 function privacy(){
   show('Profile sharing',()=>'<p>Loading…</p>');
   async function draw(x={}){
     const r=await call('profile_share',x);if(!r){const body=q('.psBody');if(body?.textContent==='Loading…')body.textContent='Sharing settings unavailable.';return}
     show('Profile sharing',btn=>'<p>Choose what friends can see. Friends appear only when both people share their list. Private chats stay hidden.</p>'+Object.entries(fields).map(([k,label])=>'<div class="psRow"><span>'+label+'</span>'+btn(r[k]?'Shared':'Private',()=>draw({field:k,on:!r[k]}),r[k]?'green':'')).join('</div>')+'</div>')
   }
   return draw()
 }
 return {team,ticket,verify,toggle,enabled,chat,profile,privacy,badges,directory,status,blocked,suspended}
})();
