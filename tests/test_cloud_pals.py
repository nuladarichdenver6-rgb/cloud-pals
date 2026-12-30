"""Run with Python Playwright and Chromium. All requests stay local."""
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def local_only(route):
    url = urlsplit(route.request.url)
    file = (ROOT / (url.path[1:] or 'index.html')).resolve()
    if url.hostname == 'localhost' and ROOT in file.parents and file.is_file():
        route.fulfill(path=file)
    else:
        route.abort()


def test_cloud_pals():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'),
                                     args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width': 844, 'height': 390},
                                has_touch=True, is_mobile=True)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/*', local_only)
        page.goto('http://localhost/',timeout=120000)
        page.evaluate("""() => {
          const {S, go, show, look, Menus, Market, Hair, Season, byId, Unbox} = gameCheck;
          const get = selector => document.querySelector(selector);
          const tap = selector => get(selector).click();
          const check = (test, why) => { if (!test) throw Error(why) };
          const {Pals} = gameCheck;
          const hero = Pals.make(look()), runner = Pals.racer(look());
          const stats = o => {
            let triangles=0, meshes=0;
            o.root.traverseVisible(m => {
              if(!m.isMesh) return;
              meshes++;
              triangles += (m.geometry.index || m.geometry.attributes.position).count/3;
            });
            return {triangles,meshes};
          };
          const large=stats(hero), small=stats(runner);
          check(large.triangles < 24000 && large.meshes <= 32, 'close-up model budget');
          check(small.triangles < 6000 && small.meshes <= 8, 'race model budget');
          check(hero.lids.length===2 && runner.ears.length===2, 'bunny rig');
          const savedCalm = S.calm;
          S.calm=false;
          for (const ear of runner.ears) check(ear.parent===runner.head, 'ear pivot');
          for (let i=1; i<=40; i++) Pals.sway(runner,i/60,1,4);
          check(runner.ears[0].rotation.x < -.15, 'ears should trail behind');
          for (const hz of [30,60,120]) {
            const o = Pals.make(look());
            let peak=0;
            for(let f=0; f<=2.8*hz; f++){
              const t=f/hz;
              o.root.position.set(0,0,0);
              o.root.scale.setScalar(1);
              for(const part of [o.head,o.pivot,...o.arms,...o.legs])part.rotation.set(0,0,0);
              const v=Pals.bunnyHop(o,t,false);
              Pals.sway(o,t,0,v);
              peak=Math.max(peak,o.root.position.y);
              check(Number.isFinite(o.ears[1].rotation.x), 'ear simulation');
            }
            check(Math.abs(peak-.85)<.004 && o.root.position.length()<.001, 'hop path');
            Pals.free(o.root);
          }
          S.calm=true;
          Pals.sway(runner,2,1,5);
          check(runner.ears[0].rotation.x===0, 'reduced motion');
          Pals.bunnyHop(hero,1.45,true);
          check(hero.root.position.y===0, 'reduced hop');
          S.calm=savedCalm;
          Pals.free(runner.root);
          Pals.free(hero.root);
          for (const hat of ['h0','h1','hr1_3', 'hr2_0']){
            const o=Pals.make({...look(),hat,suit:'ws10',specs:'g1'});
            check(o.ears.length===2 && o.lids.length===2, 'bunny with gear');
            Pals.free(o.root);
          }
          const hud = get('#hud .hrow');
          check(getComputedStyle(hud).display === 'grid', 'match HUD layout');
          check(getComputedStyle(get('#hemo'), '::before').content === 'none', 'emote overlay');
          for (const hair of Hair.items) {
            Hair.COL.forEach(([color], i) => {
              const id = Hair.of(hair.id, i);
              check(byId(id).w === color && Hair.base(id) === hair.id, id);
            });
          }
          check(Season.items.filter(x => Market.inStock(x)).length === 3, 'seasonal stock');
          get('#gate').hidden = true;
          go('home');
          Menus.styleTab='moves';
          show('style');
          tap('#m-bunnyhop');
          Menus.styleTab='wear';
          show('style');
          tap('[data-t=hat]');
          tap('#sbody [data-x=hr2]');
          check(get('[data-hc="2"]').ariaPressed === 'true', 'default blonde');
          const colors = get('.hair-colors');
          check(colors.scrollWidth <= colors.clientWidth, 'color picker overflow');
          const initial = look();
          tap('[data-hc="13"]');
          check(look().hat === 'hr2_13', 'silver bowl cut');
          const silver = look();
          Menus.wearAll(initial);
          check(look().hat === initial.hat, 'restore original uncolored look');
          Menus.wearAll(silver);
          check(look().hat === silver.hat, 'restore colored look');
          gameCheck.close(true);
          Market.open('acc');
          Market.toHair();
          tap('#mkbody [data-hc="5"]');
          check(look().hat === silver.hat, 'preview changed player');
          check(get('#mkbody [data-x=hr3] img').dataset.id === 'hr3_5', 'preview thumbnail');
          const scroll = get('#mkbody').scrollTop;
          tap('#mkbody [data-x=hr3]');
          Market.back();
          check(scroll > 0 && get('#mkbody').scrollTop === scroll, 'lost shelf position');
          tap('#mkbody [data-x=hr3]');
          const coins = S.coins;
          tap('#mkbuy');
          tap('#mkyes');
          check(S.own.includes('hr3') && S.coins === coins - byId('hr3').cost, 'purchase');
          check(look().hat === silver.hat, 'purchase changed player before Wear it');
          Unbox.skip();
          Unbox.frame(0.01);
          tap('#uwear');
          check(look().hat === 'hr3_5', 'purchase lost chosen color');
          tap('#mkbody [data-hc="10"]');
          tap('#mkbody [data-x=hr3]');
          check(!get('#mkwear').disabled, 'same style with a different color');
          tap('#mkwear');
          check(look().hat === 'hr3_10' && get('#mkwear').disabled, 'wear Market color');
          Market.back();
          tap('#mkbody [data-hc="9"]');
          Market.leave(true);
          check(look().hat === 'hr3_10', 'cancel preview');
        }""")
        # Advance the simulation without waiting for rendering or real-time play.
        count = page.evaluate("""() => {
          const {Game, GAMES, gameOf, look, cast} = gameCheck;
          const cases = GAMES.map(g => [g.id, '']);
          for (const mode of ['low', 'swap', 'foggy', 'mystery']) cases.push(['coins', mode]);
          for (const [id, mod] of cases) {
            const g = gameOf(id);
            try {
              Game.start({mode:'solo', mod, fast:true, seed:123, rounds:[id],
                players:[{look:look(), name:'Player', you:true}, ...cast(g.n-1, 'solo', g)],
                done:()=>{}});
              for (let i=0; i<160 && Game.W.phase!=='run'; i++) Game.frame(.1, .1);
              if (Game.W.phase!=='run') throw Error('match never started');
              Game.skim(720);
              if (!(Game.W.time>0)) throw Error('clock did not advance');
            } catch (error) {
              throw Error(id + ' ' + mod + ': ' + error.message);
            } finally {
              Game.stop();
            }
          }
          return cases.length;
        }""")
        print(f'Simulated {count} matches')
        assert not errors, errors
        browser.close()


if __name__ == '__main__':
    test_cloud_pals()
    print('Cloud Pals wardrobe, HUD and match checks passed')
