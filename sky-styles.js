// Pal Studio. Stable identifiers belong to the save, never to a rotating shelf.
const PalStudio=(()=>{
 const shelves=['Name tags','Idles','Cloud trails','Skins','Victories'];
 const names=[
 'Butterfly Bay|Thunderheads|Cherry Blossom|Shooting Star|Moonlit|Daisy Chain|Jelly Bubbles|Orbit|Honeycomb|First Snow|Love Notes|Dewdrop|Peach Picnic|Mint Leaf|Ribbon Dance|Cloud Nine|Little Crown|Sparkler|Blue Tide|Fireflies',
 'Sleepy Paws|Big Stretch|Achoo!|Two Step|Teddy Hug|Curious Tilt|Paw Wash|Happy Wiggle|Balancing Act|Tiny Hops|Stargazer|Peekaboo|Slow Bow|Tiptoe|Thinking|Air Guitar|Drummer|Cloud Float|Pirouette|Blown Kiss',
 'Pastel Rainbow|Bubble Bath|Tiny Planets|Petal Shower|Moon Dust|Puddle Splash|Golden Bees|Snow Flurry|Love Letters|Seedlings|Rolling Waves|Skylights|Stardust|Jelly Hearts|Butterflies|Ribbon Run|Meteor Shower|Lemon Fizz|Sakura Breeze|Daisy Lane|Thunder Road|Candy Floss|Paper Boats|Sunset Glow|Aurora',
 'Sakura|Meadow|Daffodil|April Rain|Lilac|Bumblebee|Seashell|Sunflower|Melon Ice|Coral Reef|Blue Lagoon|Lemonade|Maple|Acorn|Red Apple|Harvest Moon|Cinnamon|Forest Walk|Snowdrop|Holly|Frosted Plum|Hot Cocoa|Polar Night|Peppermint',
 'Petal Parade|Moon Landing|Bubble Pop|Star Sprint|Royal Salute|Snow Globe|Heart Confetti|Solar Flare|Rainbow Road|Thunder Clap|Island Wave|Honey Dance|Paper Fleet|Garden Party|Midnight Comet'
 ];
 const colors=('ff94bf:ffe1ed 6871cd:ffe56c ff9ba7:ffe7cc 60c7ed:fff5a5 a691e7:fff2ab fffff5:ffbb43 8ce7f9:f3ffff 9d8df4:ffe193 ffd059:885445 bfeeff:ffffff ff7593:ffd5aa 59bef1:a4f8fa ff9a81:86d581 52c391:c9f69e f789ac:ffebb9 d4efff:ffffff ffbf38:fff6bb ffa769:fff9a1 47b3dc:99f4e5 fbe668:ffb549 ff938c:fffacf 96e0ff:fffdcd ff816c:f9e0be ff9c62:fff36a 68e2c6:bfa5f8').split(' ').map(x=>x.split(':').map(c=>'#'+c));
 const season=('ffe0e8:ee7799 e0f7ce:65bb7c fff3b6:efa22d ccecff:549cd3 ead9ff:9f73d8 ffe589:995b36 ffe3d3:ef8d7a ffe090:699c56 dff6c0:ec7084 ffc5b5:35b5ac c6f0f8:537cdf fff9bd:8ec353 f3ac69:be4c35 dab283:875338 f7d6a6:e25554 f7dcb7:7360ac e7b594:97442d b0d7a0:916040 e4f8ff:6ab6de d1eddb:d74954 e5d6f3:8466ab d29c7b:fdf0d1 bdccf5:494992 ffe7ee:e95c69').split(' ').map(x=>x.split(':').map(c=>'#'+c));
 const art=[[],[4,5,11,14,10,0,6,17,13,2,3,16,22,8,19,1,12,15,24,10],[20,6,7,2,4,11,8,9,10,13,18,19,17,10,0,14,3,23,2,5,1,15,21,22,24],[2,13,5,11,0,8,21,5,12,18,6,23,22,8,12,4,17,13,9,13,3,10,4,14],[2,4,6,3,16,9,10,23,20,1,18,8,21,5,7]];
 const catalog=new Map(),rows=names.map((line,k)=>line.split('|').map((name,i)=>{
  const motif=art[k][i]??i,id='p'+k+'_'+i,dia=(i+k)%3===1||i===art[k].length-1;
  const cost=dia?[32,40,55,68,80][k]+(i%5)*7:[1100,1500,1800,3200,4100][k]+(i%7)*300;
  const x={k,i,id,name,motif,dia,cost,tint:season[i]};catalog.set(id,x);return x
 }));
 const clean=v=>shelves.map((_,k)=>{const x=catalog.get(v?.[k]);return x?.k===k?x.id:''});
 const has=x=>official()||S.skyHave.includes(x.id);
 function mend(s){
  s.skyHave=[...new Set(s.skyHave.filter(k=>catalog.has(k)))];
  s.sky=clean(s.sky).map(id=>s.skyHave.includes(id)||official()?id:'');
 }
 function restore(key){
  const id=key.slice(4);if(!catalog.get(id)?.dia||S.skyHave.includes(id))return false;
  S.skyHave.push(id);return true
 }
 const get=(L,k)=>{const x=catalog.get(L?.sky?.[k]);return x?.k===k?x:null};
 const cache=new Map();
 // Icons are drawn once per motif. Both the shop and the renderer use this artwork.
 function icon(n){
  if(cache.has(n))return cache.get(n);
  const el=document.createElement('canvas');el.width=el.height=96;
  const c=el.getContext('2d'),[a,b]=colors[n],w='#fffdf4',d='#765045';
  c.translate(48,48);c.lineCap=c.lineJoin='round';
  function paint(f,s,l){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
  function oval(x,y,r,h,f,rot=0,s,l){c.beginPath();c.ellipse(x,y,r,h,rot,0,Math.PI*2);paint(f,s,l)}
  function path(p,f,s,l=4){c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);paint(f,s,l)}
  function spin(m,draw){c.save();for(let i=0;i<m;i++){draw(i);c.rotate(Math.PI*2/m)}c.restore()}
  const star=(x,y,r,f,count=5)=>{const p=[];for(let i=0;i<count*2;i++){const q=i*Math.PI/count,h=i%2?r*.49:r;p.push(x+h*Math.sin(q),y-h*Math.cos(q))}path(p,f,w,2)};
  const cloud=(y,f)=>{oval(-19,y,17,14,f);oval(1,y-8,21,22,f);oval(21,y,16,15,f);oval(0,y+6,30,10,f)};
  switch(n){
   case 0:for(const q of [-1,1]){oval(q*21,-10,14,26,a,q*.6);oval(q*17,14,13,16,'#b190ee',-q*.6);oval(q*25,-16,6,8,b)}oval(0,0,5,22,d);break;
   case 1:cloud(-9,a);path([-3,-10,16,-10,5,9,17,9,-11,41,-4,17,-17,17],b,w,2);break;
   case 2:case 5:spin(n===2?5:8,()=>{oval(0,-22,n===2?16:10,18,a,0,n===2?w:'#ffd983',2);oval(0,-16,3,7,b)});oval(0,0,10,10,'#ffbd40');break;
   case 3:for(let i=0;i<3;i++)path([-39,11+i*10,8,-19+i*10],null,[a,w,'#ff9ba9'][i],6);star(14,-12,26,b);break;
   case 4:oval(0,0,35,35,b);c.globalCompositeOperation='destination-out';oval(16,-14,31,31,w);c.globalCompositeOperation='source-over';star(20,-12,17,a);break;
   case 6:oval(0,0,34,34,'#b4efff66',0,a,6);oval(-12,-17,12,6,w,-.5);path([11,23,20,17,24,8],null,'#ffa4c8',4);break;
   case 7:oval(0,0,29,29,a);oval(0,0,43,10,null,-.45,b,6);oval(-9,-14,8,5,'#e6d6ff');break;
   case 8:for(const q of [-1,1])oval(q*11,-16,10,17,w,q*.6);oval(0,7,31,21,a);for(const q of [-1,1])oval(q*8,7,4,20,b);oval(20,3,3,4,d);break;
   case 9:spin(6,()=>path([0,0,0, -36,0,-22,-11,-30,0,-22,11,-30],null,a,6));star(0,0,14,w,6);break;
   case 10:c.beginPath();c.moveTo(0,34);c.bezierCurveTo(-72,-13,-23,-53,0,-19);c.bezierCurveTo(23,-53,72,-13,0,34);paint(a,w,3);oval(-18,-14,7,4,b,-.6);break;
   case 11:path([0,-40,24,-3,-24,-3],a);oval(0,7,26,28,a);oval(-11,8,5,11,b);break;
   case 12:oval(0,6,30,29,a);oval(12,-26,18,9,b,-.45);oval(-11,-4,8,5,w,-.6);break;
   case 13:case 22:spin(n===13?2:5,()=>{oval(0,-18,13,21,a,-.4);path([-9,2,6,-31],null,b,3)});break;
   case 14:for(const q of [-1,1]){path([0,2,q*18,36,q*29,21],b);oval(q*18,-6,20,15,a,-q*.5)}oval(0,0,10,10,b);break;
   case 15:cloud(4,a);oval(-11,1,4,6,d);oval(11,1,4,6,d);break;
   case 16:path([-29,25,-39,-23,-14,-4,0,-35,14,-4,39,-23,29,25,-29,25],a,b,4);star(0,6,11,w);break;
   case 17:case 19:star(0,0,35,a,4);star(26,-25,11,b,4);oval(0,0,9,9,b);break;
   case 18:case 24:for(let i=0;i<3;i++){c.beginPath();c.moveTo(-34,i*15-12);c.bezierCurveTo(-8,i*15-45,-6,i*15+16,34,i*15-19);paint(null,[a,w,b][i],9)}break;
   case 20:['#ff879d','#ffd160','#98dfad','#75ceee'].forEach((f,i)=>{c.beginPath();c.arc(0,14,36-i*8,Math.PI,6.29);paint(null,f,8)});break;
   case 21:path([-39,5,40,5,20,25,-23,25],a);path([-20,1,0,-34,22,1],w,'#63b6df',3);break;
   case 23:spin(10,()=>path([0,-39,0,-31],null,a,5));oval(0,0,23,23,b);oval(0,0,18,18,a);break;
  }
  cache.set(n,el);return el
 }
 const urls=new Map();
 function artURL(n){if(!urls.has(n))urls.set(n,icon(n).toDataURL());return urls.get(n)}
 // Independent of the older accessory and hair timers. No item is removed from the save.
 const lifetime=48*3600000;
 function start(){
  if(!Number.isSafeInteger(S.skyLaunch)||S.skyLaunch<1||S.skyLaunch>Date.now()){
   S.skyLaunch=Date.now();keep()
  }
 }
 const left=()=>Math.max(0,S.skyLaunch+lifetime-Date.now());
 const live=()=>!S.skyLaunch||left()>0;
 // Step through all motifs in a stable order. The two pools never overlap.
 const wheel=[...catalog.values()].map((_,i,all)=>all[(i*37)%all.length]);
 const daily=wheel.slice(0,80),weekly=wheel.slice(80);
 function rotation(key){
  if(live())return [];
  const day=key==='d',pool=day?daily:weekly,n=day?4:3;
  const epoch=day?Market.dayN():Boxes.week();
  return Array.from({length:n},(_,i)=>pool[((epoch*n+i)%pool.length+pool.length)%pool.length])
 }
 const offered=x=>live()||rotation('d').includes(x)||rotation('w').includes(x);
 const price=x=>Offers.price(x.dia?'mode':'acc',x.cost);
 function tiles(items,selected){
  return '<div class="skyTiles">'+items.map(q=>`<button data-sky="${q.id}" aria-pressed="${selected===q}" style="--wash:${q.k===3?q.tint[0]:colors[q.motif][0]+'44'}"><img alt="" src="${artURL(q.motif)}"><b>${q.name}</b><span>${S.sky[q.k]===q.id?'Wearing':has(q)?'Owned':(q.dia?gem:coin)+price(q).toLocaleString()}</span></button>`).join('')+'</div>'
 }
 let pending=false;
 function show(B,preview,first,source,back){
  let chosen=first,confirm='';
  function draw(reset=false){
   const items=source();
   if(!items.includes(chosen)){back();return}
   const x=chosen,owned=has(x),active=S.sky[x.k]===x.id,cost=price(x),yes=confirm===x.id+'/'+cost;
   const y=reset?0:B.scrollTop;
   B.innerHTML=`<div class="studio"><div class="studioTop">
    <div class="skyBuy"><button data-return aria-label="Back to accessories">‹</button><strong>${x.name}</strong><button data-action>${active?'Take off':owned?'Wear it':(yes?'Confirm ':'Get ')+(x.dia?gem:coin)+cost.toLocaleString()}</button></div>
    </div>${tiles(items,x)}</div>`;
   B.scrollTop=y;
   B.querySelector('[data-return]').onclick=back;
   preview(x,clean(S.sky).map((id,k)=>k===x.k?x.id:id));
   B.querySelectorAll('[data-sky]').forEach(b=>b.onclick=()=>{chosen=catalog.get(b.dataset.sky);confirm='';draw();
    Snd.market('acc',3,'tap');MarketShowcase.pop(B.querySelector('.studioTop strong'),'acc')});
   const b=B.querySelector('[data-action]');
   b.onclick=async()=>{
    if(pending||!b.isConnected||!source().includes(x))return;
    if(!owned&&!has(x)){
     if(!offered(x)){toast('This style has left the shelf.');back();return}
     if(!yes||price(x)!==cost){confirm=x.id+'/'+price(x);draw();return}
     pending=true;
     try{
      if(x.dia){if(!await Modes.pay('sky:'+x.id,cost,b))return}
      else{
       if(S.coins<cost){toast('You need '+(cost-S.coins).toLocaleString()+' more coins');return}
       if(!has(x)){S.coins-=cost;S.skyHave.push(x.id);keep()}
      }
     }finally{pending=false;confirm='';if(b.isConnected&&chosen===x)draw()}
     if(!has(x)||chosen!==x||view!=='market'||!B.querySelector('.studio')||!source().includes(x))return
    }
    S.sky[x.k]=active?'':x.id;keep();paint();Snd.play('ding');confirm='';draw();
    if(active)preview(null,clean(S.sky))
   };
  }
  confirm='';draw(true);Modes.sync()
 }
 return{start,live,left,rotation,tiles,shelves,has,offered,catalog,rows,colors,icon,get,show,clean,restore,mend}
})();
