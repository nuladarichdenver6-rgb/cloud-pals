"""Offline regression tests for automatic rounds and Classic voting."""
from shutil import which
from playwright.sync_api import sync_playwright
from test_cloud_pals import local_only


def test_round_guide():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'),
                                     args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width': 844, 'height': 390})
        page.route('**/*', local_only)
        page.goto('http://localhost/')
        results = page.evaluate("""() => {
          const check=(pass,msg)=>{if(!pass)throw Error(msg)};
          let seed=42;
          Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
          Fest.special=()=>null;
          const unique=l=>l.length===3&&new Set(l).size===3;
          S.lastPlays=[{r:['doors','coins']}];
          S.rk=0;S.trophies=0;
          for(let i=0;i<300;i++){
            S.races=i%3;
            const r=pickRounds(i%2?'classic':'ranked');
            check(unique(r),'duplicate');
            check(r.every(id=>gameOf(id).level==='easy'&&!['doors','coins'].includes(id)),'first games');
            for(const n of [1,2]){
              const ballot=RoundGuide.ballot(r,n);
              check(unique(ballot)&&ballot.includes(r[n]),'ballot size');
              check(ballot.every(id=>gameOf(id).level==='easy'&&(id===r[n]||!r.includes(id))),'ballot');
            }
          }
          Fest.special=()=>({d:'pizzas'});
          check(pickRounds('classic').includes('pizzas'),'Classic feature');
          Fest.special=()=>null;
          OFF.add('game:slide');OFF.add('game:dash');
          S.lastPlays=[];
          const averages=[];
          for (const [games,rk] of [[0,0],[6,0],[12,0],[30,1],[30,2],[30,3],[30,4]]){
            S.races=games;S.rk=rk;S.trophies=RANKS[rk][1];
            let easy=0,hard=0;
            for(let i=0;i<600;i++){
              const r=pickRounds(i%2?'classic':'ranked'),[a,b,c]=r.map(gameOf);
              check(unique(r)&&r.every(gameOn),'disabled or duplicate');
              check((a.pool||a.id==='soccer')&&b.pool&&c.fin&&c.type!=='team','round type');
              for(const g of [a,b,c]){
                easy+=g.level==='easy';hard+=g.level==='hard';
              }
            }
            averages.push([games,rk,easy,hard]);
          }
          for(let i=1;i<averages.length;i++)check(averages[i][2]<averages[i-1][2],'difficulty progression');
          check(averages[6][3]>averages[2][3],'rank');
          const group=RoundGuide.profile([{rk:0,tr:0,lv:1,w:0}]);
          for(let i=0;i<50;i++){
            const ids=RoundGuide.draw(Party.SAFE.map(gameOf),3,group);
            check(unique(ids)&&ids.every(id=>Party.SAFE.includes(id)&&gameOn(id)&&gameOf(id).level==='easy'),'party');
            for(const n of [2,3,4]){
              const t=Coop.pick(n,group);
              check(unique(t)&&t.every(id=>Coop.fits(id,n)),'team size');
            }
          }
          OFF.clear();
          check(pickRounds('classic').includes('dash'),'returning Classic');
          return averages;
        }""")
        print('Completed matches, tier, easy and hard rounds out of 1800',results)
        browser.close()


if __name__ == '__main__':
    test_round_guide()
