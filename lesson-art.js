// A tiny flipbook renderer. A page is drawn once and reused for all 90 frames.
// It uses its own deterministic paper grain and never consumes a match's random seed.
const LessonArt=(()=>{
 const ink='#30232a',pink='#ff7988',aqua='#69d9bf',blue='#81c9f0',gold='#ffca4c',cream='#fffdf3',pi=Math.PI;
 const clamp01=x=>Math.min(1,Math.max(0,x)),ease=t=>{t=clamp01(t);return t*t*(3-2*t)};
 let paperCache;
 function create(canvas,id,[scene,item]){
  let c=canvas.getContext('2d');
  const page=paperCache||document.createElement('canvas');
  const pose=(x,y,k,f,a=0)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);f();c.restore()};
  function draw(fill,edge=ink,l=4){
   c.lineWidth=l;c.lineJoin='round';c.lineCap='round';
   if(fill){c.fillStyle=fill;c.fill()}
   if(edge){c.strokeStyle=edge;c.stroke()}
  }
  const oval=(x,y,w,h,f,e,l)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);draw(f,e,l)};
  function box(x,y,w,h,r,f,e,l){
   c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();draw(f,e,l);
  }
  const line=(p,e,l,f)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](p[i],p[i+1]);if(f)c.closePath();draw(f,e,l)};
  function star(x,y,r,f=gold){
   const p=[];for(let i=0;i<10;i++){const a=i*pi/5,s=r*(i%2?.54:1);p.push(x+s*Math.sin(a),y-s*Math.cos(a))}
   line(p,ink,Math.min(4,r*.17),f)
  }
  function arrow(x,y,a=0,k=1){
   pose(x,y,k,()=>{line([-45,0,29,0,9,-18,29,0,9,18],ink,15);line([-45,0,29,0,9,-18,29,0,9,18],gold,8)},a)
  }
  function heart(x,full){
   pose(x,55,.88,()=>{c.beginPath();c.moveTo(0,25);c.bezierCurveTo(-68,-20,-17,-45,0,-19);c.bezierCurveTo(17,-45,68,-20,0,25);draw(full?pink:'#eadfdb');if(full)oval(-17,-14,5,4,cream,null);else line([-18,-23,18,16],ink,5)})
  }
  function pal(x,y,k,t,jump=0,hurt=false,bear=false,happy=false){
   oval(x,y+3,55*k,10*k,'#59312d32',null);
   const wave=Math.sin(t*8*pi),coat=bear?'#e2aa76':cream;
   pose(x,y-jump-Math.abs(wave)*4*k,k,()=>{
    for(const q of [-1,1]){
     oval(q*22,-12+wave*q*6,17,11,coat);
     oval(q*38,-43+wave*q*9-(jump?18:0),13,18,coat);
    }
    oval(0,-44,34,35,coat);oval(1,-39,20,19,bear?cream:'#ffe7cf',null);
    box(-35,-78,70,20,10,bear?aqua:pink);box(15,-71,15,30,7,bear?aqua:pink);
    for(const q of [-1,1])pose(q*30,-136,1,()=>{
     oval(0,-17,20,bear?19:43,coat);
     oval(0,-18,10,bear?10:30,bear?'#ba754d':'#ffb1b2',null);
    },q*(.16+wave*.06)+(hurt?.45:0));
    oval(0,-108,61,50,coat);
    c.save();c.clip();oval(0,-53,65,17,'#ebac8252',null);c.restore();
    for(const q of [-1,1]){
     const h=q*24;
     oval(q*40,-91,12,6,'#ffa1a5',null);
     if(hurt)line([h+q*8,-116,h-q*6,-107,h+q*8,-100],ink,5);
     else if(happy){c.beginPath();c.arc(h,-102,8,pi,2*pi);draw(null,ink,5)}
     else{oval(h,-107,8,12,ink,null);oval(h-2,-112,3.7,4,cream,null);oval(h+3,-103,2,2,cream,null)}
    }
    if(hurt)oval(0,-86,9,11,'#dd6171');
    else{c.beginPath();c.moveTo(-10,-92);c.quadraticCurveTo(-5,-83,0,-92);c.quadraticCurveTo(5,-83,10,-92);draw(null,ink,3)}
   },hurt?-.19:wave*.04)
  }
  function prop(x,y,k,what=item,angle=0){
   pose(x,y,k,()=>{
    switch(what){
     case 'star':star(0,0,39);break;
     case 'arrow':arrow(0,0);break;
     case 'coin':case 'ring':case 'target':case 'ball':case 'cookie':case 'moon':case 'snow':case 'pearl':case 'bubble':case 'potato':{
      const f=({coin:gold,moon:gold,ball:'#ff9b60',potato:'#d6925e',cookie:'#e7ac66',bubble:'#a8efee',target:pink})[what]||cream;
      oval(0,0,35,35,f);
      if(what==='ring'||what==='target'){oval(0,0,28,28,null,what==='ring'?gold:cream,10);if(what==='target')oval(0,0,11,11,gold)}
      if(what==='ball')line([-26,17,-15,-6,13,-13,32,9,10,24,-11,16,-15,-6],ink,3);
      if(what==='potato'||what==='cookie')for(let a=0;a<6;a++)oval(22*Math.sin(a),20*Math.cos(a),4,5,'#8a4f31',null);
      if(what==='coin')star(0,0,21,cream);
      oval(-14,-16,8,5,cream,null);break}
     case 'crown':line([-33,21,-40,-20,-16,-5,0,-35,17,-5,40,-20,32,21],ink,4,gold);oval(0,5,7,7,pink);break;
     case 'apple':case 'berry':case 'leaf':case 'paint':case 'balloon':
      oval(0,0,30,34,what==='leaf'?aqua:what==='paint'?blue:pink);oval(-11,-14,6,8,cream,null);
      if(what==='balloon')line([0,34,4,45,-2,56],ink,3);
      else if(what!=='paint')oval(10,-33,15,7,aqua);break;
     case 'gift':case 'book':case 'mail':case 'tile':case 'pillow':case 'door':
      box(-36,-31,72,62,9,what==='gift'?pink:what==='mail'?cream:aqua);
      if(what==='mail')line([-32,-26,0,4,32,-26]);
      if(what==='book')line([-22,-30,-22,30]);
      if(what==='gift'){line([-33,0,33,0],gold,10);line([0,-29,0,29],gold,10);for(const q of [-1,1])oval(12*q,-34,13,10,gold)}
      if(what==='door'){box(-23,-20,46,51,5,ink);oval(12,8,5,5,gold,null)}
      break;
     case 'key':oval(-22,0,17,17,null,ink,14);oval(-22,0,17,17,null,gold,7);line([-4,0,33,0,33,13,33,0,19,0,19,12],ink,13);line([-4,0,33,0,33,13,33,0,19,0,19,12],gold,6);break;
     case 'flag':line([-13,33,-13,-46,34,-30,-13,-13],ink,4,pink);line([-13,33,-13,-46]);break;
     case 'cake':case 'pie':case 'pizza':
      for(const v of (what==='cake'?[12,-1,-14]:[0]))oval(0,v,37,15,'#f9b967');
      if(what==='pizza')for(const q of [-20,0,20])oval(q,0,7,5,pink,null);
      else box(-10,-22,22,12,3,gold);break;
     case 'egg':case 'toast':case 'corn':box(-26,-32,52,64,what==='egg'?25:12,what==='toast'?'#e6a656':cream);oval(0,0,15,16,gold);break;
     case 'light':box(-20,-42,40,84,16,ink);oval(0,-19,15,15,pink);oval(0,18,15,15,aqua);break;
     case 'bar':case 'ice':case 'gap':box(-40,-13,80,26,9,blue);for(let i=-27;i<35;i+=24)line([i,-10,i+9,10],cream,7);break;
     case 'cup':case 'soup':case 'honey':box(-30,-24,60,54,18,what==='honey'?gold:blue);oval(0,-21,33,11,what==='soup'?pink:cream);break;
     case 'fish':line([-19,0,-42,-17,-42,17],ink,4,blue);oval(5,0,31,20,blue);oval(19,-4,4,4,ink);break;
     case 'rocket':line([-18,13,0,43,18,13],ink,4,gold);oval(0,-5,19,34,pink);oval(0,-6,11,11,cream);break;
     case 'wave':for(const a of [-1,1])line([-38,a*10,-18,a*10-8,2,a*10,22,a*10-9,40,a*10],blue,9);break;
     case 'bug':case 'flower':case 'mole':case 'frog':case 'ghost':case 'pal':
      for(const q of [-1,1])oval(22*q,-19,14,14,cream);
      oval(0,0,32,29,what==='frog'?aqua:what==='ghost'?cream:what==='mole'?'#d89a75':gold);
      for(const q of [-1,1])oval(13*q,-4,4,6,ink,null);break;
     case 'pipe':case 'magnet':line([-26,-23,-26,21,26,21,26,what==='pipe'?21:-23],ink,22);line([-26,-23,-26,21,26,21,26,what==='pipe'?21:-23],what==='pipe'?blue:pink,14);break;
     case 'chair':case 'cart':case 'vacuum':box(-27,-19,57,35,6,blue);line([-26,-18,-34,-36,-44,-36]);for(const q of [-1,1])oval(q*20,24,7,7,ink);break;
     default:oval(0,0,32,32,gold);c.fillStyle=ink;c.font='bold 42px sans-serif';c.fillText('?',-13,14);
    }
   },angle)
  }
  function paper(){
   c.fillStyle='#fffaf0';c.fillRect(0,0,640,360);
   let seed=31;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let i=0;i<24;i++){
    const x=rnd()*640,y=rnd()*360;
    line([x,y,x+180*rnd(),y+230,x-145,y+120],'#8263380a',2,i%2?'#9a82600b':'#ffffffa0')
   }
   for(let i=0;i<420;i++){
    const x=rnd()*620+5,y=rnd()*100+145;
    line([x,y,x+24,y-45*rnd()],'#76d2f02b',3)
   }
   for(let i=0;i<210;i++){
    const x=rnd()*550+20,y=rnd()*38+265;
    line([x,y,x+32+rnd()*35,y-10],'#23bf971f',4)
   }
   for(let i=0;i<2200;i++)c.fillRect(rnd()*640,rnd()*360,1,1);
   for(const [x,y] of [[91,106],[537,79]]){
    c.beginPath();c.moveTo(x-50,y);c.bezierCurveTo(x-60,y-19,x-42,y-31,x-26,y-26);
    c.bezierCurveTo(x-16,y-68,x+33,y-52,x+31,y-25);c.bezierCurveTo(x+70,y-30,x+66,y+4,x+44,y+4);c.closePath();draw(cream,'#97b5c0',2)
   }
  }
  if(!paperCache){page.width=640;page.height=360;c=page.getContext('2d');paper();paperCache=page}
  c=canvas.getContext('2d');
  return t=>{
   c.drawImage(page,0,0);
   const beat=Math.min(2,Math.floor(t*3)),u=ease((t-.18)/.67),b=Math.sin(t*pi*8),hop=Math.sin(pi*u),x=116+398*u;
   const hero=(a=155,h=0)=>pal(a,274,.98,t,h,false,false,t>.88);
   switch(scene){
    case 'rope':{
     const two=id==='ropes',green=two&&t>.59,hit=!two&&t>=.333&&t<.59;
     const a=(t-.357)*pi*4,z=Math.sin(a),y=155+113*Math.cos(a);
     const rope=()=>{
      c.beginPath();c.moveTo(40,144);c.quadraticCurveTo(320+z*58,y*2-144,600,144);
      draw(null,ink,14);draw(null,green?aqua:'#ff685d',8);
      if(green){c.setLineDash([3,19]);draw(null,cream,6);c.setLineDash([])}
     };
     for(const q of [40,600]){box(q-11,126,22,148,10,gold);oval(q,144,17,17,blue)}
     if(z<0)rope();
     const h=two?Math.max(0,Math.cos(a))**2*74:74*Math.sin(pi*clamp01((t-.691)/.306));
     pal(320,274,1,t,h,hit,false,t>.89);if(z>=0)rope();
     if(!two){heart(259,true);heart(337,!hit&&t<.333)}
     if(hit){const g=c.createRadialGradient(320,180,110,320,180,333);g.addColorStop(0,'#ff183500');g.addColorStop(1,'#ff354995');c.fillStyle=g;c.fillRect(0,0,640,360);line([391,162,420,130,419,157,454,148],pink,8)}
     if(beat===2){arrow(450,177,-pi/2,.85);if(t>.89)star(186,132,29)}
     break}
    case 'climb':{
     for(let i=0;i<3;i++)box(37+i*195,290-i*61,160,22,9,i===1?pink:aqua);
     prop(548,129,.82);const f=u*2;
     pal(112+195*f,289-61*f,.64,t,47*Math.abs(Math.sin(f*pi)));break}
    case 'jump':
     if(id==='magnet'){line([218,34,442,34],ink,7);pal(x,274,.86,t,183*hop);arrow(322,225,-pi/2);break}
     prop(316,id==='jelly'||id==='hoops'||id==='giant'?97:253,1);
     for(let i=0;i<9;i++)oval(151+i*42,213-135*Math.sin(pi*i/8),4,4,ink,null);
     pal(x,277,.78,t,123*hop,false,false,t>.85);break;
    case 'run':case 'stop':
     line([56,284,583,284],ink,4);
     if(id==='signal')oval(476,98,37,37,beat===2?pink:aqua);
     else prop(496,171,1.36);
     if(beat!==2)arrow(314,94+b*4);
     pal(105+u*303,270,.95,scene==='stop'&&beat===2?0:t);break;
    case 'fall':
     prop(390,271,1.35);arrow(197,165,pi/2);
     pal(300+90*u,153+104*u,.71,t);break;
    case 'tag':case 'pass':{
     const d=ease((t-.1)/.36)-ease((t-.57)/.35);
     pal(130+177*d,273,.83,t);pal(474-51*d,267,.81,t,0,false,true);
     prop((scene==='pass')===(t<.5)?130+177*d:474-51*d,69+b*4,.86);break}
    case 'push':
     hero(134+u*205);
     if(item==='pal')pal(354+179*ease((u-.55)*2.3),269,.87,t,27*hop,false,true);
     else prop(245+u*255,224,1.23,item,u*1.2);
     arrow(410,103);break;
    case 'team':{
     const tower=id==='tower',a=126+100*u;
     pal(a,274,.86,t);pal(tower?388-144*u:298+110*u,268,.78,t,tower?135*u:0,false,true);
     if(id==='tied'||id==='blanket')line([a+30,224,a+89,244,a+138,224],blue,13);
     prop(511,176,1.35);arrow(335,82,tower?-pi/2:0,.8);break}
    case 'carry':case 'collect':
     if(scene==='carry'){
      oval(491,270,101,29,'#b2f2d7','#08715f',5);oval(491,270,85,21,null,cream,6);
      if(id==='snowman'){oval(510,238,39,37,cream);if(t>.71){oval(510,182,28,27,cream);line([482,202,536,202],pink,9);oval(517,181,4,4,ink)}}
     }
     pal(113+277*u,268,.84,t);
     if(scene==='carry'||t<.55)prop(beat===0?216:157+u*277,beat===0?213:191-34*hop,1);
     if(t<.42)arrow(336,122);else star(483,97+b*6,29);break;
    case 'dodge':{
     const f=ease((t-.3)/.41),side=['ghost','vacuum'].includes(item);
     oval(308,268,31+f*41,8+f*12,'#42313a52',null);
     pal(310-165*ease((t-.17)/.48),273,.94,t);
     prop(side?533-f*200:308,side?220:49+f*178,1.23,item,.38*b);
     arrow(147,93,pi);break}
    case 'time':
     hero();oval(415,174,104,104,cream);
     if(id==='clock'){star(481,113,29);const a=-3.4+2.65*ease(t*1.5);line([415,174,415+Math.cos(a)*80,174+Math.sin(a)*80],ink,8);oval(415,174,9,9,pink)}
     else{oval(415,174,42,42,gold);oval(415,174,94-52*u,94-52*u,null,aqua,9)}
     break;
    case 'drop':
     hero();oval(419,274,107,15,cream);
     for(let i=0;i<3;i++)prop(419,252-26*i,1.45);
     prop(419-130*(1-ease(t*1.57)),73+98*ease((t-.63)*3.4),1.45);
     arrow(551,156,pi/2);break;
    case 'aim':{
     hero();const v=ease((t-.47)/.45);
     const shot=['flag','target','fish','moon'].includes(item)?'ball':item;
     prop(510,220,1.25,shot===item?'target':item);
     for(let i=0;i<8;i++)oval(213+i*40,199-Math.sin(i/7*pi)*91,5,5,ink,null);
     prop(219+270*v,202-94*Math.sin(v*pi),.88,shot);break}
    case 'match':{
     pal(103,273,.82,t);const odd=['oddone','spot'].includes(id);
     if(id==='mixlab'){for(const [i,f] of [pink,gold,'#ff9044'].entries())oval(266+129*i,176,48,48,f);arrow(378,272);break}
     if(!odd)prop(403,77,.91);
     for(let i=0;i<3;i++){
      const a=267+i*130,yes=i===1;
      box(a-57,151,112,107,18,yes&&beat===2?'#88ecc3':cream,yes&&beat===2?'#13775d':ink,4);
      prop(a,206,odd&&yes?.51:.9,odd||yes?item:item==='arrow'?'star':'arrow',odd&&yes?.42:0)
     }
     if(beat>0)arrow(399,304+b*6,-pi/2,.72);break}
   }
  }
 }
 return {create};
})();
