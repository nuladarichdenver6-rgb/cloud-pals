// UI language is a local display preference. Pricing, game state and network
// messages keep their original locale, identifiers and values.
const PalLanguage=(()=>{
 const names={en:'English',fil:'Filipino',es:'Español','pt-BR':'Português (Brasil)',fr:'Français',de:'Deutsch',ja:'日本語',ko:'한국어','zh-Hans':'简体中文',id:'Bahasa Indonesia'};
 const versions={"fil": "09c123e9f34a", "es": "e1daaf9fb1ed", "pt-BR": "acfe220ba294", "fr": "6795f94a3446", "de": "64f8b774a188", "ja": "57dfe17fb6c6", "ko": "c18a05bca7ec", "zh-Hans": "18313cc4fa85", "id": "453e66c0633e"};
 const key='cloudpals.ui.language',root=document.documentElement;
 let language='en',pack=Object.create(null),revision=0,loading=null;
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const t=s=>typeof s==='string'&&own(pack,s)?pack[s]:s;
 const search=(...words)=>words.concat(words.map(t)).join(' ').toLowerCase();
 // Observe only game-owned presentation areas. Never scan the chat, roster,
 // custom creations, inbox, player profile or the wallet.
 const areas='community dock gear post more fr passb who pick spec modes detail lesson pausebox leavebox how jump dive usepw hpause hhorn hmute hemo hcall big goal toast frogzz frogtip frogtalk tut mkui result rejoin towerUi gcard panel find bxui uui wui psbtns'.split(' ');
 const blocked='script,style,svg,canvas,textarea,option,[translate=no],[contenteditable],#name,#lv,#rrow,#rpals,#rmsg,#rrem,#rtrial,#lvlist,#franks,#fspots,#rjpic,#rjwhat,#towerBoard,#pcoin,#staff-label,#packtotal,#vipBalance,.packPrice,.vipAmounts,.vipBanner,.moneyList,.moneyTitle,.acct>b,.kgrid button b,#mkcard h2,.mkcost,.good b,.good strong,.mkby,[data-cd],.fwho,.fprof,.fline2,.pay,#psname,#ftin,#who span,#rankline,.code,.pin,kbd';
 const memo=new WeakMap(),filters=new Set(['gear','quest','reward','style','item','set','play','pass','friends','fset','leave','mode','box','boxes','shop','wheel','settings']);
 const allowed=e=>{
  if(!e||e.closest(blocked))return false;
  // Only form controls in community dialogs. Names, titles, and player text
  // may legitimately be identical to a translated word such as "Play".
  if(e.closest('#community')&&e.closest('button,input')&&e.closest('[role=log]')&&!e.closest('[data-report]'))return false;
  const panel=e.closest('#panel');
  if(panel){
   if(!filters.has(panel.dataset.p))return e===panel||e.matches('#panel header,#panback,#shut');
   if(panel.dataset.p==='friends'&&!e.closest('#ptitle,.htabs,button.puff,input,#panback,#shut')&&!e.matches('#panel,#panel header,#body,#foot'))return false;
   if(panel.dataset.p==='item'&&e.closest('#ptitle'))return false;
   if(panel.dataset.p==='style'&&e.closest('[data-x^="mk"],[data-id^="mk"]'))return false
  }

  if(e.closest('#mkbody')&&document.querySelector('#mktabs [data-m="5"][aria-pressed=true]'))return false;
  return true
 };
 function convert(node,attr=''){
  const value=attr?node.getAttribute(attr):node.nodeValue;
  if(!value||value.length>260)return;
  const old=memo.get(node),before=old?.[attr];
  const raw=before&&value===before.shown?before.raw:value;
  const clean=raw.trim().replace(/\s+/g,' ');
  if(!clean||!/[a-z]/i.test(clean))return;
  const translated=t(clean);
  const shown=translated===clean?raw:raw.replace(raw.trim(),()=>translated);
  if(shown===value)return;
  const entry=old||Object.create(null);
  entry[attr]={raw,shown};memo.set(node,entry);
  if(attr)node.setAttribute(attr,shown);else node.nodeValue=shown
 }
 function paint(node){
  if(node.nodeType===3){
   if(node.parentElement?.closest('#gcard')&&!node.parentElement.closest('label,h2,button,#gcard>p'))return;
   if(node.parentElement?.closest('#community')&&!node.parentElement.closest('button[data-go],button[data-report],.skySend button'))return;
   if(node.length<261&&(memo.has(node)||own(pack,node.data.trim().replace(/\s+/g,' ')))&&allowed(node.parentElement))convert(node);
   return
  }
  if(node.nodeType!==1||!allowed(node))return;
  if(node.closest('#community')&&!node.matches('button,input')&&!node.closest('button')){
   for(const c of node.querySelectorAll('button[data-go],button[data-report],.skySend button,input'))paint(c);
   return
  }
  for(const a of ['aria-label','placeholder','title'])if(node.hasAttribute(a)&&(!node.closest('#community')||node.matches('input')))convert(node,a);
  for(const c of node.childNodes)paint(c)
 }
 const observer=new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='attributes'){if(allowed(r.target)&&(!r.target.closest('#community')||r.target.matches('input')))convert(r.target,r.attributeName)}
   else for(const child of r.addedNodes)if(child.isConnected)paint(child)
  }
 });
 function refresh(){
  observer.disconnect();
  root.lang=language;
  root.classList.toggle('localized',language!=='en');
  for(const id of areas){
   const e=document.getElementById(id);if(!e)continue;
   paint(e);
   if(language!=='en')observer.observe(e,{childList:true,subtree:true,attributes:true,attributeFilter:['placeholder','aria-label','title']})
  }
  const select=document.getElementById('palLanguage');
  if(select)select.value=language
 }
 async function choose(code){
  if(!own(names,code))return false;
  const request=++revision;
  loading?.abort();
  const controller=loading=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  const status=document.getElementById('languageNotice');
  if(status)status.textContent=code==='en'?'':'…';
  try{
   let next=Object.create(null);
   if(code!=='en'){
    const response=await fetch('languages/'+code+'.json?v='+versions[code],{signal:controller.signal,credentials:'omit'});
    if(!response.ok)throw Error('pack');
    const data=await response.json();
    if(data.language!==code||!data.words?.Language||!data.words.Play||Object.values(data.words).some(v=>typeof v!=='string'||!v||/[<>]/.test(v)))throw Error('pack');
    next=data.words
   }
   if(request!==revision)return false;
   pack=next;language=code;refresh();
   try{localStorage.setItem(key,code)}catch{}
   if(status)status.textContent='';
   return true
  }catch{
   if(request===revision){
    const active=document.getElementById('palLanguage');if(active)active.value=language;
    const notice=document.getElementById('languageNotice');if(notice)notice.textContent=t('Couldn’t load language. Try again.')
   }
   return false
  }finally{clearTimeout(timer);if(request===revision)loading=null}
 }
 function settings(){
  return `<label class="languageRow" for="palLanguage">
   <svg aria-hidden="true" viewBox="0 0 32 32" width="28" height="28" fill="#cff4ff" stroke="#246080" stroke-width="2"><circle cx="16" cy="16" r="13"/><ellipse cx="16" cy="16" rx="6" ry="13"/><path d="M3 16h26M6 8q10 5 20 0M6 24q10-5 20 0" fill="none"/></svg>
   <span>Language</span><select id="palLanguage" translate="no" dir="ltr">${Object.entries(names).map(([k,name])=>`<option lang="${k}" value="${k}" ${language===k?'selected':''}>${name}</option>`).join('')}</select>
  </label><div id="languageNotice" role="status"></div>`
 }
 function bind(){
  const select=document.getElementById('palLanguage');
  select.onchange=()=>choose(select.value)
 }
 function init(){
  let code;try{code=localStorage.getItem(key)}catch{}
  if(code&&code!=='en'&&own(names,code))choose(code)
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 return {t,search,settings,bind,get current(){return language}}
})();
