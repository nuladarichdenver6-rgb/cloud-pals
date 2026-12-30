'use strict';
// Menu-only helpers. Currency effects only run while the shop is visible.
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
// Local Market decorations never change the data or event handlers on an offer.
const MarketShowcase=(()=>{
 const star='<path d="M16 1Q18 13 30 16Q18 18 16 31Q14 18 2 16Q14 13 16 1" fill="#fff8bd" stroke="#eb961e" stroke-width="2" stroke-linejoin="round"/>';
 const paw='<g fill="#975537"><ellipse cx="7" cy="13" rx="3.2" ry="4.4"/><ellipse cx="15" cy="8" rx="3.3" ry="4.7"/><ellipse cx="24" cy="12" rx="3.3" ry="4.5"/><path d="M7 23Q15 6 25 23Q28 32 16 28Q4 32 7 23"/></g>';
 const themes={
  feat:['Featured Collection','ffce57','8a461d','<path d="m16 2 4 8 10 2-7 7 1 10-8-5-9 5 2-10-7-7 10-2Z" fill="#fff58b" stroke="#ab621a" stroke-width="2" stroke-linejoin="round"/><path d="m10 15 4-1 2-5" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/>'],
  boxes:['Mystery Collection','ffaf87','853529','<g stroke="#9a4631" stroke-width="2" stroke-linejoin="round"><rect x="5" y="13" width="22" height="16" rx="3" fill="#ff7067"/><path d="M16 10Q6-4 6 6Q6 10 16 10Q25-4 26 6Q26 10 16 10" fill="#ffdf70"/><rect x="3" y="9" width="26" height="8" rx="3" fill="#ff9d8e"/><path d="M13 9h6v20h-6z" fill="#fff38e"/></g>'],
  acc:['Style Spotlight','e6c7ff','69357e','<path d="M3 12 9 5H23L29 12 16 28Z" fill="#b987ff" stroke="#713898" stroke-width="2.3" stroke-linejoin="round"/><path d="M4 12H28L16 25Z" fill="#9254de"/><path d="M10 12 16 6 22 12 16 26Z" fill="#e6cfff"/><path d="M4 12 10 6H16L10 12Z" fill="white"/>'],
  pals:['Daily Spotlight','ffbbcc','87354c',paw],
  tokens:['Paw Picks','93e5df','185966','<circle cx="16" cy="16" r="14" fill="#ffdf70" stroke="#ac6023" stroke-width="2"/><circle cx="16" cy="16" r="11" fill="#ffbc45"/><g transform="translate(5 4) scale(.7)">'+paw+'</g>'],
  made:['Creator Showcase','a9d9ff','254882','<path d="M15 3C0 3-3 26 13 28C22 30 16 19 23 20C35 22 31 3 15 3Z" fill="#fff7cf" stroke="#58529e" stroke-width="2"/><circle cx="9" cy="12" r="3" fill="#fe6e9b"/><circle cx="16" cy="8" r="3" fill="#ffc341"/><circle cx="23" cy="12" r="3" fill="#36cda3"/><circle cx="10" cy="21" r="2.6" fill="#58529e"/>']
 };
 const svg=art=>'<svg viewBox="0 0 32 32" aria-hidden="true">'+art+'</svg>';
 const mark=key=>svg(key==='boxes'||key==='acc'?star:themes[key][3]);
 const reduceMotion=()=>S.calm||S.kidsColors||matchMedia('(prefers-reduced-motion: reduce)').matches;
 let observer,burst;
 function clear(){burst?.remove();burst=null}
 function stop(){
  observer?.disconnect();observer=null;
  const B=$('mkbody');
  B.classList.remove('showMotion');
  delete B.dataset.shelf;
  clear();Snd.stopMarket()
 }
 function mount(B,key){
  const [label,color,ink,art]=themes[key];
  B.dataset.shelf=key;
  const banner=document.createElement('div');
  banner.className='marketRibbon';
  banner.style.setProperty('--paper','#'+color);
  banner.style.color='#'+ink;
  banner.innerHTML='<strong>'+svg(art)+label+'</strong>';
  B.prepend(banner);
  Snd.warmMarket(key);
  if(!window.IntersectionObserver||S.gfx==='low'||reduceMotion())return;
  B.classList.toggle('showMotion',!document.hidden);
  const watch=new IntersectionObserver(entries=>{
   if(observer!==watch)return;
   for(const {target,intersectionRatio} of entries){
    const on=intersectionRatio>=.4;
    target.classList.toggle('litOffer',on);
    if(on&&target!==banner&&!target.querySelector('.offerMote')){
     const mote=document.createElement('i');
     mote.className='offerMote';mote.setAttribute('aria-hidden','true');
     mote.innerHTML=mark(key);
     target.append(mote)
    }
   }
  },{root:B,threshold:.4});
  observer=watch;watch.observe(banner);
  // Leave sold items and any price/stock badges alone.
  B.querySelectorAll('.good:not(.sold),.skyTiles [data-sky]').forEach(b=>watch.observe(b))
 }
 function pop(host,key){
  clear();
  if(!host||document.hidden||reduceMotion())return;
  const group=document.createElement('i');
  group.setAttribute('aria-hidden','true');group.className='shelfBurst';
  const count=S.gfx==='low'?2:6;
  for(let i=0;i<count;i++){
   const bit=document.createElement('i');
   bit.innerHTML=i%3===2?svg(star):mark(key);
   bit.style.setProperty('--side',i%2?'1':'-1');
   bit.style.setProperty('--step',i>>1);
   group.append(bit)
  }
  burst=group;
  const finish=e=>{if(e.target===group&&burst===group)clear()};
  group.addEventListener('animationend',finish);
  group.addEventListener('animationcancel',finish);
  host.append(group)
 }
 function select(key,x,tier){
  const species=Zoo.def[x.id]?.vox?.[0]||x.v;
  const cue=x.id==='dv1'?'mango':(species==='puppy'||species==='fox')?'pup':'pals';
  const voice=Zoo.def[x.id]?x.id:x.v;
  if(key==='pals'&&species!=='kitty'&&cue==='pals'&&Object.prototype.hasOwnProperty.call(Snd.VOX,voice)){
   if(S.fx&&!S.mute&&!document.hidden)Snd.voice(voice,'hi',{v:.55})
  }else Snd.market(key==='pals'?cue:key,tier);
  pop($('mkcard').querySelector('h2'),key)
 }
 document.addEventListener('visibilitychange',()=>{
  if(observer)$('mkbody').classList.toggle('showMotion',!document.hidden);
  if(document.hidden){clear();Snd.stopMarket()}
 });
 return {mount,stop,pop,select,reduceMotion,clear}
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
  coin:[[6000,'Pocket Pair'],[15000,'Short Stack'],[45000,'Peach Pouch'],[105000,'Maple’s Chest'],
        [240000,'Honey Haul'],[675000,'Sunset Vault'],[1500000,'Royal Treasury']]
 };
 const regions=new Map(tiers.map(t=>[t[0],t]));
 // Preview only. A device's region is never proof of its billing country.
 // Public-domain IANA tzdb 2026c zone.tab and legacy links. Use full IDs
 // so aliases and multi-part names work without a location request.
 let zoneRegions;
 function regionForZone(zone){
  if(!zoneRegions){
   zoneRegions=new Map();
   const table=`AD Europe/Andorra
AE Asia/Dubai
AF Asia/Kabul
AG America/Antigua
AI America/Anguilla
AL Europe/Tirane
AM Asia/Yerevan
AO Africa/Luanda
AQ Antarctica/Casey Antarctica/Davis Antarctica/DumontDUrville Antarctica/Mawson Antarctica/McMurdo Antarctica/Palmer Antarctica/Rothera Antarctica/South_Pole Antarctica/Syowa Antarctica/Troll Antarctica/Vostok
AR America/Argentina/Buenos_Aires America/Argentina/Catamarca America/Argentina/ComodRivadavia America/Argentina/Cordoba America/Argentina/Jujuy America/Argentina/La_Rioja America/Argentina/Mendoza America/Argentina/Rio_Gallegos America/Argentina/Salta America/Argentina/San_Juan America/Argentina/San_Luis America/Argentina/Tucuman America/Argentina/Ushuaia America/Buenos_Aires America/Catamarca America/Cordoba America/Jujuy America/Mendoza America/Rosario
AS Pacific/Pago_Pago Pacific/Samoa US/Samoa
AT Europe/Vienna
AU Antarctica/Macquarie Australia/ACT Australia/Adelaide Australia/Brisbane Australia/Broken_Hill Australia/Canberra Australia/Currie Australia/Darwin Australia/Eucla Australia/Hobart Australia/LHI Australia/Lindeman Australia/Lord_Howe Australia/Melbourne Australia/NSW Australia/North Australia/Perth Australia/Queensland Australia/South Australia/Sydney Australia/Tasmania Australia/Victoria Australia/West Australia/Yancowinna
AW America/Aruba
AX Europe/Mariehamn
AZ Asia/Baku
BA Europe/Sarajevo
BB America/Barbados
BD Asia/Dacca Asia/Dhaka
BE CET Europe/Brussels MET
BF Africa/Ouagadougou
BG Europe/Sofia
BH Asia/Bahrain
BI Africa/Bujumbura
BJ Africa/Porto-Novo
BL America/St_Barthelemy
BM Atlantic/Bermuda
BN Asia/Brunei
BO America/La_Paz
BQ America/Kralendijk
BR America/Araguaina America/Bahia America/Belem America/Boa_Vista America/Campo_Grande America/Cuiaba America/Eirunepe America/Fortaleza America/Maceio America/Manaus America/Noronha America/Porto_Acre America/Porto_Velho America/Recife America/Rio_Branco America/Santarem America/Sao_Paulo Brazil/Acre Brazil/DeNoronha Brazil/East Brazil/West
BS America/Nassau
BT Asia/Thimbu Asia/Thimphu
BW Africa/Gaborone
BY Europe/Minsk
BZ America/Belize
CA America/Atikokan America/Blanc-Sablon America/Cambridge_Bay America/Coral_Harbour America/Creston America/Dawson America/Dawson_Creek America/Edmonton America/Fort_Nelson America/Glace_Bay America/Goose_Bay America/Halifax America/Inuvik America/Iqaluit America/Moncton America/Montreal America/Nipigon America/Pangnirtung America/Rainy_River America/Rankin_Inlet America/Regina America/Resolute America/St_Johns America/Swift_Current America/Thunder_Bay America/Toronto America/Vancouver America/Whitehorse America/Winnipeg America/Yellowknife Canada/Atlantic Canada/Central Canada/Eastern Canada/Mountain Canada/Newfoundland Canada/Pacific Canada/Saskatchewan Canada/Yukon
CC Indian/Cocos
CD Africa/Kinshasa Africa/Lubumbashi
CF Africa/Bangui
CG Africa/Brazzaville
CH Europe/Zurich
CI Africa/Abidjan
CK Pacific/Rarotonga
CL America/Coyhaique America/Punta_Arenas America/Santiago Chile/Continental Chile/EasterIsland Pacific/Easter
CM Africa/Douala
CN Asia/Chongqing Asia/Chungking Asia/Harbin Asia/Kashgar Asia/Shanghai Asia/Urumqi PRC
CO America/Bogota
CR America/Costa_Rica
CU America/Havana Cuba
CV Atlantic/Cape_Verde
CW America/Curacao
CX Indian/Christmas
CY Asia/Famagusta Asia/Nicosia Europe/Nicosia
CZ Europe/Prague
DE Europe/Berlin Europe/Busingen
DJ Africa/Djibouti
DK Europe/Copenhagen
DM America/Dominica
DO America/Santo_Domingo
DZ Africa/Algiers
EC America/Guayaquil Pacific/Galapagos
EE Europe/Tallinn
EG Africa/Cairo Egypt
EH Africa/El_Aaiun
ER Africa/Asmara Africa/Asmera
ES Africa/Ceuta Atlantic/Canary Europe/Madrid
ET Africa/Addis_Ababa
FI Europe/Helsinki
FJ Pacific/Fiji
FK Atlantic/Stanley
FM Pacific/Chuuk Pacific/Kosrae Pacific/Pohnpei Pacific/Ponape Pacific/Truk Pacific/Yap
FO Atlantic/Faeroe Atlantic/Faroe
FR Europe/Paris
GA Africa/Libreville
GB Europe/Belfast Europe/London GB GB-Eire
GD America/Grenada
GE Asia/Tbilisi
GF America/Cayenne
GG Europe/Guernsey
GH Africa/Accra
GI Europe/Gibraltar
GL America/Danmarkshavn America/Godthab America/Nuuk America/Scoresbysund America/Thule
GM Africa/Banjul
GN Africa/Conakry
GP America/Guadeloupe
GQ Africa/Malabo
GR EET Europe/Athens
GS Atlantic/South_Georgia
GT America/Guatemala
GU Pacific/Guam
GW Africa/Bissau
GY America/Guyana
HK Asia/Hong_Kong Hongkong
HN America/Tegucigalpa
HR Europe/Zagreb
HT America/Port-au-Prince
HU Europe/Budapest
ID Asia/Jakarta Asia/Jayapura Asia/Makassar Asia/Pontianak Asia/Ujung_Pandang
IE Eire Europe/Dublin
IL Asia/Jerusalem Asia/Tel_Aviv Israel
IM Europe/Isle_of_Man
IN Asia/Calcutta Asia/Kolkata
IO Indian/Chagos
IQ Asia/Baghdad
IR Asia/Tehran Iran
IS Atlantic/Reykjavik Iceland
IT Europe/Rome
JE Europe/Jersey
JM America/Jamaica Jamaica
JO Asia/Amman
JP Asia/Tokyo Japan
KE Africa/Nairobi
KG Asia/Bishkek
KH Asia/Phnom_Penh
KI Pacific/Enderbury Pacific/Kanton Pacific/Kiritimati Pacific/Tarawa
KM Indian/Comoro
KN America/St_Kitts
KP Asia/Pyongyang
KR Asia/Seoul ROK
KW Asia/Kuwait
KY America/Cayman
KZ Asia/Almaty Asia/Aqtau Asia/Aqtobe Asia/Atyrau Asia/Oral Asia/Qostanay Asia/Qyzylorda
LA Asia/Vientiane
LB Asia/Beirut
LC America/St_Lucia
LI Europe/Vaduz
LK Asia/Colombo
LR Africa/Monrovia
LS Africa/Maseru
LT Europe/Vilnius
LU Europe/Luxembourg
LV Europe/Riga
LY Africa/Tripoli Libya
MA Africa/Casablanca
MC Europe/Monaco
MD Europe/Chisinau Europe/Tiraspol
ME Europe/Podgorica
MF America/Marigot
MG Indian/Antananarivo
MH Kwajalein Pacific/Kwajalein Pacific/Majuro
MK Europe/Skopje
ML Africa/Bamako Africa/Timbuktu
MM Asia/Rangoon Asia/Yangon
MN Asia/Choibalsan Asia/Hovd Asia/Ulaanbaatar Asia/Ulan_Bator
MO Asia/Macao Asia/Macau
MP Pacific/Saipan
MQ America/Martinique
MR Africa/Nouakchott
MS America/Montserrat
MT Europe/Malta
MU Indian/Mauritius
MV Indian/Maldives
MW Africa/Blantyre
MX America/Bahia_Banderas America/Cancun America/Chihuahua America/Ciudad_Juarez America/Ensenada America/Hermosillo America/Matamoros America/Mazatlan America/Merida America/Mexico_City America/Monterrey America/Ojinaga America/Santa_Isabel America/Tijuana Mexico/BajaNorte Mexico/BajaSur Mexico/General
MY Asia/Kuala_Lumpur Asia/Kuching
MZ Africa/Maputo
NA Africa/Windhoek
NC Pacific/Noumea
NE Africa/Niamey
NF Pacific/Norfolk
NG Africa/Lagos
NI America/Managua
NL Europe/Amsterdam
NO Atlantic/Jan_Mayen Europe/Oslo
NP Asia/Kathmandu Asia/Katmandu
NR Pacific/Nauru
NU Pacific/Niue
NZ NZ NZ-CHAT Pacific/Auckland Pacific/Chatham
OM Asia/Muscat
PA America/Panama EST
PE America/Lima
PF Pacific/Gambier Pacific/Marquesas Pacific/Tahiti
PG Pacific/Bougainville Pacific/Port_Moresby
PH Asia/Manila
PK Asia/Karachi
PL Europe/Warsaw Poland
PM America/Miquelon
PN Pacific/Pitcairn
PR America/Puerto_Rico
PS Asia/Gaza Asia/Hebron
PT Atlantic/Azores Atlantic/Madeira Europe/Lisbon Portugal WET
PW Pacific/Palau
PY America/Asuncion
QA Asia/Qatar
RE Indian/Reunion
RO Europe/Bucharest
RS Europe/Belgrade
RU Asia/Anadyr Asia/Barnaul Asia/Chita Asia/Irkutsk Asia/Kamchatka Asia/Khandyga Asia/Krasnoyarsk Asia/Magadan Asia/Novokuznetsk Asia/Novosibirsk Asia/Omsk Asia/Sakhalin Asia/Srednekolymsk Asia/Tomsk Asia/Ust-Nera Asia/Vladivostok Asia/Yakutsk Asia/Yekaterinburg Europe/Astrakhan Europe/Kaliningrad Europe/Kirov Europe/Moscow Europe/Samara Europe/Saratov Europe/Ulyanovsk Europe/Volgograd W-SU
RW Africa/Kigali
SA Asia/Riyadh
SB Pacific/Guadalcanal
SC Indian/Mahe
SD Africa/Khartoum
SE Europe/Stockholm
SG Asia/Singapore Singapore
SH Atlantic/St_Helena
SI Europe/Ljubljana
SJ Arctic/Longyearbyen
SK Europe/Bratislava
SL Africa/Freetown
SM Europe/San_Marino
SN Africa/Dakar
SO Africa/Mogadishu
SR America/Paramaribo
SS Africa/Juba
ST Africa/Sao_Tome
SV America/El_Salvador
SX America/Lower_Princes
SY Asia/Damascus
SZ Africa/Mbabane
TC America/Grand_Turk
TD Africa/Ndjamena
TF Indian/Kerguelen
TG Africa/Lome
TH Asia/Bangkok
TJ Asia/Dushanbe
TK Pacific/Fakaofo
TL Asia/Dili
TM Asia/Ashgabat Asia/Ashkhabad
TN Africa/Tunis
TO Pacific/Tongatapu
TR Asia/Istanbul Europe/Istanbul Turkey
TT America/Port_of_Spain
TV Pacific/Funafuti
TW Asia/Taipei ROC
TZ Africa/Dar_es_Salaam
UA Europe/Kiev Europe/Kyiv Europe/Simferopol Europe/Uzhgorod Europe/Zaporozhye
UG Africa/Kampala
UM Pacific/Midway Pacific/Wake
US America/Adak America/Anchorage America/Atka America/Boise America/Chicago America/Denver America/Detroit America/Fort_Wayne America/Indiana/Indianapolis America/Indiana/Knox America/Indiana/Marengo America/Indiana/Petersburg America/Indiana/Tell_City America/Indiana/Vevay America/Indiana/Vincennes America/Indiana/Winamac America/Indianapolis America/Juneau America/Kentucky/Louisville America/Kentucky/Monticello America/Knox_IN America/Los_Angeles America/Louisville America/Menominee America/Metlakatla America/New_York America/Nome America/North_Dakota/Beulah America/North_Dakota/Center America/North_Dakota/New_Salem America/Phoenix America/Shiprock America/Sitka America/Yakutat CST6CDT EST5EDT HST MST MST7MDT Navajo PST8PDT Pacific/Honolulu Pacific/Johnston US/Alaska US/Aleutian US/Arizona US/Central US/East-Indiana US/Eastern US/Hawaii US/Indiana-Starke US/Michigan US/Mountain US/Pacific
UY America/Montevideo
UZ Asia/Samarkand Asia/Tashkent
VA Europe/Vatican
VC America/St_Vincent
VE America/Caracas
VG America/Tortola
VI America/St_Thomas America/Virgin
VN Asia/Ho_Chi_Minh Asia/Saigon
VU Pacific/Efate
WF Pacific/Wallis
WS Pacific/Apia
YE Asia/Aden
YT Indian/Mayotte
ZA Africa/Johannesburg
ZM Africa/Lusaka
ZW Africa/Harare`;
   for(const line of table.split('\n')){
    const [country,...names]=line.split(' ');
    for(const name of names)zoneRegions.set(name,country)
   }
  }
  return zoneRegions.get(zone)
 }
 function localTier(){
  // A player in Manila may use US English. Prefer their time zone.
  let zone;
  try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone}catch{}
  const country=zone&&regionForZone(zone);
  if(country)return regions.get(country);
  // UTC, offset-only zones and privacy settings can hide the location.
  // Use an explicit locale region only, without guessing from language.
  for(const lang of [navigator.language,...(navigator.languages||[])]){
   if(!lang)continue;
   try{
    const region=Intl.Locale?new Intl.Locale(lang).region:
     /^[a-z]{2,3}(?:-[a-z]{4})?-([a-z]{2})(?:-|$)/i.exec(lang)?.[1].toUpperCase();
    if(region)return regions.get(region)
   }catch{}
  }
 }
 function prices(tier){
  if(!tier)return steps.map(()=>({label:'—',cost:0}));
  const [,currency,base]=tier,php=currency==='PHP';
  const options={style:'currency',currency,currencyDisplay:'narrowSymbol',minimumFractionDigits:0};
  let format;
  try{format=new Intl.NumberFormat(php?'en-PH':navigator.language,options)}
  catch{format=new Intl.NumberFormat(undefined,{...options,currencyDisplay:'symbol'})}
  return steps.map(([pesos,step])=>{
   const cost=php?pesos:base*step;
   return {cost,label:format.format(cost)}
  })
 }
 const coinLimit=9999999; // Matches the save and Gifts balance cap.
 const vip={coins:150000,diamonds:1500,priceIndex:4};
 const vipRewards=()=>vip.coins.toLocaleString()+' Coins and '+vip.diamonds.toLocaleString()+' Diamonds';
 const crown=`<svg class="vipCrown" viewBox="0 0 64 50" aria-hidden="true">
   <path d="M10 38 5 10l16 11L32 5l11 16 16-11-5 28Z" fill="#ffcf4b" stroke="#a95630" stroke-width="3" stroke-linejoin="round"/>
   <path d="M16 33 11 20l12 7 9-13 10 13 11-7-6 13Z" fill="#ffad35"/>
   <rect x="9" y="34" width="46" height="11" rx="5" fill="#ffe17d" stroke="#a95630" stroke-width="3"/>
   <path d="m32 20 7 8-7 8-7-8Z" fill="#ff7692" stroke="#ab423f" stroke-width="2"/>
   <g fill="#fff0a1" stroke="#a95630" stroke-width="2"><circle cx="5" cy="10" r="4"/><circle cx="32" cy="5" r="4"/><circle cx="59" cy="10" r="4"/></g>
  </svg>`;
 // The original coin artwork occupies four slots. Combine those pieces for larger packs.
 function packArt(icon,i,decorated=false){
  const layer=(slot,cls)=>`<i class="${cls}" style="--slot:${slot*100/6}%"></i>`;
  let art=layer(i,'main');
  if(icon==='coin'&&i>=4){
   art=i===4?layer(2,'leftBag')+layer(2,'rightBag')+layer(1,'frontCoins'):
    layer(i===5?2:3,'sideL')+layer(i===5?2:3,'sideR')+layer(3,'centerChest')+
    (i===6?crown:layer(0,'frontPair'))
  }
  return `<span class="moneyArt art${i}" aria-hidden="true">${art}${decorated?treasure(icon,i):''}</span>`
 }
 // A small set of decorations reuses the game's currency symbols.
 function treasure(icon,i){
  const token=icon==='coin'?coin:gem;
  return `<span class="glints"></span>
    <span class="drift">${token}</span>
    ${i>=3?'<span class="spill">'+token+(i>=5?token:'')+'</span>':''}
    ${icon==='gem'?'<span class="prism"></span>':''}`
 }
 let dispose,burst;
 function clearBurst(){
  burst?.remove();burst=null
 }
 function celebrate(host,icon,tier){
  clearBurst();
  if(document.hidden||S.calm||S.kidsColors||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const count=S.gfx==='low'?4:6+2*Math.floor(tier/2);
  const sparks=document.createElement('span');
  sparks.className='packBurst';sparks.setAttribute('aria-hidden','true');
  for(let i=0;i<count;i++){
   const angle=2*Math.PI*(i+.25)/count,bit=document.createElement('span');
   bit.style.setProperty('--x',Math.round(Math.sin(angle)*460)+'%');
   bit.style.setProperty('--y',Math.round(-Math.cos(angle)*340)+'%');
   if(i%2)bit.innerHTML=icon==='coin'||(icon==='vip'&&i%4===1)?coin:gem;
   sparks.append(bit)
  }
  burst=sparks;
  const finish=e=>{if(e.target===sparks&&burst===sparks)clearBurst()};
  sparks.addEventListener('animationend',finish);
  sparks.addEventListener('animationcancel',finish);
  host.append(sparks)
 }
 function stop(){
  dispose?.();dispose=null
 }
 function watch(B){
  const shop=B.querySelector('.currencyShop');
  shop.classList.toggle('lightFX',S.gfx==='low');
  const observer=window.IntersectionObserver&&new IntersectionObserver(entries=>{
   for(const item of entries)item.target.classList.toggle('inView',item.isIntersecting)
  },{root:B});
  shop.querySelectorAll('[data-tier],.vipBanner').forEach(card=>observer?.observe(card));
  function visibility(){
   shop.classList.toggle('fxReady',!document.hidden&&!S.kidsColors);
   if(document.hidden)clearBurst();
   else Snd.warmMarket()
  }
  document.addEventListener('visibilitychange',visibility);
  visibility();
  dispose=()=>{
   document.removeEventListener('visibilitychange',visibility);
   observer?.disconnect();
   shop.classList.remove('fxReady');
   clearBurst();Snd.stopMarket()
  }
 }
 function vipPage(price){
  const amount=price[vip.priceIndex].label;
  return `<section class="vipPage" id="vipDetails" aria-labelledby="vipName">
   <div class="vipBanner">
    <span class="vipTrim" aria-hidden="true"></span>
    <div class="vipTreasure" aria-hidden="true">${packArt('coin',3)}${packArt('gem',1)}${crown}</div>
    <div><h3 id="vipName">VIP Monthly</h3><b>${amount} <small>/ month</small></b></div>
   </div>
   <div class="vipBody">
    <h4>Monthly rewards</h4>
    <div class="vipAmounts"><span>${coin}<b>${vip.coins.toLocaleString()}</b> Coins</span><span>${gem}<b>${vip.diamonds.toLocaleString()}</b> Diamonds</span></div>
    <p>VIP badge, name tag, entrance and colors. Both Snowy Pass rows.${Live.vipRate!==null?' Up to '+Live.vipRate+'% off in-game prices.':''}</p>
    <button type="button" class="puff" id="vipPreview" aria-expanded="false" aria-controls="vipBalance">Preview my balances</button>
    <div id="vipBalance" hidden role="status"></div>
    <h4>If subscriptions become available</h4>
    <p>Billing would start at signup and renew monthly. Collect rewards in Gifts. Cancel before renewal.</p>
    <p>If payment fails, VIP stops without a retry. You keep past rewards and VIP time you paid for.</p>
   </div>
  </section>`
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
    return `<button type="button" data-bank="${icon}" data-tier="${i}" style="--slot:${i*100/6}%;--phase:${-i*.61}s" aria-pressed="false" aria-label="Preview ${title}, ${amount} ${name}, ${price[i].label}${badge?', best value':''}">
     <span class="packName">${title}</span>
     ${packArt(icon,i,true)}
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
   clearBurst();
   if(selected){
    selected.setAttribute('aria-pressed','false');
    const {bank,tier}=selected.dataset;
    selected.querySelector('.packName').textContent=packsByIcon[bank][tier][1]
   }
   selected=null;
   total.removeAttribute('aria-label');total.textContent=''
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
    if(isCoin&&balance>coinLimit){
     total.textContent='Over Coin limit';
     total.setAttribute('aria-label',`This pack would exceed the ${coinLimit.toLocaleString()} Coin limit.`);
    }else{
     total.innerHTML=`Pack preview ${isCoin?coin:gem}<span>${balance.toLocaleString()}</span>`;
     total.setAttribute('aria-label',`Preview balance, ${balance.toLocaleString()} ${isCoin?'Coins':'Diamonds'}. ${value} at the current Animal Box price.`);
     celebrate(b.querySelector('.moneyArt'),bank,+tier);
     react?.(bank,+tier)
    }
    // The preview may have just appeared above a partly scrolled card.
    const top=b.offsetTop-total.offsetHeight-4;
    if(B.scrollTop>top)B.scrollTop=top
   }
  });
  return reset
 }
 function bindVIP(B,react,resetPack){
  const preview=B.querySelector('#vipPreview'),balance=B.querySelector('#vipBalance');
  preview.onclick=()=>{
   const show=balance.hidden;
   preview.setAttribute('aria-expanded',String(show));
   preview.textContent=show?'Hide preview':'Preview my balances';
   balance.hidden=!show;
   const coins=S.coins+vip.coins;
   balance.textContent=!show?'':coins>coinLimit?
    `This reward would exceed the ${coinLimit.toLocaleString()} Coin limit.`:
    `After one payment, you’d have ${coins.toLocaleString()} Coins and ${(S.dia+vip.diamonds).toLocaleString()} Diamonds.`;
   if(show){
    resetPack();
    if(coins<=coinLimit){
     celebrate(preview,'vip',vip.priceIndex);
     react?.('vip',vip.priceIndex)
    }
    const end=balance.offsetTop+balance.offsetHeight+12;
    if(end>B.scrollTop+B.clientHeight)B.scrollTop=end-B.clientHeight;
   }else clearBurst()
  }
 }
 function packs(B,react){
  stop();
  const price=prices(localTier());
  B.innerHTML=`<div class="currencyShop">
    <div class="packShelves">
     <b id="packtotal" role="status"></b>
     ${shelf('Diamonds','gem',price)}
     ${shelf('Coins','coin',price)}
    </div>
    ${vipPage(price)}
   </div>`;
  const resetPack=bindCards(B,react);
  bindVIP(B,react,resetPack);
  watch(B);
 }
 // Offset inside the Market only, even when the game is rotated.
 function focusRow(icon){
  const body=$('mkbody'),row=body.querySelector('.'+icon+'Row');
  if(!row)return;
  row.focus({preventScroll:true});
  body.scrollTop=icon==='gem'?0:Math.max(0,row.offsetTop-body.querySelector('#packtotal').offsetHeight)
 }
 return {packs,focusRow,stop,vipRewards}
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
   const pool=GAMES.filter(g=>GameKeys.has(g.id)&&gameOn(g.id)),g=RoundGuide.choose(pool.length?pool:GAMES);
   return teach((pool.length?'Try ':'Start with ')+g.name+'. '+g.tip,[openG(g),['How to unlock','unlock games']])
  }
  if(/shelf timer|new arrivals|hair timer|where.*(hair|wig)|bakit.*wala|items.*gone/.test(q))return teach(Boutique.live()?'Hair and New Arrivals stay on display for three days. Watch the little clock in Accessories. Your purchases stay in Style.':'Check Today and This week in Accessories. The old styles come around again. Everything you bought is still in Style.',[panel('Style','style'),['Box tips','box tips']]);
  if(/box tips|box cost|how much.*box|pity|box odds|animal box|mystery box/.test(q))return teach('Five boxes rotate on Monday. One costs '+Offers.price('box',15000).toLocaleString()+' coins or '+Offers.price('box',15)+' Diamonds. Legendary or better within '+(Boxes.PITY-S.pity)+' rolls. A duplicate gives Paw Tokens.');
  if(/why.*(rank|level)|diam.*(level|rank)|(level|rank).*diam/.test(q))return teach('Levels give you coins. Diamonds come from gifts and, once the shop opens, purchases.',[['View packs',packs]]);
  if(/vip monthly|monthly vip|vip pack|subscription/.test(q))return teach('VIP Monthly includes '+CurrencyShop.vipRewards()+' for each paid month. Scroll below the Coin packs in Currency to see VIP Monthly. Purchases are off.',[['View packs',packs]]);
  if(/paypal|buy.*(gem|diam|coins)|(?:diamond|coin) packs|currency/.test(q))return teach('Tap your Coins or Diamonds on the home screen to see the matching packs. Purchases are off for now.',[['View packs',packs]]);
  if(/change.*(song|music)|menu music|menu song|soundtrack/.test(q))return teach('Go to Settings, then Sound. Choose By page for different themes or pick a favorite menu song. I like Paper boats.',[panel('Settings','gear')]);
  if(/jump rope|rope tip/.test(q))return teach('Watch the rope on its way down. Jump as the cue appears. If it changes direction, wait for the next cue.',[openG(gameOf('rope'))]);
  if(/how.*(vip|troll|creator)|private room/.test(q))return teach('Try My panels in Profile. Troll jokes only work in a private room. Everyone gets to say no.',[panel('Profile','who')]);
  return null
 }
 return {answer}
})();
