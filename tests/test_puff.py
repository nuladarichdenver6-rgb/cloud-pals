"""Offline layout test for Puff. No game sessions or network access."""
from collections import Counter
from urllib.parse import urlsplit
from test_cloud_pals import local_only, which, sync_playwright


def check(browser, mobile=False, contrast=False):
    page = browser.new_page(viewport={'width': 844 if mobile else 1280,
                                     'height': 390 if mobile else 720},
                            is_mobile=mobile, has_touch=mobile,
                            forced_colors='active' if contrast else 'none')
    requests = Counter()
    def route(req):
        path = urlsplit(req.request.url).path
        if path.startswith('/puff/'):
            requests[path] += 1
        local_only(req)
    page.route('**/*', route)
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f)""")
    page.goto('http://localhost/', timeout=90000)
    page.evaluate("""() => {
        const {S, go, Tutor} = gameCheck;
        S.tut=Tutor.DONE;
        document.querySelector('#gate').hidden=true;
        go('home');
    }""")
    def cursor(selector):
        return page.eval_on_selector(selector, 'e => getComputedStyle(e).cursor')
    if mobile or contrast:
        for target in ['body', '#c', '#play', '#market', '#purse']:
            assert '/puff/' not in cursor(target), target
        assert not requests, requests
        print('PASS no Puff styles or downloads on', 'touch' if mobile else 'forced colors',flush=True)
    else:
        assert 'breeze.png") 2 2, auto' in cursor('#c'), cursor('#c')
        for target in ['#play','#market img','#purse','#gems']:
            assert 'sunbeam.png") 2 2, pointer' in cursor(target), (target,cursor(target))
        assert requests == Counter({'/puff/'+name+'.png':1 for name in ['breeze','sunbeam','pop']}), requests
        page.locator('#play').hover(timeout=10000)
        page.mouse.down()
        assert 'pop.png") 2 2, pointer' in cursor('#play'), cursor('#play')
        page.mouse.move(1,1)
        page.mouse.up()
        assert 'sunbeam.png' in cursor('#play')
        page.evaluate("""() => {
            const probe=document.createElement('div');
            probe.id='probe';
            probe.innerHTML='<button disabled>Wait</button><input><textarea></textarea><div class="lge"><canvas></canvas></div>';
            document.body.appendChild(probe);
        }""")
        for target in ['button','input','textarea']:
            assert '/puff/' not in cursor('#probe '+target)
        assert cursor('#probe canvas')=='grab'
        print('PASS three desktop states, steady hotspot, preloading, text and grab controls', flush=True)
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        desktop=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
        check(desktop)
        check(desktop,contrast=True)
        desktop.close()
        mobile=pw.webkit.launch()
        check(mobile,mobile=True)
        mobile.close()
