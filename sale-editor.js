// Keep prices exact through entry, quotation and checkout. Only cards abbreviate.
const SaleEditor = (() => {
  const min = 25, max = 999000000, warning = 1000000;
  const number = n => n.toLocaleString('en-US');
  function parse(text){
    const s=String(text).trim();
    if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s))return null;
    const n=Number(s.replace(/,/g,''));
    return Number.isSafeInteger(n)&&n>=min&&n<=max?n:null
  }
  function short(n){
    if(n<1000)return number(n);
    const unit=n>=1e9?1e9:n>=warning?warning:1000;
    // Never round a price up across the warning threshold.
    const scaled=Math.floor(n*100/unit)/100;
    return (scaled*unit===n?'':'≈')+scaled+(unit===1e9?'B':unit===warning?'M':'K')
  }
  function show({body,foot,form,gem,preview,title,category,fees,free,club,quote,submit,active}){
    const edit=!!form.edit;
    const id=k=>body.querySelector('#'+k);
    const canSell=()=>form.w==='c'&&!!club;
    function destination(k,label,caption){
      return `<button type="button" data-place="${k}" aria-pressed="${form.w===k}" ${k!=='c'||!club?'disabled':''}>
        <strong>${label}</strong><span>${caption}</span><small>${free?'No fee':gem+' '+fees[k]+' listing fee'}</small></button>`
    }
    body.innerHTML=`<section class="sell-editor">
      <div class="sell-summary"><div class="sell-thumbs">${preview}</div><div><strong>${title}</strong><small>${category}</small></div></div>
      <div class="sell-places" role="group" aria-label="Where to sell">
      ${edit?'<strong>'+(form.w==='c'?'Club shop':'The Market')+' · No fee to edit</strong>':
        destination('c','Club shop',club?'Club members':'Join a club first')+'<strong>Personal sales paused</strong>'}</div>
      <div class="sell-controls">
        <label for="sell-price">Diamonds per item</label>
        <div class="sell-amount"><button type="button" id="sell-down" aria-label="Subtract one Diamond">−</button>
        <span>${gem}<input id="sell-price" inputmode="numeric" type="text" enterkeyhint="done" autocomplete="off" aria-describedby="sell-price-m" value="${form.p}"></span>
        <button type="button" id="sell-up" aria-label="Add one Diamond">+</button></div>
        <div id="sell-price-m" aria-live="polite"></div>
        <div class="sell-net"><span id="sell-share"></span><b id="sell-net" aria-live="polite"></b><button type="button" class="puff" id="sell-retry" hidden>Retry</button></div>
      </div>
      <div class="sell-rules">${edit?'':`<button type="button" class="setrow hsw" id="sell-limited" role="switch" aria-checked="${form.lim}"><b>Limited edition<span>Only 50 copies</span></b><i class="sw"></i></button>`}
      <small id="sell-note"></small></div></section>`;
    foot.innerHTML='<div class="sell-submit"><button class="puff mint big" id="sell-go" disabled></button></div>';
    const input=id('sell-price'),help=id('sell-price-m'),net=id('sell-net'),go=foot.querySelector('#sell-go'),retry=id('sell-retry');
    let generation=0,timer,approved=null,busy=false;
    const fresh=seq=>seq===generation&&input.isConnected&&go.isConnected&&active();
    const high=n=>n!==null&&n>=warning;
    function refresh(){
      const seq=++generation,p=parse(input.value),w=form.w;
      clearTimeout(timer);approved=null;go.disabled=true;retry.hidden=true;
      const fee=free||edit?0:fees[w];
      go.textContent=high(p)?'Review high price':edit?'Save price':fee?'Publish for '+number(fee)+' Diamonds':'Publish item';
      input.setAttribute('aria-invalid',String(p===null));
      help.className=p===null?'sale-error no':high(p)?'sale-warning no':'';
      help.textContent=p===null?'Enter a whole number from 25 to 999,000,000.':
        high(p)?(p===max?'Maximum price':'High price')+' · '+number(p)+' Diamonds':'25 to 999M  ·  '+number(p)+' Diamonds';
      id('sell-down').disabled=p===min;id('sell-up').disabled=p===max;
      id('sell-share').textContent=w==='c'?'To club funds per sale':'You earn per sale';
      id('sell-note').textContent=w==='c'?'Club earnings go straight to club funds.':'Market listings end on a Monday in 1–2 weeks.';
      net.textContent='—';
      if(p===null||!canSell())return;
      form.p=p;net.textContent='Checking…';
      timer=setTimeout(async()=>{
        if(!fresh(seq))return;
        let result;
        try{result=await quote(w,p)}catch{result=null}
        if(!fresh(seq))return;
        if(!result||result.e||!Number.isSafeInteger(result.rev)||result.rev<1||
           !Number.isSafeInteger(result.net)||result.net<0||result.net>p){
          net.textContent='Unavailable';retry.hidden=false;return
        }
        approved={w,p,lim:form.lim,rev:result.rev,net:result.net,fee};
        net.textContent=number(result.net);go.disabled=false
      },200)
    }
    input.oninput=refresh;
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();input.blur()}};
    for(const [key,delta] of [['down',-1],['up',1]])id('sell-'+key).onclick=()=>{
      const n=parse(input.value);
      if(n===null){input.focus();return}
      input.value=String(Math.max(min,Math.min(max,n+delta)));refresh()
    };
    body.querySelectorAll('[data-place]').forEach(button=>button.onclick=()=>{
      form.w=button.dataset.place;
      body.querySelectorAll('[data-place]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));refresh()
    });
    if(!edit)id('sell-limited').onclick=()=>{
      form.lim=!form.lim;id('sell-limited').setAttribute('aria-checked',String(form.lim));refresh()
    };
    retry.onclick=refresh;
    go.onclick=async()=>{
      const ticket=approved;
      if(!ticket||busy||!fresh(generation)||ticket.p!==parse(input.value)||ticket.w!==form.w||ticket.lim!==form.lim)return;
      const {p,w,net,fee}=ticket;
      if(high(p)&&!window.confirm(`${p===max?'Maximum':'High'} price \n${number(p)} Diamonds per item\n${w==='c'?'Club funds receive':'You earn'} ${number(net)} per sale.\n${fee?'Listing fee of '+number(fee)+' Diamonds.':'No listing fee.'}\n\n${edit?'Save this price?':'Publish at this price?'}`))return;
      busy=true;go.disabled=true;
      const controls=Array.from(body.querySelectorAll('.sell-editor button,.sell-editor input')).filter(n=>!n.disabled);
      controls.forEach(n=>n.disabled=true);
      try{await submit(ticket,go)}finally{
        busy=false;controls.forEach(n=>n.disabled=false);
        if(fresh(generation))refresh()
      }
    };
    refresh()
  }
  return {min,max,warning,parse,short,show}
})();
