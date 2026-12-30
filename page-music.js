'use strict';
// Related panels enter the same score at distinct phrases. Keys are internal UI IDs only.
const PageMusic=(()=>{
 const themes={
  welcome:'gate gate:signup gate:pick',
  account:'gate:login gate:forgot gate:code gate:recode gate:claim p:recover p:logout p:pass p:lift p:two p:name p:parent p:gear:acct',
  home:'home visiting',
  play:'pick p:play fly',
  arcade:'modes p:style:moves p:fmodes p:gear:ctrl p:style:fx:load p:style:fx:land',
  special:'spec detail p:bot p:botmk p:style:fx:ko p:style:fx:lose',
  search:'find p:wait p:friends:find',
  result:'result lvup p:done',
  market:'market:feat p:cshop p:gsell p:gsales p:mkpub',
  craft:'market:acc p:item p:set p:style:looks p:gpick p:style:wear:hat p:style:wear:shoes',
  currency:'market:currency p:dia p:gems p:cfunds',
  tokens:'market:tokens p:gbot p:gitem p:rolls',
  pals:'market:pals p:scout p:cpet p:cpal',
  boxes:'boxes market:boxes p:inside',
  style:'p:style p:style:fx p:style:book p:style:book:sets p:makes p:style:wear:outfit p:style:wear:eyes',
  work:'p:work market:made p:workn p:workp p:workd p:make1 studio p:style:wear:held p:style:wear:back',
  photo:'p:photo p:clogo p:clubed p:style:wear:specs p:style:fx:frame p:style:fx:tag',
  friends:'p:friends p:fprof p:friends:asks p:fcode p:fset p:cfpal p:frep',
  party:'p:friends:party p:cinvite p:cready p:crew p:chat:party',
  chat:'p:chat frog p:chat:club p:style:fx:voice p:style:fx:horn groups conversation members',
  club:'p:friends:club p:chome p:cjoin p:cmem p:cman p:crole p:cties p:cties:foe p:cnews directory',
  rank:'p:board p:board:friends p:who:best p:clubtop p:clubtop:all p:minfo p:phist',
  quest:'p:quest p:quest:w p:quest:s p:qinfo p:poll',
  gifts:'p:gifts p:gift p:ggift p:pgift unbox',
  rewards:'p:reward p:who:badges p:pend p:pmem p:gear:code p:style:fx:pose p:style:fx:podium',
  wheel:'wheel',
  pass:'pass',
  profile:'p:who p:notes p:who:matches p:style:wear:pet p:style:wear:petw',
  birthday:'p:bday p:mybday',
  mail:'p:mail p:post p:post:mine p:post:vote',
  settings:'p:gear p:gear:gfx p:gear:easy safety',
  garden:'p:garden p:style:fx:deco',
  festival:'p:events p:style:wear:suit p:style:fx:enter p:style:fx:trail',
  treasure:'dig p:relics',
  admin:'p:admin p:panels p:aumin p:aumin1 p:auminh p:jarvis'
 };
 // PCM frame counts before MP3 encoding at 32 kHz. Some WebKit decoders
 // retain the encoder delay and final padding, while others trim both.
 const frames={
  account:808352,admin:1237344,arcade:1200000,birthday:794390,boxes:959577,
  chat:941280,club:1181539,craft:903526,currency:636099,festival:817872,
  friends:959621,garden:889077,gifts:1067666,home:1228800,mail:877710,
  market:1280000,pals:959995,party:781015,pass:766829,photo:731420,
  play:1096597,profile:1025450,quest:568889,rank:794483,result:896108,
  rewards:959881,search:818326,settings:1010092,special:827079,style:1233778,
  tokens:801392,treasure:1037548,welcome:767998,wheel:834982,work:1137775
 };
 const routes=new Map();
 for(const [name,list] of Object.entries(themes)){
  const keys=list.split(' ');
  keys.forEach((key,i)=>routes.set(key,{name,offset:i/keys.length}));
 }
 // Collection filters echo the matching wardrobe category.
 function resolve(key){
  if(key?.startsWith('p:style:book:')&&!routes.has(key)){
   const item=key.split(':').pop();
   key=['p:style:wear:'+item,'p:style:fx:'+item].find(k=>routes.has(k))||'p:style:book'
  }
  while(key){
   if(routes.has(key))return routes.get(key);
   const i=key.lastIndexOf(':');
   if(i<0)break;
   key=key.slice(0,i)
  }
 }
 function create(ac,bus,onStart){
  const cache=new Map();
  let requested,active,timer,request,serial=0;
  const output=ac.createGain();output.connect(bus);
  function fade(seconds){
   if(!active)return;
   const {source,gain}=active,now=ac.currentTime;
   active=null;
   const level=gain.gain.value;
   gain.gain.cancelScheduledValues(now);
   gain.gain.setValueAtTime(level,now);
   gain.gain.linearRampToValueAtTime(0,now+seconds);
   source.stop(now+seconds+.01)
  }
  function start(track,buffer){
   const now=ac.currentTime,source=ac.createBufferSource(),gain=ac.createGain();
   const length=frames[track.name]/32000;
   const lead=buffer.duration-length>.032?1105/32000:0;
   source.buffer=buffer;source.loop=true;
   source.loopStart=lead;source.loopEnd=Math.min(buffer.duration,lead+length);
   source.connect(gain).connect(output);
   source.onended=()=>{source.disconnect();gain.disconnect()};
   gain.gain.setValueAtTime(0,now);
   gain.gain.linearRampToValueAtTime(.83,now+.42);
   source.start(now,lead+length*track.offset);
   fade(.32);
   active={source,gain,track};
   onStart()
  }
  async function load(track,ticket){
   const controller=new AbortController();
   request=controller;
   const timeout=setTimeout(()=>controller.abort(),9000);
   try{
    let buffer=cache.get(track.name);
    if(!buffer){
     const res=await fetch('music/'+track.name+'.mp3?v=1',{signal:controller.signal});
     if(!res.ok)throw Error('Music unavailable');
     const data=await res.arrayBuffer();
     if(ticket!==serial)return;
     buffer=await ac.decodeAudioData(data)
    }
    if(ticket!==serial)return;
    if(document.hidden||controller.signal.aborted){requested=null;fade(.2);return}
    // Bound the decoded cache on mobile, including the active theme.
    cache.delete(track.name);cache.set(track.name,buffer);
    if(cache.size>2)cache.delete(cache.keys().next().value);
    start(track,buffer)
   }catch{
    // The original game score resumes if loading fails or a codec is unavailable.
    if(ticket===serial){fade(.22);requested=null}
   }finally{
    clearTimeout(timeout);
    if(request===controller)request=null
   }
  }
  function select(key){
   const track=resolve(key);
   if(track===requested)return;
   requested=track;serial++;
   clearTimeout(timer);request?.abort();request=null;
   if(!track){fade(.15);return}
   if(active?.track===track)return;
   const ticket=serial;
   timer=setTimeout(()=>load(track,ticket),cache.has(track.name)?65:145)
  }
  return {select,get playing(){return active?.track.name},
   still(v){output.gain.setTargetAtTime(v?0:1,ac.currentTime,v?.025:.12)}}
 }
 return {create,resolve}
})();
