'use strict';
// Menu-only helpers. No new audio files, network lookups, or persistent render loops.
const Offers=(()=>{
 const names={all:'All game purchases',acc:'Accessories',pal:'Pals',mode:'Diamond items & modes',game:'Minigame unlocks',entry:'Minigame entry',box:'Animal Boxes',token:'Paw Tokens',work:'Workshop & Aumin',list:'Publishing fees',club:'Club roles',pack:'Bundles',stall:'Featured creations'};
 function price(k,n){return n?Math.max(1,Math.ceil(n*(100-Live.onSale(k))/100)):0}
 return {names,price}
})();
const GameKeys=(()=>{
 function has(id){return S.freePlay.includes(id)}
 function price(g){
  const pace=g.time<=50?10:g.time<=75?5:0;
  return Offers.price('game',({easy:12,medium:24,hard:42}[g.level]||24)+pace+(g.type==='team'?4:0))
 }
 function earn(c,win){
  if(!['classic','ranked'].includes(c.mode)||c.mod||has(c.id)||c.stats?.act===0)return;
  if(c.type==='team'?(!win||!c.teamWin):(!win||c.place!==1))return;
  const g=GAMES.find(g=>g.id===c.id);
  if(!g)return;
  S.freePlay.push(c.id);keep();
  toast(g.name+' unlocked in Minigames!')
 }
 function show(g){
  const n=price(g),panel=$('dpay');
  panel.innerHTML=`<p>${g.type==='team'?'Win with your team':'Finish first'} in ${g.name} during Classic or Ranked to unlock it. Or unlock now for Diamonds. Play fees still apply.</p>
   <div class="two"><button class="puff mint" id="keyclassic">Play Classic</button><button class="puff" id="keybuy">Unlock ${gem}${n}</button></div>`;
  $('keyclassic').onclick=()=>{closeDetail();find('classic')};
  const b=$('keybuy');let confirm=false;
  b.onclick=async()=>{
   if(has(g.id)||price(g)!==n){refresh();return}
   if(S.dia<n){Diamonds.short(n);return}
   if(!confirm){confirm=true;b.innerHTML='Confirm '+gem+n;Snd.play('tap');return}
   await Modes.pay('game:'+g.id,n,b);refresh()
  };
  function refresh(){
   if(view!=='modes'||!b.isConnected)return;
   closeDetail();drawModes();openDetail(g.id)
  }
 }
 return {price,earn,has,show}
})();
const CurrencyShop=(()=>{
 // Illustrative local tiers only. Never used for payment, conversion or credit.
 const tiers=`US USD 5|PH PHP 249|CA CAD 7|MX MXN 99|GB GBP 4|AU AUD 8|NZ NZD 9|JP JPY 750|KR KRW 7000|CN CNY 36|TW TWD 160|HK HKD 39|IN INR 425|ID IDR 79000|MY MYR 22|SG SGD 7|TH THB 175|VN VND 125000|PK PKR 1400|BD BDT 600|NP NPR 670|LK LKR 1500|KH KHR 20000|MM MMK 10500|BN BND 7|BR BRL 25|CL CLP 4800|AR ARS 7000|CO COP 20000|PE PEN 18|UY UYU 200|CR CRC 2500|DO DOP 300|ZA ZAR 90|NG NGN 7500|KE KES 650|GH GHS 60|MA MAD 50|EG EGP 250|SA SAR 19|AE AED 18|IL ILS 18|QA QAR 18|KW KWD 1.5|BH BHD 1.9|OM OMR 1.9|JO JOD 3.5|TR TRY 200|CH CHF 4|SE SEK 50|NO NOK 55|DK DKK 35|PL PLN 20|HU HUF 1850|RO RON 23|CZ CZK 115|UA UAH 210|IS ISK 680|RS RSD 540|GE GEL 14|KZ KZT 2500|RU RUB 450`.split('|').map(s=>s.split(' '));
 for(const r of 'AT BE BG HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES'.split(' '))tiers.push([r,'EUR',4.5]);
 const groups={
  'USD 5':'AS BQ EC FM GU IO MH MP PR PW SV TC TL UM VG VI',
  'EUR 4.5':'AD AX BL CY GF GP MC ME MF MQ PM RE SM VA XK YT',
  'GBP 4':'GG IM JE','AUD 8':'CC CX KI NF NR TV','NZD 9':'CK NU PN TK','DKK 35':'FO GL',
  'XCD 13.5':'AG AI DM GD KN LC MS VC','XOF 3000':'BJ BF CI GW ML NE SN TG','XAF 3000':'CM CF CG TD GQ GA','XPF 540':'PF NC WF',
  'MAD 50':'EH','ILS 18':'PS','CHF 4':'LI'
 };
 for(const [price,rs] of Object.entries(groups))for(const r of rs.split(' '))if(!tiers.some(t=>t[0]===r))tiers.push([r,...price.split(' ')]);
 for(const row of ('AF AFN 350|AL ALL 440|AM AMD 1950|AO AOA 4500|AW AWG 9|AZ AZN 8.5|BA BAM 9|BD BDT 600|BB BBD 10|BM BMD 5|BO BOB 35|BS BSD 5|BT BTN 425|BW BWP 70|BZ BZD 10|CD CDF 14000|CV CVE 500|DJ DJF 890|DZ DZD 660|ET ETB 650|FJ FJD 11|GA XAF 3000|GM GMD 350|GN GNF 43000|GT GTQ 38|GY GYD 1050|HN HNL 125|HT HTG 655|IQ IQD 6550|JM JMD 780|KG KGS 440|KM KMF 2250|KY KYD 4.2|LA LAK 108000|LB LBP 445000|LR LRD 990|LS LSL 90|LY LYD 25|MD MDL 88|MG MGA 23000|MK MKD 280|MN MNT 17500|MO MOP 40|MU MUR 230|MV MVR 77|MW MWK 8650|MZ MZN 320|NA NAD 90|NI NIO 180|PA PAB 5|PG PGK 20|PY PYG 39000|RW RWF 7200|SB SBD 42|SC SCR 70|SL SLE 115|SR SRD 180|SZ SZL 90|TJ TJS 52|TN TND 15|TO TOP 12|TT TTD 34|TZ TZS 13000|UG UGX 18000|UZ UZS 64500|VU VUV 595|WS WST 14|ZM ZMW 135').split('|')){
  const t=row.split(' ');if(!tiers.some(a=>a[0]===t[0]))tiers.push(t)
 }
 // Preview prices only. Each shelf starts at the first regional price step.
 const steps=[[49,.2],[99,.4],[249,1],[499,2],[999,4],[2499,10],[4999,20]];
 const packsByIcon={
  gem:[
   [100,'Dewdrop'],[225,'Raindrops'],[600,'Bluebell Hill'],
   [1300,'Sky Pouch'],[2800,'Cloud Chest'],[7500,'Tide Chest'],[16000,'Royal Chest']
  ],
  coin:[[6000,'Pocket Pair'],[15000,'Short Stack'],[45000,'Peach Pouch'],[105000,'Maple’s Chest']]
 };
 const regions=new Map(tiers.map(t=>[t[0],t]));
 const cities={
  Manila:'PH',Tokyo:'JP',Seoul:'KR',Singapore:'SG',Bangkok:'TH',Kuala_Lumpur:'MY',Kuching:'MY',
  Jakarta:'ID',Makassar:'ID',Pontianak:'ID',Jayapura:'ID',Ho_Chi_Minh:'VN',Saigon:'VN',
  Hong_Kong:'HK',Shanghai:'CN',Taipei:'TW',Kolkata:'IN',Calcutta:'IN',Dubai:'AE',Riyadh:'SA',
  Dhaka:'BD',Karachi:'PK',Kathmandu:'NP',Katmandu:'NP',Colombo:'LK',Brunei:'BN',Phnom_Penh:'KH',
  London:'GB',Dublin:'IE',Paris:'FR',Berlin:'DE',Madrid:'ES',Rome:'IT',Lisbon:'PT',Amsterdam:'NL',
  Stockholm:'SE',Copenhagen:'DK',Oslo:'NO',Warsaw:'PL',Zurich:'CH',Istanbul:'TR',
  New_York:'US',Los_Angeles:'US',Chicago:'US',Denver:'US',Phoenix:'US',Honolulu:'US',Anchorage:'US',
  Toronto:'CA',Vancouver:'CA',Edmonton:'CA',Montreal:'CA',Winnipeg:'CA',Halifax:'CA',
  Mexico_City:'MX',Sao_Paulo:'BR',Santiago:'CL',Bogota:'CO',Lima:'PE',Auckland:'NZ',
  Johannesburg:'ZA',Lagos:'NG',Nairobi:'KE',Cairo:'EG'
 };
 function autoRegion(){
  // A phone in Manila can still use US English. No network or GPS lookup.
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
  const city=zone.split('/').pop();
  if(zone.startsWith('Australia/'))return 'AU';
  if(cities[city])return cities[city];
  for(const lang of [navigator.language,...Array.from(navigator.languages||[])]){
   try{const r=new Intl.Locale(lang).region;if(regions.has(r))return r}catch{}
  }
  return ''
 }
 let chosen='',options='';
 function regionOptions(){
  if(options)return options;
  let names;
  try{names=new Intl.DisplayNames([navigator.language],{type:'region'})}catch{}
  const labels=tiers.map(([r,c])=>[r,(names?.of(r)||r)+' · '+c]);
  labels.sort((a,b)=>a[1].localeCompare(b[1]));
  options=labels.map(([r,label])=>`<option value="${r}">${label}</option>`).join('');
  return options
 }
 function prices(tier){
  if(!tier)return steps.map(()=>({label:'—',cost:0}));
  const [,currency,base]=tier,php=currency==='PHP';
  const format=new Intl.NumberFormat(php?'en-PH':navigator.language,{
   style:'currency',currency,currencyDisplay:'narrowSymbol',minimumFractionDigits:0
  });
  return steps.map(([pesos,step])=>{
   const cost=php?pesos:base*step;
   return {cost,label:format.format(cost)}
  })
 }
 function shelf(name,icon,price){
  const items=packsByIcon[icon];
  const rates=items.map(([amount],i)=>price[i].cost?amount/price[i].cost:0);
  const best=Math.max(...rates),isCoin=icon==='coin';
  return `<section class="moneyRow ${icon}Row" tabindex="-1" aria-label="${name} packs">
   <div class="moneyTitle">
    <h3>${isCoin?coin:gem}${name}</h3>
    <button type="button" data-jump="${isCoin?'gem':'coin'}">${isCoin?'Diamonds ↑':'Coins ↓'}</button>
   </div>
   <div class="moneyList">${items.map(([qty,title],i)=>{
    const badge=best>0&&rates[i]===best,amount=qty.toLocaleString();
    return `<button type="button" data-bank="${icon}" data-tier="${i}" style="--slot:${i*100/6}%" aria-pressed="false" aria-label="Preview ${title}, ${amount} ${name}, ${price[i].label}${badge?', best value':''}">
     <span class="packName">${title}</span>
     <span class="moneyArt" aria-hidden="true"><i></i></span>
     <b>${isCoin?coin:gem}${amount}</b>
     ${badge?'<strong>Best value</strong>':''}
     <span class="packPrice">${price[i].label}</span>
    </button>`
   }).join('')}</div>
  </section>`
 }
 // Compare the pack alone against the current Animal Box price, including discounts.
 function boxValue(qty,isCoin){
  const cost=Offers.price('box',isCoin?15000:15);
  const count=Math.floor(qty/cost);
  if(!count)return Math.floor(100*qty/cost)+'% of a box';
  return (count>=100?'For ':'Covers ')+count.toLocaleString()+(count===1?' box':' boxes')
 }
 function bindCards(B,react){
  const cards=Array.from(B.querySelectorAll('[data-tier]')),total=$('packtotal');
  let selected;
  const reset=()=>{
   if(selected){
    selected.setAttribute('aria-pressed','false');
    const {bank,tier}=selected.dataset;
    selected.querySelector('.packName').textContent=packsByIcon[bank][tier][1]
   }
   selected=null;
   total.removeAttribute('aria-label');total.textContent='Preview only'
  };
  B.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
   reset();focusRow(b.dataset.jump)
  });
  cards.forEach((b,index)=>{
   b.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.stopPropagation();e.preventDefault();
    cards[index+(e.key==='ArrowRight'?1:-1)]?.focus()
   };
   b.onclick=()=>{
    const close=selected===b;
    reset();
    if(close)return;
    selected=b;b.setAttribute('aria-pressed','true');
    const {bank,tier}=b.dataset,isCoin=bank==='coin';
    const [qty]=packsByIcon[bank][tier],value=boxValue(qty,isCoin);
    b.querySelector('.packName').textContent=value;
    const balance=(isCoin?S.coins:S.dia)+qty;
    total.innerHTML=`Preview ${isCoin?coin:gem}${balance.toLocaleString()}`;
    total.setAttribute('aria-label',`Preview balance, ${balance.toLocaleString()} ${isCoin?'Coins':'Diamonds'}. ${value} at the current Animal Box price.`);
    react?.(bank,+tier)
   }
  })
 }
 function packs(B,react){
  const auto=autoRegion(),active=regions.get(chosen||auto),price=prices(active);
  B.innerHTML=`<div class="currencyShop">
    <div class="currencyHead">
     <span><b id="packtotal" role="status">Preview only</b><small>Purchases are off</small></span>
     <select id="packregion" aria-label="Price region">
      <option value="">${auto?'Auto · '+regions.get(auto)[1]:'Choose region'}</option>${regionOptions()}
     </select>
    </div>
    ${shelf('Diamonds','gem',price)}
    ${shelf('Coins','coin',price)}
   </div>`;
  bindCards(B,react);
  const picker=$('packregion');
  picker.value=chosen;
  picker.onchange=()=>{
   const y=B.scrollTop;
   chosen=regions.has(picker.value)?picker.value:'';
   packs(B,react);B.scrollTop=y;
   $('packregion').focus({preventScroll:true})
  }
 }
 // Offset inside the Market only, even when the game is rotated.
 function focusRow(icon){
  const body=$('mkbody'),row=body.querySelector('.'+icon+'Row');
  if(!row)return;
  row.focus({preventScroll:true});
  body.scrollTop=icon==='gem'?0:Math.max(0,row.offsetTop-body.querySelector('.currencyHead').offsetHeight)
 }
 return {packs,focusRow}
})();


const Boutique=(()=>{
 const extras=[
  ['h301','hat','Apricot bow','bow','#ff995a',14],
  ['h302','hat','Lilac headset','phones','#b19bec',27],
  ['h303','hat','Wishing cap','wizard','#6266b0',36],
  ['h304','hat','Frost crown','crown','#81daf7',48],
  ['g301','specs','Mint stars','star','#71cdbb',16],
  ['f301','shoes','Cherry boots','pondshoe','#ff9084',23],
  ['k301','held','Honey star','wishrod','#f0ab59',32],
  ['b301','back','Dawn wings','wishwing','#ffc2a2',52],
  ['p301','pet','Peach cloud','cloud','#ffba9e',38],
  ['c301','stage','Dusk lily','lilypad',['#91c7cc','#ecbbef','#ffe9a1'],65]
 ].map(([id,kind,name,v,w,n])=>({id,kind,name,v,w,rar:n>=45?'l':n>=25?'e':'r',cost:0,arrival:true,how:{key:'dia',n}}));
 const wig=id=>{const n={hr17:18,hr18:31,hr19:45}[id];return n?{how:{key:'dia',n}}:{}};
 const start=()=>{if(!S.launchShelf)S.launchShelf=Date.now()};
 const left=()=>Math.max(0,S.launchShelf+72*3600000-Date.now());
 const live=()=>!S.launchShelf||left()>0;
 return {extras,wig,start,left,live,packs:CurrencyShop.packs}
})();

// Eight-bar themes use the existing game's synth, envelopes and audio mixer.
const MenuRadio=(()=>{
 const names=['Puddle picnic','Sunny walk','Dreamy'],songs={};
 function add(name,bpm,key,inst,drum,bass,harmony,melody){
  songs['menu'+names.length]={vol:.6,bpm,key,inst,drum,bass,ch:[...harmony].map(Number),lead:melody.split(' ')};
  names.push(name)
 }
 add('Porch swing',94,63,'mallet','tick','long','14625145','3..5.8.. 6.8..6.4 3..1.3.. 4..6.4.. 2.5.7..2 3..5.8.. 9.8..6.4 5...2...');
 add('Mango float',114,60,'pluck','soft','bounce','16425145','1.35..3. 6..83... 4.68..6. 4...2.4. 5..72.5. 8.5.3... 6..84.6. 5.7.9...');
 add('Paper boats',78,65,'bell','soft','long','14256345','8...5..3 6..4.... 4...6..9 7.5..... 3..6.8.. 7...5... 6...4..1 2.......');
 add('Kite club',126,62,'mallet','pop','walk','15641425','5.38.5.. 7.59.7.. 8..6.3.1 4..6.8.. 3.58.9.. a.86.4.. 6.42..4. 5...7.2.');
 add('Cocoa break',88,60,'pluck','tick','walk','64152415','6.3..8.. 4.1..6.. 3.5..8.3 2..5.... 2.46.9.. 8..6.4.. 5.3..1.. 2...7...');
 add('Star ferry',101,64,'bell','soft','bounce','16254125','3...58.. a..8.6.. 4.2...6. 5...29.. 8.6..4.. 3..158.. 9..6.4.. 7.5.....');
 add('Jelly hops',119,61,'pluck','pop','bounce','14156325','1..3.51. 4..6.84. 5.3.8..3 7..5.2.. 6.3..68. 7.5..73. 4.2.6..2 5...7...');
 add('After rain',72,62,'mallet','soft','long','43152645','4..8.... 7..5..3. 5...8... 9..7.... 6..4..2. 3...6..8 6.4..... 5....2..');
 songs.menu0={vol:.58,bpm:103,key:62,inst:'mallet',drum:'soft',bass:'bounce',ch:[1,4,6,2,5,3,4,5],lead:'3.58.3.. 4..6.8.6 3.1..6.. 4.2.46.. 7..5.9.. 8.75.3.. 6..4.8.6 2.5...7.'.split(' ')};names.push('Cloud cafe');
 return {names,songs}
})();

const PanelExtras=(()=>{
 const options={vip:[['gala','Wear VIP set'],['color','Next palette']],creator:[['photo','Take portrait'],['camera','Camera speed']],troll:[['test','Try confetti'],['sound','Try a sound']]};
 function buttons(k){
  if(!options[k])return '';
  return '<div class="two">'+options[k].map(([a,n])=>`<button class="puff" data-extra="${a}" data-role="${k}">${a==='camera'?n+' · '+S.camV:n}</button>`).join('')+'</div>'
 }
 function wire(B,has,photo,update){
  B.querySelectorAll('[data-extra]').forEach(b=>b.onclick=()=>{
   if(!has(b.dataset.role))return;
   const a=b.dataset.extra;
   if(a==='photo')return photo();
   if(a==='test'){burst('conf',S.calm?4:20);Snd.play('pair');return}
   if(a==='sound'){Snd.play(['boing','jump','whistle','pair'][Math.floor(Math.random()*4)]);return}
   if(a==='camera'){S.camV=S.camV<45?55:S.camV<75?85:30}
   if(a==='gala'){S.tag='vip_tag';S.enter='vip_ride';S.outfit='vip_c1'}
   if(a==='color'){const a=['vip_c1','vip_c2','vip_c3'];S.outfit=a[(a.indexOf(S.outfit)+1)%3]}
   Snd.play('pair');update()
  })
 }
 return {buttons,wire}
})();

const FrogLessons=(()=>{
 function answer(q,panel,openG,packs){
  const follow=[['Unlock games','unlock games'],['Box tips','box tips'],['Hair timer','shelf timer']];
  const teach=(text,links=follow)=>[text,'teach',links];
  if(/\b(unlock|unlok|unlcok|locked|padlock|locks|i unlock|nakalock)\b/.test(q)&&!/outfit|skin|hat|accessor|pet/.test(q)){
   const g=GAMES.find(x=>q.includes(x.name.toLowerCase()));
   if(g&&GameKeys.has(g.id))return [g.name+' is open! Want to practice?','cheer',[openG(g)]];
   if(g)return teach((g.type==='team'?'Win with your team':'Come first')+' in '+g.name+' in Classic or Ranked. Or unlock it now for '+GameKeys.price(g)+' Diamonds.',[openG(g)]);
   return teach('Finish first in that round of Classic or Ranked. In a team game, your whole team can win! You’ve opened '+S.freePlay.length+' of '+GAMES.length+'.',[['Pick a game','suggest a game'],['Diamond packs',packs]])
  }
  if(/suggest a game|what can i practice|what have i unlocked/.test(q)){
   const pool=GAMES.filter(g=>GameKeys.has(g.id)&&gameOn(g.id)),g=pool.length?any(pool):gameOf('dash');
   return teach((pool.length?'Try ':'Start with ')+g.name+'. '+g.tip,[openG(g),['How to unlock','unlock games']])
  }
  if(/shelf timer|new arrivals|hair timer|where.*(hair|wig)|bakit.*wala|items.*gone/.test(q))return teach(Boutique.live()?'Hair and New Arrivals stay on display for three days. Watch the little clock in Accessories. Your purchases stay in Style.':'Check Today and This week in Accessories. The old styles come around again. Everything you bought is still in Style.',[panel('Style','style'),['Box tips','box tips']]);
  if(/box tips|box cost|how much.*box|pity|box odds|animal box|mystery box/.test(q))return teach('Five boxes rotate on Monday. One costs '+Offers.price('box',15000).toLocaleString()+' coins or '+Offers.price('box',15)+' Diamonds. Legendary or better within '+(Boxes.PITY-S.pity)+' rolls. A duplicate gives Paw Tokens.');
  if(/why.*(rank|level)|diam.*(level|rank)|(level|rank).*diam/.test(q))return teach('Levels give you coins. Diamonds come from gifts and, once the shop opens, purchases.',[['View packs',packs]]);
  if(/paypal|buy.*(gem|diam|coins)|(?:diamond|coin) packs|currency/.test(q))return teach('Tap your Coins or Diamonds on the home screen to see the matching packs. Purchases are off for now.',[['View packs',packs]]);
  if(/change.*(song|music)|menu music|menu song|soundtrack/.test(q))return teach('Go to Settings, then Sound. Choose a menu song and listen as it fades in. I like Paper boats.',[panel('Settings','gear')]);
  if(/jump rope|rope tip/.test(q))return teach('Watch the rope on its way down. Jump as the cue appears. If it changes direction, wait for the next cue.',[openG(gameOf('rope'))]);
  if(/how.*(vip|troll|creator)|private room/.test(q))return teach('Try My panels in Profile. Troll jokes only work in a private room. Everyone gets to say no.',[panel('Profile','who')]);
  return null
 }
 return {answer}
})();
