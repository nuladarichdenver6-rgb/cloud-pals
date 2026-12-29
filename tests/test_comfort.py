"""Offline Comfort and model checks. Use --webkit for mobile WebKit."""
import sys
from test_cloud_pals import local_only, sync_playwright, which


def check(browser, mobile):
    page = browser.new_page(viewport={'width': 667 if mobile else 1280,
                                      'height': 375 if mobile else 760},
                            has_touch=mobile, is_mobile=mobile)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.route('**/*', local_only)
    page.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f)""")
    page.goto('http://localhost/', timeout=90000)
    page.evaluate("""()=>{
        const {go,show,Tutor}=gameCheck;
        S.mute=true;S.tut=Tutor.DONE;S.camFix=false;S.camBack=true;
        document.getElementById('gate').hidden=true;go('home');show('gear');
        const check=(ok,msg)=>{if(!ok)throw Error(msg)};
        const tap=sel=>document.querySelector('#body '+sel).click();
        const html=document.documentElement.classList;
        const ids=Array.from(document.querySelectorAll('#body [id]'),e=>e.id);
        check(ids.length===new Set(ids).size,'duplicate settings ID');
        tap('[data-h=easy]');
        check(!S.kidsColors&&!S.cb,'initial settings');
        tap('#kids-on');tap('#cb-on');
        check(S.kidsColors&&S.cb&&html.contains('shapes')&&html.contains('kidsColors'),'comfort on');
        check(document.querySelectorAll('.teamSample svg').length===4&&Comfort.svg(4,'red').includes('circle'),'team shapes');
        tap('#cb-off');check(!S.cb&&S.camBack,'camera changed');
        tap('#cb-on');tap('[data-h=ctrl]');tap('#recenter-off');
        check(!S.camBack&&S.cb,'shapes changed');
        tap('#cx-on');tap('[data-h=easy]');tap('#cb-off');
        check(!S.cb&&!S.camBack&&S.camFix,'fixed camera');
        tap('#cb-on');tap('#tx-2');tap('#so-on');tap('#cm-on');tap('#kids-off');
        check(!html.contains('kidsColors')&&S.cb&&S.calm&&S.soft&&S.txt===2,'independent options');
        tap('[data-h=acct]');check(!document.querySelector('button#ver')&&!S.dev,'developer menu');
        tap('[data-h=easy]');tap('#kids-on');
        const body=document.getElementById('body');
        check(body.scrollWidth<=body.clientWidth+1,'horizontal overflow');
        for(const b of body.querySelectorAll('.set .tabs button')){
            if(b.offsetHeight)check(b.offsetHeight>=44&&b.offsetWidth>=44,b.id+' too small')
        }
        check(document.querySelector('#kids-on').getAttribute('aria-pressed')==='true','selection');
    }""")
    counts = page.evaluate("""()=>{
        const group=()=>new T.Group(),counts={};
        for(const [name,model] of Object.entries({
           fish:Wildlife.fish(group(),'#ff8844'),bird:Wildlife.bird('#62cafe'),
           seal:Wildlife.seal(group()),duck:Wildlife.duck(group()),dolphin:Wildlife.dolphin(),
           jelly:Wildlife.jelly('#eeaacc'),butterfly:Wildlife.butterfly('#82aca2')
        })){
            const geo=Pals.bake(model).geometry;
            if(!geo.attributes.position.array.every(Number.isFinite))throw Error(name);
            counts[name]=(geo.index||geo.attributes.position).count/3;
            Pals.free(model)
        }
        return counts
    }""")
    limits = dict(fish=420, bird=552, duck=650, dolphin=480, jelly=850, butterfly=280, seal=500)
    assert all(0 < counts[k] <= v for k, v in limits.items()), counts
    print('Comfort passed', counts, flush=True)
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        web = '--webkit' in sys.argv
        browser = pw.webkit.launch() if web else pw.chromium.launch(
            executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
        check(browser, web)
        browser.close()
