"""Only local assets. Disposable saves, no online account."""
from test_cloud_pals import local_only, which, sync_playwright
import sys

def run(web=False):
    with sync_playwright() as pw:
        b = pw.webkit.launch() if web else pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
        page=b.new_page(viewport={'width':844,'height':390} if web else {'width':1280,'height':720},is_mobile=web,has_touch=web)
        page.route('**/*',local_only)
        page.add_init_script("""const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f)""")
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto('http://localhost/')
        ev=page.evaluate
        ev("""() => {
          window.check=(cond,why)=>{if(!cond)throw Error(why)};
          window.tap=s=>document.querySelector(s).click();
          const {S,Tutor,go,Market,Zoo,Pals,byId,look,ALL,Frog,Croak}=gameCheck;
          S.tut=Tutor.DONE;document.querySelector('#gate').hidden=true;go('home');
          const button=document.getElementById('evb');
          button.hidden=false;button.replaceChildren();delete button.dataset.k;
          check(getComputedStyle(button).display==='none','empty chip');
          gameCheck.News.test(null,{gifts:[{id:1}]});
          check(button.textContent.includes('gift')&&getComputedStyle(button).display!=='none','real gift');
          gameCheck.News.test(null,{gifts:[]});
          check(Zoo.daily.length===8,'visitor count');
          const week=Array.from({length:7},(_,i)=>Market.visitors(i));
          check(new Set(week.flat()).size===8&&week.every(a=>a.length===4&&a[0].id==='dv1'),'rotation');
          for(const {id} of Zoo.daily){
            check(ALL.filter(x=>x.id===id).length===1&&!S.own.includes(id),'unique '+id);
            for(const f of [Pals.make,Pals.racer]){
              const o=f({...look(),pal:id,outfit:'o99'});
              for(let t=3;t<36;t+=6)CloudIdle.pose(o,t,id);
              o.root.updateMatrixWorld(true);
              o.root.traverse(m=>check(m.matrixWorld.elements.every(Number.isFinite),id+' joints'));
              Pals.free(o.root);
            }
          }
          Frog.night=()=>false;
          Frog.frame(.03,1,false);
          check(Frog.g?.getObjectByName('Dot')?.visible,'Dot');
          check(Frog.kind!=='sleep','daytime');
          if(Frog.kind!=='sleep')for(const k of ['cloudRace','starCount','stretches']){
            check(Croak.begin(k),k);
            for(let i=0;i<75;i++)Frog.frame(.1,i*.1,false)
          }
          Frog.night=()=>true;Frog.frame(.03,10,false);
          check(Frog.g.getObjectByName('Dot')?.visible,'night Dot');
          gameCheck.Menus.bookTab='skins';gameCheck.show('style');check(document.querySelectorAll('[data-visitor]').length===8,'book');
          gameCheck.close(true);
        }""")
        print('Models passed',flush=True)
        ev("""()=>{
          const {Game,gameOf,cast,look}=gameCheck,g=gameOf('dash');
          Game.start({fast:true,mode:'solo',seed:123,rounds:['dash'],players:[{look:look(),name:'Player',you:true},...cast(g.n-1,'solo',g)],done:()=>{}});
          Lessons.endRound();Game.check.go();
          for(let i=0;i<40;i++)Game.frame(.03,.03);
          dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape'}));
          const w=Game.W,t=w.time,pos=w.players.map(c=>c.z);
          check(w.stopped,'esc');
          for(let i=0;i<40;i++)Game.frame(.03,.03);
          check(w.time>t+1&&w.players.some((c,i)=>i&&Math.abs(pos[i]-c.z)>.1),'progress while open');
          tap('#presume');check(!w.stopped,'resume');tap('#hpause');check(w.stopped,'touch');
          w.limit=w.time+.05;
          for(let i=0;i<5;i++)Game.frame(.03,.03);
          check(!w.stopped&&document.querySelector('#pausebox').hidden,'finish closes menu');
          Game.stop()
        }""")
        print('Match passed',flush=True)
        ev("""()=>{
          const {S,Market,go}=gameCheck;go('home');S.coins=12000;Market.open('pals');
          check(document.querySelectorAll('.visitors .good').length===4,'shelf');
          tap('.visitors [data-x=dv1]');
          check(document.getElementById('mkdia')&&document.getElementById('mkbuy'),'price');
          tap('#mkbuy');tap('#mkyes');
          check(S.coins===9200&&S.own.includes('dv1'),'ownership');
        }""")
        print('Market passed',flush=True)
        assert not errors,errors[:3]
        b.close()
if __name__=='__main__':run('--webkit' in sys.argv)
