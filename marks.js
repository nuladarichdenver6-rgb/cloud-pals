// 48-unit enamel artwork. All paths are local, with no linked fonts or assets.
const CloudMarks=(()=>{
 const ink='#63394a',white='#fffbea',pink='#ff8198',gold='#ffc34e',mint='#5edac1',
   blue='#68c6fa',purple='#b9a3ff',orange='#ff9365',navy='#436497';
 const dot=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 const box=(x,y,w,h,r,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
 const path=(d,f=white)=>`<path d="${d}" fill="${f}"/>`;
 const line=(d,c=ink,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const at=(x,y,s,art,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s}) translate(-24 -24)">${art}</g>`;
 const star=(c=gold)=>path('M24 4Q26 4 31 16L43 18Q47 19 43 23L35 31L37 42Q37 46 32 43L24 38L15 43Q10 45 11 41L13 30L4 22Q1 18 7 17L17 16Q22 4 24 4',c);
 const heart=(c=pink)=>path('M24 42C12 34 2 26 4 15C6 4 18 4 24 13C30 4 42 4 44 15C46 26 36 34 24 42',c);
 const smile=dot(16,24,2.7,ink)+dot(32,24,2.7,ink)+line('M20 30Q24 35 28 30',ink,2.5);
 const cloud=path('M13 39C0 39 -1 20 11 18C14 3 33 3 36 18C49 17 51 39 37 39Z');
 const paw=dot(10,20,5,ink)+dot(19,12,5,ink)+dot(30,12,5,ink)+dot(39,20,5,ink)+path('M11 34Q24 10 37 34Q39 43 24 39Q9 43 11 34',ink);
 const gem=path('M3 19L12 7H36L45 19L24 43Z',blue)+path('M3 19H45L24 43Z','#308add')+path('M15 19L24 7L33 19L24 43Z','#a4efff')+line('M7 18H40M14 10H21',white,2);
 const crown=path('M5 13L15 21L24 7L33 21L43 13L39 38H9Z',gold)+box(8,33,32,6,3,orange)+dot(24,25,4,pink)+dot(6,13,3,white)+dot(42,13,3,white)+dot(24,7,3,white);
 const shield=c=>path('M24 3L42 10V23Q41 38 24 45Q7 38 6 23V10Z',c);
 const check=line('M14 24L21 31L35 16',white,5);
 const flower=c=>Array.from({length:8},(_,i)=>dot(24+14*Math.sin(i*Math.PI/4),24+14*Math.cos(i*Math.PI/4),7,c)).join('');
 const bow=line('M24 16C3 19 7 -2 19 8L24 16L29 8C41 -2 45 19 24 16',pink,4);
 const gift=c=>bow+box(7,18,34,25,5,c)+box(4,14,40,10,4,gold)+box(20,14,8,29,1,pink);
 const pal=c=>dot(11,13,8,c)+dot(37,13,8,c)+box(5,10,38,31,15,c)+smile;
 const medal=c=>path('M9 4H20L26 20H15ZM28 4H39L33 20H22Z',pink)+dot(24,29,16,c)+at(24,29,.55,star(white));
 const envelope=c=>box(4,10,40,30,6,c)+path('M6 12H42L24 28Z',white)+at(24,27,.4,heart());
 const card=c=>box(7,5,34,38,6,c)+box(11,11,26,27,3,white)+box(16,3,16,9,4,gold);
 const flag=line('M8 6V43',ink,5)+path('M10 8C25 0 31 14 44 6V29C31 37 25 23 10 31Z',mint)+at(26,18,.43,star(white));
 const clock=dot(24,24,21,blue)+dot(24,24,16,white)+line('M24 12V24L32 28',navy,4);
 const book=path('M4 8Q17 6 24 12Q34 6 44 8V39Q33 36 24 42Q16 36 4 39Z',purple)+line('M24 13V37M10 17L18 19M30 19L38 17M10 24L18 26',white);
 const lens=dot(21,20,16,navy)+dot(21,20,11,blue)+line('M32 32L42 42',navy,7)+line('M15 19Q15 14 21 14',white);
 const bolt=path('M26 3L7 28H20L17 45L42 18H29L34 3Z',gold);
 const lock=line('M14 22V14C14 0 34 0 34 14V22',navy,6)+box(6,18,36,25,7,gold)+dot(24,29,4,ink)+box(22,29,4,8,2,ink);
 const cupcake=path('M8 24H40L36 43H12Z',pink)+line('M17 29L18 39M25 29V39M33 29L32 39',white)+at(24,18,1,cloud)+dot(24,8,5,pink);
 const calendar=(n,c)=>box(5,9,38,34,6,white)+box(5,7,38,11,4,c)+line('M15 4V12M33 4V12',navy,4)+line(n,c,4);
 const ticket=c=>path('M4 10H44V18C36 18 36 30 44 30V38H4V30C12 30 12 18 4 18Z',c)+at(24,24,.51,star(white));
 const arrow=line('M6 24H40M26 10L40 24L26 38',blue,6);
 const cup=path('M10 5H38Q38 28 27 30V37H35V43H13V37H21V30Q10 28 10 5',gold)+line('M10 9H4Q4 24 15 24M38 9H44Q44 24 33 24',orange,4)+at(24,16,.4,star(white));
 const horn=path('M6 17H14L38 5V38L14 28H6Z',pink)+box(4,15,12,16,4,blue)+line('M15 31L19 41',navy,6)+box(35,4,6,35,3,white);
 const fog=at(24,18,.9,cloud)+line('M6 33H28M15 40H41',blue,4);
 const wheel=dot(24,24,21,orange)+Array.from({length:8},(_,i)=>at(24,24,1,path('M24 24L18 6Q24 4 30 6Z',[white,pink,mint,gold][i%4]),45*i)).join('')+dot(24,24,6,ink);
 const moon=path('M34 4A21 21 0 1 0 44 31A18 18 0 0 1 34 4Z',gold)+at(35,16,.44,star(white));
 const crate=path('M5 14L24 4L43 14V34L24 44L5 34Z',orange)+path('M5 14L24 4L43 14L24 24Z',gold)+line('M14 10L33 20V36',white,4);
 const ball=dot(24,24,21,white)+path('M18 4Q35 25 10 39A21 21 0 0 1 18 4',blue)+path('M18 4Q39 12 43 33A21 21 0 0 0 18 4',pink)+dot(23,18,6,gold);
 const plate=(c,art)=>dot(24,24,21,c)+at(24,24,.67,art);
 const art={
  admin:shield('#3889df')+at(24,22,.64,star()),mod:shield('#16a68e')+check,
  owner:dot(24,24,22,'#a55a2d')+dot(24,24,19,'#ffefac')+at(24,23,.84,crown),
  verified:flower('#2cbfa7')+dot(24,24,15,'#2cbfa7')+check,official:plate(purple,star()),
  market:box(7,17,34,26,4,orange)+box(12,25,13,18,3,white)+box(28,25,9,11,3,blue)+Array.from({length:5},(_,i)=>box(4+i*8,6,8,15,4,i%2?white:pink)).join(''),
  style:path('M15 5L3 13L9 24L14 21V42H34V21L39 24L45 13L33 5Q24 17 15 5',mint)+at(24,25,.45,heart(white)),
  quest:card(blue)+line('M16 25L22 31L33 19','#219976',4),reward:gift(mint),
  gear:flower(purple)+dot(24,24,15,purple)+dot(24,24,9,white)+dot(24,24,5,navy),
  mail:envelope(blue),coin:dot(24,24,22,orange)+plate(gold,star(white)),gem,bt:ticket(mint),
  token:plate(blue,paw),wheel,dig:line('M12 37L34 10',orange,6)+path('M4 32L16 20L28 32Q10 54 4 32',blue)+line('M28 6L42 17L42 6Z',mint,4),
  day:calendar('M19 26L25 22V37',pink),move:line('M17 36V11L37 6V31',purple,6)+dot(12,36,8,pink)+dot(32,31,8,pink),
  fx:at(18,24,.76,star(purple))+at(36,11,.38,star())+at(36,35,.39,star(pink)),
  book,looks:pal(orange),photo:box(5,12,38,28,7,blue)+box(14,7,19,9,4,mint)+dot(24,26,11,white)+dot(24,26,7,navy)+dot(21,23,2,white),
  box:crate,acc:line('M3 24H45',navy,4)+dot(14,25,10,blue)+dot(34,25,10,purple)+line('M10 25L15 20M30 25L35 20',white),
  pals:pal(white),feat:star()+smile,week:calendar('M18 23H30L22 37',purple),crown,shield:shield(blue)+check,
  mini:box(4,10,40,30,12,mint)+line('M11 24H22M16 19V29',ink,4)+dot(33,20,4,pink)+dot(37,28,3,gold),
  chart:box(5,23,11,19,4,pink)+box(19,14,11,28,4,gold)+box(33,5,11,37,4,mint),badge:flower('#ff9cb4')+dot(24,24,17,pink)+at(24,24,.67,star(white)),
  pwbanana:path('M5 30Q37 36 34 5H39Q51 47 13 42Z',gold)+line('M35 5L38 5',ink),
  pwshield:shield(mint)+at(24,22,.6,bolt),pwmush:box(16,21,16,23,6,white)+path('M3 26C3 -3 45 -3 45 26Z',pink)+dot(17,15,4,white)+dot(32,19,4,white),
  pwspring:line('M14 40C65 26 -14 26 28 36C61 31 -8 15 27 26C66 20 -8 9 27 16L37 9',purple,5),
  spass:ticket(purple),pass:ticket(orange),ticket:ticket(blue),clock,
  house:box(9,19,30,24,4,white)+path('M2 22L24 3L46 22Z',pink)+box(18,27,12,16,5,blue),
  flag,sound:horn,gfx:box(3,6,42,30,5,navy)+box(7,10,34,22,3,blue)+at(24,21,.55,cloud)+line('M16 42H32',navy,4),
  ctrl:line('M6 13H42M6 25H42M6 37H42',navy,4)+dot(15,13,6,gold)+dot(33,25,6,pink)+dot(20,37,6,mint),
  acct:plate(blue,pal(white)),find:lens,friends:at(16,21,.69,pal(gold))+at(32,28,.69,pal(pink)),
  heart:heart(),lock,bug:dot(24,14,10,navy)+dot(24,28,16,pink)+line('M24 14V42',ink)+dot(16,24,3,ink)+dot(32,31,3,ink),
  map:book+line('M11 30L22 16L34 26',white,4)+dot(34,26,4,pink),other:plate(mint,smile),
  snow:Array.from({length:3},(_,i)=>at(24,24,1,line('M24 4V44M17 8L24 15L31 8M17 40L24 33L31 40',blue,4),60*i)).join(''),
  blocks:at(14,33,.54,crate)+at(34,33,.54,crate)+at(24,15,.56,crate),
  care:heart()+at(24,22,.56,paw),ball,moon,horn:at(24,24,1,horn,-16),cake:cupcake,
  mhide:at(24,24,.88,pal(mint))+line('M9 22H39',navy,9),mheart:heart()+smile,
  mgiant:pal(gold)+at(26,10,.48,crown),mrelay:at(24,14,.8,arrow)+at(24,34,.8,arrow,180),
  mmirror:box(5,4,38,40,11,blue)+line('M24 8V40M11 21L18 14M31 31L38 24',white,4),mcup:cup,
  mspeed:bolt+line('M4 11H12M35 37H43',orange,4),mnojump:plate(pink,at(24,24,1,arrow,-90))+line('M9 9L39 39',white,4),
  mlock:lock+at(37,35,.46,star(pink)),mdaily:clock+at(35,34,.52,star()),mweekly:calendar('M15 30L22 36L34 23',blue),
  mtiny:plate(mint,at(24,24,.74,pal(white))),mbig:pal(pink),mcupcake:cupcake+at(36,12,.4,star()),
  mking:crown+at(24,25,.3,heart()),mobst:line('M9 14V41M39 14V41',navy,5)+box(3,10,42,16,4,orange)+line('M8 22L16 14M23 22L31 14',white,5),
  mreven:plate(purple,bolt),mboss:pal(purple)+at(24,9,.48,crown),mrev:at(24,24,1,arrow,180),
  mlow:cloud+at(24,13,.56,arrow,-90),mswap:at(24,14,.82,arrow,180)+at(24,34,.82,arrow),
  mfoggy:fog,mmyst:gift(purple)+at(24,28,.45,star(white)),
  mlights:dot(24,19,16,gold)+box(16,32,16,10,4,navy)+line('M17 15Q20 10 26 10',white,4),
  medalg:medal(gold),medals:medal('#a5bdd5'),medalb:medal('#dc966a'),gift2:envelope(gold),cloud:cloud+smile
 };
 const cache=Object.create(null);
 function svg(key){
  const shape=art[key];
  if(!Object.prototype.hasOwnProperty.call(art,key))return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="-2 -2 52 54"><g stroke-linejoin="round"><g transform="translate(0 2)" stroke="#63394a" stroke-width="3">${shape}</g>${shape}</g></svg>`
 }
 const src=k=>cache[k]||(cache[k]='data:image/svg+xml,'+encodeURIComponent(svg(k)));
 return {src,svg,keys:Object.keys(art)}
})();
