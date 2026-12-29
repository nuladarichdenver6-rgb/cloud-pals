"""Offline QR flow with a fictional account. No live codes or network."""
from test_cloud_pals import local_only, sync_playwright, which


def exercise(browser, phone):
    page = browser.new_page(viewport={'width':667 if phone else 1366,
                                     'height':375 if phone else 768},
                            is_mobile=phone, has_touch=phone)
    page.set_default_timeout(12000)
    page.route('**/*', local_only)
    page.add_init_script("const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f)")
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://localhost/#gift=TEST123456789AB', timeout=120000)
    ev = page.evaluate
    assert ev("location.hash && !document.querySelector('#cinp')")
    page.reload(timeout=120000)
    ev("""()=>{
      S.mute=true; S.tut=Tutor.DONE; S.name='TestPal';
      window.sent=[];
      Object.defineProperties(Account,{me:{value:{name:S.name}},online:{value:true},
                                      session:{value:'fixture'}});
      Account.rpc=async (method,args)=>{
        if(method==='tell'&&args.act==='code'){
          sent.push(args.x.c);
          await new Promise(r=>setTimeout(r,100));
          return sent.length===1?{ok:'done'}:{e:'empty'};
        }
        return {e:'offline'};
      };
      document.querySelector('#gate').hidden=true;
      begin();
    }""")
    page.wait_for_selector('#cinp')
    page.wait_for_timeout(450)
    assert ev("!location.hash && !sent.length && !sessionStorage.getItem('gift')")
    assert page.input_value('#cinp')=='TEST123456789AB'
    assert ev("()=>{const el=document.querySelector('#cinp');return el.scrollWidth<=el.clientWidth+1}")
    ev("()=>{const b=document.querySelector('#cform button');b.click();b.click()}")
    page.wait_for_function("document.querySelector('#cmsg').className==='ok'")
    assert ev("sent.length===1 && !document.querySelector('#cinp').value")
    ev("()=>{gameCheck.close(true);location.hash='gift=not_a_code'}")
    page.wait_for_timeout(300)
    assert ev("!document.body.classList.contains('win')")
    ev("location.hash='gift=TEST123456789AB'")
    page.wait_for_selector('#cinp')
    page.locator('#cform button').click()
    page.wait_for_function("document.querySelector('#cmsg').textContent.includes('gone already')")
    assert ev("sent.length===2")
    assert not errors, errors[:3]
    print('Mobile WebKit' if phone else 'Desktop Chromium','gift flow passed', flush=True)
    browser.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        exercise(pw.chromium.launch(executable_path=which('chromium'),
                                   args=['--enable-unsafe-swiftshader']),False)
        exercise(pw.webkit.launch(),True)
