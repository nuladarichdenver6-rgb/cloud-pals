"""Preview-only Currency shop. Run directly with Python Playwright and Chromium."""
import sys
from shutil import which
from playwright.sync_api import sync_playwright
from test_cloud_pals import local_only


def check_shop(browser, width, height, zone):
    mobile = height < 500
    page = browser.new_page(viewport={'width': width, 'height': height},
                            has_touch=mobile, is_mobile=mobile, locale='en-US',
                            timezone_id=zone)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    requests = []
    def offline(route):
        if '/effects/market-' in route.request.url:
            requests.append(route.request.url.split('/')[-1].split('?')[0])
        local_only(route)
    page.route('**/*', offline)
    # Skip the independent 3D render loop in the headless layout tests.
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f)""")
    page.add_init_script("""
        window.played=[],window.stopped=[];
        const proto=AudioBufferSourceNode.prototype, start=proto.start, stop=proto.stop;
        proto.start=function(...args){
            if(this.buffer)played.push(this.buffer.duration);
            return start.apply(this,args)
        };
        proto.stop=function(...args){
            if(this.buffer)stopped.push(this.buffer.duration);
            return stop.apply(this,args)
        };
    """)
    page.goto('http://localhost/', timeout=90000)
    assert not requests
    page.mouse.click(2,2)
    page.evaluate("""() => {
        const {S,Tutor,Snd}=gameCheck;
        S.tut=Tutor.DONE;
        S.calm=false; S.mute=false; S.fx=80; S.pageMusic=false; Snd.wake();
        document.body.classList.remove('calm');
        document.getElementById('gate').hidden=true;
        gameCheck.go('home');
        gameCheck.Market.open('currency');
    }""")
    page.wait_for_selector('#vipDetails')
    page.wait_for_function("document.querySelector('.gemRow .inView')!==null")
    page.wait_for_timeout(600)
    currency=['market-coin.wav','market-gem.wav','market-vip.wav']
    assert sorted(requests)==currency, requests
    check_effects(page,mobile)
    # The tab-switch check visits Paw Tokens once before reopening Currency.
    assert sorted(requests)==sorted(currency+['market-tokens.wav']), requests
    page.evaluate("""php => {
        const {S}=gameCheck;
        const check=(v,key)=>{if(!v)throw Error(key)};
        const el=id=>document.getElementById(id);
        const body=el('mkbody'), vip=el('vipDetails'), total=el('packtotal');
        const coins=S.coins, diamonds=S.dia;
        const fits=()=>body.scrollWidth<=body.clientWidth;
        const cards=Array.from(body.querySelectorAll('[data-bank="coin"][data-tier]'));
        const prices=cards.map(c=>c.querySelector('.packPrice').innerText);
        check(fits() && cards.length===7 && body.querySelectorAll('[data-bank="gem"][data-tier]').length===7,'pack count');
        check(!el('vipToggle') && total.offsetHeight===0,'no idle header');
        check(!/Prices in |Preview only|Purchases are off/i.test(body.innerText),'removed notices');
        check(vip.offsetHeight && vip.offsetTop>cards[6].offsetTop+cards[6].offsetHeight,'inline VIP');
        body.querySelector('[data-jump="coin"]').click();
        check(Math.abs(body.scrollTop-body.querySelector('.coinRow').offsetTop)<2,'jump to Coins');
        if(php)check(prices.join('|')==='₱49|₱99|₱249|₱499|₱999|₱2,499|₱4,999','PHP tiers');
        else check(prices[3]==='$10','USD tier');
        check(cards[6].querySelector('strong') && cards[6].textContent.includes('1,500,000'),'best value');
        [6000,15000,45000,105000,240000,675000,1500000].forEach((qty,i)=>{
            cards[i].click();
            check(total.innerText.includes((coins+qty).toLocaleString()), 'pack '+i);
        });
        cards[6].click();
        body.scrollTop=cards[6].offsetTop;
        cards[6].click();
        check(total.getBoundingClientRect().bottom<=cards[6].getBoundingClientRect().top,'pack title visible');
        body.scrollTop=body.scrollHeight;
        check(fits() && total.getBoundingClientRect().bottom<=vip.getBoundingClientRect().top,'no overlap');
        check(prices[4]===(php?'₱999':'$20'),'VIP price');
        const offer=vip.innerText;
        for(const t of [prices[4],'/ month','150,000','1,500','Cancel','payment fails'])
            check(offer.includes(t),t);
        el('vipPreview').click();
        const balance=el('vipBalance').innerText;
        check(balance.includes((coins+150000).toLocaleString()) && balance.includes((diamonds+1500).toLocaleString()),'VIP rewards');
        check(coins===S.coins && diamonds===S.dia,'read-only');
        el('vipPreview').click();
        check(el('vipBalance').hidden && cards[6].ariaPressed==='false','clear pack when previewing VIP');
        check(!total.offsetHeight && !total.textContent,'deselect pack');
        body.querySelector('[data-jump="gem"]').click();
        check(body.scrollTop===0,'jump to Diamonds');
        S.coins=9999998;
        cards[1].click();
        check(total.textContent.includes('limit'),'pack limit');
        el('vipPreview').click();
        check(el('vipBalance').innerText.includes('limit') && S.coins===9999998,'VIP limit');
        S.coins=coins;
    }""", zone == 'Asia/Manila')
    assert not errors, errors
    page.close()


def check_effects(page, mobile):
    ev=page.evaluate
    ev("""()=>{
        window.animNames=()=>document.querySelector('.currencyShop').getAnimations({subtree:true}).filter(a=>a.animationName).map(a=>a.animationName);
        window.hasClip=(ms,arr=played)=>arr.some(d=>Math.abs(d*1000-ms)<2);
        window.initialWallet=[S.coins,S.dia];
        window.pressPack=sel=>document.querySelector(sel).click()
    }""")
    assert ev("animNames().includes('packShine')&&!animNames().includes('packTurn')")
    # Real input, including a touch on WebKit.
    first=page.locator('.gemRow [data-tier="0"]')
    first.tap() if mobile else first.click()
    assert ev("hasClip(635)"),ev("played")
    assert ev("document.querySelector('#packtotal').textContent.includes((S.dia+100).toLocaleString())")
    page.wait_for_function("!document.querySelector('.packBurst')")
    ev("""()=>pressPack('[data-jump="coin"]')""")
    page.wait_for_function("animNames().includes('packTurn')&&!animNames().includes('packShine')")
    burst=ev("""()=>{
        const cards=document.querySelectorAll('.coinRow [data-tier]');
        for(let i=0;i<14;i++)cards[i%7].click();
        return [hasClip(385), document.querySelectorAll('.packBurst').length,
                document.querySelectorAll('.packBurst span').length, animNames()]
    }""")
    assert burst[:3]==[True,1,12] and 'balancePop' in burst[3],burst
    assert ev("mkbody.scrollWidth<=mkbody.clientWidth")
    ev("()=>{mkbody.scrollTop=mkbody.scrollHeight;document.querySelector('.vipBanner').scrollIntoView({block:'start'})}")
    page.wait_for_function("animNames().includes('vipGleam') && !animNames().includes('packShine')")
    page.wait_for_timeout(160)
    ev("()=>{pressPack('#vipPreview');Market.tabTo(4)}")
    assert ev("hasClip(878) && hasClip(878,stopped) && !document.querySelector('.packBurst')"),ev("[played,stopped]")
    page.emulate_media(reduced_motion='reduce')
    ev("()=>{Market.tabTo(6);S.mute=true;played.length=0}")
    page.wait_for_timeout(250)
    ev("""()=>pressPack('.gemRow [data-tier="1"]')""")
    assert ev("!hasClip(635)&&!animNames().length&&!document.querySelector('.packBurst')")
    page.emulate_media(reduced_motion='no-preference')
    ev("""()=>{
        S.mute=false;S.fx=0;S.calm=true;document.body.classList.add('calm');
        pressPack('.coinRow [data-tier="2"]')
    }""")
    assert ev("!hasClip(385)&&!animNames().length&&!document.querySelector('.packBurst')"),ev("[played,animNames(),S.calm,S.fx]")
    ev("""()=>{
        document.body.classList.remove('calm');S.calm=false;S.fx=80;
        window.oldGfx=S.gfx;S.gfx='low';Market.list()
    }""")
    page.wait_for_function("document.querySelector('.gemRow .inView')!==null")
    assert ev("!animNames().length"),ev("animNames()")
    assert ev("""()=>{pressPack('.gemRow [data-tier="6"]');return document.querySelectorAll('.packBurst span').length===4}""")
    ev("""()=>{
        S.gfx=oldGfx;Market.leave(true)
    }""")
    assert ev("!document.querySelector('.fxReady,.packBurst') && S.coins===initialWallet[0]&&S.dia===initialWallet[1]")
    ev("()=>Market.open('currency')")


def test_currency_shop(web=False):
    with sync_playwright() as pw:
        browser = pw.webkit.launch() if web else pw.chromium.launch(executable_path=which('chromium'),
                                     args=['--enable-unsafe-swiftshader'])
        if not web:
            check_shop(browser, 1366, 768, 'America/New_York')
        check_shop(browser, 667, 375, 'Asia/Manila')
        browser.close()


if __name__ == '__main__':
    test_currency_shop("--webkit" in sys.argv)
    print('Currency shop passed')
