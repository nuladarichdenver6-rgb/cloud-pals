// Each lesson has three short beats. Controls and map objectives come from the live round.
const Lessons=(()=>{
 const climbGame={id:'climb30',name:'Survival Tower',cat:'Solo',goal:'Reach floor 30 as fast as you can'};
 const book={
 climb30:['climb','flag','Jump onto the next ledge. Stripes mean it moves.','Leave pink ledges quickly and dodge swinging bells.','Land on each flag to save your progress every six floors.'],
 dash:['jump','bar','Line up with the next platform.','Jump just before the edge.','Dive across the finish line.'],
 doors:['run','door','Pick a door and run at it.','A solid door bounces you back.','Follow someone through an open one.'],
 cookie:['jump','cookie','Step onto a fresh cookie.','Hop away as it cracks.','Fell a layer? Keep moving below.'],
 rope:['rope','rope','Watch the rope sweep towards your feet.','A hit costs a heart. Two hits knock you out.','Jump just before it reaches you. Watch for reversals!'],
 sumo:['push','pal','Get between a rival and the centre.','Dive towards the edge to bump them.','Turn back before you slide off too.'],
 crown:['tag','crown','Find the pal wearing the crown.','Touch them to take it.','Keep moving to build up time.'],
 paint:['run','paint','Run over unpainted tiles.','Collect a paint ball for a splash.','Cover rival colours before time runs out.'],
 clock:['time','star','Follow the tip of the hand.','Press Stop as it reaches the star.','Keep the rhythm when a cloud hides it.'],
 picture:['match','star','Remember the picture on display.','Find the same picture on the floor.','Stand there before the other tiles fall.'],
 coins:['collect','coin','Run through coins to collect them.','A star coin is worth five.','Dive into a rival to steal two.'],
 slide:['jump','arrow','Steer down the slide.','Cross yellow arrows for speed.','Jump where the track breaks.'],
 fruit:['dodge','apple','Look for shadows at your feet.','Move clear before the fruit lands.','Keep a gap between you and the next shadow.'],
 wall:['run','door','Check the wall for an opening.','Line up with a tall gap.','Jump if the opening has a low ledge.'],
 potato:['pass','potato','Check who has the potato.','If it’s you, touch another pal.','Back away before it pops!'],
 soccer:['push','ball','Get behind the ball.','Run into it towards their goal.','Dive for a stronger kick.'],
 stack:['drop','cake','Find your plate at the front.','Wait for the pancake to line up.','Press Drop over the centre. Three misses end your turn.'],
 cups:['match','cup','Spot the cup hiding the star.','Follow it as the cups shuffle.','Stand beside that cup quickly.'],
 mole:['jump','mole','Find a mole without a cactus hat.','Land on it or dive into it.','Go for gold moles for three points.'],
 roll:['push','snow','Roll through fresh snow.','Build a bigger ball than your rivals.','Dive to ram a smaller snowball.'],
 sled:['run','flag','Steer between the flags.','Line up with the next pair early.','Chain gates to build speed.'],
 icicle:['dodge','ice','Watch for the next icicle.','Move out of its path.','Dive to break ice blocking your way.'],
 gifts:['carry','gift','Pick up a gift.','Carry up to three to your sleigh.','Dive into rivals to spill their gifts.'],
 snowman:['carry','snow','Study the big snowman in the middle.','Bring three snowballs to your marked spot.','Match the hat and scarf, then add the nose.'],
 penguin:['aim','target','Face the middle of the target.','Wait for the right arrow length.','Press Slide. A longer arrow sends you farther.'],
 lake:['jump','ice','Find ice away from the crowd.','Move off the cracks.','Avoid hard landings on thin ice.'],
 chimney:['fall','gap','Look below your pal.','Steer through a gap.','Use Fast once the way is clear.'],
 toast:['aim','toast','Choose a plate.','Launch towards its centre.','Small plates pay more. The middle pays double.'],
 noodle:['jump','bar','Choose an empty noodle.','Orange means it’s about to snap.','Jump to a fresh one and keep crossing.'],
 laundry:['jump','bar','Stay low in the drum.','Run against the spin.','Jump as a paddle comes around.'],
 pinball:['push','target','Line up with a bumper.','Bounce into it for points.','Aim for glowing ones and avoid the hole.'],
 shush:['carry','book','Take a book to the trolley.','Use Tiptoe to stay quiet.','Freeze when the owl wakes up.'],
 vacuum:['dodge','vacuum','Watch which way the nozzle faces.','Get behind the vacuum.','Step on the red switch to stop it.'],
 sushi:['match','fish','Check the order above your head.','Find the matching plate.','Jump over any wrong plates in the way.'],
 bubbles:['aim','bubble','Face another pal.','Use Blow to trap them in a bubble.','Pop it and go for another in a row.'],
 toybox:['dodge','ghost','Look for a ghost sneaking up.','Face a shy ghost to freeze it.','Run from the grumpy one!'],
 lifts:['run','door','Count the dots on a lift.','Choose one with room for you.','Too many pals throw everyone out.'],
 jelly:['jump','apple','Watch your feet as you come down.','Press Bounce as you land.','Reach for the high fruit on the next bounce.'],
 umbrella:['fall','target','Find a target below you.','Fold the umbrella to drop.','Open again to steer onto the centre.'],
 domino:['run','bar','Face down the row.','Run ahead of the falling tiles.','Keep moving until you’re clear.'],
 rockets:['jump','rocket','Find a rocket heading to the next cloud.','Hop on as it passes.','Ride it across. Red rockets are faster.'],
 snails:['run','leaf','Point your snail down the course.','Collect lettuce for speed.','Hop past obstacles to the finish.'],
 flume:['run','wave','Steer into the bright stream.','Ride it for extra speed.','Hop past obstacles and rejoin the current.'],
 balloons:['jump','balloon','Pick a higher balloon.','Hop as soon as you land.','Keep climbing before the balloons pop.'],
 planes:['run','ring','Line up with a ring.','Steer up or down through its centre.','Pass three rings to fill Zoom.'],
 trains:['jump','bar','Look at the sign ahead.','Duck under red signs.','Jump over blue bars.'],
 lava:['jump','soup','Find the next high ledge.','Jump before the soup rises.','Stay above it to keep your hearts.'],
 brooms:['jump','bar','Watch the coloured lane.','Step out before the broom sweeps.','Boxed in? Jump the brush.'],
 bees:['pass','honey','Bees chase the pal with honey.','Touch a pal to pass it on.','Dodge the swarm and the holes.'],
 kites:['run','arrow','Check the wind arrow.','Move away from the edge.','Use Hold in strong wind.'],
 sharks:['jump','wave','Choose a float above water.','Move as it starts sinking.','Jump clear when the water splashes.'],
 plates:['run','arrow','Watch which side dips.','Run uphill to balance the plate.','Spread out from the crowd.'],
 signal:['stop','light','Run when the light turns green.','Ease off just before the change.','Stay still until red turns green again.'],
 fishing:['aim','fish','Face a fish and press Cast.','Wait for a bite, then press Pull.','Press repeatedly to reel in a big one.'],
 pizzas:['carry','pizza','Read the order and follow its arrow.','Stand by the ingredient and press Add.','Take your pizza to the oven.'],
 starfall:['collect','star','Find a yellow ring.','Get underneath the falling star.','Jump to catch it. Avoid red bomb rings.'],
 bugs:['collect','bug','Move close to a bug.','Use Swing to catch it.','Gold is worth five. Avoid the bees.'],
 hoops:['jump','ball','Grab a ball.','Jump onto a trampoline.','Press Dunk in the air next to a hoop.'],
 cannons:['aim','target','Turn the cannon left or right.','Aim up or down to change distance.','Press Fire when the shot lines up.'],
 tiles:['time','tile','Find a bright tile.','Move to its centre.','Be there when the ring closes.'],
 pearls:['fall','pearl','Use Down to reach the sea floor.','Swim through the pearls.','Use Up for air before the beads run out.'],
 tug:['time','ring','Watch the big ring shrink.','Press Pull as the two rings meet.','Keep the beat together to avoid slipping.'],
 forts:['aim','snow','Take cover at your marked wall.','Face a rival and press Throw.','Stand by a damaged wall and press Build.'],
 eggs:['carry','egg','Find an egg.','Carry it home to your nest.','Walk slowly to sneak past the other mother.'],
 jigsaw:['push','tile','Follow the arrow towards your picture.','Stand behind a matching piece.','Push it onto its marked space.'],
 copycat:['match','arrow','Watch the whole dance first.','Remember each direction in order.','Repeat the moves one at a time.'],
 blend:['match','cup','Remember the empty spots.','Hiding? Fill an empty spot.','Searching? Check what appeared.'],
 bowling:['aim','ball','Move across the lane.','Watch the arrow swing towards the pins.','Press Roll when it lines up.'],
 golf:['aim','flag','Aim the ball at the hole.','Wait for the right arrow length.','Press Hit. Short arrows give a gentle putt.'],
 karts:['run','star','Steer around the bend.','Pick up stars to fill Boost.','Boost on a straight. Finish three laps.'],
 maze:['run','door','Use Look to see the maze from above.','Remember your next turn.','Head for the gold arch.'],
 chairs:['stop','chair','Run while the light is green.','Stay near an empty chair.','Sit on red when the music stops.'],
 shadow:['dodge','ghost','Watch where you just ran.','Your shadow repeats it five seconds later.','Change your route before you cross paths.'],
 floorm:['jump','tile','Choose a path across fresh tiles.','Each tile disappears as you leave.','Use Leap to clear a single gap.'],
 says:['stop','frog','Listen for “Mr. Croaks says”.','Follow the move only after those words.','If the words are missing, stay still.'],
 napgiant:['stop','moon','Run while the giant snores.','When it goes quiet, slow down.','Use Tiptoe to keep your noise low.'],
 nightl:['run','light','Step into the light.','Follow it as it moves.','Stay inside to keep your lamp lit.'],
 windup:['stop','key','Run while your key is wound.','Stop before the key runs out.','Press Wind a few times, then run again.'],
 magnet:['jump','magnet','Find a break in the floor.','Use Magnet to switch to the ceiling.','Switch back over solid ground.'],
 paintway:['run','paint','Face the invisible bridge.','Press Paint to show the path.','Walk on the paint and repeat.'],
 bigsmall:['run','door','Check the obstacle ahead.','Use Size to shrink for a little hole.','Grow big to push a box away.'],
 bubble:['run','bubble','Steer gently around sharp corners.','Leave room for your bubble to drift.','Use Puff on a clear stretch.'],
 bigball:['aim','ball','Roll your ball to grow it.','Turn to face a target.','Press Throw. A big ball scores more.'],
 soup:['carry','soup','Remember the food over the pot.','Pick up one matching ingredient.','Bring it back and repeat the recipe.'],
 mail:['carry','mail','Take a letter from the mailbox.','Remember its picture.','Find the house with the same picture.'],
 helper:['carry','berry','Bring berries to the cake.','Watch who leaves green puffs.','Vote for the pudding’s secret helper.'],
 flip:['drop','cake','Press Flip to toss a pancake.','Stand on the ring to catch it.','Press Serve to save your stack.'],
 pgolf:['aim','flag','Turn along the yellow arrow.','Watch how far the dots stretch.','Press Hit to send the ball around the planet.'],
 pillow:['push','pillow','Get close to another pal.','Use Swing to knock them back.','Use Block to send a hit back.'],
 bpop:['match','balloon','Check the balloon above your head.','Run into your own colour for speed.','Dodge the colours that slow you down.'],
 marble:['run','star','Tilt the floor towards the star.','Ease off near a hole.','Reach the star in all three mazes.'],
 tricks:['jump','star','Lean left and right to gain height.','Press Spin or Flip in the air.','Land before your next trick.'],
 sling:['aim','moon','Stretch towards the next planet.','Check how gravity bends the dots.','Press Shoot and work your way to the moon.'],
 belly:['run','fish','Follow the shiny water line.','Eat a fish on the way.','Use Boost along the fast line.'],
 ropes:['rope','beads','Watch which rope is coming.','Press Jump for the red rope.','Press Trick for the green beaded rope.'],
 popcorn:['carry','corn','Watch for a shaking plate.','Catch light popcorn. Avoid burnt pieces.','Empty your bucket in the big box.'],
 pies:['aim','pie','Touch a pie to pick it up.','Face the other team and press Throw.','Send red, shaking pies back first.'],
 tramp:['pass','star','Press Bounce as you land.','Touch a pal to pass the star.','Stay clear when time runs out.'],
 carts:['collect','cart','Look at the next item on your list.','Wait by its shelf until it’s in the cart.','Take the full cart to the green till.'],
 glide:['fall','ring','Float towards the next ring.','Press Close to dive and Open to float.','Ride a fan to gain height.'],
 deliver:['carry','pizza','Collect a pizza at the red stand.','Follow the arrow to a glowing door.','Deliver while it’s hot for three points.'],
 memory:['match','star','Remember the cards before they turn.','Pick a card you recognise.','Pick its partner to make a pair.'],
 spot:['match','flower','Compare the two pictures.','Look for a change in size or direction.','Pick the difference. A miss costs time.'],
 mixlab:['match','paint','Check the target colour.','Choose drops to mix in the pot.','Try red and yellow to make orange.'],
 pipes:['match','pipe','Start at the tap on the left.','Turn the next pipe to connect it.','Keep the blue water flowing to the end.'],
 oddone:['match','star','Scan the whole set.','Look for a different size or angle.','Pick the odd one quickly.'],
 quiz:['match','question','Read the question.','Compare your choices. You get one try.','Answer early for up to three points.'],
 mazekeys:['collect','key','Use Sniff to locate a key.','Find three. Yellow lines warn of rising walls.','Run to the gate with all three keys.'],
 escroom:['team','door','Find a plate that needs a pal.','Work together on signs and shapes.','Open each door as a group.'],
 hide:['match','cup','Hiders can disguise themselves as props.','Sneak out to collect five stars.','Seekers can Bonk to scan for hidden pals.'],
 giant:['jump','berry','Tiny pals collect thirty berries together.','Jump just before the giant lands.','Playing the giant? Stop the berry run.'],
 relay:['team','bar','Line up for your leg.','Start running as the baton approaches.','Pass it to the next runner.'],
 cupcake:['carry','cake','Grab the other team’s cupcake.','Bring it home three times.','Dive at a thief to recover yours.'],
 king:['push','crown','Head for the middle of the cloud.','Stay closest to the centre to score.','Dive to bump challengers away.'],
 boss:['aim','star','Pick up a star.','Throw it at the boss.','Jump over the rings coming back.'],
 revenge:['dodge','soup','Watch for red spots on the floor.','Move away to protect your three hearts.','Beat the pudding three times.'],
 tdash:['team','flag','Keep your team together.','Touch a bubble to free a friend.','Wait on high steps to pull others up.'],
 tfruit:['dodge','apple','Find a clear patch of floor.','Dodge the falling fruit. You have two hearts.','Free a friend before their bubble pops.'],
 tcoins:['carry','coin','Collect up to eight coins.','Dodge crabs so you keep them.','Return to your team’s big basket.'],
 tboss:['team','soup','One pal gets the pudding’s attention.','Another dives into its back.','Jump together over the waves.'],
 tied:['team','flag','Move at your partner’s pace.','If they fall, stop on solid ground.','Let the rope pull them back up.'],
 carry:['team','coin','The bottom pal runs under coins.','The top pal leans and jumps for high ones.','Swap jobs halfway.'],
 tower:['team','arrow','Stand still as a step.','A friend jumps onto your head.','First up pulls the others up.'],
 buttons:['team','door','Pick separate buttons.','Hold all three down together.','Go through once the door opens.'],
 boat:['team','wave','Paddle at the same pace.','Watch which way the boat turns.','Turning right? The left side rests a beat.'],
 twotwo:['push','ball','Line up a shot with your partner.','Dive into the ball to kick it.','Keep scoring as partners switch.'],
 blanket:['team','pal','Stretch the blanket between you.','Move under the falling pal together.','Stay apart so the blanket stays tight.'],
 bigpal:['team','ball','Check which limb you control.','Legs take turns stepping.','Arms push the big balls away.'],
 guide:['team','arrow','The guide looks for the safe path.','Point the others along it.','Follow the arrows until it’s your turn.']
 };
 const box=$('lesson'),panel=$('lessonPause'),more=$('lessonDetail');
 let current=null,origin='',focusBack=null,film=0,query='',scroll=0,paused=false;
 const catalog=()=>[...GAMES,...MGAMES,...TGAMES,climbGame].filter(g=>book[g.id]);
 const calm=()=>S.calm||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const controls=(g,el)=>{
  el.textContent='';
  const chip=(key,word)=>{
   const a=document.createElement('span'),b=document.createElement('b');
   b.textContent=key;a.append(b);if(key!==word)a.append(' '+word);el.append(a);
  };
  if(g===climbGame){chip(TOUCH?'‹  ›':'A / D','Move');chip(TOUCH?'Jump':'Space','Jump');return}
  if(!g.stay||g.run||['soup','maze','windup','magnet','paintway','bigsmall','helper','pillow','bpop','popcorn','pies','tramp','mazekeys'].includes(g.id))
   chip(TOUCH?Comfort.Side(true):runKeys(),g.run||'Move');
  const action=(k,word)=>chip(TOUCH?word:keyName(keyNow(k)),word);
  if(!g.nojump)action('jump',g.press1||'Jump');
  if(!g.nodive&&(!g.stay||g.dive1||g.dive1n))action('dive',g.dive1n||'Dive');
 };
 function stopFilm(){
  if(film)cancelAnimationFrame(film);
  current?.player?.unmount();film=0;current=null;
 }
 function close(){
  stopFilm();origin='';box.hidden=true;box.replaceChildren();box.className='';
  if(focusBack?.isConnected)focusBack.focus({preventScroll:true});
  focusBack=null;
  window.dispatchEvent(new Event('lessonclosed'));
 }
 function shell(html){
  box.className='';box.hidden=false;
  box.innerHTML='<section class="lessonPage" role="dialog" aria-modal="true" aria-labelledby="lessonTitle">'+html+'</section>';
 }
 function shelf(){
  stopFilm();origin='shelf';
  shell(`<header><h2 id="lessonTitle">Tutorials</h2><button class="puff" id="lessonClose">Done</button></header>
   <input type="search" id="lessonFind" aria-label="Find a tutorial" placeholder="Find a minigame" maxlength="50" autocomplete="off">
   <div id="lessonList"></div>`);
  const list=$('lessonList'),search=$('lessonFind'),all=catalog();
  function fill(){
   list.replaceChildren();
   const words=query.trim().toLowerCase().split(/\s+/);
   for(const g of all){
    const topic=TGAMES.includes(g)?'Together':MGAMES.includes(g)?'Modes':g.cat;
    if(!words.every(v=>PalLanguage.search(g.name,topic,g.goal).includes(v)))continue;
    const b=document.createElement('button'),tag=document.createElement('small');
    b.textContent=g.name;tag.textContent=topic;b.append(tag);
    b.onclick=()=>{scroll=list.scrollTop;show(g,'list')};list.append(b);
   }
   if(!list.childElementCount)list.textContent='Try another game name.';
  }
  search.value=query;search.oninput=()=>{query=search.value;fill()};fill();list.scrollTop=scroll;
  $('lessonClose').onclick=close;$('lessonClose').focus({preventScroll:true});
 }
 function draw(t){
  const c=current;if(!c)return;
  const n=Math.min(2,Math.floor(t*3)),frame=Math.floor(t*90);
  if(frame===c.frame)return;
  const change=c.n!==n;
  if(change){
   if(c.lines)for(let i=0;i<3;i++)c.lines[i].classList.toggle('lit',i===n);
   if(c.cue)c.cue.textContent=book[c.g.id][2+n];
   c.n=n;
  }
  if(change||!c.still)c.art(c.still?(n+.62)/3:frame/90);
  if(!c.team&&c.g.id==='rope'&&change&&n===1)Snd.play('bonk');
  if(!c.team&&c.g.id==='rope'&&c.frame<81&&frame>=81)Snd.play('win');
  if(c.bar)c.bar.style.transform='scaleX('+t+')';c.frame=frame;
 }
 function replay(){
  if(film)cancelAnimationFrame(film);
  const c=current;c.frame=c.n=-1;
  const b=$('lessonPlay');b.hidden=true;
  let last=performance.now();c.ms=0;c.playing=true;
  function step(now){
   film=0;if(c!==current||!c.playing)return;
   if(!document.hidden)c.ms+=Math.min(150,now-last);last=now;
   draw(Math.min(1,c.ms/7500));
   if(c.ms<7500)film=requestAnimationFrame(step);
   else{b.hidden=false;c.playing=false}
  }
  b.onclick=replay;
  draw(0);film=requestAnimationFrame(step);
 }
 function show(g,from,map){
  stopFilm();origin=from;
  const auto=from==='intro',spec=book[g.id];
  shell(`<header><h2 id="lessonTitle"></h2><button class="puff mint" id="lessonClose"></button></header>
   <div class="lessonLayout">
    <div class="lessonArt"><canvas width="640" height="360" aria-hidden="true"></canvas><div class="lessonBar"><i></i></div>
     <div class="lessonKeys"></div></div>
    <div class="lessonText"><strong></strong><ol><li></li><li></li><li></li></ol></div>
   </div>`);
  $('lessonTitle').textContent=g.name;
  const exit=$('lessonClose'),text=box.querySelector('.lessonText'),art=box.querySelector('.lessonArt');
  text.querySelector('strong').textContent=map?.goal||g.goal;
  const lines=text.querySelectorAll('li');lines.forEach((li,i)=>li.textContent=spec[i+2]);
  controls(g,art.querySelector('.lessonKeys'));
  current={g,n:-1,frame:-1,still:calm(),lines,art:null,bar:art.querySelector('i')};
  const c=current;
  const b=document.createElement('button');b.id='lessonPlay';b.className='puff';b.textContent='Replay';b.hidden=true;exit.before(b);
  if(auto){
   box.className='firstLesson';exit.textContent='Skip';exit.onclick=()=>Game.skipIntro();
  }else{
   exit.textContent=from==='list'?'Back':'Done';exit.onclick=from==='list'?shelf:close;
   if(from==='pause'&&Game.net){
    text.querySelector('strong').prepend('Match still running · ');
    $('lessonTitle').textContent='Match still running';
   }
   exit.focus({preventScroll:true});
  }
  function fallback(){
   if(c!==current)return;
   c.art=LessonArt.create(art.querySelector('canvas'),g.id,spec);
   c.player=null;c.frame=c.n=-1;c.offset=c.elapsed||0;
   if(auto){b.remove();draw(0)}else replay();
  }
  const options={box,g,auto,button:b,exit,lines,progress:c.bar,fallback};
  const film=()=>{if(current===c)c.player=LessonPlayer.mount(options)};
  if(c.still||typeof LessonPlayer==='undefined')fallback();
  else if(Gfx.gl&&typeof LessonStage==='object'&&(
   from==='list'&&!Game.on||
   from==='detail'&&Game.demo&&Game.W.G===g&&$('detail').classList.contains('on')
  )){
   const restore=from==='detail'?()=>{
    if(!Game.on&&$('detail').classList.contains('on'))detailPreview(g)
   }:null;
   c.player=LessonStage.mount({...options,film,restore});
   if(!c.player)film()
  }else film();
 }
 function team(w,card){
  const g=w.G;if(!book[g.id])return;
  stopFilm();origin='team';
  const aside=document.createElement('div');aside.className='teamArt';
  aside.innerHTML='<canvas width="640" height="360" aria-hidden="true"></canvas><b></b>';
  card.prepend(aside);current={team:true,g,n:-1,frame:-1,still:calm(),cue:aside.lastChild,art:LessonArt.create(aside.firstChild,g.id,book[g.id])};draw(0);
 }
 function endIntro(){
  if(origin==='team'){stopFilm();origin='';$('tmcard').querySelector('.teamArt')?.remove()}
  else if(origin==='intro')close();
 }
 function endRound(){
  endIntro();if(origin==='pause')close();panel.hidden=true;paused=false;
 }
 function pause(v,g){
  paused=v;
  if(!v&&origin==='pause')close();
  panel.hidden=!v||!book[g.id]||origin==='intro'||origin==='team';
  if(origin==='intro'){box.hidden=v;current?.player?.suspend(v)}
  if(origin==='team')$('tmcard').hidden=v;
  panel.onclick=()=>{focusBack=panel;show(g,'pause',Game.W.M)};
 }
 function detail(id){
  more.hidden=!book[id];
  more.onclick=()=>{focusBack=more;show(gameOf(id),'detail')};
 }
 $('lessonShelf').onclick=()=>{focusBack=$('lessonShelf');query='';scroll=0;shelf()};
 addEventListener('hands',()=>{if(current&&!current.team)controls(current.g,box.querySelector('.lessonKeys'))});
 addEventListener('keydown',e=>{
  if(box.hidden||origin==='intro')return;
  e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();$('lessonClose').click()}
  if(e.key==='Tab'){
   const nodes=box.querySelectorAll('button:not([hidden]),input:not([hidden])'),a=nodes[0],z=nodes[nodes.length-1];
   if(e.shiftKey&&document.activeElement===a||!e.shiftKey&&document.activeElement===z){
    e.preventDefault();(e.shiftKey?z:a).focus()
   }
  }
 },true);
 return {detail,team,pause,endRound,endIntro,climb(){focusBack=$('twLesson');show(climbGame,'detail')},
  fresh:g=>!!book[g.id]&&!S.seen['lesson1_'+g.id],
  intro(g,map){if(!book[g.id])return false;show(g,'intro',map);return true},
  get covering(){return !box.hidden&&!!origin&&origin!=='team'},
  get longIntro(){return origin==='intro'},
  introDone(t){
   if(origin!=='intro'||!current)return t>5.2;
   return current.player?current.player.done:t-(current.offset||0)>7.5;
  },
  tick(t){
   if(!current||paused||(origin!=='intro'&&origin!=='team'))return;
   current.elapsed=t;
   if(!current.player)draw(Math.min(1,(t-(current.offset||0))/(origin==='team'?5.2:7.5)));
  }
 };
})();
