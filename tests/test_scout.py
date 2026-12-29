"""Offline test of the scout controls, rigs, game modes and reward flow."""
import sys
from pathlib import Path
from test_cloud_pals import sync_playwright, local_only, which


def exercise(browser, mobile):
    width,height=(667,375) if mobile else (1320,790)
    page=browser.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,has_touch=mobile)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e.stack)))
    page.route('**/*',local_only)
    page.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
       window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f)""")
    page.goto('http://localhost/',timeout=120000)
    ev=page.evaluate
    def photo(name):
        if '--visual' in sys.argv:
            folder=Path('/tmp/scout')
            folder.mkdir(exist_ok=True)
            page.screenshot(path=str(folder/f'{name}{width}.png'))
    def tap(sel):
        page.locator(sel).first.evaluate('b=>b.click()',timeout=3500)
        page.wait_for_timeout(160)
        assert not errors,errors[:2]
    ev("""()=>{
        window.meTest={id:'dot-fiction',name:'Dot',official:false};
        Object.defineProperties(Account,{me:{value:meTest},session:{value:'testing'},online:{value:true}});
        window.actions=[];window.hunt={active:false};window.fakeScoutPrize=false;
        Account.rpc=async(f,{act,x})=>{
          if(f==='scout'){
            actions.push(act);
            if(act==='post')return {ok:true};
            if(act==='start')hunt={id:2,active:true,step:0,item:2,ends:new Date(Date.now()+78000000).toISOString()};
            if(act==='find'&&x.step===hunt.step&&x.item===hunt.item){
              hunt.step++;hunt.item=[2,6,3,null][hunt.step];fakeScoutPrize=hunt.step===3;
              return {...hunt,found:true,gift:fakeScoutPrize}
            }
            return {...hunt}
          }
          if(f==='mine')return {mk2:{v:false,o:meTest.name==='Dot'},badges:[{p:'dotseal',n:'Dot’s Seal'}],
              gifts:fakeScoutPrize?[{id:77123,f:'Dot',w:{coins:100},u:new Date(Date.now()+9000000).toISOString()}]:[]};
          if(f==='open'){fakeScoutPrize=false;return {ok:true,w:{coins:100}}}
          return {e:'down'}
        };
        window.checkScout=(v,why)=>{if(!v)throw Error(why)};
        S.name='Dot';S.tut=Tutor.DONE;S.calm=false;S.mute=true;
        document.querySelector('#gate').hidden=true;gameCheck.go('home');
        const o=Pals.racer({pal:'dot'}),p={you:true,o};
        for(const [m,mod,online,allow] of [['ranked','',null,false],['classic','',null,false],['solo','speed',null,false],['solo','',{},false],['solo','',null,true]])
          checkScout(!!Scout.eligible(m,mod,online,false,null,['dash'],p)===allow,'eligible '+m);
        const w={me:p,phase:'run',clock:4,puff(){}};
        p.shellReady=true;checkScout(Scout.block(p,w)&&!Scout.block(p,w),'one shield');
        for(const k of ['wow','enter','hello','win','shield','think','happy','sleep','scared','bug','roll','deliver']){
         Scout.event(o,k,1,3);Scout.move(o,2,.4,true,true);Pals.sway(o,2,.4,0);
         const size=new T.Box3().setFromObject(o.root).getSize(new T.Vector3());
         checkScout(size.y>1&&size.y<8,k+' invalid '+size.toArray())
        }
        o.root.position.x=1;Scout.move(o,3,1,true,false);
        checkScout(o.dot.track.length===2,'trail');
        Pals.free(o.root);
    }""")
    ev("""()=>{
        const {Game,look,gameOf,cast}=gameCheck;
        const g=gameOf('dash');
        for(const mode of ['solo','ranked']){
          Game.start({mode,seed:123,rounds:['dash'],players:[{look:look(),name:'Dot',you:true},
               ...cast(g.n-1,mode,g)],done:()=>{}});
          try{
            Lessons.endRound();Game.check.go();
            for(let i=0;i<4;i++)Game.frame(.016,.016);
            const w=Game.W,c=w.me;
            checkScout(c.o.dot&&c.tag&&!!c.shellReady===(mode==='solo'),'match setup '+mode);
            c.safe=0;
            const hit=w.knock(c,5,4,2);
            checkScout(hit===(mode==='ranked')&&!c.shellReady,'match hit '+mode+' '+w.phase);
            if(mode==='solo'){
              c.safe=0;checkScout(w.knock(c,3,4,2),'second hit');
            }
          }finally{Game.stop()}
        }
        gameCheck.go('home')
    }""")
    tap('#more')
    tap('#expedition')
    page.wait_for_timeout(440)
    assert ev("""()=>{const c=document.querySelector('.scStage'),r=c.getBoundingClientRect(),b=c.parentNode.getBoundingClientRect();
       return r.top>=b.top-1&&r.bottom<=b.bottom+1}""")
    photo('panel')
    print('stage',ev("!!gl"),'content',ev("document.querySelector('#body').innerText.slice(0,130)"),flush=True)
    assert ev("document.querySelector('#body').scrollWidth<=document.querySelector('#body').clientWidth+1")
    for k in ['croaks','duet','win','scared','think','sleep','deliver','hello']:
        tap('[data-go="'+k+'"]')
        if k=='duet':photo('dance')
    tap('[data-power="cloud"]')
    assert ev("Scout.options().cloud")
    ev("""()=>{
      const o=Pals.make({pal:'dot'});
      Scout.move(o,2,0,true,true);Pals.sway(o,2,0,0);
      checkScout(o.dot.cloud.visible,'ride');
      Scout.move(o,3,0,true,false);Pals.sway(o,3,0,0);
      checkScout(!o.dot.cloud.visible,'club only');
      Pals.free(o.root)
    }""")
    tap('[data-go="post"]')
    tap('[data-go="confirm"]')
    tap('[data-go="start"]')
    ev("document.querySelector('#body').scrollTop=0")
    page.wait_for_timeout(280)
    photo('hunt')
    assert ev("document.querySelectorAll('[data-find]').length===8")
    tap('[data-go="sniff"]')
    assert ev("document.querySelector('.lit[data-find]').dataset.find==='2'")
    tap('[data-find="5"]')
    assert ev('hunt.step===0')
    tap('[data-find="2"]')
    ev("""async()=>{gameCheck.close(true);meTest.name=S.name='Regular';await News.mine();gameCheck.show('scout')}""")
    page.wait_for_timeout(280)
    assert ev("!document.querySelector('.scStudio,[data-go=sniff]')&&News.extra.some(News.isSeal)")
    tap('[data-find="6"]')
    tap('[data-find="3"]')
    before=ev("S.coins")
    tap('[data-go="gift"]')
    tap('.girow button')
    assert ev("S.coins") == before+100
    assert ev("!!document.querySelector('.scDelivery')")
    page.wait_for_timeout(650)
    photo('delivery')
    assert not errors,errors[:2]
    print('Passed scout and community hunt',width,flush=True)
    browser.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        mobile='--webkit' in sys.argv
        exercise(pw.webkit.launch() if mobile else pw.chromium.launch(
            executable_path=which('chromium'),args=['--enable-unsafe-swiftshader']),mobile)
