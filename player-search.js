'use strict';
// One request per settled query. Each field owns its pending results and page.
const PlayerSearch=(()=>{
 const query=(term,offset,scope)=>scope==='staff'
   ?Account.rpc('boss',{s:Account.session,act:'search',x:{t:term,skip:offset}})
   :Net.call('seek',{q:term,skip:offset,invites:scope==='invite'});
 function decorated(p){
  const mark=p.mk2||p.ms2||{};
  return !!(p.of||p.sf||p.official||p.verified||p.badge||p.bd?.length||p.badges?.length||p.pn?.length||
   mark.o||mark.s||mark.dev||mark.v||p.st?.lv>=25||p.st?.w>=10||p.lv>=25||p.w>=10)
 }
 function bind(input,scope,render,change){
  let seq=0,timer,offset=0;
  const cancel=()=>{seq++;clearTimeout(timer)};
  const run=(page=0,delay=0)=>{
   cancel();const version=seq,term=input.value.trim();offset=page;
   const stale=()=>seq!==version||!input.isConnected||term!==input.value.trim();
   render({loading:true,term});
   timer=setTimeout(async()=>{
    if(stale())return;
    const result=await query(term,page,scope).catch(()=>({e:'down'}));
    if(stale())return;
    const rows=Array.isArray(result.l)?result.l.filter(x=>x&&typeof x.n==='string'&&(term||scope==='staff'||scope==='invite'||!decorated(x))).slice(0,12):[];
    const error=result.e?(result.e==='slow'?'Please wait a moment.':result.e==='name'?'Use letters, numbers, spaces, dots or _.':'Couldn’t load players. Try again.'):'';
    render({rows,term,error,prev:page?()=>run(Math.max(0,page-12)):null,next:result.more?()=>run(page+12):null})
   },delay)
  };
  input.autocomplete='off';
  input.oninput=e=>{if(!e?.isComposing){change?.(input.value.trim());run(0,220)}};
  input.addEventListener('compositionend',()=>input.oninput({}));
  run();
  return{cancel,refresh:()=>run(offset),search:()=>run()}
 }
 function button(text,fn){
   const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b
 }
 function pages(host,state){
   if(!state.next&&!state.prev)return;
   const nav=document.createElement('div');nav.className='playerPages';
   if(state.prev)nav.append(button('‹ Previous',state.prev));
   if(state.next)nav.append(button('More ›',state.next));
   host.append(nav)
 }
 function label({term,rows,error,loading}){
   if(loading)return 'Searching…';
   return error||(rows.length?(term?'':'Players you may know'):term?'No matching players.':'No suggestions yet. Try a username.')
 }
 function field(input,{target,invite=false,change,pick}={}){
   if(!input)return;
   const out=target||document.createElement('div');
   if(!target)(input.closest('.adto,.psRow')||input).after(out);
   out.className='playerResults';out.setAttribute('aria-label','Player suggestions');
   const control=bind(input,invite?'invite':'staff',state=>{
     out.replaceChildren();
     const caption=label(state);
     if(caption){
       const p=document.createElement('small');p.setAttribute('aria-live','polite');
       p.textContent=invite&&caption==='Players you may know'?'Your friends':caption;
       out.append(p)
     }
     if(state.loading)return;
     const list=document.createElement('div');list.className='playerChips';
     for(const row of state.rows){
       const b=button(row.n,()=>{
         control.cancel();input.value=row.n;change?.(row.n);out.replaceChildren();input.blur();Snd.play('tap');pick?.(row.n)
       });
       if(row.off)b.append(' · Banned');
       list.append(b)
     }
     if(list.childElementCount)out.append(list);
     pages(out,state)
   },change);
   input.addEventListener('focus',()=>{if(!out.childElementCount)control.search()});
   return control
 }
 return{bind,field,label,pages,decorated}
})();
