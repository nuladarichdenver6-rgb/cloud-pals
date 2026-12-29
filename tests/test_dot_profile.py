"""Local, fictional accounts only. Verify roles, Dot, and profile action layout."""
from test_cloud_pals import local_only,sync_playwright,which
import sys
from pathlib import Path

def test(browser,phone):
    page=browser.new_page(viewport={'width':667 if phone else 1366,'height':375 if phone else 768},is_mobile=phone,has_touch=phone)
    if '--visual' in sys.argv:Path('/tmp/dot').mkdir(exist_ok=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',local_only)
    page.add_init_script("""const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f)""")
    page.goto('http://localhost/',timeout=120000)
    ev=page.evaluate
    ev("""()=>{
        window.stub={name:'Dot',official:false};
        Object.defineProperties(Account,{me:{value:stub},session:{value:'fictional'},online:{value:true}});
        window.calls=[];
        Account.rpc=async(f,a)=>{
         if(f!=='dot_setup')return {e:'down'};
         calls.push(a);
         return a.proof?{ok:true}:{ready:false};
        };
        S.tut=Tutor.DONE;S.name='Dot';S.mute=true;
        document.querySelector('#gate').hidden=true;
        gameCheck.go('home');
        const ok=(v,s)=>{if(!v)throw Error(s)};
        ok(!official()&&!StaffAccess.role()&&look().pal==='dot','Dot role');
        const c=Net.card({n:'Dot',mk2:{v:true,o:true},look:{pal:'dot'}});
        ok(c.n==='Dot'&&c.look.pal==='dot'&&Marks.list(c,true).join()==='o,v','Dot card');
        ok(Net.card({n:'Other',look:{pal:'dot'}}).look.pal!=='dot','reserved');
        for(const o of [Pals.make(look()),Pals.racer(look())]){
          Pals.sway(o,1,.4,0);
          const size=new T.Box3().setFromObject(o.root).getSize(new T.Vector3());
          ok(size.x>1&&size.y>1.6&&size.y<3.5,'geometry '+size.toArray());
          Pals.free(o.root);
        }
        if(gl){wear(look());Lobby.portrait(look())}
        gameCheck.show('who');
        ok(!document.querySelector('#nick,#dotSetup'),'privileges');
    }""")
    for role in ['Regular','Mr. Croaks']:
        ev("""n=>{stub.name=S.name=n;stub.official=n==='Mr. Croaks';gameCheck.show('who')}""",role)
        for w,h in ([(568,320),(667,375),(844,390),(390,844)] if phone else [(1024,650),(1366,768)]):
            page.set_viewport_size({'width':w,'height':h})
            page.wait_for_timeout(300)
            ev("""()=>{const b=document.querySelector('#body');b.scrollTop=b.scrollHeight}""")
            page.wait_for_timeout(180)
            result=ev("""()=>{
              const b=document.querySelector('#body');
              const buttons=[...document.querySelectorAll('#wbody button')].filter(e=>e.offsetWidth);
              const rects=buttons.map(e=>e.getBoundingClientRect());
              return [b.scrollWidth-b.clientWidth,rects.filter(r=>r.height<35).length,
               rects.some((r,i)=>rects.slice(i+1).some(s=>r.left<s.right-1&&s.left<r.right-1&&r.top<s.bottom-1&&s.top<r.bottom-1)),
               document.querySelector('#wout').getBoundingClientRect().bottom-b.getBoundingClientRect().bottom]
            }""")
            print(role,w,result,flush=True)
            if '--visual' in sys.argv and w in [667,1366]:page.screenshot(path=f'/tmp/dot/{role}{w}.png')
            assert result[0]<=2 and result[1]==0 and not result[2] and result[3]<6,result
    ev("document.querySelector('#dotSetup').click()")
    page.wait_for_selector('#dotNew',timeout=5000)
    ev("""()=>{for(const [id,v] of [['dotOwner','OwnerFixture8'],['dotNew','SnailFixture3'],['dotAgain','SnailFixture3']])document.getElementById(id).value=v;
        document.querySelector('.dotSetupForm .go').click()}""")
    page.wait_for_function("calls.length===2",timeout=10000)
    assert ev("calls[1].proof.length===64&&calls[1].new_hash.length===64&&!JSON.stringify(calls).includes('Fixture')")
    assert not errors,errors[:3]
    browser.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        mobile='--webkit' in sys.argv
        test(pw.webkit.launch() if mobile else pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader']),mobile)
