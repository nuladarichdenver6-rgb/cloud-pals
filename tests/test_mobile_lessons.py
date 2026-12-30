"""Offline Apple loading path, using an iPhone user agent and a real local MP4."""
from test_cloud_pals import local_only, which, sync_playwright

def test_mobile_lessons():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':667,'height':375},has_touch=True,is_mobile=True,
            user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/*',local_only)
        page.add_init_script("""const raf=requestAnimationFrame.bind(window);
            window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f);
            window.freed=[];const release=URL.revokeObjectURL.bind(URL);
            URL.revokeObjectURL=url=>{freed.push(url);release(url)}""")
        page.goto('http://localhost/',timeout=120000)
        page.evaluate("""()=>{
          S.tut=Tutor.DONE;S.calm=false;S.mute=true;$('gate').hidden=true;go('home');
          show('parent');$('pamk').click();
          window.enterPIN=()=>{for(const d of '6367')$('pinbox').querySelector('[data-n="'+d+'"]').click()};
          enterPIN()
        }""")
        page.wait_for_function("$('pinbox').innerText.includes('again')")
        page.evaluate('enterPIN()')
        page.wait_for_function("!!$('paoff')")
        for button in ['paoff','panew']:
            assert page.evaluate("""b=>{
              $(b).click();
              const safe=!$('pinbox').hidden&&$('pinsub').textContent.includes('current PIN');
              $('pinno').click();return safe&&!!S.par.h
            }""",button)
        assert page.evaluate("""()=>{close(true);show('parent');return !!$('pago')&&!$('paoff')}""")
        page.evaluate("""()=>{
           close(true);go('modes');$('lessonShelf').click();
           $('lessonList').children[0].click()
        }""")
        page.wait_for_function("""()=>document.querySelector('#lesson .lessonCaption')?.textContent.length>0""",timeout=60000)
        print(page.evaluate("""()=>{
           const c=document.querySelector('#lesson canvas'),p=c.getContext('2d').getImageData(0,0,c.width,c.height);
           const colors=new Set(new Uint32Array(p.data.buffer));
           if(colors.size<100)throw Error('3D scene blank');
           const buttons=[...document.querySelectorAll('#lesson button')];
           buttons.find(b=>b.innerText==='Pause').click();
           buttons.find(b=>b.innerText==='Resume').click();
           buttons.find(b=>b.innerText==='Video').click();
           return [c.width,c.height,colors.size]
        }"""))
        page.wait_for_function("document.querySelector('#lesson video')?.currentTime>0.4",timeout=45000)
        assert page.evaluate("""()=>{
            const v=document.querySelector('#lesson video'),url=v.src;
            $('lessonClose').click();
            return url.startsWith('blob:')&&freed.includes(url)&&v.playsInline&&!v.isConnected&&!Game.on
        }""")
        assert not errors,errors
        print('PIN change, removal, relock and inline Blob playback passed')
        browser.close()

if __name__=='__main__':test_mobile_lessons()
