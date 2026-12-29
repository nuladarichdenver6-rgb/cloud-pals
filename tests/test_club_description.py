"""Club profiles and role settings with synthetic data and no live requests."""
from test_cloud_pals import local_only, sync_playwright, which


def exercise(browser, phone):
    page = browser.new_page(viewport={'width': 667, 'height': 375} if phone else
                            {'width': 1280, 'height': 720}, is_mobile=phone, has_touch=phone)
    page.route('**/*', local_only)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(8000)
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f)""")
    page.goto('http://localhost/', timeout=60000)
    page.evaluate("""()=>{
      const {S,Tutor,go,Account}=gameCheck;
      S.tut=Tutor.DONE;S.mute=true;document.querySelector('#gate').hidden=true;go('home');
      const card={id:'test',n:'TestClub',L:2,num:3,pts:0,tot:42,jn:'public'};
      window.clubTest={card,member:false,owner:false,editBio:false,bio:'<img src=x>',people:[]};
      Account.rpc=async(f,{act,x})=>{
        if(act==='browse')return {rows:[card]};
        if(act==='profile')return {...clubTest};
        if(act==='bio'){
          window.lastSave=x;
          return window.failure?{e:failure}:{ok:true,bio:x.name}
        }
        return {e:'no'}
      };
      window.browseClub=()=>{
        const nav=document.createElement('div');ClubCabin.nav(nav,true);
        nav.querySelectorAll('button')[1].click()
      };
      browseClub()
    }""")
    sheet = page.locator('#community')
    view = sheet.get_by_role('button', name='View', exact=True)
    view.click()
    preview = sheet.locator('.bioPreview p')
    assert preview.inner_text() == '<img src=x>' and not preview.locator('img').count()
    assert not sheet.locator('textarea,.bioEdit').count()
    assert sheet.get_by_role('button', name='Join', exact=True).is_visible()
    page.evaluate("()=>{Object.assign(clubTest,{member:true,editBio:true,bio:'Welcome'});browseClub()}")
    view.click()
    sheet.locator('.bioEdit').click()
    field = sheet.locator('textarea')
    assert field.input_value() == 'Welcome'
    field.focus()
    page.keyboard.press('End')
    page.keyboard.type('!')
    assert sheet.locator('#bioCount').inner_text() == '8 / 300'
    draft = 'Hello!\n' + '🐌' * 293
    def replace_text(text):
        field.evaluate('''(e,text)=>{
            e.setRangeText(text,0,e.value.length,'end');
            e.dispatchEvent(new Event('input',{bubbles:true}))
        }''',text)

    replace_text(draft + 'a')
    save = sheet.locator('.bioSave')
    assert save.is_disabled() and sheet.locator('#bioCount').inner_text() == '301 / 300'
    replace_text(draft)
    assert save.is_enabled() and sheet.locator('#bioCount').inner_text() == '300 / 300'
    assert field.evaluate('e=>parseFloat(getComputedStyle(e).fontSize)>=16')
    assert sheet.locator('.clubBio').evaluate('e=>e.scrollWidth<=e.clientWidth')
    for failure, message in [('bioChanged', 'Copy'), ('bioText', 'friendly'), ('no', 'can’t')]:
        page.evaluate('e=>window.failure=e', failure)
        save.click()
        assert message in sheet.locator('[role=status]').inner_text()
        assert field.input_value() == draft
    page.evaluate('()=>window.failure=null')
    save.click()
    assert preview.inner_text() == draft
    assert page.evaluate('lastSave') == dict(id='test', name=draft, previous='Welcome')
    sheet.locator('.bioEdit').click()
    replace_text('discard')
    sheet.get_by_role('button', name='Cancel', exact=True).click()
    assert preview.inner_text() == draft
    page.evaluate("""()=>{
      PalSheet.close();
      const {Club,Crew,Net,show}=gameCheck;
      const c=Crew.read({roles:[{id:1,n:'Helper',p:2304,r:50,s:63}]});
      if(c.roles[0].p!==2304)throw Error('permission lost');
      Net.D.me={id:'leader'};
      Object.defineProperty(Club,'C',{get:()=>({...c,lead:'leader',counts:{},who:[]})});
      Club.run=async(act,x)=>{window.roleUpdate={act,x};return {ok:'done'}};
      show('crew')
    }""")
    page.locator('[data-ed="1"]').click()
    switch = page.locator('#body [data-p="2048"]')
    assert switch.inner_text().strip() == 'Edit Club Description'
    assert switch.get_attribute('aria-checked') == 'true'
    switch.click()
    assert switch.get_attribute('aria-checked') == 'false'
    page.locator('#rok').click()
    assert page.evaluate('roleUpdate') == dict(act='role', x=dict(r=1, p=256))
    assert not errors, errors[:3]
    page.close()


def test_club_description():
    with sync_playwright() as pw:
        for phone in [False, True]:
            browser = pw.webkit.launch() if phone else pw.chromium.launch(
                executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
            exercise(browser, phone)
            browser.close()
            print('Club descriptions passed', 'mobile WebKit' if phone else 'desktop Chromium')


if __name__ == '__main__':
    test_club_description()
