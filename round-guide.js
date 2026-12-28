// Only the host draws a shared playlist. Clients still play the IDs in the match message.
const RoundGuide=(()=>{
 const starters=new Set(['doors','coins','slide','mole','penguin','snails','signal','starfall',
  'maze','bpop','memory','oddone','belly','bowling','tiles','popcorn','tcoins','carry','buttons','twotwo','blanket']);
 const first=new Set(['doors','coins','slide','mole','starfall','snails','bpop','oddone']);
 function profile(others=[]){
  let division=Rank.idx(Rank.now());
  // Returning ranked players may have an older save with no local match counter.
  let played=S.rk>0?12:Math.max(0,S.races||0);
  for(const p of others){
   const d=Rank.idx(Rank.of(p));
   division=Math.min(division,d);
   // Public player cards expose level and rank, but no match history.
   if(!d&&p.lv===1&&!p.w)played=0;
  }
  return {division,played,recent:new Set((S.lastPlays||[]).slice(-2).flatMap(m=>m.r||[]))};
 }
 function progress(p){return Math.min(1,Math.max(0,(p.played-2)/9))}
 function choose(games,p=profile(),round=0){
  const available=games.filter(g=>g&&gameOn(g.id));
  if(!available.length)throw Error('No available game for this round');
  const easy=available.filter(g=>g.level==='easy');
  const medium=available.filter(g=>g.level!=='easy'&&g.level!=='hard');
  const hard=available.filter(g=>g.level==='hard');
  // Bronze III through Star I span fourteen steps. Pick a difficulty first so
  // the large number of medium games cannot overwhelm the beginner choices.
  const t=progress(p),skill=p.division/14;
  const hardChance=t*t*(.015+.28*skill*skill);
  const easyChance=1-t*(.24+.63*skill);
  const r=Math.random();
  let pool=r<easyChance?easy:r<1-hardChance?medium:hard;
  if(!pool.length)pool=medium.length?medium:easy.length?easy:hard;
  const fresh=pool.filter(g=>!p.recent.has(g.id));
  if(fresh.length)pool=fresh;
  if(p.played<3){
   const simple=pool.filter(g=>starters.has(g.id));
   if(simple.length)pool=simple;
   if(round===0){
    const opening=pool.filter(g=>first.has(g.id));
    if(opening.length)pool=opening;
   }
  }
  return any(pool);
 }
 function draw(games,count,p=profile(),round=0){
  const result=[];
  let pool=games.filter(g=>g&&gameOn(g.id));
  while(result.length<count&&pool.length){
   const g=choose(pool,p,round+result.length);
   result.push(g.id);pool=pool.filter(x=>x.id!==g.id);
  }
  return result;
 }
 function rounds(mode){
  const p=profile(),r=[null,null,null];
  const ok=[g=>g.pool||g.id==='soccer',g=>g.pool,g=>g.fin&&g.type!=='team'];
  if(mode==='classic'){
   // Keep the featured event, but give a new player a familiar opening first.
   const e=Fest.special(),g=e&&gameOf(e.d);
   if(g&&gameOn(g.id)){
    if(g.pool)r[p.played<3?1:0]=g.id;
    else if(ok[2](g))r[2]=g.id;
   }
   const slots=[0,1,2].filter(i=>!r[i]);
   if(gameOn('dash')&&!r.includes('dash')&&Math.random()<progress(p))r[any(slots)]='dash';
  }
  for(let i=0;i<3;i++)if(!r[i]){
   r[i]=choose(GAMES.filter(g=>ok[i](g)&&!r.includes(g.id)),p,i).id;
  }
  return r;
 }
 function ballot(rounds,n){
  const options=GAMES.filter(g=>!rounds.includes(g.id)&&(n===2?g.fin&&g.type!=='team':g.pool));
  return mix([rounds[n],...draw(options,2,profile(),n)]);
 }
 return {profile,choose,draw,rounds,ballot};
})();
