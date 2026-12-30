'use strict';
// A shared sheet for the Friends cabin and the account desk.
const PalSheet=(()=>{
 const host=()=>document.getElementById('community'),q=s=>host().querySelector(s),val=k=>q('[name="'+k+'"]').value.trim();
 const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
 const field=(k,label,len=20,type='text',v='')=>`<label>${esc(label)}<input type="${type}" name="${k}" maxlength="${len}" value="${esc(v)}" autocapitalize="off" autocomplete="${type==='password'?'new-password':'off'}" spellcheck="false"></label>`;
 const errors={active:'A review is already open. Return to the browser that started it.',evidence:'That detail didn’t match. Try a different account detail.',friend:'Choose a friend from your list.',review:'Waiting for staff review. Your current logo stays for now.',name:'Try a different name with 5–20 letters, digits or underscores.',confirm:'Type the exact username and give a reason of at least four characters.',protected:'That account is protected or unavailable.',networkUnavailable:'That network is unavailable or protected.',gone:'This is no longer available.',wrong:'That didn’t match. Please try again.',unmatched:'No active online account matches. Check your username. For a device-only save, open the original browser.',other:'Use your recovery code or a signed-in device for this account.',denied:'Request declined or too many attempts. Start again with your recovery code.',proof:'Use your saved recovery code.',expired:'Start again. This request has expired.',slow:'Please wait a little before trying again.',no:'You can’t do that right now.',who:'Sign in and connect to Friends first.',down:'Couldn’t connect. Please try again.',bad:'Check your entry and try again.',puzzle:'Try a fresh set.'};
 let version=0,tm,origin;
 function close(){version++;clearTimeout(tm);const h=host();h.hidden=true;h.replaceChildren();scorePage();if(origin?.isConnected)origin.focus({preventScroll:true})}
 function say(s){const el=q('[role=status]');if(el)el.textContent=s}
 function after(ms,f){clearTimeout(tm);const v=version;tm=setTimeout(()=>{if(version===v&&!host().hidden)f()},ms)}
 function show(title,render,back,music='safety'){
   const h=host(),v=++version,actions=[];clearTimeout(tm);if(h.hidden)origin=document.activeElement;
   const btn=(name,fn,c='')=>`<button type="button" data-go="${actions.push(fn)-1}" class="${c}">${esc(name)}</button>`;
   const body=render(btn);
   h.innerHTML=`<section role="dialog" aria-modal="true" aria-label="${esc(title)}"><header>${back?btn('‹ Back',back):''}<strong>${esc(title)}</strong>${btn('Close',close)}</header><div class="psBody">${body}</div><div aria-live="polite" role="status"></div></section>`;
   h.hidden=false;h.dataset.score=music;scorePage();
   h.onclick=async e=>{const b=e.target.closest('[data-go]');if(!b||b.disabled||!h.contains(b))return;const area=q('.psBody');if(area.contains(b)&&area.dataset.busy)return;
     if(area.contains(b)){area.dataset.busy='yes';area.inert=true}b.disabled=true;say('');
     try{await actions[b.dataset.go]()}catch(err){if(v===version)say('Couldn’t finish. Try again.')}finally{b.disabled=false;area.inert=false;delete area.dataset.busy}};
   h.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')close()};
 }
 async function rpc(service,act,x={},messages={}){
   const v=version,r=await Account.rpc(service,{s:Account.session,act,x});if(v!==version)return null;
   if(r.e){say(messages[r.e]||errors[r.e]||'Please try again.');return null}return r
 }
 return{show,close,esc,field,val,say,q,after,rpc,errors,get version(){return version}};
})();
const ClubCabin=(()=>{
 const {close,esc,field,val,say,q,after,rpc}=PalSheet,call=(a,x)=>rpc('social',a,x),row=s=>'<div class="psRow">'+s+'</div>',card=c=>Club.pic(Club.card(c))+`<span><b>${esc(c.n)}</b><small>Level ${+c.L} · ${+c.num} pals</small></span>`;
 const show=(title,render,back,music='directory')=>PalSheet.show(title,render,back,music);
 const pages=(btn,off,n,size,fn)=>`<footer>${off?btn('Previous',()=>fn(Math.max(0,off-size))):''}${n===size?btn('More',()=>fn(off+size)):''}</footer>`;
 async function pick(id,act='switch'){
   const v=PalSheet.version,r=await Club.rpc(act,{id});if(v!==PalSheet.version)return;if(r.e)return say(Club.why(r));
   if(r.ok==='asked')return say('Request sent.');await call('seen',{id});await Club.load();close();Lobby.retag?.();draw()
 }
 async function clubs(){
   const v=PalSheet.version,r=await call('clubs');if(!r)return;const inbox=await Club.rpc('invites');if(v!==PalSheet.version)return;
   show('My clubs',btn=>`<footer>${btn('Browse clubs',()=>browse(),'blue')}${r.used<10&&r.mine.length<50?btn('Create · 50 Diamonds',()=>{close();Club.create()},'green'):''}</footer>
    <p>${r.mine.length}/50 joined · ${r.used}/10 created. You keep ownership of every club you create.</p>
    ${(inbox.l||[]).map(c=>row(card(c)+btn('Invitation',()=>profile(c.id,clubs))+btn('Decline',async()=>{await Club.rpc('nothanks',{id:c.id});return clubs()}))).join('')}
    ${r.mine.map(c=>row(card(c)+`<small>${c.owner?'Owner ':''}${c.unread?'• New messages':''}</small>`+btn(c.active?'Current':'Switch',()=>pick(c.id),'green')+btn('View',()=>profile(c.id,clubs))+(!Talk.off()?btn('Chat',()=>PalSocial.chat('club',c.id,c.n,clubs),'blue'):'')+btn(c.fav?'★ Pinned':'Pin',async()=>{if(await call('pin',{id:c.id}))return clubs()})+btn(r.flag===c.id?'Wearing flag':'Wear flag',async()=>{if(await call('flag',{id:c.id})){await Club.load();Lobby.retag?.();return clubs()}},r.flag===c.id?'blue':''))).join('')}`)
 }
 async function browse(name='',offset=0){
   const r=await call('browse',{name,offset});if(!r)return;
   show('Club directory',btn=>row(field('search','Club name',20,'text',name)+btn('Search',()=>browse(val('search')),'green')+btn('Clear',()=>browse()))+(r.rows.filter(c=>PalSocial.directory(c,name)).map(c=>row(card(c)+btn('View',()=>profile(c.id,()=>browse(name,offset)),'blue'))).join('')||'<p>No clubs found.</p>')+pages(btn,offset,r.rows.length,20,n=>browse(name,n)),clubs)
 }
 // Club descriptions are public. The server checks this club's role again on save.
 const bioWords={
  en:['Club description','Edit Club Description','No description yet.','Save','Cancel','Description saved.','Use friendly words and leave out links and contact details.','Someone edited this description. Copy your draft and reopen the club.'],
  fil:['Paglalarawan ng club','I-edit ang paglalarawan ng club','Wala pang paglalarawan.','I-save','Kanselahin','Na-save na.','Gumamit ng magagalang na salita. Huwag maglagay ng mga link o detalye sa pakikipag-ugnayan.','May nag-edit ng paglalarawan. Kopyahin ang isinulat mo at buksan ulit ang club.'],
  es:['Descripción del club','Editar descripción del club','Aún no hay descripción.','Guardar','Cancelar','Descripción guardada.','Usa palabras amables y evita enlaces y datos de contacto.','Alguien cambió la descripción. Copia tu texto y vuelve a abrir el club.'],
  'pt-BR':['Descrição do clube','Editar descrição do clube','Ainda sem descrição.','Salvar','Cancelar','Descrição salva.','Use palavras gentis e evite links e dados de contato.','Alguém alterou a descrição. Copie seu texto e abra o clube de novo.'],
  fr:['Description du club','Modifier la description du club','Aucune description pour le moment.','Enregistrer','Annuler','Description enregistrée.','Reste aimable et évite les liens et les coordonnées.','La description a changé. Copie ton texte et rouvre le club.'],
  de:['Clubbeschreibung','Clubbeschreibung bearbeiten','Noch keine Beschreibung.','Speichern','Abbrechen','Beschreibung gespeichert.','Bleib freundlich und lass Links und Kontaktdaten weg.','Die Beschreibung wurde geändert. Kopiere deinen Entwurf und öffne den Club erneut.'],
  ja:['クラブ紹介','クラブ紹介を編集','紹介文はまだありません。','保存','キャンセル','保存しました。','やさしい言葉を使い、リンクや連絡先は書かないでね。','紹介文が変更されました。下書きをコピーしてクラブを開き直してください。'],
  ko:['클럽 소개','클럽 소개 수정','아직 소개가 없어요.','저장','취소','저장했어요.','친절한 표현을 사용하고 링크와 연락처는 빼 주세요.','다른 사람이 소개를 수정했어요. 초안을 복사하고 클럽을 다시 열어 주세요.'],
  'zh-Hans':['俱乐部简介','编辑俱乐部简介','暂无简介。','保存','取消','简介已保存。','请使用友善的语言，请勿填写链接或联系方式。','有人修改了简介。请复制草稿并重新打开俱乐部。'],
  id:['Deskripsi klub','Edit deskripsi klub','Belum ada deskripsi.','Simpan','Batal','Deskripsi disimpan.','Gunakan kata-kata sopan tanpa tautan atau info kontak.','Deskripsi sudah diubah. Salin drafmu dan buka kembali klub.']
 };
 const words=()=>bioWords[PalLanguage.current]||bioWords.en;
 function description(btn,id,r,inside=false){
   const [title,edit,empty,save,cancel,saved,bioText,bioChanged]=words();
   const prefix=inside?'insideBio':'bio',root=inside?'#insideBio':'#publicBio';
   const find=sel=>q(root+' '+sel);
   const preview=()=>find('.bioPreview'),form=()=>find('.bioForm'),input=()=>find('textarea');
   let previous=(inside?r.insideBio:r.bio)??'';
   function count(){
     // PostgreSQL counts Unicode code points, including emoji, not UTF-16 units.
     const n=Array.from(input().value).length;
     find('small').textContent=n+' / 300';
     input().setAttribute('aria-invalid',String(n>300));
     find('.bioSave').disabled=n>300;
   }
   function toggle(editing){
     preview().hidden=editing;form().hidden=!editing;
     if(editing){input().value=previous;input().oninput=count;count()}
     // The shared sheet makes the buttons inert until the action finishes.
     after(0,()=>{(editing?input():find('.bioEdit')).focus()})
   }
   async function submit(){
     const name=input().value.trim();
     const result=await rpc('social',inside?'inside_bio':'bio',{id,name,previous},{bioText,bioChanged});
     if(!result?.ok)return;
     previous=result.bio??name;
     find('.bioPreview p').textContent=previous||empty;
     toggle(false);say(saved)
   }
   const canEdit=r.editBio??r.owner;
   return `<div class="clubBio" id="${root.slice(1)}"><h3 id="${prefix}Title">${inside?'Members only':esc(title)}</h3>
    <div class="bioPreview"><p dir="auto" translate="no">${esc(previous||empty)}</p>${canEdit?btn(inside?'Edit member description':edit,()=>toggle(true),'blue bioEdit'):''}</div>
    ${canEdit?`<div class="bioForm" hidden><textarea name="${prefix}" aria-labelledby="${prefix}Title" aria-describedby="${prefix}Count" dir="auto" rows="3"></textarea>
    <footer><small id="${prefix}Count"></small>${btn(cancel,()=>toggle(false))}${btn(save,submit,'green bioSave')}</footer></div>`:''}</div>`
 }
 async function profile(id,back,offset=0){
   const r=await call('profile',{id,offset});if(!r)return;const c=r.card,roles=[...(r.roles||[])].sort((a,b)=>(a.rank??a.r??0)-(b.rank??b.r??0)),role=i=>esc(roles.find(t=>t.id===i)?.n||'Member');
   show(c.n,btn=>(r.member&&!Talk.off()?btn('Club chat',()=>PalSocial.chat('club',id,c.n,()=>profile(id,back,offset)),'blue'):'')+row(card(c)+(r.member?btn('Open',()=>pick(id),'green'):r.rival?'Rivals of '+esc(r.rival):r.asked?btn('Cancel request',async()=>{await Club.rpc('cancel',{id});return profile(id,back)}):!r.invite&&c.jn==='invite'?'Invite only':btn(r.invite?'Accept invite':c.jn==='ask'?'Request to join':'Join',()=>pick(id,'join'),'green')))+
     `<p>${+c.pts} points this week · ${+c.tot} all time</p>`+
     description(btn,id,r)+(r.member&&typeof r.insideBio==='string'?description(btn,id,r,true):'')+
     '<h3>Roles</h3><div class="psChips">'+roles.map(t=>'<b>'+role(t.id)+'</b>').join('')+'</div><h3>Members</h3>'+
     r.people.map(p=>row('<span>'+esc(p.n)+'</span>'+role(p.r))).join('')+pages(btn,offset,r.people.length,25,n=>profile(id,back,n)),back)
 }
 function start(fn){show('Friends',()=>'<p>Opening…</p>');return fn()}
 async function rooms(){
   if(Talk.off())return say('Chat is turned off.');
   const r=await call('rooms');if(!r)return;
   show('Group chats',btn=>row(field('name','New group name')+btn('Create free',async()=>{const a=await call('create',{name:val('name')});if(a)return chat(a.id)},'green'))+
    '<p>Invite friends, type or choose a quick message. Groups don’t count toward your clubs.</p>'+r.rows.map(g=>row('<span>'+esc(g.n)+(g.unread?' • New':'')+'</span>'+(g.joined?btn('Open',()=>chat(g.id),'blue')+btn('Members',()=>members(g.id))+btn('Type',()=>PalSocial.chat('group',g.id,g.n,()=>chat(g.id)),'green'):btn('Accept',async()=>{if(await call('accept',{id:g.id}))return chat(g.id)},'green')+btn('Decline',async()=>{if(await call('leave',{id:g.id}))return rooms()})))).join('')+btn('Refresh',rooms),null,'groups')
 }
 async function chat(id,line){
   if(Talk.off())return close();
   if(line!=null&&PalSocial.suspended())return say(PalSocial.suspended());
   const r=await call(line==null?'chat':'say',{id,line});if(!r)return;
   if(PalSocial.enabled())return PalSocial.chat('group',id,r.name,rooms,{
    initial:r.lines,read:()=>call('chat',{id}),send:l=>call('say',{id,line:l}),members:()=>members(id)
   });
   const log=a=>a.filter(m=>!Talk.muted(m.player)).reverse().map(m=>`<p class="${m.mine?'mine':''}"><b>${esc(m.n)}</b> ${esc(Talk.LINES.get(+m.l))}</p>`).join('')||'<p>Say hello!</p>';
   show(r.name,btn=>row((r.logo?`<img alt="" src="${Logo.url(r.logo,96)}">`:'')+btn('Enable typing',async()=>{if(await PalSocial.toggle())return chat(id)},'blue')+btn('Members',()=>members(id))+btn('Refresh',()=>chat(id))+`<select aria-label="Quick message" name="line">${[...Talk.LINES].filter(([i])=>i>=0&&i<48).map(([i,t])=>`<option value="${i}">${esc(t)}</option>`).join('')}</select>`+btn('Send',()=>chat(id,+val('line')),'green'))+'<footer>'+[0,8,19,20].map(l=>btn(Talk.LINES.get(l),()=>chat(id,l))).join('')+'</footer><div class="psLog">'+log(r.lines)+'</div>',rooms,'conversation');
   const box=q('.psBody');box.scrollTop=0;
   const poll=async()=>{if(Talk.off())return close();if(!document.hidden){const a=await call('chat',{id});if(!a)return;q('.psLog').innerHTML=log(a.lines)}after(6500,poll)};after(6500,poll)
 }
 async function members(id,offset=0){
   const r=await call('chat',{id,offset});if(!r)return;
   const run=async(act,x={})=>{if(await call(act,{id,...x}))return members(id,offset)};
   show(r.name,btn=>(r.owner?row(field('friend','Friend’s username')+btn('Invite',()=>run('invite',{name:val('friend')}),'green'))+row('<label>Group logo<input type="file" name="image" accept="image/jpeg,image/png,image/webp"></label>'+btn('Check & save',()=>logo(id))):'')+
     r.people.map(p=>row('<span>'+esc(p.n)+'</span>'+(p.owner?'Owner':p.joined?'Member':'Invited')+(r.owner&&!p.owner?btn('Remove',()=>run('kick',{who:p.id})):''))).join('')+pages(btn,offset,r.people.length,25,n=>members(id,n))+
     btn(r.owner?'Archive group':'Leave group',()=>show('Are you sure?',go=>go(r.owner?'Archive for everyone':'Leave group',async()=>{if(await call(r.owner?'archive':'leave',{id,name:r.name}))return rooms()},'red'),()=>members(id)),'red'),()=>chat(id),'members')
   if(r.owner)PlayerSearch.field(q('[name=friend]'),{invite:true})
 }
 async function logo(id){
   const f=q('[name=image]').files[0];if(!f||f.size>8000000||!/^image\/(png|jpeg|webp)$/.test(f.type))return say('Pick a JPG, PNG or WebP under 8 MB.');
   const url=URL.createObjectURL(f),im=new Image(),v=PalSheet.version;
   try{im.src=url;await im.decode();if(v!==PalSheet.version)return;const cv=document.createElement('canvas');cv.width=cv.height=192;
   const g=cv.getContext('2d'),n=Math.min(im.width,im.height);g.fillStyle='#fff1c4';g.fillRect(0,0,192,192);g.drawImage(im,(im.width-n)/2,(im.height-n)/2,n,n,0,0,192,192);
   const l=Logo.flat(cv,6),r=await call('logo',{id,px:l.px,pal:l.pal.join(',')});if(r)say(r.v==='ok'?'Logo saved.':'The safety check replaced this logo.')}finally{URL.revokeObjectURL(url)}
 }
 function nav(W,club){const bar=document.createElement('div');bar.className='psNav';W.prepend(bar);
 for(const [label,fn] of (club?[['My clubs',clubs],['Browse clubs',()=>browse()],['Group chats',rooms]]:[['Group chats',rooms]])){
 const b=document.createElement('button');b.className='puff mint';b.textContent=label;b.onclick=()=>start(fn);bar.append(b)}}
 return{nav,get editBioLabel(){return words()[1]}};
})();