"""Exercise the seal with simulated account responses and local game files only."""
import sys
from test_cloud_pals import local_only, sync_playwright, which


def exercise(browser, mobile):
    page = browser.new_page(viewport={'width': 667, 'height': 375} if mobile else
                           {'width': 1280, 'height': 720}, is_mobile=mobile, has_touch=mobile)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', local_only)
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f)""")
    page.goto('http://localhost/', timeout=90000)
    page.evaluate("""async()=>{
        const assert=(condition,why)=>{if(!condition)throw Error(why)};
        const person={name:'Dot',id:'fictional',official:false};
        Object.defineProperties(Account,{session:{value:'mock'},online:{value:true},me:{value:person}});
        const seal={n:'Dot’s Seal',p:'dotseal',c:'#ff9fb4',id:42,b:false,h:1};
        window.sent=[];
        let earned=true;
        Account.rpc=async(f,{act,x})=>{
          if(f==='mine')return {mk2:person.name==='Dot'?{v:true,o:true}:{},badges:earned?[seal]:[]};
          if(f==='admin'&&act==='badges')return {l:[seal,{...seal,p:'star',n:'Star',id:43}]};
          if(f==='admin'&&act==='find')return {n:x.n,badges:[seal],acc:true,look:{},panels:[]};
          if(f==='admin'&&['take','send'].includes(act)){sent.push([act,x.n,x.badge]);return {ok:'done'}}
          if(act==='profile_public')return {medals:[]};
          return {e:'no'};
        };
        S.name='Dot';S.tut=Tutor.DONE;S.mute=true;
        document.querySelector('#gate').hidden=true;
        gameCheck.go('home');
        await News.mine();
        assert(News.extra.some(News.isSeal)&&!StaffAccess.role(),'seal without staff powers');
        assert(!News.isSeal({...seal,p:'star'})&&!News.isSeal({...seal,n:'Copy'}),'art reserved');
        gameCheck.show('who');
        const sel='#wbody .skyAwards img[src="pics/dot-seal.svg"]';
        const img=document.querySelector(sel);
        assert(img&&img.parentElement.textContent===seal.n,'own profile');
        await img.decode();
        assert(img.naturalWidth===128&&img.width>=24,'art loads');
        earned=false;await News.mine();
        assert(!document.querySelector(sel),'revoke');
        const pal=Net.card({n:'Dot',mk2:{o:true,v:true},look:{pal:'dot'},bd:[seal]});
        pal.id='friend';
        Net.D.friends.push(pal);
        await PalSocial.profile(pal);
        assert(PalSheet.q('.skyAwards img[src="pics/dot-seal.svg"]'),'friend medal');
        PalSheet.close();
        person.name=S.name='Mr. Croaks';person.official=true;
        Admin.open1('badges');
    }""")
    page.wait_for_selector('#adb [data-g="0"]', timeout=8000)
    page.evaluate("""()=>{
        const el=document.querySelector('#adb [data-g="0"]'),row=el.closest('.adl');
        if(!row.querySelector('img[src="pics/dot-seal.svg"]')||row.querySelector('[data-d]')||
           !document.querySelector('#adb [data-d="1"]'))throw Error('seal row');
        if(row.scrollWidth>row.clientWidth+1)throw Error('row overflow');
        el.click();
        document.querySelector('.adto input').value='SamplePal';
        document.querySelector('.adto button').click()
    }""")
    page.wait_for_function("sent.length===1",timeout=5000)
    page.evaluate("Admin.player('SamplePal')")
    page.wait_for_selector('[data-tb="42"]',timeout=6000)
    page.evaluate("""document.querySelector('[data-tb="42"]').click()""")
    page.wait_for_function("sent.length===2",timeout=5000)
    assert page.evaluate('sent') == [['send','SamplePal',42],['take','SamplePal',42]]
    assert not errors,errors[:3]
    browser.close()
    print('Seal profile, owner gift and revocation passed', 'WebKit' if mobile else 'Chromium')


if __name__=='__main__':
    with sync_playwright() as pw:
        mobile='--webkit' in sys.argv
        exercise(pw.webkit.launch() if mobile else pw.chromium.launch(
            executable_path=which('chromium'),args=['--enable-unsafe-swiftshader']),mobile)
