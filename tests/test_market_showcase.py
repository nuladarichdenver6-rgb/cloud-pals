"""Offline Market effects checks. Use --webkit for a small touch viewport."""
import sys
import wave
from collections import Counter
from urllib.parse import urlsplit

from test_cloud_pals import ROOT, local_only, sync_playwright, which


def check(browser, touch):
    page = browser.new_page(viewport=({'width': 667, 'height': 375} if touch else
                                      {'width': 1366, 'height': 768}),
                            has_touch=touch, is_mobile=touch)
    requests, errors = Counter(), []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def route(req):
        path = urlsplit(req.request.url).path
        if path.startswith('/effects/market-'):
            requests[path.split('market-')[1][:-4]] += 1
        local_only(req)

    page.route('**/*', route)
    page.add_init_script("""
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f);
      window.previewClips=[];
      const proto=AudioBufferSourceNode.prototype, originalStart=proto.start;
      proto.start=function(...args){
        if(this.buffer&&this.buffer.duration<.95)previewClips.push(this.buffer.duration);
        return originalStart.apply(this,args)
      }
    """)
    page.goto('http://localhost/', timeout=90000)
    ev = page.evaluate
    wait = page.wait_for_function
    page.mouse.click(1, 1)
    assert not requests
    ev("""()=>{
        const {Tutor,go,Market,S,Snd}=gameCheck;
        S.tut=Tutor.DONE;S.mute=S.pageMusic=S.calm=false;S.fx=80;
        S.gfx='med';document.body.classList.remove('calm');Snd.wake();
        document.querySelector('#gate').hidden=true;
        window.marketTap=sel=>document.querySelector(sel).click();
        window.walletSnapshot=()=>JSON.stringify([S.coins,S.dia,S.tok,S.own,S.skyHave,S.pity,S.rolls]);
        window.shelfAnimations=()=>mkbody.getAnimations({subtree:true})
            .filter(a=>a.animationName?.startsWith('shelf')).map(a=>a.animationName);
        go('home');window.beforeMarket=walletSnapshot();Market.open('feat')
    }""")
    def sound(key):
        with wave.open(str(ROOT/'effects'/('market-'+key+'.wav'))) as w:
            assert w.getnchannels() == 1 and w.getframerate() == 24000
            duration = w.getnframes()/w.getframerate()
        assert ev("d=>previewClips.some(t=>Math.abs(t-d)<.002)", duration), (key, ev("previewClips"))

    def shelf(n, key, anim):
        ev("n=>Market.tabTo(n)", n)
        wait("a=>shelfAnimations().includes(a)", arg=anim, timeout=10000)
        assert ev("""key=>mkbody.dataset.shelf===key && mkbody.scrollWidth<=mkbody.clientWidth+1 &&
            mkbody.querySelectorAll('.marketRibbon').length===1 &&
            !/%|off|sale/i.test(mkbody.querySelector('.marketRibbon').innerText) &&
            !mkbody.querySelector('.sold.litOffer')""", key), key
        page.wait_for_timeout(300)
        print(key, 'visible effects', len(ev('shelfAnimations()')), flush=True)

    shelf(0, 'feat', 'shelfSun')
    assert requests == {'feat': 1}, requests
    ev("""()=>marketTap('.five5 [data-x]')""")
    sound('feat')
    assert ev("Market.st==='item'&&!shelfAnimations().length")
    ev("()=>Market.back()")
    shelf(1, 'boxes', 'shelfRattle')
    assert ev("mkbody.innerText.includes('15,000') && mkbody.innerText.includes('15 Diamonds')")
    ev("""()=>marketTap('[data-b="0"]')""")
    sound('boxes')
    ev("""()=>{
        const {Boxes}=gameCheck;
        if(Boxes.mode!=='row')throw Error('box list');
        marketTap('#bxr');marketTap('#bxodds');marketTap('#bxno');
        const b=Boxes.sets().find(b=>b.ids.some(id=>Zoo.def[id].rar==='c'));
        Boxes.start({id:b.ids.find(id=>Zoo.def[id].rar==='c'),q:'c',k:b.k,dup:false,tok:0},true)
    }""")
    page.wait_for_timeout(220)
    ev("()=>Boxes.skip()")
    sound('reveal')
    ev("()=>Boxes.leave()")
    shelf(2, 'acc', 'shelfHover')
    ev("""()=>marketTap('#mkbody [data-sky]')""")
    sound('acc')
    assert ev("Market.st==='style'")
    ev("()=>{marketTap('.studio [data-sky]');Market.back()}")
    shelf(3, 'pals', 'shelfPaw')
    assert ev("document.querySelectorAll('.visitors .good').length===4")
    assert ev("document.querySelector('.visitors [data-x=dv1]').innerText.includes('2,800')")
    mango=page.locator('.visitors [data-x=dv1]')
    mango.tap() if touch else mango.click()
    sound('mango')
    assert ev("Market.cur.id==='dv1' && mkdia.innerText.includes('28') && mkbuy.innerText.includes('2,800')")
    # Exercise the existing Three.js pose logic without redrawing a full world on each tick.
    ev("""()=>{
        const render=gl.render;gl.render=()=>{};
        try{
            const heights=[];
            for(let i=0;i<50;i++){
                Market.frame(.03);const o=Market.s.me;
                heights.push(o.root.position.y);
                o.root.updateMatrixWorld(true);
                o.root.traverse(m=>{if(!m.matrixWorld.elements.every(Number.isFinite))throw Error('pose')})
            }
            if(Math.max(...heights)<.25||heights.at(-1)!==0)throw Error('landing')
        }finally{gl.render=render}
        Market.back()
    }""")
    page.wait_for_timeout(220)
    ev("""()=>marketTap('#mkbody [data-x="s3"]')""")
    sound('pup')
    ev("()=>Market.back()")
    page.wait_for_timeout(220)
    ev("()=>Snd.market('pals')")
    sound('pals')
    shelf(4, 'tokens', 'shelfCoin')
    ev("()=>{mkbody.scrollTop=mkbody.scrollHeight}")
    wait("!mkbody.querySelector('.marketRibbon.litOffer')")
    assert ev("mkbody.querySelectorAll('.litOffer').length<mkbody.querySelectorAll('.good').length")
    ev("""()=>marketTap('#mkbody [data-z]')""")
    sound('tokens')
    ev("()=>Boxes.goBack()")
    # No live listings or player records. Fixture exists only inside this page.
    ev("""()=>{
        Goods.L.m=[{id:55,n:'Sample hat',k:'hat',p:20,by:'Example',l:-1,
                    xs:[{...byId('s0'),mk:{}}],w:'m'}]
    }""")
    shelf(5, 'made', 'shelfPaint')
    ev("""()=>marketTap('#mkbody [data-g]')""")
    sound('made')
    assert ev("!!document.getElementById('gcv') && !document.getElementById('gbuy')")
    ev("()=>close()")
    assert ev("Market.tab==='made' && Market.st==='row'")
    assert ev("walletSnapshot()===beforeMarket")
    assert requests == {k:1 for k in 'feat boxes reveal acc pals pup mango made tokens'.split()}, requests
    page.emulate_media(reduced_motion='reduce')
    ev("""()=>{
        S.mute=true;previewClips.length=0;Market.tabTo(3);
        marketTap('.visitors [data-x=dv1]')
    }""")
    assert ev("!previewClips.length&&!document.querySelector('.shelfBurst')"), ev("[previewClips,MarketShowcase.reduceMotion(),!!document.querySelector('.shelfBurst'),S.mute]")
    page.emulate_media(reduced_motion='no-preference')
    ev("()=>{S.mute=false;S.fx=0;S.gfx='low';Market.back()}")
    page.wait_for_timeout(250)
    assert ev("""()=>{
        if(shelfAnimations().length)return false;
        marketTap('.visitors [data-x=dv1]');
        return !previewClips.length&&document.querySelectorAll('.shelfBurst i').length===2
    }""")
    ev("()=>{Market.back();Market.leave(true)}")
    assert ev("!document.querySelector('.showMotion,.shelfBurst') && walletSnapshot()===beforeMarket")
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    mobile = '--webkit' in sys.argv
    with sync_playwright() as pw:
        browser = pw.webkit.launch() if mobile else pw.chromium.launch(
            executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
        check(browser, mobile)
        browser.close()
    print('Market showcase passed', 'WebKit touch' if mobile else 'Chromium desktop')
