"""Run with Python Playwright. All network requests are served from local files."""
from test_cloud_pals import ROOT, local_only, sync_playwright, which
import sys
import json

LANGUAGES = ['fil', 'es', 'pt-BR', 'fr', 'de', 'ja', 'ko', 'zh-Hans', 'id', 'en']


def exercise(browser, phone):
    zone = 'Asia/Manila' if phone else 'America/New_York'
    page = browser.new_page(viewport={'width': 667 if phone else 1366, 'height': 375 if phone else 768},
                            is_mobile=phone, has_touch=phone, timezone_id=zone, locale='en-US')
    errors, packs = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    def offline(route):
        if '/languages/' in route.request.url:
            packs.append(route.request.url.split('/')[-1].split('?')[0])
        local_only(route)
    page.route('**/*', offline)
    page.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f)""")
    page.goto('http://localhost/', timeout=120000)
    ev = page.evaluate
    ev("""()=>{
        S.mute=true;S.name='Play';S.tut=Tutor.DONE;S.pageMusic=false;
        document.getElementById('gate').hidden=true;
        window.startHome=()=>gameCheck.go('home');
        startHome();
        document.getElementById('community').innerHTML='<div role="log"><p id="playerLine">Play</p></div><form class="skySend"><input value="Play"><button>Send</button></form>';
        window.prices=()=>{
            gameCheck.Market.open('currency');
            const info=Array.from(document.querySelectorAll('[data-tier]'),e=>[e.querySelector('b').textContent,e.querySelector('.packPrice').textContent]);
            info.push([document.querySelector('.vipBanner b').textContent,document.querySelector('.vipAmounts').textContent]);
            window.marketInfo=JSON.stringify(info)
        };
        window.balance=()=>JSON.stringify([S.coins,S.dia,S.own,S.wins,S.plays,S.name]);
        window.initial=balance();
        prices()
    }""")
    assert not packs, packs
    initial = ev('marketInfo')
    assert len(json.loads(initial)) == 15 and ('₱' if phone else '$') in initial, initial
    ev("()=>{gameCheck.Market.leave(true);gameCheck.show('gear')}")
    def choose(code):
        ev("""code=>{const picker=document.getElementById('palLanguage');
            picker.value=code;picker.dispatchEvent(new Event('change',{bubbles:true}))}""",code)
        page.wait_for_function("c=>PalLanguage.current===c", arg=code, timeout=30000, polling=50)
    for lang in LANGUAGES:
        choose(lang)
        pack = {} if lang=='en' else json.loads((ROOT/'languages'/(lang+'.json')).read_text())['words']
        def word(t):
            return pack.get(t,t)
        assert ev('document.documentElement.lang') == lang
        assert ev('localStorage.getItem("cloudpals.ui.language")') == lang
        assert ev("document.getElementById('play').textContent") == word('Play')
        assert ev("document.getElementById('playerLine').textContent") == 'Play'
        assert ev("document.querySelector('.skySend input').value") == 'Play'
        assert ev("document.querySelector('.skySend button').textContent") == word('Send')
        assert ev("document.getElementById('ptitle').textContent") == word('Settings')
        assert ev("document.querySelector('#body .languageRow span').textContent") == word('Language')
        ev("document.querySelector('[data-h=acct]').click()")
        assert ev("document.querySelector('.acct>b').textContent")== 'Play'
        ev("document.querySelector('[data-h=easy]').click()")
        assert ev("document.querySelector('#kids-on').textContent")==word('On')
        assert ev("document.querySelector('#kids-on').offsetHeight>=44")
        assert ev("document.getElementById('palLanguage').offsetHeight>=44")
        assert ev("document.getElementById('body').scrollWidth <= document.getElementById('body').clientWidth+1"),lang
        ev("""()=>{
            document.querySelector('[data-h=sound]').click();
            gameCheck.close(true);document.getElementById('lessonShelf').click()
        }""")
        assert ev("document.querySelectorAll('#lessonList button').length")==129
        assert ev("document.querySelector('#lessonList button').firstChild.textContent")==word('Cloud Dash'),lang
        ev("""word=>{const field=document.getElementById('lessonFind');field.value=word;field.dispatchEvent(new Event('input'))}""",word('Cloud Dash'))
        assert ev("document.querySelectorAll('#lessonList button').length")>=1
        ev("document.querySelector('#lessonList button').click()")
        assert ev("document.querySelector('.lessonText li').textContent")==word('Line up with the next platform.'),lang
        ev("""()=>{document.getElementById('lessonClose').click();document.getElementById('lessonClose').click();prices()}""")
        assert ev('marketInfo') == initial,lang
        assert ev("JSON.stringify(Array.from(document.querySelectorAll('[data-tier]'),e=>[e.querySelector('b').textContent,e.querySelector('.packPrice').textContent]).concat([[document.querySelector('.vipBanner b').textContent,document.querySelector('.vipAmounts').textContent]]))")==initial
        assert ev("document.querySelector('.previewNote').textContent")==word('Preview • No charges or rewards'),lang
        ev("""()=>{document.querySelector('[data-tier]').click();document.getElementById('vipPreview').click();
            gameCheck.Market.leave(true);gameCheck.show('gear')}""")
        assert ev("balance()===initial"),lang
        print(lang,'ok',flush=True)
    assert packs==[l+'.json' for l in LANGUAGES if l!='en'],packs
    page.route('**/languages/de.json*',lambda route:route.abort())
    ev("()=>{const e=document.getElementById('palLanguage');e.value='de';e.dispatchEvent(new Event('change'))}")
    page.wait_for_function("document.getElementById('languageNotice').textContent.includes('Try again')",polling=50)
    assert ev("PalLanguage.current==='en'&&document.getElementById('palLanguage').value==='en'")
    page.unroute('**/languages/de.json*')
    choose('fil')
    page.reload(timeout=120000)
    page.wait_for_function("()=>PalLanguage.current==='fil'",polling=50)
    assert ev("document.getElementById('play').textContent")=='Laro'
    assert packs[-1]=='fil.json'
    ev("()=>{S.tut=Tutor.DONE;S.mute=true;gameCheck.go('home');gameCheck.show('gear');document.getElementById('gate').hidden=true}")
    ev("()=>{const e=document.getElementById('palLanguage');for(const c of ['ja','en']){e.value=c;e.dispatchEvent(new Event('change'))}}")
    page.wait_for_timeout(250)
    assert ev("document.getElementById('play').textContent==='Play'&&PalLanguage.current==='en'")
    assert not errors, errors[:4]
    print(zone,'passed',flush=True)
    browser.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        mobile='--webkit' in sys.argv
        browser=pw.webkit.launch() if mobile else pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
        exercise(browser,mobile)
